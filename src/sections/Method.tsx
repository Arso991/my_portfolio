import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { ModelSlot, type SceneState } from "../components/ModelSlot";
import type { ProjectId } from "../data/projects";
import { useLanguage } from "../hooks/useLanguage";
import type { TextKey } from "../i18n/translations";
import { prefersReducedMotion } from "../lib/motion";
import { methodProgress, stepAt, stepScroll } from "../lib/progress";

const STEP_TEXTS: [title: TextKey, text: TextKey][] = [
  ["step1Title", "step1Text"],
  ["step2Title", "step2Text"],
  ["step3Title", "step3Text"],
  ["step4Title", "step4Text"],
];

const measure = (section: HTMLElement) => {
  const { top, height } = section.getBoundingClientRect();
  return [top + window.scrollY, height, window.innerHeight] as const;
};

interface MethodProps {
  sectionRef: Ref<HTMLElement>;
  slotRef: Ref<HTMLDivElement>;
  project: ProjectId;
  state: SceneState;
}

/** The section stays in place while the page scrolls through the four steps. */
export function Method({ sectionRef, slotRef, project, state }: MethodProps) {
  const { t } = useLanguage();
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);
  useImperativeHandle(sectionRef, () => section.current!);

  useEffect(() => {
    const follow = () => {
      if (!section.current || !list.current) return;
      const progress = methodProgress(window.scrollY, ...measure(section.current));
      setCurrent(stepAt(progress));
      // The coloured lines fill continuously: no render needed for them.
      [...list.current.children].forEach((item, i) =>
        (item as HTMLElement).style.setProperty("--p", String(Math.min(1, Math.max(0, progress - i)))),
      );
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, []);

  const goTo = (step: number) =>
    window.scrollTo({
      top: stepScroll(step, ...measure(section.current!)),
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });

  // On small screens only the current step shows; the others are folded to one pixel.
  // Reaching one with the keyboard or a screen reader opens it.
  const openIfFolded = (button: HTMLElement, step: number) => {
    if (button.closest("li")!.offsetHeight === 1) goTo(step);
  };

  return (
    <section id="methode" className="method" ref={section}>
      <div className="pin">
        <div className="text">
          <h2>{t("methodTitle")}</h2>
          <ol className="acc steps" ref={list}>
            {STEP_TEXTS.map(([title, text], i) => (
              <li key={title} className={i === current ? "on" : undefined}>
                <button
                  type="button"
                  aria-current={i === current ? "step" : undefined}
                  onClick={() => goTo(i)}
                  onFocus={(event) => openIfFolded(event.currentTarget, i)}
                >
                  {t(title)}
                </button>
                <div>
                  <p>{t(text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <ModelSlot ref={slotRef} label={t("methodModel")} project={project} state={state} />
      </div>
    </section>
  );
}
