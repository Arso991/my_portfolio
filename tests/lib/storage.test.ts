import { expect, test, vi } from "vitest";
import { readStored, writeStored } from "../../src/lib/storage";

test("relit ce qui a été écrit", () => {
  writeStored("theme", "dark");
  expect(readStored("theme")).toBe("dark");
  expect(readStored("absent")).toBeNull();
});

test("ce qui vaut pour la visite n'est pas gardé pour la suivante", () => {
  writeStored("project", "calen", "sessionStorage");
  expect(readStored("project", "sessionStorage")).toBe("calen");
  expect(readStored("project")).toBeNull();
});

test("ne lève jamais d'erreur quand le stockage est bloqué", () => {
  const blocked = () => {
    throw new DOMException("denied", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  expect(readStored("theme")).toBeNull();
  expect(() => writeStored("theme", "dark")).not.toThrow();
});
