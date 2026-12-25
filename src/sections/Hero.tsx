import type { Ref } from "react";
import { Button } from "../components/Button";
import { ModelSlot, type SceneState } from "../components/ModelSlot";
import type { ProjectId } from "../data/projects";
import { useLanguage } from "../hooks/useLanguage";

interface HeroProps {
  slotRef: Ref<HTMLDivElement>;
  ctaRef: Ref<HTMLElement>;
  project: ProjectId;
  state: SceneState;
}

export function Hero({ slotRef, ctaRef, project, state }: HeroProps) {
  const { t } = useLanguage();

  return (
    <section id="accueil" className="hero">
      <div className="text">
        <h1>{t("heroTitle")}</h1>
        <p>{t("heroText")}</p>
        <div className="go">
          <Button ref={ctaRef} href="#contact">
            {t("contactCta")}
          </Button>
          <a className="link" href="#projets">
            {t("heroProjects")}
          </a>
        </div>
      </div>
      <ModelSlot ref={slotRef} label={t("heroModel")} project={project} state={state} />
    </section>
  );
}
