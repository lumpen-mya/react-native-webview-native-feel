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

export const DEFAULT_CSS_VAR_PREFIX = "--safe-area-inset";
export const CHANGE_EVENT = "nativefeelchange";
export const GLOBAL_KEY = "__RN_NATIVE_FEEL__";

const EDGES: Edge[] = ["top", "right", "bottom", "left"];

/** Zero out edges the native side already pads, so the web side does not double-pad. */
export function pickEdges(
  insets: Insets,
  edges: readonly Edge[] = EDGES,
): Insets {
  const out: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  for (const e of edges)
    out[e] = Math.max(0, Math.round(insets[e] * 100) / 100);
  return out;
}

function payload(state: NativeFeelState, options: ScriptOptions) {
  return JSON.stringify({
    insets: state.insets,
    colorScheme: state.colorScheme,
    backgroundColor: state.backgroundColor ?? null,
    prefix: options.cssVarPrefix ?? DEFAULT_CSS_VAR_PREFIX,
    attr: options.themeAttribute ?? "both",
  });
}

/**
 * The applier runs inside the WebView. It must be plain ES5-ish JS with no
 * dependencies because it is serialized into a string.
 */
const APPLIER = `function(s){
  var root = document.documentElement;
  var apply = function(root){
    var st = root.style;
    ['top','right','bottom','left'].forEach(function(e){ st.setProperty(s.prefix + '-' + e, s.insets[e] + 'px'); });
    st.colorScheme = s.colorScheme;
    if (s.backgroundColor) st.backgroundColor = s.backgroundColor;
    if (s.attr === 'class' || s.attr === 'both') {
      root.classList.remove(s.colorScheme === 'dark' ? 'light' : 'dark');
      root.classList.add(s.colorScheme);
    }
    if (s.attr === 'data-theme' || s.attr === 'both') root.setAttribute('data-theme', s.colorScheme);
    var state = { insets: s.insets, colorScheme: s.colorScheme, backgroundColor: s.backgroundColor };
    window.${GLOBAL_KEY} = state;
    try { window.dispatchEvent(new CustomEvent('${CHANGE_EVENT}', { detail: state })); } catch (_) {}
  };
  if (root) { apply(root); return; }
  // At document start Android may not have created <html> yet.
  var mo = new MutationObserver(function(){
    if (document.documentElement) { mo.disconnect(); apply(document.documentElement); }
  });
  mo.observe(document, { childList: true });
}`;

/** For `injectedJavaScriptBeforeContentLoaded`: runs before the page's own scripts. */
export function buildInjectionScript(
  state: NativeFeelState,
  options: ScriptOptions = {},
): string {
  return `(function(){try{(${APPLIER})(${payload(state, options)});}catch(e){}})();true;`;
}

/** For `webViewRef.current.injectJavaScript()` when insets or theme change at runtime. */
export const buildUpdateScript = buildInjectionScript;
