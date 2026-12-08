import type { Insets } from './insets';
export type ColorScheme = 'light' | 'dark';
/** Global object installed in the page. */
export declare const GLOBAL_KEY = "RNNativeFeel";
/** `window` event fired with the new state on every update. */
export declare const CHANGE_EVENT = "rnnativefeel";
export type PageState = {
    insets: Insets;
    colorScheme: ColorScheme;
    /** Painted on <html> with the lowest priority, so the page's own CSS wins once loaded. */
    backgroundColor: string | null;
    /** Attribute set on <html> to the color scheme, e.g. data-theme="dark". */
    themeAttribute: string | null;
    /** Class toggled on <html> in dark mode, e.g. "dark" for Tailwind. */
    darkClass: string | null;
    /** Make matchMedia('(prefers-color-scheme: dark)') follow the app instead of the OS. */
    patchMatchMedia: boolean;
    /** CSS variable prefix. Variables are `${prefix}top|right|bottom|left`. */
    cssPrefix: string;
};
/**
 * Installs the page runtime (once) and applies `state`.
 * Use for both `injectedJavaScriptBeforeContentLoaded` and later `injectJavaScript` calls.
 */
export declare function nativeFeelScript(state: PageState): string;
