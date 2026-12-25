import { useRef, useState } from "react";
import type { SceneState } from "./components/ModelSlot";
import { FIRST_PROJECT, type ProjectId, type View } from "./data/projects";
import { useAnyVisible } from "./hooks/useAnyVisible";
import { Footer } from "./layouts/Footer";
import { Header } from "./layouts/Header";
import { LanguageProvider } from "./providers/LanguageProvider";
import { ThemeProvider } from "./providers/ThemeProvider";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Method } from "./sections/Method";
import { Projects } from "./sections/Projects";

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
  const [project, setProject] = useState<ProjectId>(FIRST_PROJECT);
  const [view, setView] = useState<View>("desktop");
  const [sceneState] = useState<SceneState>("failed");

  return (
    <>
      <Header hideCta={callVisible} />
      <main>
        <Hero slotRef={heroSlot} ctaRef={heroCta} state={sceneState} />
        <Method sectionRef={method} slotRef={methodSlot} state={sceneState} />
        <Projects
          sectionRef={projects}
          slotRef={projectsSlot}
          state={sceneState}
          project={project}
          onProject={setProject}
          view={view}
          onView={setView}
          error=""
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
