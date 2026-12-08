import React from 'react';
export const Platform = { OS: 'ios' as 'ios' | 'android' };
export const View = React.forwardRef((props: any, ref) => React.createElement('View', { ...props, ref }, props.children));
export let mockScheme: 'light' | 'dark' | null = 'light';
export const setMockScheme = (s: typeof mockScheme) => (mockScheme = s);
export const useColorScheme = () => mockScheme;
