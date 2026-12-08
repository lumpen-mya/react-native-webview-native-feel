"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CHANGE_EVENT = exports.GLOBAL_KEY = void 0;
exports.nativeFeelScript = nativeFeelScript;
/** Global object installed in the page. */
exports.GLOBAL_KEY = 'RNNativeFeel';
/** `window` event fired with the new state on every update. */
exports.CHANGE_EVENT = 'rnnativefeel';
/* ES5 on purpose: runs in old Android System WebViews too. */
const RUNTIME = `
var w = window;
if (!w.${exports.GLOBAL_KEY}) {
  var cur = null, mqls = {}, origMM = w.matchMedia ? w.matchMedia.bind(w) : null, pending = null;
  var makeMql = function (q, scheme) {
    var ls = [];
    var mql = {
      media: q, onchange: null,
      addListener: function (fn) { ls.push(fn); },
      removeListener: function (fn) { ls = ls.filter(function (x) { return x !== fn; }); },
      addEventListener: function (t, fn) { if (t === 'change') ls.push(fn); },
      removeEventListener: function (t, fn) { if (t === 'change') mql.removeListener(fn); },
      dispatchEvent: function () { return true; },
      _notify: function () {
        var ev = { matches: mql.matches, media: q };
        if (typeof mql.onchange === 'function') mql.onchange(ev);
        ls.slice().forEach(function (fn) { fn.call(mql, ev); });
      }
    };
    Object.defineProperty(mql, 'matches', { get: function () { return cur ? cur.colorScheme === scheme : false; } });
    return mql;
  };
  var applyNow = function () {
    var d = document.documentElement, s = cur;
    if (!d) return false;
    ['top', 'right', 'bottom', 'left'].forEach(function (k) { d.style.setProperty(s.cssPrefix + k, s.insets[k] + 'px'); });
    d.style.setProperty('color-scheme', s.colorScheme);
    if (s.themeAttribute) d.setAttribute(s.themeAttribute, s.colorScheme);
    if (s.darkClass) { if (s.colorScheme === 'dark') d.classList.add(s.darkClass); else d.classList.remove(s.darkClass); }
    var st = document.getElementById('rn-native-feel-bg');
    if (s.backgroundColor) {
      if (!st) { st = document.createElement('style'); st.id = 'rn-native-feel-bg'; d.insertBefore(st, d.firstChild); }
      st.textContent = 'html{background-color:' + s.backgroundColor + '}';
    } else if (st) { st.parentNode.removeChild(st); }
    return true;
  };
  w.${exports.GLOBAL_KEY} = {
    get state() { return cur; },
    apply: function (s) {
      var prev = cur ? cur.colorScheme : null;
      cur = s;
      if (!applyNow() && !pending && w.MutationObserver) {
        pending = new MutationObserver(function () { if (applyNow()) { pending.disconnect(); pending = null; } });
        pending.observe(document, { childList: true });
      }
      if (prev && prev !== s.colorScheme) Object.keys(mqls).forEach(function (k) { mqls[k]._notify(); });
      try { w.dispatchEvent(new CustomEvent('${exports.CHANGE_EVENT}', { detail: s })); } catch (e) {}
    }
  };
  if (origMM) {
    w.matchMedia = function (q) {
      var m = /^\\s*\\(\\s*prefers-color-scheme\\s*:\\s*(dark|light)\\s*\\)\\s*$/i.exec(String(q));
      if (!m || !cur || !cur.patchMatchMedia) return origMM(q);
      var key = m[1].toLowerCase();
      return mqls[key] || (mqls[key] = makeMql(q, key));
    };
  }
}`;
const json = (state) => JSON.stringify(state).replace(/</g, '\\u003c');
/**
 * Installs the page runtime (once) and applies `state`.
 * Use for both `injectedJavaScriptBeforeContentLoaded` and later `injectJavaScript` calls.
 */
function nativeFeelScript(state) {
    return `(function(){${RUNTIME}\nw.${exports.GLOBAL_KEY}.apply(${json(state)});})();true;`;
}
