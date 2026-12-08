import React, { forwardRef, useImperativeHandle } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { WebView, type WebViewProps } from 'react-native-webview';
import { useNativeFeelWebView, type NativeFeelOptions } from './useNativeFeelWebView';

export type NativeFeelWebViewComponentProps = WebViewProps &
  NativeFeelOptions & {
    /** Style of the wrapping View used to measure where the WebView sits. Default `{ flex: 1 }`. */
    containerStyle?: StyleProp<ViewStyle>;
  };

// react-native-webview types the class as Component<WebViewProps & undefined>, which collapses to never under strict TS.
const RNWebView = WebView as unknown as React.ComponentType<WebViewProps & React.RefAttributes<WebView<{}>>>;

/** Drop-in `<WebView>` with safe area CSS variables and the app theme. Your own before-content script runs after ours. */
export const NativeFeelWebView = forwardRef<WebView<{}>, NativeFeelWebViewComponentProps>(function NativeFeelWebView(
  {
    colorScheme,
    backgroundColor,
    edges,
    insets,
    themeAttribute,
    darkClass,
    patchMatchMedia,
    cssPrefix,
    containerStyle,
    style,
    injectedJavaScriptBeforeContentLoaded,
    onLoadEnd,
    ...rest
  },
  forwarded,
) {
  const { ref, containerProps, webViewProps, ready } = useNativeFeelWebView({
    colorScheme,
    backgroundColor,
    edges,
    insets,
    themeAttribute,
    darkClass,
    patchMatchMedia,
    cssPrefix,
  });
  useImperativeHandle(forwarded, () => ref.current as WebView<{}>);

  return (
    <View {...containerProps} style={containerStyle ?? { flex: 1 }}>
      {ready && (
        <RNWebView
          {...webViewProps}
          {...rest}
          ref={ref}
          style={[webViewProps.style, style]}
          injectedJavaScriptBeforeContentLoaded={webViewProps.injectedJavaScriptBeforeContentLoaded + (injectedJavaScriptBeforeContentLoaded ?? '')}
          onLoadEnd={(e) => {
            webViewProps.onLoadEnd?.(e);
            onLoadEnd?.(e);
          }}
        />
      )}
    </View>
  );
});
