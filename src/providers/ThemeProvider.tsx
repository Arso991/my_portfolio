import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { ThemeContext } from "../contexts/ThemeContext";
import { readStored, writeStored } from "../lib/storage";

type Theme = "light" | "dark" | "system";

const DARK_QUERY = "(prefers-color-scheme: dark)";

const followSystem = (onChange: () => void) => {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const readTheme = (): Theme => {
  const saved = readStored("theme");
  return saved === "light" || saved === "dark" ? saved : "system";
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(readTheme);
  const systemDark = useSyncExternalStore(followSystem, () => window.matchMedia(DARK_QUERY).matches);
  const isDark = theme === "dark" || (theme === "system" && systemDark);

  // Layout effect: the class is there before the children read the palette.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.classList.toggle("light", !isDark);
    root.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    writeStored("theme", newTheme);
  };

  return <ThemeContext.Provider value={{ theme, setTheme, isDark }}>{children}</ThemeContext.Provider>;
};
