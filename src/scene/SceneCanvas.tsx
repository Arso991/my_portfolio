import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { SceneState } from "../components/ModelSlot";
import { PROJECTS, type ProjectId, type View } from "../data/projects";
import { useLanguage } from "../hooks/useLanguage";
import { useTheme } from "../hooks/useTheme";
import { prefersReducedMotion } from "../lib/motion";
import { shouldPreload } from "../lib/preload";
import { loadSite } from "./assets";
import type { SceneHandle } from "./engine";

const PATIENCE = 10_000;

interface SceneCanvasProps {
  slots: Record<"hero" | "method" | "projects", RefObject<HTMLDivElement | null>>;
  method: RefObject<HTMLElement | null>;
  projects: RefObject<HTMLElement | null>;
  project: ProjectId;
  /** Changes at every click on a project: clicking again tries again. */
  attempt: number;
  view: View;
  onState: (state: SceneState) => void;
  /** The project whose images did not arrive, null when all is well. */
  onProjectError: (id: ProjectId | null) => void;
  /** The chosen project never arrived and the visitor has left: back to the last one on show. */
  onBackTo: (id: ProjectId) => void;
}

/** The only link between React and the 3D scene. The scene draws behind the page, in the slots left for it. */
export function SceneCanvas({ slots, method, projects, project, attempt, view, ...on }: SceneCanvasProps) {
  const { t, language } = useLanguage();
  const { isDark } = useTheme();
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<SceneHandle | null>(null);

  const backTo = useEffectEvent((id: ProjectId) => on.onBackTo(id));
  const readOptions = useEffectEvent((onLost: () => void) => ({
    canvas: canvas.current!,
    slots: { hero: slots.hero.current!, method: slots.method.current!, projects: slots.projects.current! },
    method: method.current!,
    project,
    labels: [...labels.current!.children] as HTMLElement[],
    reducedMotion: prefersReducedMotion(),
    onBackTo: (id: ProjectId) => backTo(id),
    onLost,
  }));
  const report = useEffectEvent((state: SceneState) => on.onState(state));
  const reportProject = useEffectEvent((id: ProjectId | null) => on.onProjectError(id));

  useEffect(() => {
    let over = false;
    let handle: SceneHandle | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const stop = () => {
      over = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      handle?.destroy();
    };
    const giveUp = (reason: unknown) => {
      if (over) return;
      console.warn("3D unavailable, flat images instead:", reason);
      stop();
      setScene(null);
      report("failed");
    };
    const start = async () => {
      try {
        const { createScene } = await import("./engine");
        if (over) return;
        const created = await createScene(readOptions(() => giveUp("graphics context lost")));
        if (over) return created.destroy();
        clearTimeout(timer);
        handle = created;
        setScene(created);
        report("ready");
      } catch (error) {
        giveUp(error);
      }
    };

    // The page is painted first: text never waits for the model.
    // In a background tab this only happens once the visitor looks: the clock starts then.
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => giveUp("too long to load"), PATIENCE);
      setTimeout(start);
    });
    return stop;
  }, []);

  useEffect(() => {
    if (!scene) return;
    let current = true;
    scene.showProject(project).then(
      () => current && reportProject(null),
      () => current && reportProject(project),
    );
    return () => {
      current = false;
    };
  }, [scene, project, attempt]);

  useEffect(() => scene?.setView(view), [scene, view]);

  // The canvas drawings (plan, plate, logo) follow the theme and the language of the page.
  useEffect(() => scene?.refresh(), [scene, isDark, language]);

  useEffect(() => {
    const section = projects.current;
    if (!scene || !section || !shouldPreload(navigator as object)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        for (const { id } of PROJECTS) loadSite(id).catch(() => {}); // the click will try again, and say so
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [scene, projects]);

  return (
    <>
      <canvas className="scene" ref={canvas} hidden={!scene} aria-hidden="true" />
      <div className="labels" ref={labels} hidden={!scene} aria-hidden="true">
        <span>{t("layerTexts")}</span>
        <span>{t("layerDesign")}</span>
        <span>{t("layerPlan")}</span>
        <span>{t("layerBase")}</span>
      </div>
    </>
  );
}
