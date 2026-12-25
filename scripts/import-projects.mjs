// Prepares the project images: node scripts/import-projects.mjs <folder>
// Reads the peeled captures (<id>-0.jpg, <id>-t.png, <id>.json…) and writes public/projects/<id>/*.webp.
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = process.argv[2];
if (!source) {
  console.error("Usage : node scripts/import-projects.mjs <dossier des captures>");
  process.exit(1);
}

// Files whose text blurs at the default quality go here: { "tuk/text": 90 }
const QUALITY = {};
const out = path.resolve(import.meta.dirname, "../public/projects");

async function importProject(id) {
  const dir = path.join(out, id);
  const from = (suffix) => path.join(source, `${id}-${suffix}`);
  const save = (image, name) =>
    image.webp({ quality: QUALITY[`${id}/${name}`] ?? 80, effort: 6 }).toFile(path.join(dir, `${name}.webp`));

  await mkdir(dir, { recursive: true });
  let levels = 0;
  while (existsSync(from(`${levels}.jpg`))) levels++;

  await Promise.all([
    copyFile(path.join(source, `${id}.json`), path.join(dir, "layout.json")),
    ...Array.from({ length: levels }, (_, i) => save(sharp(from(`${i}.jpg`)), `level-${i}`)),
    save(sharp(from("t.png")), "text"),
    save(sharp(from("m.jpg")), "phone"),
    save(sharp(from("v.jpg")), "thumb"),
    save(sharp(from(`${levels - 1}.jpg`)).composite([{ input: from("t.png") }]), "flat"),
  ]);

  const files = await readdir(dir);
  const sizes = await Promise.all(files.map(async (f) => (await stat(path.join(dir, f))).size));
  const kb = (n) => `${Math.round(n / 1024)} Ko`;
  console.log(`${id} : ${kb(sizes.reduce((a, b) => a + b, 0))} (${files.map((f, i) => `${f} ${kb(sizes[i])}`).join(", ")})`);
}

const ids = (await readdir(source)).filter((f) => f.endsWith(".json")).map((f) => path.basename(f, ".json"));
await Promise.all(ids.map(importProject));
