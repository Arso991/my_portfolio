import { expect, test } from "vitest";
import { translations } from "../../src/i18n/translations";

test("les deux langues ont les mêmes textes, sans oubli", () => {
  expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.fr).sort());
  for (const texts of [translations.fr, translations.en]) {
    for (const [key, value] of Object.entries(texts)) expect(value.trim(), key).not.toBe("");
  }
});

test.each(["Pedro", "React", "API", "frontend"])("aucun texte ne contient « %s »", (word) => {
  for (const texts of [translations.fr, translations.en]) {
    for (const [key, value] of Object.entries(texts)) {
      expect(value.toLowerCase(), key).not.toMatch(new RegExp(`\\b${word.toLowerCase()}\\b`));
    }
  }
});

test("l'accueil et le contact disent ce que la spec demande", () => {
  expect(translations.fr.heroTitle).toBe("Je conçois et construis votre site ou votre application.");
  expect(translations.fr.contactTitle).toBe("Parlez-moi de votre projet.");
  expect(translations.fr.documentTitle).toBe("Arsène, développeur de sites et d'applications");
  expect(translations.en.documentTitle).toBe("Arsène, website and app developer");
});
