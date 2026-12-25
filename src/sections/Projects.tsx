import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import { ModelSlot, type SceneState } from "../components/ModelSlot";
import { PROJECTS, projectFile, type ProjectId, type View } from "../data/projects";
import { useLanguage } from "../hooks/useLanguage";
import type { TextKey } from "../i18n/translations";
import { prefersReducedMotion } from "../lib/motion";

const VIEWS: [view: View, label: TextKey][] = [
  ["desktop", "viewDesktop"],
  ["phone", "viewPhone"],
  ["exploded", "viewExploded"],
];

interface ProjectsProps {
  sectionRef: Ref<HTMLElement>;
  slotRef: Ref<HTMLDivElement>;
  state: SceneState;
  project: ProjectId;
  onProject: (id: ProjectId) => void;
  view: View;
  onView: (view: View) => void;
  error?: string;
}

export function Projects({ sectionRef, slotRef, state, project, onProject, view, onView, error }: ProjectsProps) {
  const { t } = useLanguage();
  const section = useRef<HTMLElement>(null);
  useImperativeHandle(sectionRef, () => section.current!);

  const open = (id: ProjectId) => {
    onProject(id);
    // On phones the open project moves to the top of the list, under the model.
    if (window.innerWidth <= 860) {
      section.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "instant" : "smooth" });
    }
  };

  return (
    <section id="projets" className="projects" ref={section}>
      <div className="text">
        <h2>{t("projectsTitle")}</h2>
        <ol className="acc project-list">
          {PROJECTS.map(({ id, name, url }) => (
            <li key={id} className={id === project ? "on" : undefined}>
              <button type="button" aria-expanded={id === project} onClick={() => open(id)}>
                <img src={projectFile(id, "thumb.webp")} alt="" width="64" height="40" loading="lazy" />
                {name}
              </button>
              <div>
                <div>
                  <p>{t(`${id}Text`)}</p>
                  <p>{t(`${id}Role`)}</p>
                  {url && (
                    <a className="link" href={url} target="_blank" rel="noopener">
                      {t("projectLink").replace("{name}", name)}
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className="also">
          {t("alsoBefore")}{" "}
          <a href="https://jobprofils.com" target="_blank" rel="noopener">
            JobProfils
          </a>
          {t("alsoAfter")}
        </p>
      </div>
      <div className="view">
        <ModelSlot ref={slotRef} label={t("projectsModel")} project={project} state={state} error={error} />
        {state !== "failed" && <ViewSwitch view={view} onView={onView} />}
      </div>
    </section>
  );
}

/** Three views of the project; one tile slides under the chosen one. */
function ViewSwitch({ view, onView }: { view: View; onView: (view: View) => void }) {
  const { t, language } = useLanguage();
  const group = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const placeTile = () => {
      const chosen = group.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!chosen) return;
      group.current!.style.setProperty("--l", `${chosen.offsetLeft}px`);
      group.current!.style.setProperty("--w", `${chosen.offsetWidth}px`);
    };
    placeTile();
    void document.fonts?.ready.then(placeTile);
    window.addEventListener("resize", placeTile);
    return () => window.removeEventListener("resize", placeTile);
  }, [view, language]);

  return (
    <div className="modes" role="group" aria-label={t("viewsLabel")} ref={group}>
      {VIEWS.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={id === view} onClick={() => onView(id)}>
          {t(label)}
        </button>
      ))}
    </div>
  );
}
