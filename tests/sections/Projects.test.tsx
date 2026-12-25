import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test } from "vitest";
import type { SceneState } from "../../src/components/ModelSlot";
import type { ProjectId, View } from "../../src/data/projects";
import { renderPage } from "../support/render";
import { Projects } from "../../src/sections/Projects";

function Section({ state = "ready", error }: { state?: SceneState; error?: string }) {
  const [project, setProject] = useState<ProjectId>("tuk");
  const [view, setView] = useState<View>("desktop");
  return (
    <Projects
      sectionRef={null}
      slotRef={null}
      state={state}
      project={project}
      onProject={setProject}
      view={view}
      onView={setView}
      error={error}
    />
  );
}

const headings = () => within(screen.getByRole("list")).getAllByRole("button");
const open = () => headings().filter((b) => b.getAttribute("aria-expanded") === "true");

test("les cinq projets, dans l'ordre, un seul ouvert", () => {
  renderPage(<Section />);
  expect(headings().map((b) => b.textContent)).toEqual([
    "ChicTukTuk",
    "Calenpost",
    "AKA-eLibrary",
    "WhatsPay",
    "Esper",
  ]);
  expect(open().map((b) => b.textContent)).toEqual(["ChicTukTuk"]);
});

test("ouvrir un projet ferme l'autre", async () => {
  renderPage(<Section />);
  await userEvent.click(screen.getByRole("button", { name: "Calenpost" }));
  expect(open().map((b) => b.textContent)).toEqual(["Calenpost"]);
});

test("les liens s'ouvrent dans un nouvel onglet, sauf AKA-eLibrary qui n'en a pas", () => {
  renderPage(<Section />);
  const links = screen.getAllByRole("link");
  expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
    ["Voir ChicTukTuk en ligne", "https://chictuktuk.com"],
    ["Voir Calenpost en ligne", "https://calenpost.vercel.app"],
    ["Voir WhatsPay en ligne", "https://whatspay.africa"],
    ["Voir Esper en ligne", "https://esper-front.vercel.app/auth/customer/login"],
    ["JobProfils", "https://jobprofils.com"],
  ]);
  for (const link of links) {
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
  }
});

test("les trois vues se choisissent, une à la fois", async () => {
  renderPage(<Section />);
  const views = within(screen.getByRole("group", { name: "Changer la vue" })).getAllByRole("button");
  expect(views.map((b) => b.textContent)).toEqual(["Ordinateur", "Téléphone", "Vue éclatée"]);
  await userEvent.click(views[2]);
  expect(views.map((b) => b.getAttribute("aria-pressed"))).toEqual(["false", "false", "true"]);
});

test("sans 3D, l'image suit le projet ouvert et les vues disparaissent", async () => {
  renderPage(<Section state="failed" />);
  expect(screen.queryByRole("group")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Esper" }));
  const image = screen.getByRole("img", { name: "Le projet choisi, sur ordinateur et sur téléphone" });
  expect(image.getAttribute("src")).toBe("/projects/esper/flat.webp");
});

test("un aperçu manquant est annoncé, les textes restent", () => {
  renderPage(<Section error="L'aperçu n'a pas pu être chargé." />);
  expect(screen.getByRole("status").textContent).toBe("L'aperçu n'a pas pu être chargé.");
  expect(screen.getByText(/Réserver un tricycle à Cotonou/)).toBeTruthy();
});
