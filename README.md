# react-native-webview-native-feel

Make pages inside [`react-native-webview`](https://github.com/react-native-webview/react-native-webview) look like part of the app:

- **Safe-area CSS variables.** `--safe-area-inset-top|right|bottom|left` come from `react-native-safe-area-context`. `env(safe-area-inset-*)` is unreliable in WebViews: Android only forwards it in recent WebView versions, and iOS fills it in late.
- **App color scheme before first paint.** `<html class="dark" data-theme="dark" style="color-scheme: dark">` is set before your page's scripts run, so `next-themes`/Tailwind `dark:` style pages don't flash light.
- **No white flash.** The native WebView and `<html>` get your background color while the page is still loading.
- **Live updates.** Rotation, inset changes and theme toggles are pushed into the open page.

## Install

```sh
npm i github:lumpen-mya/react-native-webview-native-feel
# peer deps: react-native-webview, react-native-safe-area-context
```

## Use

Drop-in component:

```tsx
import { NativeFeelWebView } from 'react-native-webview-native-feel';

<NativeFeelWebView
  source={{ uri: 'https://example.com' }}
  nativeFeel={{
    backgroundColor: { light: '#ffffff', dark: '#101412' },
    edges: ['bottom'], // a native header already pads the top
  }}
/>;
```

Or the hook with your own `<WebView>`:

```tsx
import WebView from 'react-native-webview';
import { useNativeFeelWebView } from 'react-native-webview-native-feel';

const { ref, webViewProps } = useNativeFeelWebView({ colorScheme: appTheme });
<WebView ref={ref} {...webViewProps} source={{ uri }} />;
```

### Options

| option | default | |
|---|---|---|
| `colorScheme` | `useColorScheme()` | Force `'light'` or `'dark'` (e.g. your in-app theme setting). |
| `insets` | `useSafeAreaInsets()` | Override the insets. |
| `edges` | all four | Edges the page should pad itself. Others are sent as `0px` to avoid double padding. |
| `backgroundColor` | — | `string` or `{ light, dark }`. Painted natively and on `<html>`. |
| `themeAttribute` | `'both'` | `'class'`, `'data-theme'` or `'both'`. |
| `cssVarPrefix` | `--safe-area-inset` | Variable name prefix. |

## Web side

```css
.page {
  /* falls back to env() and then 0 when opened in a normal browser */
  padding-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
}
```

```ts
import { getNativeFeel, onNativeFeelChange, isInNativeFeelWebView } from 'react-native-webview-native-feel/web';

isInNativeFeelWebView(); // true inside the app
const off = onNativeFeelChange(({ insets, colorScheme }) => { /* … */ });
```

`next-themes` users: the class is already on `<html>` before hydration. Pass `forcedTheme` from `getNativeFeel()?.colorScheme` if the app should own the theme.

## How it works

`buildInjectionScript()` produces a dependency-free script used as `injectedJavaScriptBeforeContentLoaded`. On Android it can run before `<html>` exists, so it waits with a `MutationObserver`. Later changes go through `injectJavaScript()`. The script never throws into the page.

## Debugging

[rn-agent-devtools](https://github.com/lumpen-mya/rn-agent-devtools) `webview insets` prints what the page actually received: `env()` values, the injected variables and the color-scheme state.

## License

MIT
