import { AppPreferencesProvider, useAppPreferences } from "./AppPreferencesContext";

export const THEME_LIGHT = "theme-light";
export const THEME_DARK = "theme-dark";

export function ThemeProvider({ children }) {
  return <AppPreferencesProvider>{children}</AppPreferencesProvider>;
}

export function useTheme() {
  const { isDark, theme, toggleTheme, setTheme } = useAppPreferences();

  return {
    isDark,
    themeClass: isDark ? THEME_DARK : THEME_LIGHT,
    theme: isDark ? THEME_DARK : THEME_LIGHT,
    rawTheme: theme,
    toggleTheme,
    setTheme: (nextTheme) => setTheme(nextTheme === THEME_DARK ? "dark" : "light"),
  };
}
