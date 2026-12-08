// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { nativeFeelScript, type PageState } from '../src/script';
import { getNativeFeel, isInNativeFeelWebView, onNativeFeelChange } from '../src/web';

const s: PageState = {
  insets: { top: 0, right: 0, bottom: 34, left: 0 },
  colorScheme: 'light',
  backgroundColor: null,
  themeAttribute: 'data-theme',
  darkClass: null,
  patchMatchMedia: false,
  cssPrefix: '--rn-safe-area-inset-',
};

describe('web helpers', () => {
  it('reads state and subscribes to changes', () => {
    expect(isInNativeFeelWebView()).toBe(false);
    new Function(nativeFeelScript(s))();
    expect(getNativeFeel()?.insets.bottom).toBe(34);
    const seen: string[] = [];
    const off = onNativeFeelChange((st) => seen.push(st.colorScheme));
    new Function(nativeFeelScript({ ...s, colorScheme: 'dark' }))();
    off();
    new Function(nativeFeelScript(s))();
    expect(seen).toEqual(['dark']);
    expect(isInNativeFeelWebView()).toBe(true);
  });
});
