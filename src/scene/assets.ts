import { PROJECTS, projectFile, type ProjectId } from "../data/projects";

/** A piece of a page, in page units (1600 x 1000, origin top left). `t`: its name on the plan. */
export interface Block {
  x: number;
  y: number;
  w: number;
  h: number;
  t: string;
}

/** A block cut out as a sheet: corner radius and height level. */
export interface Sheet extends Block {
  r: number;
  l: number;
}

export interface SiteAssets {
  id: ProjectId;
  layout: { blocks: Sheet[]; texts: Block[]; levels: number };
  text: HTMLImageElement;
  phone: HTMLImageElement;
  levels: HTMLImageElement[];
}

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Image not loaded: ${url}`));
    image.src = url;
  });

async function loadLayout(url: string): Promise<SiteAssets["layout"]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Layout not loaded: ${url}`);
  return response.json();
}

async function fetchSite(id: ProjectId): Promise<SiteAssets> {
  const count = PROJECTS.find((project) => project.id === id)!.levels + 1;
  const [layout, text, phone, ...levels] = await Promise.all([
    loadLayout(projectFile(id, "layout.json")),
    loadImage(projectFile(id, "text.webp")),
    loadImage(projectFile(id, "phone.webp")),
    ...Array.from({ length: count }, (_, i) => loadImage(projectFile(id, `level-${i}.webp`))),
  ]);
  return { id, layout, text, phone, levels };
}

const PATIENCE = 20_000;

/** A connection can hang without ever failing: past this delay, it counts as a failure. */
const tooLong = (id: ProjectId) =>
  new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`${id}: too long to load`)), PATIENCE));

const sites = new Map<ProjectId, Promise<SiteAssets>>();

/** Loads a project once. A failure is forgotten, so that the next call tries again. */
export function loadSite(id: ProjectId): Promise<SiteAssets> {
  let site = sites.get(id);
  if (!site) {
    site = Promise.race([fetchSite(id), tooLong(id)]);
    sites.set(id, site);
    site.catch(() => sites.delete(id));
  }
  return site;
}
