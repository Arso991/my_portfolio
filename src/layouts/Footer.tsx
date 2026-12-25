import { LanguageToggle } from "../components/LanguageToggle";
import { useLanguage } from "../hooks/useLanguage";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer>
      <span>{t("footer")}</span>
      <LanguageToggle />
      <span>{new Date().getFullYear()}</span>
    </footer>
  );
}
