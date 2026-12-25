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
