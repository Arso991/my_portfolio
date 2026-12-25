import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { renderPage } from "../support/render";
import { Method } from "../../src/sections/Method";

const TOP = 900;
const HEIGHT = 3600;

const scrollPage = (y: number) => {
  window.scrollY = y;
  fireEvent.scroll(window);
};
const current = () => screen.getAllByRole("button").findIndex((b) => b.getAttribute("aria-current") === "step");

beforeEach(() => {
  window.innerHeight = 900;
  window.scrollY = 0;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    () => ({ top: TOP - window.scrollY, height: HEIGHT }) as DOMRect,
  );
});

test("l'étape en cours suit le défilement", () => {
  renderPage(<Method sectionRef={null} slotRef={null} project="tuk" state="loading" />);
  expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual([
    "On définit votre besoin",
    "Je dessine les écrans",
    "Je construis",
    "Je mets en ligne",
  ]);
  expect(current()).toBe(0);
  scrollPage(2300);
  expect(current()).toBe(2);
  scrollPage(9000);
  expect(current()).toBe(3);
});

test("ouvrir la page au milieu affiche tout de suite la bonne étape", () => {
  window.scrollY = 1700;
  renderPage(<Method sectionRef={null} slotRef={null} project="tuk" state="loading" />);
  expect(current()).toBe(1);
});

test("cliquer sur une étape y mène", async () => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  renderPage(<Method sectionRef={null} slotRef={null} project="tuk" state="loading" />);
  await userEvent.click(screen.getByRole("button", { name: "Je construis" }));
  expect(scrollTo).toHaveBeenCalledWith({ top: 900 + (2700 * 2.8) / 4, behavior: "smooth" });
});

test("sans 3D, la méthode montre le projet choisi", () => {
  renderPage(<Method sectionRef={null} slotRef={null} project="esper" state="failed" />);
  expect(screen.getByRole("img", { name: "Le site Esper, sur ordinateur" })).toBeTruthy();
});
