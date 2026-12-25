import { useRef, useState } from "react";
import type { SceneState } from "./components/ModelSlot";
import { useAnyVisible } from "./hooks/useAnyVisible";
import { Footer } from "./layouts/Footer";
import { Header } from "./layouts/Header";
import { LanguageProvider } from "./providers/LanguageProvider";
import { ThemeProvider } from "./providers/ThemeProvider";
import { Hero } from "./sections/Hero";
import { Method } from "./sections/Method";

function Page() {
  // The two places that already invite to write: the header button steps aside for them.
  const heroCta = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const callVisible = useAnyVisible([heroCta, form]);

  const method = useRef<HTMLElement>(null);
  const heroSlot = useRef<HTMLDivElement>(null);
  const methodSlot = useRef<HTMLDivElement>(null);
  const [sceneState] = useState<SceneState>("failed");

  return (
    <>
      <Header hideCta={callVisible} />
      <main>
        <Hero slotRef={heroSlot} ctaRef={heroCta} state={sceneState} />
        <Method sectionRef={method} slotRef={methodSlot} state={sceneState} />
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
