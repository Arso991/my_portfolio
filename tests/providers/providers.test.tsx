import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { useLanguage } from "../../src/hooks/useLanguage";
import { useTheme } from "../../src/hooks/useTheme";
import { setSystemDark } from "../support/media";
import { LanguageProvider } from "../../src/providers/LanguageProvider";
import { ThemeProvider } from "../../src/providers/ThemeProvider";

const root = document.documentElement;

function Probe() {
  const { t, setLanguage } = useLanguage();
  const { isDark, setTheme } = useTheme();
  return (
    <>
      <h1>{t("heroTitle")}</h1>
      <output>{isDark ? "sombre" : "clair"}</output>
      <button onClick={() => setLanguage("en")}>en</button>
      <button onClick={() => setTheme("dark")}>dark</button>
      <button onClick={() => setTheme("light")}>light</button>
    </>
  );
}

const show = () =>
  render(
    <ThemeProvider>
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    </ThemeProvider>,
  );

const FRENCH = "Je conçois et construis votre site ou votre application.";

test("le site s'affiche en français, puis passe à l'anglais et le retient", async () => {
  const { unmount } = show();
  expect(screen.getByRole("heading").textContent).toBe(FRENCH);
  expect(root.lang).toBe("fr");

  await userEvent.click(screen.getByText("en"));
  expect(screen.getByRole("heading").textContent).not.toBe(FRENCH);
  expect(root.lang).toBe("en");
  expect(document.title).toBe("Arsène, website and app developer");

  unmount();
  show();
  expect(root.lang).toBe("en");
});

test("sans choix enregistré, le thème suit l'appareil, même s'il change", () => {
  setSystemDark(true);
  show();
  expect(root.classList.contains("dark")).toBe(true);
  act(() => setSystemDark(false));
  expect(root.classList.contains("dark")).toBe(false);
  expect(screen.getByRole("status").textContent).toBe("clair");
});

test("le choix du visiteur passe avant le réglage de l'appareil", async () => {
  setSystemDark(true);
  const { unmount } = show();
  await userEvent.click(screen.getByText("light"));
  expect(root.classList.contains("light")).toBe(true);
  unmount();
  show();
  expect(root.classList.contains("light")).toBe(true);
});

test("une valeur enregistrée inconnue est ignorée", () => {
  localStorage.setItem("language", "xx");
  localStorage.setItem("theme", "violet");
  show();
  expect(screen.getByRole("heading").textContent).toBe(FRENCH);
  expect(root.classList.contains("light")).toBe(true);
});

test("stockage bloqué : le site reste en français et le thème change", async () => {
  const blocked = () => {
    throw new DOMException("denied", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  show();
  expect(screen.getByRole("heading").textContent).toBe(FRENCH);
  await userEvent.click(screen.getByText("dark"));
  expect(root.classList.contains("dark")).toBe(true);
});
