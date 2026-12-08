export type Insets = {
    top: number;
    right: number;
    bottom: number;
    left: number;
};
export type Rect = {
    x: number;
    y: number;
    width: number;
    height: number;
};
export type Size = {
    width: number;
    height: number;
};
/**
 * Safe area insets that actually overlap a view at `rect` (window coordinates).
 * A WebView below a native header gets top = 0, one above a tab bar gets bottom = 0.
 */
export declare function insetsWithin(safe: Insets, window: Size, rect: Rect): Insets;
