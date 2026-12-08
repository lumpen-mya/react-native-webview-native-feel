/**
 * Web-side helpers. Import from `react-native-webview-native-feel/web` in the
 * page that runs inside the WebView. No React Native dependency.
 */
import { CHANGE_EVENT, GLOBAL_KEY } from "./script";
/** Current state injected by the app, or `undefined` in a normal browser. */
export function getNativeFeel() {
    return typeof window === "undefined" ? undefined : window[GLOBAL_KEY];
}
export function isInNativeFeelWebView() {
    return getNativeFeel() !== undefined;
}
/** Subscribe to inset/theme updates pushed by the app. Returns an unsubscribe function. */
export function onNativeFeelChange(cb) {
    const handler = (e) => cb(e.detail);
    window.addEventListener(CHANGE_EVENT, handler);
    return () => window.removeEventListener(CHANGE_EVENT, handler);
}
