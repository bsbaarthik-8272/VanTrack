import { createContext, createElement, type PropsWithChildren, useMemo } from 'react';

import { darkTheme } from './dark';
import { lightTheme } from './light';
import type { Theme } from './types';

export type ThemeMode = 'light' | 'dark';

export type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
};

export const ThemeContext = createContext<ThemeContextValue>({
  theme: lightTheme,
  mode: 'light',
});

export type ThemeProviderProps = PropsWithChildren<{
  mode?: ThemeMode;
}>;

export const ThemeProvider = ({ children, mode = 'light' }: ThemeProviderProps) => {
  const theme = mode === 'dark' ? darkTheme : lightTheme;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode,
    }),
    [mode, theme],
  );

  return createElement(ThemeContext.Provider, { value }, children);
};
