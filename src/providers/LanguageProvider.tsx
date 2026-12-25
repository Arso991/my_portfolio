import { useLayoutEffect, useState } from "react";
import { LanguageContext } from "../contexts/LanguageContext";
import { translations, type Language, type TextKey } from "../i18n/translations";
import { readStored, writeStored } from "../lib/storage";

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() =>
    readStored("language") === "en" ? "en" : "fr",
  );

  const t = (key: TextKey) => translations[language][key];

  // Layout effect: the 3D scene reads the language from <html lang> just after.
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = translations[language].documentTitle;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    writeStored("language", lang);
  };

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
};
