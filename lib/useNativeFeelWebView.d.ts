import type React from 'react';
import { type LayoutChangeEvent, type View, type ViewStyle } from 'react-native';
import type { WebView, WebViewProps } from 'react-native-webview';
import { type Insets } from './insets';
import { type ColorScheme, type PageState } from './script';
export type Edge = keyof Insets;
export type BackgroundColor = string | {
    light: string;
    dark: string;
};
export type NativeFeelOptions = {
    /** Theme pushed into the page. Default: the device scheme from `useColorScheme()`. */
    colorScheme?: ColorScheme | null;
    /** Shown before the page paints (native view + <html>). Default `{ light: '#FFFFFF', dark: '#000000' }`. `null` to skip. */
    backgroundColor?: BackgroundColor | null;
    /** Edges whose insets are injected. Default all four. `[]` injects zeros. */
    edges?: readonly Edge[];
    /**
     * Fixed insets instead of measuring where the WebView sits. Skips the one-frame measurement.
     * Default: safe area insets overlapping the WebView's actual position.
     */
    insets?: Insets;
    /** Attribute on <html> set to "light"/"dark". Default `'data-theme'`. `null` to skip. */
    themeAttribute?: string | null;
    /** Class toggled on <html> in dark mode (e.g. `'dark'` for Tailwind). Default none. */
    darkClass?: string | null;
    /** Make `matchMedia('(prefers-color-scheme: dark)')` follow the app. Default true. */
    patchMatchMedia?: boolean;
    /** CSS variable prefix. Default `'--rn-safe-area-inset-'`. */
    cssPrefix?: string;
};
/** Instance type of `View` (a class in older RN types, a host element in newer ones). */
type ViewRef = React.ComponentRef<typeof View>;
export type NativeFeelContainerProps = {
    ref: React.RefObject<ViewRef | null>;
    collapsable: false;
    onLayout: (e: LayoutChangeEvent) => void;
};
export type NativeFeelWebViewProps = Pick<WebViewProps, 'injectedJavaScriptBeforeContentLoaded' | 'onLoadEnd' | 'contentInsetAdjustmentBehavior' | 'automaticallyAdjustContentInsets'> & {
    style: ViewStyle | undefined;
};
/**
 * For your own `<WebView>`:
 *
 *   const { ref, containerProps, webViewProps, ready } = useNativeFeelWebView();
 *   <View style={{ flex: 1 }} {...containerProps}>
 *     {ready && <WebView ref={ref} {...webViewProps} source={...} />}
 *   </View>
 *
 * The wrapping View is measured to know which safe area insets overlap the WebView.
 * If you pass your own `onLoadEnd`, call `webViewProps.onLoadEnd` from it too.
 */
export declare function useNativeFeelWebView(options?: NativeFeelOptions): {
    ref: React.RefObject<WebView<{}> | null>;
    containerProps: NativeFeelContainerProps;
    webViewProps: NativeFeelWebViewProps;
    ready: boolean;
    state: PageState;
};
export {};
