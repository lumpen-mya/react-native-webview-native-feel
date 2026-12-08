/**
 * Helpers for the web page running inside the WebView.
 * Import from `react-native-webview-native-feel/web`. No React Native dependency.
 */
import { CHANGE_EVENT, GLOBAL_KEY, type PageState } from './script';
export type { PageState, ColorScheme } from './script';
export type { Insets } from './insets';
export { CHANGE_EVENT, GLOBAL_KEY };
/** Current state injected by the app, or `undefined` in a normal browser. */
export declare function getNativeFeel(): PageState | undefined;
export declare function isInNativeFeelWebView(): boolean;
/** Subscribe to inset/theme updates pushed by the app. Returns an unsubscribe function. */
export declare function onNativeFeelChange(cb: (state: PageState) => void): () => void;
