import { useLanguage } from "../hooks/useLanguage";

/** Offers the other language, written in that language. */
export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const other = language === "fr" ? "en" : "fr";

  return (
    <button
      type="button"
      className="language"
      lang={other}
      aria-label={other === "en" ? "EN, English" : "FR, français"}
      onClick={() => setLanguage(other)}
    >
      {other.toUpperCase()}
    </button>
  );
}
