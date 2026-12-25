import { expect, test } from "vitest";
import { methodProgress, stepAt, stepScroll } from "../../src/lib/progress";

test("la progression va de 0 à 4 et ne dépasse jamais", () => {
  expect(methodProgress(0, 900, 3600, 900)).toBe(0);
  expect(methodProgress(900, 900, 3600, 900)).toBe(0);
  expect(methodProgress(2250, 900, 3600, 900)).toBe(2);
  expect(methodProgress(3600, 900, 3600, 900)).toBe(4);
  expect(methodProgress(9999, 900, 3600, 900)).toBe(4);
});

test("étape affichée", () => expect([0, 0.99, 1, 2.5, 4].map(stepAt)).toEqual([0, 0, 1, 2, 3]));

test("aller à une étape mène bien à cette étape", () => {
  for (const step of [0, 1, 2, 3]) {
    expect(stepAt(methodProgress(stepScroll(step, 900, 3600, 900), 900, 3600, 900))).toBe(step);
  }
});
