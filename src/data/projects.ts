export type ProjectId = "tuk" | "calen" | "aka" | "whats" | "esper";

export type View = "desktop" | "phone" | "exploded";

export interface Project {
  id: ProjectId;
  name: string;
  /** null when the site is offline: the page then shows no link. */
  url: string | null;
  /** Number of block layers above the background (level-1.webp … level-N.webp). */
  levels: number;
}

export const PROJECTS: readonly Project[] = [
  { id: "tuk", name: "ChicTukTuk", url: "https://chictuktuk.com", levels: 3 },
  { id: "calen", name: "Calenpost", url: "https://calenpost.vercel.app", levels: 3 },
  { id: "aka", name: "AKA-eLibrary", url: null, levels: 2 },
  { id: "whats", name: "WhatsPay", url: "https://whatspay.africa", levels: 1 },
  { id: "esper", name: "Esper", url: "https://esper-front.vercel.app/auth/customer/login", levels: 2 },
];

export const FIRST_PROJECT: ProjectId = "tuk";

export const projectFile = (id: ProjectId, file: string): string => `/projects/${id}/${file}`;
