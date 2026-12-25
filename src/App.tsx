import { useRef } from "react";
import { useAnyVisible } from "./hooks/useAnyVisible";
import { Footer } from "./layouts/Footer";
import { Header } from "./layouts/Header";
import { LanguageProvider } from "./providers/LanguageProvider";
import { ThemeProvider } from "./providers/ThemeProvider";

function Page() {
  // The two places that already invite to write: the header button steps aside for them.
  const heroCta = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const callVisible = useAnyVisible([heroCta, form]);

  return (
    <>
      <Header hideCta={callVisible} />
      <main />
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
