import WebView, { type WebViewProps } from "react-native-webview";
import { type NativeFeelOptions } from "./useNativeFeelWebView";
export type NativeFeelWebViewComponentProps = WebViewProps & {
    nativeFeel?: NativeFeelOptions;
};
/**
 * Drop-in `<WebView>` that injects safe-area CSS variables and the app color
 * scheme. Your own `injectedJavaScriptBeforeContentLoaded` runs after ours.
 */
export declare const NativeFeelWebView: import("react").ForwardRefExoticComponent<import("react-native-webview/lib/WebViewTypes").IOSWebViewProps & import("react-native-webview/lib/WebViewTypes").AndroidWebViewProps & import("react-native-webview/lib/WebViewTypes").WindowsWebViewProps & {
    nativeFeel?: NativeFeelOptions;
} & import("react").RefAttributes<WebView<{}> | null>>;
