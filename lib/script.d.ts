export type Edge = "top" | "right" | "bottom" | "left";
export type Insets = {
    top: number;
    right: number;
    bottom: number;
    left: number;
};
export type ColorScheme = "light" | "dark";
export type ThemeAttribute = "class" | "data-theme" | "both";
export type NativeFeelState = {
    insets: Insets;
    colorScheme: ColorScheme;
    /** Page background painted before the web app renders (prevents white flash). */
    backgroundColor?: string;
};
export type ScriptOptions = {
    /** CSS custom property prefix. Default: `--safe-area-inset` → `--safe-area-inset-top` … */
    cssVarPrefix?: string;
    /** How the color scheme is exposed on `<html>`. Default: `both`. */
    themeAttribute?: ThemeAttribute;
};
export declare const DEFAULT_CSS_VAR_PREFIX = "--safe-area-inset";
export declare const CHANGE_EVENT = "nativefeelchange";
export declare const GLOBAL_KEY = "__RN_NATIVE_FEEL__";
/** Zero out edges the native side already pads, so the web side does not double-pad. */
export declare function pickEdges(insets: Insets, edges?: readonly Edge[]): Insets;
/** For `injectedJavaScriptBeforeContentLoaded`: runs before the page's own scripts. */
export declare function buildInjectionScript(state: NativeFeelState, options?: ScriptOptions): string;
/** For `webViewRef.current.injectJavaScript()` when insets or theme change at runtime. */
export declare const buildUpdateScript: typeof buildInjectionScript;
