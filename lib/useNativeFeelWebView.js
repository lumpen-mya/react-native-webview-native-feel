"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useNativeFeelWebView = useNativeFeelWebView;
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const insets_1 = require("./insets");
const script_1 = require("./script");
const DEFAULT_BG = { light: '#FFFFFF', dark: '#000000' };
const ALL_EDGES = ['top', 'right', 'bottom', 'left'];
const ZERO = { top: 0, right: 0, bottom: 0, left: 0 };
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
function useNativeFeelWebView(options = {}) {
    const { colorScheme, backgroundColor = DEFAULT_BG, edges = ALL_EDGES, insets: fixedInsets, themeAttribute = 'data-theme', darkClass = null, patchMatchMedia = true, cssPrefix = '--rn-safe-area-inset-', } = options;
    const deviceScheme = (0, react_native_1.useColorScheme)();
    const scheme = colorScheme !== null && colorScheme !== void 0 ? colorScheme : (deviceScheme === 'dark' ? 'dark' : 'light');
    const bg = backgroundColor == null ? null : typeof backgroundColor === 'string' ? backgroundColor : backgroundColor[scheme];
    const safe = (0, react_native_safe_area_context_1.useSafeAreaInsets)();
    const frame = (0, react_native_safe_area_context_1.useSafeAreaFrame)();
    const containerRef = (0, react_1.useRef)(null);
    // WebView<{}>: the default generic (undefined) makes its props `never` when used with a ref.
    const ref = (0, react_1.useRef)(null);
    const [rect, setRect] = (0, react_1.useState)(null);
    const measure = (0, react_1.useCallback)(() => {
        var _a;
        // measure() page coords share the root-view origin with safe-area-context.
        // measureInWindow() on Android edge-to-edge is offset by the status bar height.
        (_a = containerRef.current) === null || _a === void 0 ? void 0 : _a.measure((_x, _y, width, height, x, y) => {
            if (width == null || height == null)
                return;
            setRect((prev) => prev && prev.x === x && prev.y === y && prev.width === width && prev.height === height ? prev : { x, y, width, height });
        });
    }, []);
    (0, react_1.useEffect)(measure, [measure, safe.top, safe.bottom, safe.left, safe.right, frame.width, frame.height]);
    const onLayout = (0, react_1.useCallback)((_) => measure(), [measure]);
    const edgeKey = edges.join(',');
    const insets = (0, react_1.useMemo)(() => {
        const base = fixedInsets !== null && fixedInsets !== void 0 ? fixedInsets : (rect ? (0, insets_1.insetsWithin)(safe, frame, rect) : ZERO);
        const out = { ...ZERO };
        for (const e of edgeKey.split(','))
            if (e in out)
                out[e] = Math.max(0, Math.round(base[e] * 100) / 100);
        return out;
    }, [fixedInsets === null || fixedInsets === void 0 ? void 0 : fixedInsets.top, fixedInsets === null || fixedInsets === void 0 ? void 0 : fixedInsets.right, fixedInsets === null || fixedInsets === void 0 ? void 0 : fixedInsets.bottom, fixedInsets === null || fixedInsets === void 0 ? void 0 : fixedInsets.left, rect, safe, frame, edgeKey]);
    const state = (0, react_1.useMemo)(() => ({ insets, colorScheme: scheme, backgroundColor: bg, themeAttribute, darkClass, patchMatchMedia, cssPrefix }), [insets, scheme, bg, themeAttribute, darkClass, patchMatchMedia, cssPrefix]);
    const stateRef = (0, react_1.useRef)(state);
    stateRef.current = state;
    // Push changes (rotation, theme switch, layout move) into the page. Harmless before load:
    // the before-content script already carries the latest state, and onLoadEnd re-applies it.
    const mounted = (0, react_1.useRef)(false);
    (0, react_1.useEffect)(() => {
        var _a;
        if (mounted.current)
            (_a = ref.current) === null || _a === void 0 ? void 0 : _a.injectJavaScript((0, script_1.nativeFeelScript)(state));
        mounted.current = true;
    }, [state]);
    const onLoadEnd = (0, react_1.useCallback)(() => {
        var _a;
        (_a = ref.current) === null || _a === void 0 ? void 0 : _a.injectJavaScript((0, script_1.nativeFeelScript)(stateRef.current));
    }, []);
    const injectsInsets = edgeKey.length > 0;
    const webViewProps = {
        ...(react_native_1.Platform.OS === 'ios' && injectsInsets ? { contentInsetAdjustmentBehavior: 'never', automaticallyAdjustContentInsets: false } : null),
        style: bg ? { backgroundColor: bg } : undefined,
        injectedJavaScriptBeforeContentLoaded: (0, script_1.nativeFeelScript)(state),
        onLoadEnd,
    };
    const containerProps = { ref: containerRef, collapsable: false, onLayout };
    // Wait for the first measurement so the page never starts with wrong insets.
    const ready = fixedInsets != null || rect != null;
    return { ref, containerProps, webViewProps, ready, state };
}
