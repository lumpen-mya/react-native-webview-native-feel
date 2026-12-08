import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { describe, expect, it, vi } from 'vitest';
import { NativeFeelWebView } from '../src';
import { injected } from './mocks/webview';
import { setMockScheme } from './mocks/react-native';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
vi.spyOn(console, 'error').mockImplementation(() => {});

function mount(el: React.ReactElement, rect = { x: 0, y: 103, width: 390, height: 741 }) {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(el, {
      createNodeMock: (e) => (e.type === 'View' ? { measure: (cb: any) => cb(0, 0, rect.width, rect.height, rect.x, rect.y) } : null),
    });
  });
  return r;
}
const web = (r: ReactTestRenderer) => r.root.findAll((n) => (n.type as any) === 'WebView')[0];
const stateOf = (script: string) => JSON.parse(script.match(/apply\((\{.*\})\);/)![1]);

describe('NativeFeelWebView', () => {
  it('measures first, then injects insets relative to its position', () => {
    const r = mount(<NativeFeelWebView source={{ uri: 'https://x' }} />);
    const w = web(r);
    expect(w).toBeTruthy();
    const s = stateOf(w.props.injectedJavaScriptBeforeContentLoaded);
    expect(s.insets).toEqual({ top: 0, right: 0, bottom: 34, left: 0 });
    expect(s.colorScheme).toBe('light');
    expect(w.props.style[0]).toEqual({ backgroundColor: '#FFFFFF' });
    expect(w.props.contentInsetAdjustmentBehavior).toBe('never');
  });

  it('appends the user before-content script and respects edge selection', () => {
    const r = mount(
      <NativeFeelWebView source={{ uri: 'x' }} edges={['top']} injectedJavaScriptBeforeContentLoaded="window.mine=1;" />,
      { x: 0, y: 0, width: 390, height: 844 },
    );
    const js: string = web(r).props.injectedJavaScriptBeforeContentLoaded;
    expect(js.endsWith('window.mine=1;')).toBe(true);
    expect(stateOf(js).insets).toEqual({ top: 47, right: 0, bottom: 0, left: 0 });
  });

  it('pushes a theme change into a loaded page and re-applies on load end', () => {
    setMockScheme('light');
    const onLoadEnd = vi.fn();
    let r!: ReactTestRenderer;
    function App({ scheme }: { scheme: 'light' | 'dark' }) {
      return <NativeFeelWebView source={{ uri: 'x' }} colorScheme={scheme} backgroundColor={{ light: '#fff', dark: '#111' }} onLoadEnd={onLoadEnd} />;
    }
    r = mount(<App scheme="light" />);
    injected.length = 0;
    act(() => web(r).props.onLoadEnd({}));
    expect(onLoadEnd).toHaveBeenCalled();
    expect(stateOf(injected[0]).colorScheme).toBe('light');

    act(() => r.update(<App scheme="dark" />));
    const last = stateOf(injected[injected.length - 1]);
    expect(last.colorScheme).toBe('dark');
    expect(last.backgroundColor).toBe('#111');
    expect(web(r).props.style[0]).toEqual({ backgroundColor: '#111' });
  });

  it('follows the device scheme by default', () => {
    setMockScheme('dark');
    const r = mount(<NativeFeelWebView source={{ uri: 'x' }} />);
    expect(stateOf(web(r).props.injectedJavaScriptBeforeContentLoaded).colorScheme).toBe('dark');
    setMockScheme('light');
  });
});

describe('useNativeFeelWebView', () => {
  it('works with your own WebView and fixed insets (no measuring wait)', async () => {
    const { useNativeFeelWebView } = await import('../src');
    const { WebView } = await import('./mocks/webview');
    const { View } = await import('./mocks/react-native');
    function Mine() {
      const { ref, containerProps, webViewProps, ready } = useNativeFeelWebView({
        insets: { top: 10, right: 0, bottom: 20, left: 0 },
        edges: ['bottom'],
        colorScheme: 'dark',
      });
      return (
        <View {...containerProps}>{ready && <WebView ref={ref} {...webViewProps} source={{ uri: 'x' }} />}</View>
      );
    }
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<Mine />);
    });
    const s = stateOf(web(r).props.injectedJavaScriptBeforeContentLoaded);
    expect(s.insets).toEqual({ top: 0, right: 0, bottom: 20, left: 0 });
    expect(s.colorScheme).toBe('dark');
    expect(web(r).props.style).toEqual({ backgroundColor: '#000000' });
  });
});
