---
name: react-native-webview-native-feel
description: Make react-native-webview pages feel native in React Native (Expo or bare, iOS and Android). Injects safe area insets as CSS variables computed for where the WebView actually sits, syncs the app's light/dark theme into the page before first paint, and removes the white flash. Use when env(safe-area-inset-*) is 0 or wrong inside a WebView, a web page's header goes under the notch, a WebView page does not follow the app's dark mode, prefers-color-scheme in a WebView should follow the app theme, the WebView flashes white in dark mode, or when building a hybrid app whose web screens should look native.
---

# react-native-webview-native-feel

## Install

```sh
npm install react-native-webview-native-feel react-native-webview react-native-safe-area-context
```

A `SafeAreaProvider` must be above it (Expo Router and React Navigation provide one).

## App side

Replace `<WebView>` with `<NativeFeelWebView>`; it accepts every WebView prop and its ref is the normal WebView ref.

```tsx
import { NativeFeelWebView } from 'react-native-webview-native-feel';

<NativeFeelWebView source={{ uri: 'https://example.com' }} />
```

- App theme different from the OS: pass `colorScheme={theme}`.
- Limit injected edges with `edges={['bottom']}`; fix values with `insets={...}`.
- Insets are relative to the WebView: 0 at the top when it sits below a native header.

With your own `<WebView>`:

```tsx
import { useNativeFeelWebView } from 'react-native-webview-native-feel';

const { ref, containerProps, webViewProps, ready } = useNativeFeelWebView({ colorScheme: theme });
<View style={{ flex: 1 }} {...containerProps}>
  {ready && <WebView ref={ref} {...webViewProps} source={{ uri }} />}
</View>
```

## Web page side

```css
header { padding-top: var(--rn-safe-area-inset-top, env(safe-area-inset-top, 0px)); }
footer { padding-bottom: var(--rn-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)); }
html[data-theme='dark'] body { background: #121212; color: #eee; }
```

```ts
import { getNativeFeel, onNativeFeelChange } from 'react-native-webview-native-feel/web';
```

Or without imports: `window.RNNativeFeel.state` and the `rnnativefeel` event.

## Rules

- CSS `@media (prefers-color-scheme)` still follows the OS; style app-controlled themes with `html[data-theme]`, or pass `darkClass="dark"` for Tailwind `darkMode: 'class'`. JS `matchMedia` is patched to follow the app.
- On iOS `contentInsetAdjustmentBehavior` defaults to `"never"`.
- For the native status bar / bottom inset colors around the WebView, use `react-native-safe-area-colors`.

Docs: https://github.com/lumpen-mya/react-native-webview-native-feel#readme
