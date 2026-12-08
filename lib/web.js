"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GLOBAL_KEY = exports.CHANGE_EVENT = void 0;
exports.getNativeFeel = getNativeFeel;
exports.isInNativeFeelWebView = isInNativeFeelWebView;
exports.onNativeFeelChange = onNativeFeelChange;
/**
 * Helpers for the web page running inside the WebView.
 * Import from `react-native-webview-native-feel/web`. No React Native dependency.
 */
const script_1 = require("./script");
Object.defineProperty(exports, "CHANGE_EVENT", { enumerable: true, get: function () { return script_1.CHANGE_EVENT; } });
Object.defineProperty(exports, "GLOBAL_KEY", { enumerable: true, get: function () { return script_1.GLOBAL_KEY; } });
const win = () => (typeof window === 'undefined' ? undefined : window);
/** Current state injected by the app, or `undefined` in a normal browser. */
function getNativeFeel() {
    var _a, _b, _c;
    return (_c = (_b = (_a = win()) === null || _a === void 0 ? void 0 : _a[script_1.GLOBAL_KEY]) === null || _b === void 0 ? void 0 : _b.state) !== null && _c !== void 0 ? _c : undefined;
}
function isInNativeFeelWebView() {
    return getNativeFeel() !== undefined;
}
/** Subscribe to inset/theme updates pushed by the app. Returns an unsubscribe function. */
function onNativeFeelChange(cb) {
    const w = win();
    if (!w)
        return () => { };
    const handler = (e) => cb(e.detail);
    w.addEventListener(script_1.CHANGE_EVENT, handler);
    return () => w.removeEventListener(script_1.CHANGE_EVENT, handler);
}
