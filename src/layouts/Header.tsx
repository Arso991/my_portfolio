import { useEffect, useRef, useSyncExternalStore } from "react";
import { Button } from "../components/Button";
import { LanguageToggle } from "../components/LanguageToggle";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import { useLanguage } from "../hooks/useLanguage";

const onScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
};

export function Header({ hideCta }: { hideCta: boolean }) {
  const { t, language } = useLanguage();
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 8);
  const header = useRef<HTMLElement>(null);
  const cta = useRef<HTMLElement>(null);

  // While the button is away, the links slide into the room it leaves.
  useEffect(() => {
    const measure = () => header.current?.style.setProperty("--shift", `${(cta.current?.offsetWidth ?? 0) + 14}px`);
    measure();
    void document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [language]);

  return (
    <header ref={header} className={scrolled ? "scrolled" : undefined}>
      <a className="name" href="#accueil" aria-label={t("homeLabel")}>
        <Logo />
      </a>
      <nav aria-label={t("mainNav")}>
        <a href="#methode">{t("navMethod")}</a>
        <a href="#projets">{t("navProjects")}</a>
      </nav>
      <Button ref={cta} href="#contact" hidden={hideCta}>
        {t("contactCta")}
      </Button>
      <LanguageToggle />
      <ThemeToggle />
    </header>
  );
}
