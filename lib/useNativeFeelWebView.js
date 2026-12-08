import { useEffect, useMemo, useRef } from "react";
import { useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { buildInjectionScript, buildUpdateScript, pickEdges, } from "./script";
function resolveBg(bg, scheme) {
    if (!bg)
        return undefined;
    return typeof bg === "string" ? bg : bg[scheme];
}
/**
 * Returns a ref and props to spread on `<WebView>` so the page gets safe-area
 * CSS variables and the app's color scheme before its first paint, and keeps
 * them in sync afterwards.
 */
export function useNativeFeelWebView(options = {}) {
    const deviceScheme = useColorScheme();
    const deviceInsets = useSafeAreaInsets();
    const ref = useRef(null);
    const colorScheme = options.colorScheme ?? (deviceScheme === "dark" ? "dark" : "light");
    const raw = options.insets ?? deviceInsets;
    const { top, right, bottom, left } = pickEdges(raw, options.edges);
    const backgroundColor = resolveBg(options.backgroundColor, colorScheme);
    const { cssVarPrefix, themeAttribute } = options;
    const state = useMemo(() => ({
        insets: { top, right, bottom, left },
        colorScheme,
        backgroundColor,
    }), [top, right, bottom, left, colorScheme, backgroundColor]);
    const scriptOptions = useMemo(() => ({ cssVarPrefix, themeAttribute }), [cssVarPrefix, themeAttribute]);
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
    const webViewProps = useMemo(() => {
        // WKWebView and Android WebView are white until the page paints.
        const bg = backgroundColor
            ? { backgroundColor }
            : undefined;
        return {
            injectedJavaScriptBeforeContentLoaded: buildInjectionScript(state, scriptOptions),
            style: bg,
            containerStyle: bg,
        };
    }, [state, scriptOptions, backgroundColor]);
    return { ref, webViewProps, state };
}
