/**
 * Helpers for the web page running inside the WebView.
 * Import from `react-native-webview-native-feel/web`. No React Native dependency.
 */
import { CHANGE_EVENT, GLOBAL_KEY, type PageState } from './script';

export type { PageState, ColorScheme } from './script';
export type { Insets } from './insets';
export { CHANGE_EVENT, GLOBAL_KEY };

type Win = { [GLOBAL_KEY]?: { state: PageState | null } } & {
  addEventListener(t: string, fn: (e: unknown) => void): void;
  removeEventListener(t: string, fn: (e: unknown) => void): void;
};
declare const window: unknown;
const win = (): Win | undefined => (typeof window === 'undefined' ? undefined : (window as unknown as Win));

/** Current state injected by the app, or `undefined` in a normal browser. */
export function getNativeFeel(): PageState | undefined {
  return win()?.[GLOBAL_KEY]?.state ?? undefined;
}

export function isInNativeFeelWebView(): boolean {
  return getNativeFeel() !== undefined;
}

/** Subscribe to inset/theme updates pushed by the app. Returns an unsubscribe function. */
export function onNativeFeelChange(cb: (state: PageState) => void): () => void {
  const w = win();
  if (!w) return () => {};
  const handler = (e: unknown) => cb((e as { detail: PageState }).detail);
  w.addEventListener(CHANGE_EVENT, handler);
  return () => w.removeEventListener(CHANGE_EVENT, handler);
}
