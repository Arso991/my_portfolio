import { useLanguage } from "../hooks/useLanguage";
import { useTheme } from "../hooks/useTheme";

export function ThemeToggle() {
  const { t } = useLanguage();
  const { isDark, setTheme } = useTheme();

  return (
    <button
      type="button"
      className="theme"
      aria-label={t("darkTheme")}
      aria-pressed={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id="moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="bite" cx="17" cy="8" r="7.4" />
        </mask>
        <circle className="disc" cx="12" cy="12" r="8.5" mask="url(#moon)" />
        <path
          className="rays"
          d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"
        />
      </svg>
    </button>
  );
}
