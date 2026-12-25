import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { renderPage } from "../support/render";
import { Footer } from "../../src/layouts/Footer";
import { Header } from "../../src/layouts/Header";

const root = document.documentElement;

test("le logo ramène en haut et dit son nom", () => {
  renderPage(<Header hideCta={false} />);
  const logo = screen.getByRole("link", { name: "Arsène, retour en haut" });
  expect(logo.getAttribute("href")).toBe("#accueil");
  expect(screen.getByRole("link", { name: "Méthode" }).getAttribute("href")).toBe("#methode");
  expect(screen.getByRole("link", { name: "Projets" }).getAttribute("href")).toBe("#projets");
});

test("le bouton d'appel mène au formulaire", () => {
  renderPage(<Header hideCta={false} />);
  const cta = screen.getByRole("link", { name: "Parler de votre projet" });
  expect(cta.getAttribute("href")).toBe("#contact");
});

test("caché, le bouton d'appel ne se prend plus au clavier", async () => {
  renderPage(<Header hideCta />);
  expect(screen.queryByRole("link", { name: "Parler de votre projet" })).toBeNull();
  const reached: (string | null)[] = [];
  for (let i = 0; i < 6; i++) {
    await userEvent.tab();
    reached.push(document.activeElement!.textContent);
  }
  expect(reached).toContain("Projets");
  expect(reached).not.toContain("Parler de votre projet");
});

test("le bouton de thème bascule entre clair et sombre", async () => {
  renderPage(<Header hideCta={false} />);
  const theme = screen.getByRole("button", { name: "Version sombre" });
  expect(theme.getAttribute("aria-pressed")).toBe("false");
  await userEvent.click(theme);
  expect(theme.getAttribute("aria-pressed")).toBe("true");
  expect(root.classList.contains("dark")).toBe(true);
  await userEvent.click(theme);
  expect(root.classList.contains("dark")).toBe(false);
});

test("le bouton de langue propose l'autre langue", async () => {
  renderPage(<Header hideCta={false} />);
  await userEvent.click(screen.getByText("EN"));
  expect(screen.getByRole("link", { name: "How it works" })).toBeTruthy();
  await userEvent.click(screen.getByText("FR"));
  expect(screen.getByRole("link", { name: "Méthode" })).toBeTruthy();
});

test("le pied de page donne le nom, l'année et le choix de la langue", () => {
  renderPage(<Footer />);
  const footer = screen.getByRole("contentinfo");
  expect(footer.textContent).toContain("Arsène, développeur");
  expect(footer.textContent).toContain(String(new Date().getFullYear()));
  expect(screen.getByText("EN")).toBeTruthy();
});
