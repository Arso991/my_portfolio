import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderPage } from "../support/render";
import { Hero } from "../../src/sections/Hero";

test("l'accueil annonce le métier et propose deux chemins", () => {
  renderPage(<Hero slotRef={null} ctaRef={null} state="loading" />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Je conçois et construis votre site ou votre application.",
  );
  expect(screen.getByRole("link", { name: "Parler de votre projet" }).getAttribute("href")).toBe("#contact");
  expect(screen.getByRole("link", { name: "Voir mes projets" }).getAttribute("href")).toBe("#projets");
});
