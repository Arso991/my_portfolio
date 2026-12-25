import { expect, test } from "vitest";
import { Turn } from "../../src/scene/turn";

const TAU = Math.PI * 2;
const mouse = { width: 400, touch: false, reversed: false };
const rest = (turn: Turn, calm = false) => {
  let frames = 0;
  while (turn.step(16, calm) && frames < 2000) frames++;
  return frames;
};

test("tirer de toute la largeur fait un tour complet", () => {
  const turn = new Turn();
  turn.grab(0, 0, 0, mouse);
  turn.drag(400, 0, 16);
  expect(turn.spin).toBeCloseTo(TAU, 9);
});

test("vu de dos, le modèle suit quand même la main", () => {
  const turn = new Turn();
  turn.grab(0, 0, 0, { ...mouse, reversed: true });
  turn.drag(100, 0, 16);
  expect(turn.spin).toBeCloseTo(-TAU / 4, 9);
});

test("au doigt, il ne bascule pas : le défilement reste au visiteur", () => {
  const turn = new Turn();
  turn.grab(0, 0, 0, { ...mouse, touch: true });
  turn.drag(50, 300, 16);
  expect(turn.tip).toBe(0);
});

test("à la souris, la bascule est limitée", () => {
  const turn = new Turn();
  turn.grab(0, 0, 0, mouse);
  turn.drag(0, 5000, 16);
  expect(turn.tip).toBe(1.25);
  turn.drag(0, -9000, 32);
  expect(turn.tip).toBe(-1.25);
});

test("sans prise en main, un mouvement du pointeur ne fait rien", () => {
  const turn = new Turn();
  turn.drag(300, 0, 16);
  expect(turn.spin).toBe(0);
});

test("lâché en mouvement, il continue puis s'arrête", () => {
  const turn = new Turn();
  turn.grab(0, 0, 0, mouse);
  turn.drag(60, 0, 16);
  turn.release(20);
  const before = turn.spin;
  expect(turn.step(16, false)).toBe(true);
  expect(turn.spin).toBeGreaterThan(before);
  expect(rest(turn)).toBeLessThan(2000);
});

test("il revient de face, puis ne demande plus rien", () => {
  const turn = new Turn();
  turn.grab(0, 0, 0, mouse);
  turn.drag(150, 40, 16);
  turn.release(500);
  turn.goHome();
  expect(rest(turn)).toBeLessThan(2000);
  expect([turn.spin, turn.tip, turn.loose, turn.still]).toEqual([0, 0, 0, 1]);
  expect(turn.step(16, false)).toBe(false);
});

test("animations réduites : retour de face immédiat", () => {
  const turn = new Turn();
  turn.grab(0, 0, 0, mouse);
  turn.drag(150, 0, 16);
  turn.release(20);
  turn.goHome();
  turn.step(16, true);
  expect(turn.spin).toBe(0);
});
