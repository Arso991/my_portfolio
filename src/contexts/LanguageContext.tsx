import { createContext } from "react";
import type { Language, TextKey } from "../i18n/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TextKey) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
