import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AppPreferencesContext = createContext(null);

function getInitialTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getInitialLanguage() {
  const saved = localStorage.getItem("homepage-language");
  return saved === "en" ? "en" : "fr";
}

export function AppPreferencesProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [language, setLanguage] = useState(getInitialLanguage);
  const [themeManuallySet, setThemeManuallySet] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme === "dark" || savedTheme === "light";
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    if (themeManuallySet) return undefined;

    const onChange = (event) => {
      setTheme(event.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, [themeManuallySet]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.remove("theme-light", "theme-dark");
    document.documentElement.classList.add(theme === "dark" ? "theme-dark" : "theme-light");
    document.documentElement.dataset.theme = theme;
    if (themeManuallySet) {
      localStorage.setItem("theme", theme);
    } else {
      localStorage.removeItem("theme");
    }
  }, [theme, themeManuallySet]);

  useEffect(() => {
    localStorage.setItem("homepage-language", language);
  }, [language]);

  const value = useMemo(
    () => ({
      theme,
      language,
      isDark: theme === "dark",
      setTheme: (nextTheme) => {
        setThemeManuallySet(true);
        setTheme(nextTheme);
      },
      setLanguage,
      toggleTheme: () => {
        setThemeManuallySet(true);
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));
      },
      toggleLanguage: () => setLanguage((prev) => (prev === "fr" ? "en" : "fr")),
    }),
    [theme, language]
  );

  return <AppPreferencesContext.Provider value={value}>{children}</AppPreferencesContext.Provider>;
}

export function useAppPreferences() {
  const context = useContext(AppPreferencesContext);
  if (!context) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }
  return context;
}
