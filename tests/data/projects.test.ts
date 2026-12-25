import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { FIRST_PROJECT, PROJECTS, projectFile } from "../../src/data/projects";

test.each(PROJECTS)("$id a toutes ses images", ({ id, levels }) => {
  const files = [
    "layout.json",
    "text.webp",
    "phone.webp",
    "flat.webp",
    "thumb.webp",
    ...Array.from({ length: levels + 1 }, (_, i) => `level-${i}.webp`),
  ];
  for (const file of files) {
    expect(existsSync(`public${projectFile(id, file)}`), file).toBe(true);
  }
});

test("les liens sont ceux de la spec", () => {
  expect(PROJECTS.map((p) => p.url)).toEqual([
    "https://chictuktuk.com",
    "https://calenpost.vercel.app",
    null,
    "https://whatspay.africa",
    "https://esper-front.vercel.app/auth/customer/login",
  ]);
});

test("ChicTukTuk ouvre la liste", () => {
  expect(PROJECTS[0].id).toBe(FIRST_PROJECT);
  expect(PROJECTS.map((p) => p.name)).toEqual(["ChicTukTuk", "Calenpost", "AKA-eLibrary", "WhatsPay", "Esper"]);
});
