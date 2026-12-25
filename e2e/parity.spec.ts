import { existsSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import {
  atRest,
  countDraws,
  difference,
  goToSection,
  goToStep,
  modelPicture,
  parkMouse,
  ready,
  SIZES,
} from "./helpers";

/*
 * The movement approved by Arsène lives in the prototype: the site must draw the same picture.
 * The prototype is not in the repository; without its folder these tests are skipped.
 */
const PROTOTYPE = path.resolve(process.env.PROTOTYPE_DIR ?? "prototype");
const THREE = path.resolve("node_modules/three/build/three.module.min.js");
const MOST = 0.02;

test.skip(!existsSync(path.join(PROTOTYPE, "index.html")), "prototype absent");

type Picture = Awaited<ReturnType<typeof modelPicture>>;
const VIEWS = ["Ordinateur", "Téléphone", "Vue éclatée"];

/** The prototype does not draw while its page says it is hidden. */
const sleep = (prototype: Page, asleep: boolean) =>
  prototype.evaluate((hidden) => {
    Object.defineProperty(document, "hidden", { configurable: true, value: hidden });
  }, asleep);

/** Opens the site and the prototype side by side, both at rest. */
async function openBoth(page: Page) {
  // Its own window: two tabs of the same window are not drawn at the same time.
  const context = await page.context().browser()!.newContext({ viewport: page.viewportSize(), locale: "fr-FR" });
  const prototype = await context.newPage();
  await prototype.route("https://**", (route) => route.abort());
  await prototype.route("https://cdn.jsdelivr.net/npm/three@*/**", (route) => route.fulfill({ path: THREE }));
  await prototype.route("http://prototype.test/**", (route) => {
    const { pathname } = new URL(route.request().url());
    return route.fulfill({ path: path.join(PROTOTYPE, pathname === "/" ? "index.html" : pathname) });
  });
  await countDraws(page);
  await Promise.all([page.goto("/"), prototype.goto("http://prototype.test/")]);
  page.once("close", () => void context.close());
  return [page, prototype] as const;
}

/**
 * Same picture on both sides, and not the one from before the last action.
 * The site stops by itself; the prototype never does, so it is watched until it gets there,
 * then put to sleep: drawing for nothing would slow the other windows down.
 */
async function expectSame([site, prototype]: readonly [Page, Page], what: string, before?: Picture) {
  await ready(site); // before that, the 3D does not follow the mouse yet
  await parkMouse(site);
  await atRest(site);
  const drawn = await modelPicture(site);
  if (before) expect(difference(before, drawn), `${what} : rien n'a changé`).toBeGreaterThan(MOST);
  const gap = async () => {
    await parkMouse(prototype);
    return difference(await modelPicture(prototype), drawn);
  };
  await expect.poll(gap, { message: what, intervals: [0, 300], timeout: 15_000 }).toBeLessThan(MOST);
  await sleep(prototype, true);
  return drawn;
}

for (const [name, viewport] of Object.entries(SIZES)) {
  test.describe(name, () => {
    test.use({ viewport });

    test("accueil et méthode comme dans le prototype", async ({ page }) => {
      const both = await openBoth(page);
      let last = await expectSame(both, "accueil");
      for (const progress of [0.6, 1.5, 2.3, 3.95]) {
        await sleep(both[1], false);
        for (const each of both) await goToStep(each, progress);
        last = await expectSame(both, `étape ${progress}`, last);
      }
    });

    for (const [index, id] of ["tuk", "calen", "aka", "whats", "esper"].entries()) {
      test(`projet ${id} comme dans le prototype`, async ({ page }) => {
        const both = await openBoth(page);
        const [site, prototype] = both;
        await goToSection(site, "#projets");
        await goToSection(prototype, "#projet");
        let last = await expectSame(both, "projet du départ");
        await sleep(prototype, false);
        if (index > 0) {
          await site.locator(".projects li > button").nth(index).click();
          await prototype.locator(`[data-site=${id}] button`).click();
        }
        for (const view of index > 0 ? VIEWS : VIEWS.slice(1)) {
          await sleep(prototype, false);
          for (const each of both) {
            await each.getByRole("button", { name: view }).click();
            await goToSection(each, each === site ? "#projets" : "#projet");
          }
          last = await expectSame(both, view, last);
        }
      });
    }
  });
}
