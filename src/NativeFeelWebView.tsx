import { forwardRef, useImperativeHandle } from "react";
import { StyleSheet } from "react-native";
import WebView, { type WebViewProps } from "react-native-webview";
import {
  useNativeFeelWebView,
  type NativeFeelOptions,
} from "./useNativeFeelWebView";

export type NativeFeelWebViewComponentProps = WebViewProps & {
  nativeFeel?: NativeFeelOptions;
};

/**
 * Drop-in `<WebView>` that injects safe-area CSS variables and the app color
 * scheme. Your own `injectedJavaScriptBeforeContentLoaded` runs after ours.
 */
export const NativeFeelWebView = forwardRef<
  WebView<{}> | null,
  NativeFeelWebViewComponentProps
>(function NativeFeelWebView(
  {
    nativeFeel,
    injectedJavaScriptBeforeContentLoaded,
    style,
    containerStyle,
    ...rest
  },
  forwarded,
) {
  const { ref, webViewProps } = useNativeFeelWebView(nativeFeel);
  useImperativeHandle(forwarded, () => ref.current as WebView<{}>, [ref]);

  return (
    <WebView
      {...rest}
      ref={ref}
      injectedJavaScriptBeforeContentLoaded={
        webViewProps.injectedJavaScriptBeforeContentLoaded +
        (injectedJavaScriptBeforeContentLoaded ?? "")
      }
      style={StyleSheet.flatten([webViewProps.style, style])}
      containerStyle={StyleSheet.flatten([
        webViewProps.containerStyle,
        containerStyle,
      ])}
    />
  );
});
