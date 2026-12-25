// What is drawn by hand on the model: the plan, the technical plate, the logo.
import { translations } from "../i18n/translations";
import { logoSvg } from "../lib/logo";
import type { SiteAssets } from "./assets";
import { blend } from "./math";

export const PAGE_W = 1600;
export const PAGE_H = 1000;
export const PLATE_W = 1690;
export const PLATE_H = 1090;
export const LOGO_W = 998;
export const LOGO_H = 378;

export interface Palette {
  main: string;
  pop: string;
  x1: string;
  x2: string;
  night: string;
  shell: string;
  font: string;
  dark: boolean;
}

/** The colours come from the page, so that a change in base.css reaches the model. */
export function readPalette(): Palette {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const read = (name: string) => style.getPropertyValue(`--${name}`).trim();
  return {
    main: read("main"),
    pop: read("pop"),
    x1: read("x1"),
    x2: read("x2"),
    night: read("night"),
    shell: read("shell"),
    font: read("font"),
    dark: root.classList.contains("dark"),
  };
}

const words = () => translations[document.documentElement.lang === "en" ? "en" : "fr"];

export function createSheet(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function begin(canvas: HTMLCanvasElement, width: number): CanvasRenderingContext2D {
  const g = canvas.getContext("2d")!;
  const scale = canvas.width / width;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.textBaseline = "middle";
  return g;
}

/** The plan is drawn from the real positions of the blocks and texts. */
export function paintPlan(canvas: HTMLCanvasElement, { blocks, texts }: SiteAssets["layout"], palette: Palette) {
  const { pop, night, main, font } = palette;
  const g = begin(canvas, PAGE_W);
  const t = words();
  g.fillStyle = pop;
  g.fillRect(0, 0, PAGE_W, PAGE_H);

  g.strokeStyle = blend(pop, night, 0.16);
  g.lineWidth = 1.5;
  g.beginPath();
  for (let x = 40; x < PAGE_W; x += 40) {
    g.moveTo(x, 0);
    g.lineTo(x, PAGE_H);
  }
  for (let y = 40; y < PAGE_H; y += 40) {
    g.moveTo(0, y);
    g.lineTo(PAGE_W, y);
  }
  g.stroke();

  const name = (text: string, x: number, y: number, size: number) => {
    g.font = `600 ${size}px ${font}`;
    const width = g.measureText(text).width;
    g.fillStyle = pop;
    g.fillRect(x - width / 2 - 12, y - size * 0.75, width + 24, size * 1.5);
    g.textAlign = "center";
    g.fillStyle = night;
    g.fillText(text, x, y + 1);
    g.textAlign = "left";
  };

  for (const b of blocks) {
    const x = Math.max(b.x, 4);
    const y = Math.max(b.y, 4);
    const w = Math.min(b.x + b.w, PAGE_W - 4) - x;
    const h = Math.min(b.y + b.h, PAGE_H - 4) - y;
    g.fillStyle = `${pop}d0`;
    g.strokeStyle = night;
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(x, y, w, h, b.r);
    g.fill();
    g.stroke();
    if ((w * h > 60000 && b.l === 1) || b.t === "Image") {
      g.lineWidth = 1.3;
      g.strokeStyle = blend(pop, night, 0.5);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y + h);
      g.moveTo(x + w, y);
      g.lineTo(x, y + h);
      g.stroke();
    }
  }

  for (const b of texts) {
    if (b.t === "Titre") {
      g.strokeStyle = night;
      g.lineWidth = 5;
      g.fillStyle = pop;
      g.fillRect(b.x, b.y, b.w, b.h);
      g.strokeRect(b.x, b.y, b.w, b.h);
      name(t.planHeading, b.x + b.w / 2, b.y + b.h / 2, 32);
      continue;
    }
    const lines = Math.max(1, Math.round((b.h - 10) / 34));
    const step = (b.h - 10) / lines;
    g.fillStyle = blend(pop, night, 0.68);
    for (let i = 0; i < lines; i++) {
      const short = i > 0 && i === lines - 1 ? 0.62 : 1;
      g.beginPath();
      g.roundRect(b.x + 5, b.y + 5 + step * (i + 0.5) - 5, (b.w - 10) * short, 10, 5);
      g.fill();
    }
  }

  for (const b of blocks) {
    if (b.t !== "Formulaire" || b.w >= 1200) continue;
    const y = b.y - 24;
    const end = b.x + b.w;
    g.strokeStyle = main;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(b.x, y);
    g.lineTo(end, y);
    for (const x of [b.x, end]) {
      g.moveTo(x, y - 11);
      g.lineTo(x, y + 11);
    }
    g.stroke();
    name(t.planForm, b.x + b.w / 2, y, 28);
  }
}

/** Hosting, domain and security, drawn as one technical plate. */
export function paintPlate(canvas: HTMLCanvasElement, { main, pop, x1, x2, night, font }: Palette) {
  const g = begin(canvas, PLATE_W);
  const t = words();
  g.fillStyle = night;
  g.fillRect(0, 0, PLATE_W, PLATE_H);

  g.strokeStyle = blend(night, main, 0.7);
  g.lineWidth = 3;
  g.lineJoin = "round";
  for (let i = 0; i < 9; i++) {
    const y = 330 + i * 54;
    const middle = y + (i - 4) * 18;
    g.beginPath();
    g.moveTo(90, y);
    g.lineTo(480 + i * 14, y);
    g.lineTo(560 + i * 14, middle);
    g.lineTo(1130 - i * 14, middle);
    g.lineTo(1210 - i * 14, y);
    g.lineTo(1600, y);
    g.stroke();
  }

  g.strokeStyle = pop;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(250, 545);
  g.lineTo(1440, 545);
  g.stroke();

  const boxes: [text: string, x: number, color: string][] = [
    [t.plateDomain, 270, pop],
    [t.plateHosting, 845, x1],
    [t.plateSecurity, 1420, x2],
  ];
  for (const [text, x, color] of boxes) {
    g.fillStyle = color;
    g.strokeStyle = night;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(x - 190, 430, 380, 230, 18);
    g.fill();
    g.stroke();
    g.textAlign = "center";
    g.font = `600 42px ${font}`;
    g.fillStyle = night;
    g.fillText(text, x, 545);
  }
}

/** The logo seen on the back of the devices. */
export async function paintLogo(canvas: HTMLCanvasElement, { main, night, pop }: Palette) {
  const svg = logoSvg(
    {
      fill: main,
      dark: blend(main, night, 0.38),
      light: blend(main, "#ffffff", 0.66),
      edge: night,
      cursor: pop,
    },
    "g",
    `width="${LOGO_W}" height="${LOGO_H}"`,
  );
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await image.decode();
  const g = canvas.getContext("2d")!;
  g.clearRect(0, 0, LOGO_W, LOGO_H);
  g.drawImage(image, 0, 0, LOGO_W, LOGO_H);
}
