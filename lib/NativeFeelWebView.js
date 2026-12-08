import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef, useImperativeHandle } from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";
import { useNativeFeelWebView, } from "./useNativeFeelWebView";
/**
 * Drop-in `<WebView>` that injects safe-area CSS variables and the app color
 * scheme. Your own `injectedJavaScriptBeforeContentLoaded` runs after ours.
 */
export const NativeFeelWebView = forwardRef(function NativeFeelWebView({ nativeFeel, injectedJavaScriptBeforeContentLoaded, style, containerStyle, ...rest }, forwarded) {
    const { ref, webViewProps } = useNativeFeelWebView(nativeFeel);
    useImperativeHandle(forwarded, () => ref.current, [ref]);
    return (_jsx(WebView, { ...rest, ref: ref, injectedJavaScriptBeforeContentLoaded: webViewProps.injectedJavaScriptBeforeContentLoaded +
            (injectedJavaScriptBeforeContentLoaded ?? ""), style: StyleSheet.flatten([webViewProps.style, style]), containerStyle: StyleSheet.flatten([
            webViewProps.containerStyle,
            containerStyle,
        ]) }));
});
