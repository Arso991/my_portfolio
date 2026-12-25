import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, expect, test } from "@playwright/test";
import { atRest, countDraws, goToStep, modelPicture, ready, solidBox, watchErrors } from "./helpers";

// Visitors whose browser, screen or habits are not the usual ones.

test("données de site bloquées dans Chrome : le site s'affiche et le thème change", async ({ baseURL }) => {
  const profile = await mkdtemp(path.join(tmpdir(), "portfolio-chrome-"));
  await mkdir(path.join(profile, "Default"));
  await writeFile(
    path.join(profile, "Default/Preferences"),
    JSON.stringify({ profile: { default_content_setting_values: { cookies: 2 } } }),
  );
  const { launchOptions, channel } = test.info().project.use;
  const context = await chromium.launchPersistentContext(profile, { ...launchOptions, channel, colorScheme: "light" });
  try {
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto(baseURL!);
    const blocked = await page.evaluate(() => {
      try {
        return !localStorage;
      } catch {
        return true;
      }
    });
    expect(blocked, "the setting must really block").toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Je conçois");
    await page.locator("button.theme").click();
    await expect(page.locator("html")).toHaveClass("dark");
    await ready(page);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
    await rm(profile, { recursive: true, force: true });
  }
});

for (const [width, height] of [[844, 390], [667, 375], [640, 360], [932, 430]]) {
  test(`téléphone couché, ${width} x ${height} : le modèle reste bien visible dans la méthode`, async ({ page }) => {
    await countDraws(page);
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await ready(page);
    for (const step of [0.9, 2.9, 3.95]) {
      await goToStep(page, step);
      await atRest(page);
      const box = solidBox(await modelPicture(page));
      expect(box.right - box.left, `étape ${step}`).toBeGreaterThan(width * 0.25);
      expect(box.right, `bord droit, étape ${step}`).toBeLessThanOrEqual(width - 8);
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(height);
      const text = (await page.locator(".method .on").boundingBox())!;
      expect(text.y + text.height, `texte de l'étape ${step}`).toBeLessThanOrEqual(height);
      expect(text.x + text.width <= box.left || text.y >= box.bottom, `texte à côté du modèle, étape ${step}`).toBe(true);
    }
  });
}

test("sur téléphone, un lecteur d'écran trouve les quatre étapes, et le clavier les ouvre", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await goToStep(page, 0.2);
  const steps = page.locator("#methode").getByRole("button");
  await expect(steps).toHaveCount(4);
  await steps.first().focus();
  for (const step of [1, 2, 3]) {
    await page.keyboard.press("Tab");
    const open = page.locator(".method .on");
    await expect(open.getByRole("button")).toBeFocused();
    await expect(steps.nth(step)).toHaveAttribute("aria-current", "step");
    expect((await open.boundingBox())!.height).toBeGreaterThan(80);
  }
});

test("au doigt, sur le modèle : deux doigts agrandissent la page, un seul le fait tourner", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await ready(page);
    const slot = page.locator(".hero .slot");
    const box = (await slot.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const session = await context.newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", ...points: [number, number][]) =>
      session.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([px, py], id) => ({ x: px, y: py, id })) });

    await touch("touchStart", [x - 60, y]);
    for (let i = 1; i <= 8; i++) await touch("touchMove", [x - 60 + i * 12, y]);
    await expect(slot, "one finger keeps the model in hand").toHaveClass(/held/);
    await touch("touchEnd");
    await expect(slot).not.toHaveClass(/held/);

    await touch("touchStart", [x - 20, y], [x + 20, y]);
    for (let i = 1; i <= 10; i++) await touch("touchMove", [x - 20 - i * 6, y], [x + 20 + i * 6, y]);
    await touch("touchEnd");
    await expect.poll(() => page.evaluate(() => visualViewport!.scale)).toBeGreaterThan(1.2);
    await expect(slot).not.toHaveClass(/held/);
  } finally {
    await context.close();
  }
});

test("polices en retard : la 3D attend la vraie police avant d'écrire sur le modèle", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/onest-latin-wght*.woff2", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForResponse("**/projects/tuk/phone.webp");
  await page.waitForTimeout(1000); // the scene gives the font three seconds
  await expect(page.locator(".hero .slot")).toHaveAttribute("data-state", "loading");
  release();
  await ready(page);
});
