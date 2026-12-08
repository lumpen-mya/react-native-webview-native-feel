import { useEffect, useMemo, useRef } from "react";
import { useColorScheme, type StyleProp, type ViewStyle } from "react-native";
import type WebView from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  buildInjectionScript,
  buildUpdateScript,
  pickEdges,
  type ColorScheme,
  type Edge,
  type Insets,
  type ScriptOptions,
} from "./script";

export type BackgroundColor = string | { light: string; dark: string };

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

function resolveBg(bg: BackgroundColor | undefined, scheme: ColorScheme) {
  if (!bg) return undefined;
  return typeof bg === "string" ? bg : bg[scheme];
}

/**
 * Returns a ref and props to spread on `<WebView>` so the page gets safe-area
 * CSS variables and the app's color scheme before its first paint, and keeps
 * them in sync afterwards.
 */
export function useNativeFeelWebView(options: NativeFeelOptions = {}) {
  const deviceScheme = useColorScheme();
  const deviceInsets = useSafeAreaInsets();
  const ref = useRef<WebView<{}>>(null);

  const colorScheme: ColorScheme =
    options.colorScheme ?? (deviceScheme === "dark" ? "dark" : "light");
  const raw = options.insets ?? deviceInsets;
  const { top, right, bottom, left } = pickEdges(raw, options.edges);
  const backgroundColor = resolveBg(options.backgroundColor, colorScheme);
  const { cssVarPrefix, themeAttribute } = options;

  const state = useMemo(
    () => ({
      insets: { top, right, bottom, left },
      colorScheme,
      backgroundColor,
    }),
    [top, right, bottom, left, colorScheme, backgroundColor],
  );
  const scriptOptions = useMemo(
    () => ({ cssVarPrefix, themeAttribute }),
    [cssVarPrefix, themeAttribute],
  );

  // The first value goes in via injectedJavaScriptBeforeContentLoaded; later
  // changes (rotation, theme toggle) are pushed into the live page.
  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    ref.current?.injectJavaScript(buildUpdateScript(state, scriptOptions));
  }, [state, scriptOptions]);

  const webViewProps: NativeFeelWebViewProps = useMemo(() => {
    // WKWebView and Android WebView are white until the page paints.
    const bg: ViewStyle | undefined = backgroundColor
      ? { backgroundColor }
      : undefined;
    return {
      injectedJavaScriptBeforeContentLoaded: buildInjectionScript(
        state,
        scriptOptions,
      ),
      style: bg,
      containerStyle: bg,
    };
  }, [state, scriptOptions, backgroundColor]);

  return { ref, webViewProps, state };
}
