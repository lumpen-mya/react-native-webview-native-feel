// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { buildInjectionScript } from '../src/script';
import { getNativeFeel, isInNativeFeelWebView, onNativeFeelChange } from '../src/web';

describe('web helpers', () => {
  it('reads state and receives updates', () => {
    expect(isInNativeFeelWebView()).toBe(false);
    const seen: string[] = [];
    const off = onNativeFeelChange((s) => seen.push(s.colorScheme));
    new Function(buildInjectionScript({ insets: { top: 1, right: 0, bottom: 0, left: 0 }, colorScheme: 'dark' }))();
    expect(getNativeFeel()?.insets.top).toBe(1);
    off();
    new Function(buildInjectionScript({ insets: { top: 1, right: 0, bottom: 0, left: 0 }, colorScheme: 'light' }))();
    expect(seen).toEqual(['dark']);
  });
});
