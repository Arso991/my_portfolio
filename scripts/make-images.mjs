// Draws the icons and the sharing image: npm run images
// To run again when the logo, the colours or the home page change.
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { preview } from "vite";
import { iconSvg } from "../src/lib/logo.ts";

const PUBLIC = path.resolve(import.meta.dirname, "../public");
const COLORS = { fill: "#0a7f7d", dark: "#0b5452", light: "#aad3d3", edge: "#0d0d12", cursor: "#ffb22e" };
const SKY = "#dce5f1";

const icon = iconSvg(COLORS);
await writeFile(path.join(PUBLIC, "favicon.svg"), icon);

// Phones cut the corners and dislike transparency: some air, and the colour of the sky.
await sharp({ create: { width: 180, height: 180, channels: 3, background: SKY } })
  .composite([{ input: await sharp(Buffer.from(icon), { density: 300 }).resize(144, 144).png().toBuffer() }])
  .png({ palette: true })
  .toFile(path.join(PUBLIC, "apple-touch-icon.png"));

const server = await preview({ preview: { port: 4174, strictPort: true } });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=vulkan", "--enable-gpu", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
    colorScheme: "light",
    locale: "fr-FR",
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('.hero .slot[data-state="ready"]').waitFor();
  await page.waitForTimeout(3000); // the layers finish opening
  const picture = await page.screenshot({
    style: "header nav, header .theme, header .language, .go { visibility: hidden !important }",
  });
  await sharp(picture).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(PUBLIC, "og.jpg"));
} finally {
  await browser.close();
  await server.close();
}
