import { expect, test, type Page } from "@playwright/test";
import { ready } from "./helpers";

const WIDTHS = [320, 360, 390, 820, 1440, 1920];
const LANGUAGES = ["fr", "en"] as const;

const without3D = (page: Page) => page.route("**/assets/engine-*.js", (route) => route.abort());
const remember = (page: Page, key: string, value: string) =>
  page.addInitScript(([k, v]) => localStorage.setItem(k, v), [key, value]);

test.describe("rien ne déborde, rien n'est coupé", () => {
  for (const width of WIDTHS) {
    for (const language of LANGUAGES) {
      test(`${width} px, ${language}`, async ({ page }) => {
        await without3D(page);
        await remember(page, "language", language);
        await page.setViewportSize({ width, height: width < 800 ? 780 : 900 });
        await page.goto("/");
        await expect(page.locator("html")).toHaveAttribute("lang", language);
        await page.evaluate(() => document.fonts.ready);

        for (const [index] of [0, 1, 2, 3, 4].entries()) {
          if (index > 0) await page.locator(".projects li > button").nth(index).click();
          const faults = await page.evaluate(() => {
            const { scrollWidth, clientWidth } = document.documentElement;
            const found = scrollWidth > clientWidth ? [`page : ${scrollWidth} px pour ${clientWidth}`] : [];
            const texts = "h1, h2, h3, button, a, label span, legend, label, p, li";
            for (const element of document.querySelectorAll<HTMLElement>(texts)) {
              if (!element.checkVisibility({ visibilityProperty: true }) || element.closest(".trap")) continue;
              if (element.closest("li")?.offsetHeight === 1) continue; // folded on purpose, for screen readers
              const box = element.getBoundingClientRect();
              const name = `${element.tagName} « ${element.textContent!.trim().slice(0, 40)} »`;
              if (box.left < -0.5 || box.right > clientWidth + 0.5) found.push(`${name} sort de l'écran`);
              if (element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0) found.push(`${name} est coupé`);
            }
            return found;
          });
          expect(faults).toEqual([]);
        }
      });
    }
  }
});

test("sur les plus petits téléphones, le logo et le bouton du haut ne se touchent pas", async ({ page }) => {
  await without3D(page);
  const gaps: Record<string, number> = {};
  for (const language of LANGUAGES) {
    await page.goto("/");
    await page.evaluate((l) => localStorage.setItem("language", l), language);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 335, 350, 351, 360, 380]) {
      await page.setViewportSize({ width, height: 640 });
      gaps[`${width} px, ${language}`] = await page.evaluate(() => {
        const side = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        return Math.round(side("header .btn").left - side("header .name svg").right);
      });
    }
  }
  expect(Object.entries(gaps).filter(([, gap]) => gap < 8)).toEqual([]);
});

test("polices en retard : rien ne bouge dans l'accueil quand elles arrivent", async ({ page }) => {
  await without3D(page);
  const moved: string[] = [];
  for (const language of LANGUAGES) {
    for (const width of [360, 390, 412, 430, 820, 1440]) {
      let release = () => {};
      const held = new Promise<void>((resolve) => (release = resolve));
      await page.route("**/*.woff2", async (route) => {
        await held;
        await route.continue();
      });
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/", { waitUntil: "commit" });
      await page.evaluate((l) => localStorage.setItem("language", l), language);
      await page.goto("/", { waitUntil: "commit" });
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      const cta = page.locator(".hero .btn");
      const loaded = () => page.evaluate(() => document.fonts.check("600 30px Unbounded") && document.fonts.check('30px "Onest Variable"'));
      await expect(cta).toBeVisible();
      expect(await loaded(), "the fonts must really be late").toBe(false);
      const before = (await cta.boundingBox())!.y;
      release();
      await expect.poll(loaded).toBe(true);
      const after = (await cta.boundingBox())!.y;
      if (Math.abs(after - before) > 1) moved.push(`${width} px, ${language} : ${Math.round(after - before)} px`);
      await page.unroute("**/*.woff2");
    }
  }
  expect(moved).toEqual([]);
});

for (const theme of ["light", "dark"] as const) {
  test(`contraste des textes, thème ${theme}`, async ({ page }) => {
    await without3D(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await remember(page, "theme", theme);
    await page.goto("/");
    // With the error messages on show: they are read too.
    await page.getByRole("button", { name: "Envoyer mon message" }).click();
    const { weak, checked } = await page.evaluate(() => {
      const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
      const pen = canvas.getContext("2d", { willReadFrequently: true })!;
      const read = (color: string) => {
        pen.clearRect(0, 0, 1, 1);
        pen.fillStyle = color;
        pen.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
        return { rgb: [r, g, b], a: a / 255 };
      };
      const over = (top: ReturnType<typeof read>, under: number[]) =>
        top.rgb.map((value, i) => value * top.a + under[i] * (1 - top.a));
      const light = (rgb: number[]) =>
        rgb
          .map((value) => value / 255)
          .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
          .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
      const ratio = (a: number[], b: number[]) => {
        const [x, y] = [light(a), light(b)].sort((m, n) => n - m);
        return (x + 0.05) / (y + 0.05);
      };
      // The page behind everything is a gradient of three colours: the worst one counts.
      const probe = document.body.appendChild(document.createElement("i"));
      const grounds = ["--sky", "--bg", "--floor"].map((name) => {
        probe.style.color = `var(${name})`;
        return read(getComputedStyle(probe).color).rgb;
      });
      probe.remove();

      const weak: string[] = [];
      let checked = 0;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode.textContent!.trim();
        const element = walker.currentNode.parentElement!;
        if (!text || element.closest("script, style, noscript, .trap, svg")) continue;
        if (!element.checkVisibility({ visibilityProperty: true })) continue;
        const layers: ReturnType<typeof read>[] = [];
        let opacity = 1;
        for (let e: HTMLElement | null = element; e; e = e.parentElement) {
          const style = getComputedStyle(e);
          opacity *= Number(style.opacity);
          if (e !== document.body && e !== document.documentElement) layers.unshift(read(style.backgroundColor));
        }
        const worst = Math.min(
          ...grounds.map((ground) => {
            const back = layers.reduce((under, layer) => over(layer, under), ground);
            const ink = read(getComputedStyle(element).color);
            return ratio(over({ ...ink, a: ink.a * opacity }, back), back);
          }),
        );
        checked++;
        if (worst < 4.5) weak.push(`${worst.toFixed(2)} « ${text.slice(0, 50)} »`);
      }
      return { weak, checked };
    });
    expect(checked).toBeGreaterThan(40);
    expect(weak).toEqual([]);
  });
}

for (const [name, viewport] of Object.entries({
  ordinateur: { width: 1440, height: 900 },
  telephone: { width: 390, height: 844 },
})) {
  test(`au clavier, l'élément choisi est toujours visible, ${name}`, async ({ page }) => {
    await without3D(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    await page.goto("/");
    const seen: string[] = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      await page.waitForTimeout(30);
      const stop = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement;
        if (element === document.body) return null;
        const field = element.matches("input[type=radio]") ? element.closest("label")! : element;
        const { left, right, top, bottom } = field.getBoundingClientRect();
        const middle = document.elementFromPoint((left + right) / 2, Math.min((top + bottom) / 2, innerHeight - 1));
        // The ring is an outline, or a shadow around the fields. Radios wear it on their label.
        const marked = [element, element.nextElementSibling].some((e) => {
          if (!e) return false;
          const { outlineStyle, boxShadow } = getComputedStyle(e);
          return outlineStyle !== "none" || (e === element && e.matches("input, textarea") && boxShadow !== "none");
        });
        const inside = left >= 0 && right <= innerWidth && bottom > 0 && top < innerHeight;
        return {
          name: `${element.tagName} ${element.getAttribute("name") ?? element.textContent!.trim().slice(0, 30)}`,
          visible: inside && !!middle && (field.contains(middle) || middle.contains(field)),
          marked,
        };
      });
      if (!stop) break;
      expect(stop, stop.name).toMatchObject({ visible: true, marked: true });
      seen.push(stop.name);
    }
    expect(seen.length).toBeGreaterThan(15);
    for (const field of ["kind", "name", "email", "message", "Envoyer mon message"])
      expect(seen.some((stop) => stop.endsWith(field)), field).toBe(true);
    expect(seen.some((stop) => stop.endsWith("reference"))).toBe(false);
  });
}

test("poids au premier affichage", async ({ page }) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  const urls = new Map<string, string>();
  const weights: Record<string, number> = {};
  session.on("Network.responseReceived", ({ requestId, response }) => urls.set(requestId, response.url));
  session.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
    weights[new URL(urls.get(requestId)!).pathname] = encodedDataLength;
  });
  await page.goto("/");
  await ready(page);
  await page.waitForTimeout(500);

  const is3D = (path: string) => /engine-|\/projects\/tuk\/(level|text|phone|layout)/.test(path);
  const total = (wanted: boolean) =>
    Object.entries(weights).reduce((sum, [path, size]) => (is3D(path) === wanted ? sum + size : sum), 0) / 1024;
  console.log(`hors 3D ${total(false).toFixed(0)} Ko, 3D ${total(true).toFixed(0)} Ko`);
  expect(total(true)).toBeGreaterThan(100); // the names above still match the files
  expect(total(false)).toBeLessThan(200);
  expect(total(true)).toBeLessThan(400);
});

test("sur téléphone, le lien vers les projets se touche sur toute sa hauteur, avec la 3D", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await ready(page);
  const covered = await page.getByRole("link", { name: "Voir mes projets" }).evaluate((link) => {
    const { left, top, bottom } = link.getBoundingClientRect();
    return [top + 2, (top + bottom) / 2, bottom - 2].filter((y) => document.elementFromPoint(left + 20, y) !== link);
  });
  expect(covered).toEqual([]);
});

test("message sans réseau : on le dit, et rien n'est perdu", async ({ page, context }) => {
  await page.goto("/");
  await page.getByText("Un site", { exact: true }).click();
  await page.getByLabel("Votre nom").fill("Ama");
  await page.getByLabel("Votre e-mail").fill("ama@example.com");
  await page.getByLabel("Votre projet en quelques mots").fill("Une boutique pour mes tissus.");
  await context.setOffline(true); // nothing leaves this computer
  await page.getByRole("button", { name: "Envoyer mon message" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".answer")).toContainText("Réessayez");
  await expect(page.getByRole("button", { name: "Envoyer mon message" })).toBeFocused();
  await expect(page.getByLabel("Votre projet en quelques mots")).toHaveValue("Une boutique pour mes tissus.");
  await expect(page.getByRole("button", { name: "Envoyer mon message" })).toBeEnabled();
});
