import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { LanguageProvider } from "../providers/LanguageProvider";
import { ThemeProvider } from "../providers/ThemeProvider";

export const renderPage = (ui: ReactElement) =>
  render(ui, {
    wrapper: ({ children }) => (
      <ThemeProvider>
        <LanguageProvider>{children}</LanguageProvider>
      </ThemeProvider>
    ),
  });
