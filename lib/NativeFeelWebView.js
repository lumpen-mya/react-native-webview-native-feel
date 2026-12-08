"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeFeelWebView = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_native_webview_1 = require("react-native-webview");
const useNativeFeelWebView_1 = require("./useNativeFeelWebView");
// react-native-webview types the class as Component<WebViewProps & undefined>, which collapses to never under strict TS.
const RNWebView = react_native_webview_1.WebView;
/** Drop-in `<WebView>` with safe area CSS variables and the app theme. Your own before-content script runs after ours. */
exports.NativeFeelWebView = (0, react_1.forwardRef)(function NativeFeelWebView({ colorScheme, backgroundColor, edges, insets, themeAttribute, darkClass, patchMatchMedia, cssPrefix, containerStyle, style, injectedJavaScriptBeforeContentLoaded, onLoadEnd, ...rest }, forwarded) {
    const { ref, containerProps, webViewProps, ready } = (0, useNativeFeelWebView_1.useNativeFeelWebView)({
        colorScheme,
        backgroundColor,
        edges,
        insets,
        themeAttribute,
        darkClass,
        patchMatchMedia,
        cssPrefix,
    });
    (0, react_1.useImperativeHandle)(forwarded, () => ref.current);
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { ...containerProps, style: containerStyle !== null && containerStyle !== void 0 ? containerStyle : { flex: 1 }, children: ready && ((0, jsx_runtime_1.jsx)(RNWebView, { ...webViewProps, ...rest, ref: ref, style: [webViewProps.style, style], injectedJavaScriptBeforeContentLoaded: webViewProps.injectedJavaScriptBeforeContentLoaded + (injectedJavaScriptBeforeContentLoaded !== null && injectedJavaScriptBeforeContentLoaded !== void 0 ? injectedJavaScriptBeforeContentLoaded : ''), onLoadEnd: (e) => {
                var _a;
                (_a = webViewProps.onLoadEnd) === null || _a === void 0 ? void 0 : _a.call(webViewProps, e);
                onLoadEnd === null || onLoadEnd === void 0 ? void 0 : onLoadEnd(e);
            } })) }));
});
