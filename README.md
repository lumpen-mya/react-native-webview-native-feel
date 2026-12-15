# react-native-webview-native-feel

**Make `react-native-webview` pages feel native: correct safe area insets, the app's light/dark theme before first paint, and no white flash. Expo or bare, iOS and Android.**

```tsx
import { NativeFeelWebView } from 'react-native-webview-native-feel';

<NativeFeelWebView source={{ uri: 'https://example.com' }} />
```

```css
/* in your web page */
header { padding-top: var(--rn-safe-area-inset-top, env(safe-area-inset-top, 0px)); }
footer { padding-bottom: var(--rn-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)); }
html[data-theme='dark'] body { background: #121212; color: #eee; }
```

## When to use

Reach for this package when the task sounds like:

- "`env(safe-area-inset-top)` is 0 inside my WebView" / "the web page's header goes under the notch"
- "The WebView page doesn't follow the app's dark mode" / "sync the app theme into the web page"
- "White flash when the WebView loads in dark mode"
- "Make the web page inside the app look and feel like a native screen" (hybrid app, embedded web view)
- "Pass the safe area insets to the page as CSS variables"

Not for: loading or caching web content, or bridging arbitrary messages between the app and the page.

```sh
npm install react-native-webview-native-feel react-native-webview react-native-safe-area-context
```

For coding agents (Claude Code, Codex, Cursor, …), install the agent skill so the agent knows when and how to use it:

```sh
npx skills add lumpen-mya/react-native-webview-native-feel
```

## Why

| Problem | What this does |
| --- | --- |
| `env(safe-area-inset-*)` is `0` in Android WebView before Chromium M144, and arrives late on iOS | Injects `--rn-safe-area-inset-top/right/bottom/left` **before the page loads**, on every WebView version |
| `env()` reports the whole screen's insets even when the WebView sits below a native header or above a tab bar | Insets are computed for **where the WebView actually is** — below a header, top is `0` |
| The page doesn't know the app's theme (the app may differ from the OS setting) | Sets `<html data-theme="dark">`, `color-scheme`, optional `dark` class, and makes `matchMedia('(prefers-color-scheme: dark)')` follow the app — **before first paint** |
| White flash while the page loads in dark mode | Paints the native view and `<html>` with the theme background until the page's own CSS takes over |
| Rotation, theme switch, layout change | Pushed into the loaded page live, with a `rnnativefeel` event |

Pure JavaScript on top of `react-native-webview` and `react-native-safe-area-context`. Works in Expo Go.

## Install

```sh
npm install react-native-webview-native-feel react-native-webview react-native-safe-area-context
# or
npx expo install react-native-webview-native-feel react-native-webview react-native-safe-area-context
```

Your app must be inside a `SafeAreaProvider` (Expo Router and React Navigation already provide one).

## Usage

`NativeFeelWebView` takes every `WebView` prop plus:

| Prop | Default | |
| --- | --- | --- |
| `colorScheme` | device (`useColorScheme()`) | `'light' \| 'dark'` pushed into the page |
| `backgroundColor` | `{ light: '#FFFFFF', dark: '#000000' }` | Shown before the page paints. String, `{ light, dark }` or `null` |
| `edges` | all four | Edges whose insets are injected, e.g. `['bottom']`. `[]` injects zeros |
| `insets` | measured | Fixed insets instead of measuring the WebView position |
| `themeAttribute` | `'data-theme'` | Attribute set on `<html>`. `null` to skip |
| `darkClass` | none | Class toggled on `<html>` in dark mode (`'dark'` for Tailwind `darkMode: 'class'`) |
| `patchMatchMedia` | `true` | `matchMedia('(prefers-color-scheme: …)')` follows the app |
| `cssPrefix` | `'--rn-safe-area-inset-'` | CSS variable prefix |
| `containerStyle` | `{ flex: 1 }` | Style of the wrapping `View` used to measure the WebView position |

`ref` is the regular `WebView` ref. Your own `injectedJavaScriptBeforeContentLoaded`, `onLoadStart` and `onLoadEnd` still run.

### App theme different from the OS

```tsx
const { theme } = useMyTheme(); // 'light' | 'dark'
<NativeFeelWebView source={{ uri }} colorScheme={theme} backgroundColor={{ light: '#fff', dark: '#121212' }} />
```

### Tailwind

```tsx
<NativeFeelWebView source={{ uri }} darkClass="dark" />
```

### Full-screen WebView (draws under the status bar)

Nothing special: the WebView gets the full insets. With a native header above it, top becomes `0` automatically.

### In the page

```js
// current values
window.RNNativeFeel?.state; // { insets: {top,right,bottom,left}, colorScheme, ... }

// changes (theme switch, rotation, layout)
window.addEventListener('rnnativefeel', (e) => console.log(e.detail.colorScheme, e.detail.insets));
```

CSS: prefer `var(--rn-safe-area-inset-top, env(safe-area-inset-top, 0px))` so the same page also works in a normal browser.

### With your own `<WebView>` (hook)

```tsx
import { WebView } from 'react-native-webview';
import { useNativeFeelWebView } from 'react-native-webview-native-feel';

function MyWebView({ uri }: { uri: string }) {
  const { ref, containerProps, webViewProps, ready } = useNativeFeelWebView({ colorScheme: appTheme });
  return (
    <View style={{ flex: 1 }} {...containerProps}>
      {ready && <WebView ref={ref} {...webViewProps} source={{ uri }} />}
    </View>
  );
}
```

The wrapping `View` is measured to know which insets overlap the WebView. If you pass your own `onLoadEnd`, call `webViewProps.onLoadEnd` from it too.

### Web side helpers

```ts
import { getNativeFeel, isInNativeFeelWebView, onNativeFeelChange } from 'react-native-webview-native-feel/web';

if (isInNativeFeelWebView()) {
  const { insets, colorScheme } = getNativeFeel()!;
}
const off = onNativeFeelChange((state) => applyTheme(state.colorScheme));
```

No React Native dependency; safe to bundle into the web app.

### Without the component

```ts
import { nativeFeelScript } from 'react-native-webview-native-feel';
const js = nativeFeelScript({
  insets: { top: 0, right: 0, bottom: 34, left: 0 },
  colorScheme: 'dark',
  backgroundColor: '#121212',
  themeAttribute: 'data-theme',
  darkClass: null,
  patchMatchMedia: true,
  cssPrefix: '--rn-safe-area-inset-',
});
// use as injectedJavaScriptBeforeContentLoaded and with webViewRef.current.injectJavaScript(js)
```

## Notes

- CSS `@media (prefers-color-scheme: dark)` cannot be changed from JavaScript and still follows the OS. Use `data-theme` / `.dark` / `color-scheme` (all set by this library) when the app theme can differ from the OS.
- On iOS, `contentInsetAdjustmentBehavior="never"` is set so WKWebView doesn't add the insets a second time. Override it if you need.
- The WebView renders after its position is measured (one frame), so the first paint already has correct insets.
- The runtime is ES5 and runs in old Android System WebViews.

## Related

- [`react-native-safe-area-colors`](https://github.com/lumpen-mya/react-native-safe-area-colors): color the status bar area and bottom safe area per screen.

## Changelog

- **0.2.0** — Insets computed for where the WebView actually sits; iOS `contentInsetAdjustmentBehavior="never"`; `matchMedia` follows the app; background no longer overrides the page's `html` background. Breaking: options are flat props (no `nativeFeel={{}}`), CSS variables are `--rn-safe-area-inset-*`, `themeAttribute` is an attribute name and the class is opt-in via `darkClass`, page global is `window.RNNativeFeel` and the event is `rnnativefeel`.
- **0.1.0** — Initial release.

## License

MIT
