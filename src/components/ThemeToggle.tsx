import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const themes: ("light" | "dark" | "system")[] = ["dark", "light", "system"];
  const themeIcons = {
    dark: <Moon size={18} />,
    light: <Sun size={18} />,
    system: <Monitor size={18} />,
  };

  const handleCycle = () => {
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  // Get next theme icon
  const currentIndex = themes.indexOf(theme);
  const nextTheme = themes[(currentIndex + 1) % themes.length];

  return (
    <button
      onClick={handleCycle}
      className="p-2 rounded-lg hover:bg-surface transition-colors text-foreground"
      aria-label="Toggle theme"
      title={`Current: ${theme}, Click to switch to ${nextTheme}`}
    >
      {themeIcons[nextTheme]}
    </button>
  );
};
