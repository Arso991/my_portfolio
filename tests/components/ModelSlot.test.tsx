import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderPage } from "../support/render";
import { ModelSlot } from "../../src/components/ModelSlot";

test("pendant le chargement, l'emplacement est réservé et vide", () => {
  const { container } = renderPage(<ModelSlot label="Un site" project="tuk" state="loading" />);
  expect(screen.getByRole("img", { name: "Un site" })).toBeTruthy();
  expect(container.querySelector("img")).toBeNull();
});

test("sans 3D, l'image du projet prend la place, et sa description dit ce qu'elle montre", () => {
  renderPage(<ModelSlot label="Un site démonté en couches" project="calen" state="failed" />);
  const image = screen.getByRole("img", { name: "Le site Calenpost, sur ordinateur" });
  expect(image.getAttribute("src")).toBe("/projects/calen/flat.webp");
  expect(screen.queryByRole("img", { name: /couches/ })).toBeNull();
});

test("une erreur s'affiche en clair", () => {
  renderPage(<ModelSlot label="Un site" project="tuk" state="ready" error="L'aperçu n'a pas pu être chargé." />);
  expect(screen.getByRole("status").textContent).toBe("L'aperçu n'a pas pu être chargé.");
});
