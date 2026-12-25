import { expect, it } from "vitest";
import { iconSvg, logoSvg } from "../../src/lib/logo";

const COLORS = { fill: "#0a7f7d", dark: "#0b5452", light: "#aad3d3", edge: "#0d0d12", cursor: "#ffb22e" };
const letters = (svg: string) => svg.match(/class="lt"/g)?.length;

it("draws six letters and the pointer in the logo", () => {
  const svg = logoSvg(COLORS);
  expect(letters(svg)).toBe(6);
  expect(svg).toContain('class="cur"');
});

it("keeps the A and the pointer in the icon, on a square", () => {
  const svg = iconSvg(COLORS);
  expect(letters(svg)).toBe(1);
  expect(svg).toContain('class="cur"');
  const [, , width, height] = svg.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  expect(width).toBe(height);
});
