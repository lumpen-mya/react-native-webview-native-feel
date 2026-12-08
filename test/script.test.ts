// @vitest-environment node
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { buildInjectionScript, pickEdges, CHANGE_EVENT, GLOBAL_KEY } from '../src/script';

const insets = { top: 47, right: 0, bottom: 34.3333, left: 0 };

function run(script: string, html = '<!doctype html><html><head></head><body></body></html>') {
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  const events: unknown[] = [];
  dom.window.addEventListener(CHANGE_EVENT, (e) => events.push((e as CustomEvent).detail));
  dom.window.eval(script);
  return { dom, events, root: dom.window.document.documentElement };
}

describe('buildInjectionScript', () => {
  it('sets safe-area CSS variables, theme class, data-theme and color-scheme', () => {
    const { root, events, dom } = run(
      buildInjectionScript({ insets: pickEdges(insets), colorScheme: 'dark', backgroundColor: '#101412' }),
    );
    expect(root.style.getPropertyValue('--safe-area-inset-top')).toBe('47px');
    expect(root.style.getPropertyValue('--safe-area-inset-bottom')).toBe('34.33px');
    expect(root.classList.contains('dark')).toBe(true);
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(root.style.colorScheme).toBe('dark');
    expect(root.style.backgroundColor).toBe('rgb(16, 20, 18)');
    expect((dom.window as any)[GLOBAL_KEY].colorScheme).toBe('dark');
    expect(events).toHaveLength(1);
  });

  it('switches theme on update without leaving the old class', () => {
    const { dom, root } = run(buildInjectionScript({ insets: pickEdges(insets), colorScheme: 'dark' }));
    dom.window.eval(buildInjectionScript({ insets: pickEdges(insets), colorScheme: 'light' }));
    expect(root.classList.contains('dark')).toBe(false);
    expect(root.classList.contains('light')).toBe(true);
  });

  it('respects cssVarPrefix and themeAttribute', () => {
    const { root } = run(
      buildInjectionScript(
        { insets: pickEdges(insets), colorScheme: 'dark' },
        { cssVarPrefix: '--sa', themeAttribute: 'data-theme' },
      ),
    );
    expect(root.style.getPropertyValue('--sa-top')).toBe('47px');
    expect(root.classList.contains('dark')).toBe(false);
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('waits for <html> when injected before it exists', async () => {
    const dom = new JSDOM('', { runScripts: 'outside-only' });
    const doc = dom.window.document;
    doc.removeChild(doc.documentElement);
    dom.window.eval(buildInjectionScript({ insets: pickEdges(insets), colorScheme: 'dark' }));
    doc.appendChild(doc.createElement('html'));
    await new Promise((r) => setTimeout(r, 0));
    expect(doc.documentElement.style.getPropertyValue('--safe-area-inset-top')).toBe('47px');
  });

  it('never throws inside the page (returns true for injectJavaScript)', () => {
    const dom = new JSDOM('', { runScripts: 'outside-only' });
    (dom.window as any).CustomEvent = undefined;
    expect(dom.window.eval(buildInjectionScript({ insets: pickEdges(insets), colorScheme: 'light' }))).toBe(true);
  });
});

describe('pickEdges', () => {
  it('zeros edges the native layout already pads', () => {
    expect(pickEdges(insets, ['bottom'])).toEqual({ top: 0, right: 0, bottom: 34.33, left: 0 });
  });
});
