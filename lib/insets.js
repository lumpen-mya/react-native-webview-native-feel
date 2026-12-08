"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.insetsWithin = insetsWithin;
const clamp = (v, max) => Math.round(Math.min(Math.max(v, 0), max) * 100) / 100;
/**
 * Safe area insets that actually overlap a view at `rect` (window coordinates).
 * A WebView below a native header gets top = 0, one above a tab bar gets bottom = 0.
 */
function insetsWithin(safe, window, rect) {
    return {
        top: clamp(safe.top - rect.y, safe.top),
        left: clamp(safe.left - rect.x, safe.left),
        bottom: clamp(safe.bottom - (window.height - (rect.y + rect.height)), safe.bottom),
        right: clamp(safe.right - (window.width - (rect.x + rect.width)), safe.right),
    };
}
