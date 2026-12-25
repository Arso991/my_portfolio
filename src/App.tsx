import { useRef, useState } from "react";
import type { SceneState } from "./components/ModelSlot";
import { FIRST_PROJECT, PROJECTS, type ProjectId, type View } from "./data/projects";
import { useAnyVisible } from "./hooks/useAnyVisible";
import { useLanguage } from "./hooks/useLanguage";
import { Footer } from "./layouts/Footer";
import { Header } from "./layouts/Header";
import { readStored, writeStored } from "./lib/storage";
import { LanguageProvider } from "./providers/LanguageProvider";
import { ThemeProvider } from "./providers/ThemeProvider";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Method } from "./sections/Method";
import { SceneCanvas } from "./scene/SceneCanvas";
import { Projects } from "./sections/Projects";

/** The project chosen earlier in this visit: a reload keeps it, a new visit starts from the first one. */
const chosenProject = (): ProjectId => {
  const chosen = readStored("project", "sessionStorage");
  return PROJECTS.find(({ id }) => id === chosen)?.id ?? FIRST_PROJECT;
};

function Page() {
  // The two places that already invite to write: the header button steps aside for them.
  const heroCta = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const callVisible = useAnyVisible([heroCta, form]);

  const method = useRef<HTMLElement>(null);
  const heroSlot = useRef<HTMLDivElement>(null);
  const methodSlot = useRef<HTMLDivElement>(null);
  const projects = useRef<HTMLElement>(null);
  const projectsSlot = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const [project, setProject] = useState(chosenProject);
  const [attempt, setAttempt] = useState(0);
  const [missing, setMissing] = useState<ProjectId | null>(null);
  const [view, setView] = useState<View>("desktop");
  const [sceneState, setSceneState] = useState<SceneState>("loading");

  const openProject = (id: ProjectId) => {
    setProject(id);
    writeStored("project", id, "sessionStorage");
    setAttempt((n) => n + 1);
    setMissing(null);
  };

  return (
    <>
      <Header hideCta={callVisible} />
      <SceneCanvas
        slots={{ hero: heroSlot, method: methodSlot, projects: projectsSlot }}
        method={method}
        projects={projects}
        project={project}
        attempt={attempt}
        view={view}
        onState={setSceneState}
        onProjectError={setMissing}
        onBackTo={openProject}
      />
      <main>
        <Hero slotRef={heroSlot} ctaRef={heroCta} project={project} state={sceneState} />
        <Method sectionRef={method} slotRef={methodSlot} project={project} state={sceneState} />
        <Projects
          sectionRef={projects}
          slotRef={projectsSlot}
          state={sceneState}
          project={project}
          onProject={openProject}
          view={view}
          onView={setView}
          error={missing === project ? t("previewFailed") : ""}
        />
        <Contact formRef={form} />
      </main>
      <Footer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Page />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
