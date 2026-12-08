import React, { useImperativeHandle } from 'react';
export const injected: string[] = [];
export const WebView = React.forwardRef((props: any, ref) => {
  useImperativeHandle(ref, () => ({ injectJavaScript: (s: string) => injected.push(s) }));
  return React.createElement('WebView', props);
});
