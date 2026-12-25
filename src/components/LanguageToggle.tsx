import { useLanguage } from "../hooks/useLanguage";

export const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();

  const handleToggle = () => {
    setLanguage(language === "fr" ? "en" : "fr");
  };

  return (
    <button
      onClick={handleToggle}
      className={`relative inline-flex items-center h-8 w-16 rounded-full border border-border transition-colors ${
        language === "fr" ? "bg-surface" : "bg-surface"
      }`}
      aria-label="Toggle language"
      title={language === "fr" ? "Switch to English" : "Passer au français"}
    >
      {/* Slider circle */}
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-primary transition-transform ${
          language === "fr" ? "translate-x-1" : "translate-x-9"
        }`}
      />

      {/* Language labels */}
      <span className="absolute left-2 text-xs font-bold text-white pointer-events-none">
        🇫🇷
      </span>
      <span className="absolute right-2 text-xs font-bold text-white pointer-events-none">
        🇬🇧
      </span>
    </button>
  );
};
