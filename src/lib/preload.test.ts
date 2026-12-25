import { expect, test } from "vitest";
import { shouldPreload } from "./preload";

test("rien d'avance quand le visiteur économise ses données", () => {
  expect(shouldPreload({ connection: { saveData: true } })).toBe(false);
  expect(shouldPreload({ connection: { saveData: false } })).toBe(true);
  expect(shouldPreload({})).toBe(true);
});
