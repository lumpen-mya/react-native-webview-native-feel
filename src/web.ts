/**
 * Web-side helpers. Import from `react-native-webview-native-feel/web` in the
 * page that runs inside the WebView. No React Native dependency.
 */
import { CHANGE_EVENT, GLOBAL_KEY, type NativeFeelState } from "./script";

export type { NativeFeelState, Insets, ColorScheme } from "./script";

declare global {
  interface Window {
    [GLOBAL_KEY]?: NativeFeelState;
  }
}

/** Current state injected by the app, or `undefined` in a normal browser. */
export function getNativeFeel(): NativeFeelState | undefined {
  return typeof window === "undefined" ? undefined : window[GLOBAL_KEY];
}

export function isInNativeFeelWebView(): boolean {
  return getNativeFeel() !== undefined;
}

/** Subscribe to inset/theme updates pushed by the app. Returns an unsubscribe function. */
export function onNativeFeelChange(
  cb: (state: NativeFeelState) => void,
): () => void {
  const handler = (e: Event) => cb((e as CustomEvent<NativeFeelState>).detail);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => window.removeEventListener(CHANGE_EVENT, handler);
}
