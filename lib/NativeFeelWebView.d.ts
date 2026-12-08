import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { WebView, type WebViewProps } from 'react-native-webview';
import { type NativeFeelOptions } from './useNativeFeelWebView';
export type NativeFeelWebViewComponentProps = WebViewProps & NativeFeelOptions & {
    /** Style of the wrapping View used to measure where the WebView sits. Default `{ flex: 1 }`. */
    containerStyle?: StyleProp<ViewStyle>;
};
/** Drop-in `<WebView>` with safe area CSS variables and the app theme. Your own before-content script runs after ours. */
export declare const NativeFeelWebView: React.ForwardRefExoticComponent<import("react-native-webview/lib/WebViewTypes").IOSWebViewProps & import("react-native-webview/lib/WebViewTypes").AndroidWebViewProps & import("react-native-webview/lib/WebViewTypes").WindowsWebViewProps & NativeFeelOptions & {
    /** Style of the wrapping View used to measure where the WebView sits. Default `{ flex: 1 }`. */
    containerStyle?: StyleProp<ViewStyle>;
} & React.RefAttributes<WebView<{}>>>;
