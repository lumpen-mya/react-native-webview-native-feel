export type Insets = { top: number; right: number; bottom: number; left: number };
export type Rect = { x: number; y: number; width: number; height: number };
export type Size = { width: number; height: number };

const clamp = (v: number, max: number) => Math.round(Math.min(Math.max(v, 0), max) * 100) / 100;

/**
 * Safe area insets that actually overlap a view at `rect` (window coordinates).
 * A WebView below a native header gets top = 0, one above a tab bar gets bottom = 0.
 */
export function insetsWithin(safe: Insets, window: Size, rect: Rect): Insets {
  return {
    top: clamp(safe.top - rect.y, safe.top),
    left: clamp(safe.left - rect.x, safe.left),
    bottom: clamp(safe.bottom - (window.height - (rect.y + rect.height)), safe.bottom),
    right: clamp(safe.right - (window.width - (rect.x + rect.width)), safe.right),
  };
}
