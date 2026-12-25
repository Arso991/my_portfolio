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
  solidBox,
  solidPixels,
  watchErrors,
} from "./helpers";

const PROJECTS = ["ChicTukTuk", "Calenpost", "AKA-eLibrary", "WhatsPay", "Esper"];
const VIEWS = ["Ordinateur", "Téléphone", "Vue éclatée"];

const openProject = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const settle = (page: Page, ms = 1500) => page.waitForTimeout(ms);

async function expectInside(page: Page, slot: string) {
  const box = solidBox(await modelPicture(page));
  const place = (await page.locator(slot).boundingBox())!;
  expect(box.right).toBeGreaterThan(box.left);
  expect(box.left).toBeGreaterThanOrEqual(place.x - 8);
  expect(box.right).toBeLessThanOrEqual(place.x + place.width + 8);
  expect(box.top).toBeGreaterThanOrEqual(place.y - 8);
  expect(box.bottom).toBeLessThanOrEqual(place.y + place.height + 8);
}

for (const [name, viewport] of Object.entries(SIZES)) {
  test.describe(name, () => {
    test.use({ viewport });

    test("les cinq projets et les trois vues s'affichent, sans erreur", async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto("/");
      await ready(page);
      await settle(page, 2200);
      await expectInside(page, ".hero .slot");
      await goToSection(page, "#projets");
      for (const [i, project] of PROJECTS.entries()) {
        await openProject(page, project);
        const link = page.getByRole("link", { name: `Voir ${project} en ligne` });
        if (project !== "AKA-eLibrary") await expect(link).toBeVisible();
        await page.getByRole("button", { name: VIEWS[i % 3] }).click();
        await goToSection(page, "#projets"); // Playwright scrolls when a button is still moving
        await settle(page);
        expect(solidPixels(await modelPicture(page)), `${project}, ${VIEWS[i % 3]}`).toBeGreaterThan(5000);
      }
      expect(errors).toEqual([]);
    });

    test("sans 3D, les images prennent la place et la page reste complète", async ({ page }) => {
      await page.route("**/assets/engine-*.js", (route) => route.abort());
      await page.goto("/");
      const image = page.locator(".hero img.flat");
      await expect(image).toBeVisible();
      expect(await image.evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBe(2000);
      await goToSection(page, "#projets");
      await expect(page.getByRole("group", { name: "Changer la vue" })).toHaveCount(0);
      await openProject(page, "Esper");
      await expect(page.locator(".projects img.flat")).toHaveAttribute("src", "/projects/esper/flat.webp");
      await expect(page.getByRole("button", { name: "Envoyer mon message" })).toBeVisible();
    });
  });
}

test("animations réduites : l'étape s'affiche terminée, sans mouvement continu", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await ready(page);
  await goToStep(page, 1.2);
  await settle(page, 400);
  const early = await modelPicture(page);
  await goToStep(page, 1.8);
  await settle(page, 400);
  expect(difference(early, await modelPicture(page))).toBeLessThan(0.001);
  await goToStep(page, 2.2);
  await settle(page, 400);
  expect(difference(early, await modelPicture(page))).toBeGreaterThan(0.01);
});

test("images d'un projet perdues en route : tout se lit, et recliquer relance", async ({ page }) => {
  await page.route(/projects\/calen\/(level|text|phone)/, (route) => route.abort());
  await page.goto("/");
  await ready(page);
  await goToSection(page, "#projets");
  await openProject(page, "Calenpost");
  await expect(page.getByRole("status").first()).toHaveText("L'aperçu n'a pas pu être chargé.");
  await expect(page.getByRole("link", { name: "Voir Calenpost en ligne" })).toBeVisible();
  await settle(page);
  expect(solidPixels(await modelPicture(page))).toBe(0);

  await page.unroute(/projects\/calen\/(level|text|phone)/);
  await openProject(page, "Calenpost");
  await expect(page.getByRole("status").first()).toHaveText("");
  await settle(page);
  expect(solidPixels(await modelPicture(page))).toBeGreaterThan(20000);
});

test("clics rapides : le dernier projet choisi s'affiche, même si l'autre arrive après", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await goToSection(page, "#projets");
  await openProject(page, "WhatsPay");
  await parkMouse(page);
  await goToSection(page, "#projets");
  await settle(page, 2000);
  const expected = await modelPicture(page);

  await page.route(/projects\/calen\/(level|text|phone)/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.continue();
  });
  await page.reload();
  await ready(page);
  await goToSection(page, "#projets");
  await openProject(page, "Calenpost");
  await openProject(page, "Esper");
  await openProject(page, "WhatsPay");
  await parkMouse(page);
  await goToSection(page, "#projets");
  await settle(page, 3000);
  expect(difference(expected, await modelPicture(page))).toBeLessThan(0.02);
});

test("arrivée directe sur le contact, puis rechargement au milieu de la méthode", async ({ page }) => {
  await page.goto("/#contact");
  await ready(page);
  const top = await page.locator("#contact").evaluate((section) => section.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(90);

  await goToStep(page, 2.5);
  const before = await page.evaluate(() => scrollY);
  await page.goto("/");
  await goToStep(page, 2.5);
  await settle(page, 300);
  await page.reload();
  await ready(page);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(5);
  await expect(page.locator('[aria-current="step"]')).toHaveText("Je construis");
  await expectInside(page, ".method .slot");
});

test("téléphone tourné pendant la méthode : rien ne déborde", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await ready(page);
  await goToStep(page, 3.9);
  await settle(page);
  await expectInside(page, ".method .slot");
  await page.setViewportSize({ width: 844, height: 390 });
  await goToStep(page, 3.9);
  await settle(page);
  const [scroll, client] = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return [scrollWidth, clientWidth];
  });
  expect(scroll).toBe(client);
  // So low a window strengthens the perspective: the model may leave its slot a little, never the window or its column.
  const box = solidBox(await modelPicture(page));
  const text = (await page.locator(".method .on").boundingBox())!;
  expect(box.left).toBeGreaterThan(text.x + text.width);
  expect(box.right).toBeLessThanOrEqual(844 - 8);
  expect(box.top).toBeGreaterThanOrEqual(64);
  expect(box.bottom).toBeLessThanOrEqual(390 - 8);
});

/** Right edge of each layer name on show, and where the window ends. */
const layerNames = (page: Page) =>
  page.locator(".labels span").evaluateAll((names) =>
    names.filter((name) => getComputedStyle(name).opacity === "1").map((name) => name.getBoundingClientRect().toJSON()),
  );

test("fenêtre redimensionnée : les noms des couches suivent le modèle", async ({ page }) => {
  await countDraws(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await ready(page);
  await atRest(page);
  const before = await layerNames(page);
  expect(before).toHaveLength(4);
  for (const size of [{ width: 1536, height: 730 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(size);
    await atRest(page);
  }
  expect(await layerNames(page)).toEqual(before);
});

test("noms des couches entiers à toutes les largeurs, accueil et vue éclatée", async ({ page }) => {
  await countDraws(page);
  await page.goto("/");
  await ready(page);
  await page.getByRole("button", { name: "Vue éclatée" }).click();
  const cut: string[] = [];
  for (const [width, height] of [[1440, 900], [1366, 700], [1280, 800], [1024, 768], [900, 700], [820, 1180], [360, 640]]) {
    await page.setViewportSize({ width, height });
    for (const section of ["#accueil", "#projets"]) {
      await goToSection(page, section);
      await atRest(page);
      const names = await layerNames(page);
      if (names.length !== 4) cut.push(`${width} ${section} : ${names.length} noms`);
      const right = Math.max(...names.map((name) => name.right));
      if (right > width) cut.push(`${width} ${section} : ${Math.round(right - width)} px`);
    }
  }
  expect(cut).toEqual([]);
});

test("au repos, plus rien n'est dessiné", async ({ page }) => {
  await countDraws(page);
  const draws = () => page.evaluate(() => window.draws.count);
  await page.goto("/");
  await ready(page);
  await settle(page, 4000);
  const before = await draws();
  expect(before).toBeGreaterThan(0);
  await settle(page, 1000);
  expect(await draws()).toBe(before);
  await page.mouse.move(900, 300);
  await settle(page, 200);
  expect(await draws()).toBeGreaterThan(before);
});

const isOpen = (page: Page, name: string) =>
  expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-expanded", "true");

async function homePicture(page: Page) {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await parkMouse(page);
  await settle(page, 2500);
  return modelPicture(page);
}

test("le projet choisi reste sur le modèle, à l'accueil aussi, jusqu'à la fin de la visite", async ({ page, browser, baseURL }) => {
  await page.goto("/");
  await ready(page);
  const first = await homePicture(page);

  await goToSection(page, "#projets");
  await openProject(page, "Calenpost");
  await settle(page);
  await goToStep(page, 2);
  await settle(page, 600);
  await isOpen(page, "Calenpost");
  const chosen = await homePicture(page);
  expect(difference(first, chosen), "another project than the first").toBeGreaterThan(0.05);

  // Reloading the page does not end the visit, and the first project is not loaded for nothing.
  const asked: string[] = [];
  page.on("request", (request) => asked.push(request.url()));
  await page.reload();
  await ready(page);
  expect(difference(chosen, await homePicture(page))).toBeLessThan(0.02);
  await isOpen(page, "Calenpost");
  expect(asked.filter((url) => /projects\/tuk\/(level|text|phone)/.test(url))).toEqual([]);

  const other = await browser.newContext({ baseURL, locale: "fr-FR" });
  const visit = await other.newPage();
  await visit.goto("/");
  await isOpen(visit, "ChicTukTuk");
  await other.close();
});

test("projet choisi dont les images n'arrivent pas : l'accueil montre le dernier qui s'affichait", async ({ page }) => {
  await page.route(/projects\/esper\/(level|text|phone)/, (route) => route.abort());
  await page.goto("/");
  await ready(page);
  await goToSection(page, "#projets");
  await openProject(page, "Calenpost");
  await settle(page);
  const chosen = await homePicture(page);
  await goToSection(page, "#projets");
  await openProject(page, "Esper");
  await expect(page.getByRole("status").first()).toHaveText("L'aperçu n'a pas pu être chargé.");
  expect(difference(chosen, await homePicture(page))).toBeLessThan(0.02);
  await isOpen(page, "Calenpost");
});

for (const [name, viewport] of Object.entries(SIZES)) {
  test(`à l'accueil, chaque projet tient dans sa place, ${name}`, async ({ page }) => {
    await countDraws(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    await page.goto("/");
    for (const [i, id] of ["calen", "aka", "whats", "esper"].entries()) {
      await page.evaluate((chosen) => sessionStorage.setItem("project", chosen), id);
      await page.reload();
      await ready(page);
      await isOpen(page, PROJECTS[i + 1]);
      await atRest(page);
      await expectInside(page, ".hero .slot");
      const names = await page.locator(".labels span").evaluateAll((labels) =>
        labels.map((label) => {
          const { left, right, bottom } = label.getBoundingClientRect();
          return left >= 0 && right <= innerWidth && bottom <= innerHeight && Number(getComputedStyle(label).opacity) > 0.9;
        }),
      );
      expect(names, id).toEqual([true, true, true, true]);
    }
  });
}
