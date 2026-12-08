/**
 * Web-side helpers. Import from `react-native-webview-native-feel/web` in the
 * page that runs inside the WebView. No React Native dependency.
 */
import { GLOBAL_KEY, type NativeFeelState } from "./script";
export type { NativeFeelState, Insets, ColorScheme } from "./script";
declare global {
    interface Window {
        [GLOBAL_KEY]?: NativeFeelState;
    }
}
/** Current state injected by the app, or `undefined` in a normal browser. */
export declare function getNativeFeel(): NativeFeelState | undefined;
export declare function isInNativeFeelWebView(): boolean;
/** Subscribe to inset/theme updates pushed by the app. Returns an unsubscribe function. */
export declare function onNativeFeelChange(cb: (state: NativeFeelState) => void): () => void;
