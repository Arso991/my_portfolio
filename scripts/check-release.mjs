// Before putting the site online: npm run check:release
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SETTINGS = ["VITE_EMAILJS_SERVICE_ID", "VITE_EMAILJS_TEMPLATE_ID", "VITE_EMAILJS_PUBLIC_KEY"];

// What must not be in the built files. The form's own example addresses are fine.
const LEFTOVERS = [
  ["Pedro", /Pedro/],
  ["exemple.com", /(?<!\bnom@)\bexemple\.com|(?<!\bname@)\bexample\.com/],
  ['href="#"', /href(=|:)\s*["'`]#["'`]/],
];

/** files: name → text of each built file. Returns one sentence per problem. */
export function findProblems({ email, url, settings, files }) {
  const problems = [];
  if (!email) problems.push("CONTACT_EMAIL est vide dans src/data/site.ts : l'adresse e-mail n'apparaît pas sur le site.");
  if (!url?.startsWith("https://"))
    problems.push("SITE_URL doit être l'adresse complète du site (https://…) dans src/data/site.ts.");
  for (const name of SETTINGS)
    if (!settings[name]) problems.push(`${name} manque dans .env.local : le formulaire ne pourra rien envoyer.`);
  if (Object.keys(files).length === 0) problems.push("Le dossier dist est vide : lancez d'abord npm run build.");
  for (const [file, text] of Object.entries(files))
    for (const [name, pattern] of LEFTOVERS) if (pattern.test(text)) problems.push(`${file} : « ${name} » est resté.`);
  return problems;
}

async function readBuild(dist) {
  if (!existsSync(dist)) return {};
  const names = (await readdir(dist, { recursive: true })).filter((name) => /\.(html|js|css|svg|json)$/.test(name));
  return Object.fromEntries(await Promise.all(names.map(async (name) => [name, await readFile(path.join(dist, name), "utf8")])));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { loadEnv } = await import("vite");
  const { CONTACT_EMAIL, SITE_URL } = await import("../src/data/site.ts");
  const root = path.resolve(import.meta.dirname, "..");
  const problems = findProblems({
    email: CONTACT_EMAIL,
    url: SITE_URL,
    settings: loadEnv("production", root),
    files: await readBuild(path.join(root, "dist")),
  });
  if (problems.length > 0) {
    console.error(`Pas encore prêt :\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
    process.exit(1);
  }
  console.log("Prêt à mettre en ligne.");
}
