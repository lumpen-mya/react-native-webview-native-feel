import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { Platform, useColorScheme, type LayoutChangeEvent, type View, type ViewStyle } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WebView, WebViewProps } from 'react-native-webview';
import { insetsWithin, type Insets, type Rect } from './insets';
import { nativeFeelScript, type ColorScheme, type PageState } from './script';

export type Edge = keyof Insets;
export type BackgroundColor = string | { light: string; dark: string };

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

const DEFAULT_BG = { light: '#FFFFFF', dark: '#000000' };
const ALL_EDGES: readonly Edge[] = ['top', 'right', 'bottom', 'left'];
const ZERO: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

/** Instance type of `View` (a class in older RN types, a host element in newer ones). */
type ViewRef = React.ComponentRef<typeof View>;

export type NativeFeelContainerProps = {
  ref: React.RefObject<ViewRef | null>;
  collapsable: false;
  onLayout: (e: LayoutChangeEvent) => void;
};

export type NativeFeelWebViewProps = Pick<
  WebViewProps,
  'injectedJavaScriptBeforeContentLoaded' | 'onLoadEnd' | 'contentInsetAdjustmentBehavior' | 'automaticallyAdjustContentInsets'
> & { style: ViewStyle | undefined };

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
export function useNativeFeelWebView(options: NativeFeelOptions = {}) {
  const {
    colorScheme,
    backgroundColor = DEFAULT_BG,
    edges = ALL_EDGES,
    insets: fixedInsets,
    themeAttribute = 'data-theme',
    darkClass = null,
    patchMatchMedia = true,
    cssPrefix = '--rn-safe-area-inset-',
  } = options;

  const deviceScheme = useColorScheme();
  const scheme: ColorScheme = colorScheme ?? (deviceScheme === 'dark' ? 'dark' : 'light');
  const bg = backgroundColor == null ? null : typeof backgroundColor === 'string' ? backgroundColor : backgroundColor[scheme];

  const safe = useSafeAreaInsets();
  const frame = useSafeAreaFrame();
  const containerRef = useRef<ViewRef>(null);
  // WebView<{}>: the default generic (undefined) makes its props `never` when used with a ref.
  const ref = useRef<WebView<{}>>(null);
  const [rect, setRect] = useState<Rect | null>(null);

  const measure = useCallback(() => {
    // measure() page coords share the root-view origin with safe-area-context.
    // measureInWindow() on Android edge-to-edge is offset by the status bar height.
    containerRef.current?.measure((_x, _y, width, height, x, y) => {
      if (width == null || height == null) return;
      setRect((prev) =>
        prev && prev.x === x && prev.y === y && prev.width === width && prev.height === height ? prev : { x, y, width, height },
      );
    });
  }, []);
  useEffect(measure, [measure, safe.top, safe.bottom, safe.left, safe.right, frame.width, frame.height]);
  const onLayout = useCallback((_: LayoutChangeEvent) => measure(), [measure]);

  const edgeKey = edges.join(',');
  const insets = useMemo<Insets>(() => {
    const base = fixedInsets ?? (rect ? insetsWithin(safe, frame, rect) : ZERO);
    const out = { ...ZERO };
    for (const e of edgeKey.split(',') as Edge[]) if (e in out) out[e] = Math.max(0, Math.round(base[e] * 100) / 100);
    return out;
  }, [fixedInsets?.top, fixedInsets?.right, fixedInsets?.bottom, fixedInsets?.left, rect, safe, frame, edgeKey]);

  const state = useMemo<PageState>(
    () => ({ insets, colorScheme: scheme, backgroundColor: bg, themeAttribute, darkClass, patchMatchMedia, cssPrefix }),
    [insets, scheme, bg, themeAttribute, darkClass, patchMatchMedia, cssPrefix],
  );
  const stateRef = useRef(state);
  stateRef.current = state;

  // Push changes (rotation, theme switch, layout move) into the page. Harmless before load:
  // the before-content script already carries the latest state, and onLoadEnd re-applies it.
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) ref.current?.injectJavaScript(nativeFeelScript(state));
    mounted.current = true;
  }, [state]);

  const onLoadEnd = useCallback(() => {
    ref.current?.injectJavaScript(nativeFeelScript(stateRef.current));
  }, []);

  const injectsInsets = edgeKey.length > 0;
  const webViewProps: NativeFeelWebViewProps = {
    ...(Platform.OS === 'ios' && injectsInsets ? { contentInsetAdjustmentBehavior: 'never' as const, automaticallyAdjustContentInsets: false } : null),
    style: bg ? { backgroundColor: bg } : undefined,
    injectedJavaScriptBeforeContentLoaded: nativeFeelScript(state),
    onLoadEnd,
  };
  const containerProps: NativeFeelContainerProps = { ref: containerRef, collapsable: false, onLayout };

  // Wait for the first measurement so the page never starts with wrong insets.
  const ready = fixedInsets != null || rect != null;

  return { ref, containerProps, webViewProps, ready, state };
}
