import { expect, type Page } from "@playwright/test";
import pixelmatch from "pixelmatch";
import sharp from "sharp";

export const SIZES = {
  ordinateur: { width: 1440, height: 900 },
  telephone: { width: 390, height: 844 },
} as const;

export const ready = (page: Page) => expect(page.locator(".hero .slot")).toHaveAttribute("data-state", "ready");

/** Notes everything that goes wrong in the page. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

/** Jumps to a moment of the method, from 0 to 4. Works on the site and on the prototype. */
export const goToStep = (page: Page, progress: number) =>
  page.evaluate((m) => {
    const section = document.querySelector<HTMLElement>("#methode")!;
    const top = section.offsetTop + ((section.offsetHeight - innerHeight) * m) / 4;
    scrollTo({ top, behavior: "instant" });
  }, progress);

export const goToSection = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const { top } = document.querySelector(s)!.getBoundingClientRect();
    scrollTo({ top: top + scrollY, behavior: "instant" });
  }, selector);

const ONLY_MODEL = `
  html, body, body::before { background: none !important }
  header, main, footer, .labels, #labels { visibility: hidden !important }
  * { transition: none !important }`;

declare global {
  interface Window {
    draws: { count: number; last: number };
  }
}

/** Counts what the graphics card is asked to draw. To call before opening the page. */
export const countDraws = (page: Page) =>
  page.addInitScript(() => {
    window.draws = { count: 0, last: 0 };
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      window.draws.count++;
      window.draws.last = performance.now();
      return draw.apply(this, args);
    };
  });

/** Waits until nothing has been drawn for a while, counting from now. Needs `countDraws`. */
export async function atRest(page: Page, quiet = 400) {
  await page.evaluate(() => (window.draws.last = performance.now()));
  await page.waitForFunction(
    (ms) => window.draws.count > 0 && performance.now() - window.draws.last > ms,
    quiet,
    { polling: 50, timeout: 10_000 },
  );
}

/** Puts the mouse in a corner: the model leans towards it, so its place changes the picture. */
export const parkMouse = (page: Page) => page.mouse.move(2, 2);

/** The 3D model alone, on a transparent background. */
export async function modelPicture(page: Page) {
  const png = await page.screenshot({ omitBackground: true, style: ONLY_MODEL });
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}
type Picture = Awaited<ReturnType<typeof modelPicture>>;

const SOLID = 240; // above: the model; below: its shade on the ground

export function solidPixels({ data }: Picture) {
  let count = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > SOLID) count++;
  return count;
}

/** Smallest rectangle that holds the model. */
export function solidBox({ data, width, height }: Picture) {
  const box = { left: width, right: 0, top: height, bottom: 0 };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] <= SOLID) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  }
  return box;
}

/** Share of the model that differs between two pictures, from 0 to 1. */
export function difference(a: Picture, b: Picture) {
  expect([b.width, b.height]).toEqual([a.width, a.height]);
  const wrong = pixelmatch(a.data, b.data, undefined, a.width, a.height, { threshold: 0.2 });
  return wrong / Math.max(1, solidPixels(a));
}
