import { LanguageProvider } from "./providers/LanguageProvider";
import { ThemeProvider } from "./providers/ThemeProvider";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <main />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
