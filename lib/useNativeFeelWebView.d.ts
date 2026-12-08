import { type StyleProp, type ViewStyle } from "react-native";
import type WebView from "react-native-webview";
import { type ColorScheme, type Edge, type Insets, type ScriptOptions } from "./script";
export type BackgroundColor = string | {
    light: string;
    dark: string;
};
export type NativeFeelOptions = ScriptOptions & {
    /** Force a scheme. Default: the device scheme from `useColorScheme()`. */
    colorScheme?: ColorScheme | null;
    /** Override insets. Default: `useSafeAreaInsets()`. */
    insets?: Insets;
    /**
     * Edges the web page should pad itself. Leave out edges your native layout
     * already pads (e.g. a native header covers `top`). Default: all four.
     */
    edges?: readonly Edge[];
    /** Painted on the native WebView and on `<html>` before first paint. */
    backgroundColor?: BackgroundColor;
};
export type NativeFeelWebViewProps = {
    injectedJavaScriptBeforeContentLoaded: string;
    style: StyleProp<ViewStyle>;
    containerStyle: StyleProp<ViewStyle>;
};
/**
 * Returns a ref and props to spread on `<WebView>` so the page gets safe-area
 * CSS variables and the app's color scheme before its first paint, and keeps
 * them in sync afterwards.
 */
export declare function useNativeFeelWebView(options?: NativeFeelOptions): {
    ref: import("react").RefObject<WebView<{}> | null>;
    webViewProps: NativeFeelWebViewProps;
    state: {
        insets: {
            top: number;
            right: number;
            bottom: number;
            left: number;
        };
        colorScheme: ColorScheme;
        backgroundColor: string | undefined;
    };
};
