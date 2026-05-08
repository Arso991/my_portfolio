import { useEffect, useState } from "react";
import { ThemeContext } from "../contexts/ThemeContext";

type Theme = "light" | "dark" | "system";

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme") as Theme | null;
    return saved || "system";
  });

  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const updateTheme = () => {
      let resolvedTheme = theme;

      if (theme === "system") {
        resolvedTheme = window.matchMedia("(prefers-color-scheme: dark)")
          .matches
          ? "dark"
          : "light";
      }

      setIsDark(resolvedTheme === "dark");

      // Remove all theme classes first
      document.documentElement.classList.remove("dark", "light");

      // Add the appropriate class
      if (resolvedTheme === "light") {
        document.documentElement.classList.add("light");
      } else {
        document.documentElement.classList.add("dark");
      }

      document.documentElement.setAttribute("data-theme", resolvedTheme);
    };

    updateTheme();

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => updateTheme();
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};
