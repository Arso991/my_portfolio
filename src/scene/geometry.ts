import { BufferAttribute, ExtrudeGeometry, Path, Shape, type BufferGeometry } from "three";
import { PAGE_H, PAGE_W } from "./textures";

type Outline = Pick<Path, "moveTo" | "lineTo" | "absarc">;

function roundedRect(s: Outline, x: number, y: number, w: number, h: number, r: number) {
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
}

/** Page coordinates (origin top left) to model coordinates (origin at the centre, y upwards). */
export const toModel = (x: number, y: number): [number, number] => [x - PAGE_W / 2, PAGE_H / 2 - y];

/** A plate with rounded corners, placed in page coordinates. `hole`: opening at the centre. */
export function slab(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  thickness: number,
  hole?: { w: number; h: number; r: number },
): BufferGeometry {
  const bevel = Math.min(1.6, thickness / 4);
  const [left, bottom] = toModel(x, y + h);
  const shape = new Shape();
  roundedRect(shape, left + bevel, bottom + bevel, w - 2 * bevel, h - 2 * bevel, Math.max(1, r - bevel));
  if (hole) {
    const path = new Path();
    roundedRect(path, -hole.w / 2, -hole.h / 2, hole.w, hole.h, hole.r);
    shape.holes.push(path);
  }
  return new ExtrudeGeometry(shape, {
    depth: thickness - 2 * bevel,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 10,
  }).translate(0, 0, bevel);
}

/** Cut edges a little darker, so that white sheets read on white. */
export function edged<G extends BufferGeometry>(geometry: G): G {
  const normal = geometry.attributes.normal;
  const colors = new Float32Array(normal.count * 3);
  for (let i = 0; i < normal.count; i++) colors.fill(normal.getZ(i) > 0.6 ? 1 : 0.6, i * 3, i * 3 + 3);
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return geometry;
}

/** Seen from behind, a sheet is plain: its back takes the single colour found at (x, y) on the page. */
export function plain<G extends BufferGeometry>(geometry: G, x: number, y: number): G {
  const { normal, uv } = geometry.attributes;
  for (let i = 0; i < normal.count; i++) if (normal.getZ(i) < -0.6) uv.setXY(i, x / PAGE_W, 1 - y / PAGE_H);
  return geometry;
}

/** Spreads one image over a w x h area centred on the origin. */
export function spread<G extends BufferGeometry>(geometry: G, w: number, h: number): G {
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  return geometry;
}
