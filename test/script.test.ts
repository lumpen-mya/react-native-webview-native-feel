// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { nativeFeelScript, type PageState } from '../src/script';

const base: PageState = {
  insets: { top: 47, right: 0, bottom: 34, left: 0 },
  colorScheme: 'light',
  backgroundColor: '#ffffff',
  themeAttribute: 'data-theme',
  darkClass: 'dark',
  patchMatchMedia: true,
  cssPrefix: '--rn-safe-area-inset-',
};
const run = (s: PageState) => new Function(nativeFeelScript(s))();
const root = () => document.documentElement;

beforeEach(() => {
  (window as any).matchMedia = (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
  delete (window as any).RNNativeFeel;
  root().removeAttribute('style');
  root().removeAttribute('data-theme');
  root().className = '';
  document.getElementById('rn-native-feel-bg')?.remove();
});

describe('page runtime', () => {
  it('sets CSS variables, color-scheme, attribute, background style', () => {
    run(base);
    expect(root().style.getPropertyValue('--rn-safe-area-inset-top')).toBe('47px');
    expect(root().style.getPropertyValue('--rn-safe-area-inset-bottom')).toBe('34px');
    expect(root().style.getPropertyValue('color-scheme')).toBe('light');
    expect(root().getAttribute('data-theme')).toBe('light');
    expect(root().classList.contains('dark')).toBe(false);
    const st = document.getElementById('rn-native-feel-bg')!;
    expect(st.textContent).toBe('html{background-color:#ffffff}');
    expect(root().firstChild).toBe(st); // lowest priority: page CSS after it wins
  });

  it('switches theme, notifies matchMedia listeners and the window event', () => {
    run(base);
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    expect(mql.matches).toBe(false);
    const seen: boolean[] = [];
    mql.addEventListener('change', (e: any) => seen.push(e.matches));
    let detail: any;
    window.addEventListener('rnnativefeel', (e: any) => (detail = e.detail));

    run({ ...base, colorScheme: 'dark', backgroundColor: '#000000', insets: { ...base.insets, top: 0 } });
    expect(mql.matches).toBe(true);
    expect(seen).toEqual([true]);
    expect(detail.colorScheme).toBe('dark');
    expect(root().getAttribute('data-theme')).toBe('dark');
    expect(root().classList.contains('dark')).toBe(true);
    expect(root().style.getPropertyValue('--rn-safe-area-inset-top')).toBe('0px');
    expect(document.querySelectorAll('#rn-native-feel-bg').length).toBe(1);
  });

  it('leaves other media queries and disabled patching to the browser', () => {
    run({ ...base, patchMatchMedia: false });
    expect(window.matchMedia('(prefers-color-scheme: light)').matches).toBe(false);
    expect(window.matchMedia('(min-width: 1px)').media).toBe('(min-width: 1px)');
  });

  it('escapes </script> in values', () => {
    expect(nativeFeelScript({ ...base, backgroundColor: '</script>' })).not.toContain('</script>');
  });
});
