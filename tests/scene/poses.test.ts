import { expect, test } from "vitest";
import reference from "./fixtures/poses.json";
import { assembling, exploded, mixPose, onPhone, opening, type Pose } from "../../src/scene/poses";

// Same site as the reference: three sheets, four texts.
const COUNTS = { d: 3, c: 4, rise: [0, 26, 66] };

/** The movement was approved on the prototype: every number must be the same. */
function same(actual: Pose, expected: object) {
  expect(Object.keys(actual).sort()).toEqual(Object.keys(expected).sort());
  for (const [key, value] of Object.entries(expected)) {
    const got = actual[key as keyof Pose];
    const pairs = Array.isArray(value) ? value.map((v, i) => [(got as number[])[i], v]) : [[got as number, value]];
    if (Array.isArray(value)) expect((got as number[]).length, key).toBe(value.length);
    for (const [a, b] of pairs) expect(Math.abs(a - b), `${key} : ${a} au lieu de ${b}`).toBeLessThan(1e-9);
  }
}

test("vue éclatée", () => same(exploded(COUNTS), reference.exploded));
test("vue téléphone", () => same(onPhone(COUNTS), reference.onPhone));
test.each(Object.entries(reference.opening))("ouverture à %s", (t, pose) => same(opening(Number(t), COUNTS), pose));
test.each(Object.entries(reference.assembling))("assemblage à %s", (m, pose) =>
  same(assembling(Number(m), COUNTS), pose),
);

test("deux poses se mélangent, listes comprises", () => {
  const [a, b] = [exploded(COUNTS), onPhone(COUNTS)];
  const half = mixPose(a, b, 0.5);
  expect(half.rx).toBeCloseTo((a.rx + b.rx) / 2, 12);
  expect(half.dZ[2]).toBeCloseTo((a.dZ[2] + b.dZ[2]) / 2, 12);
});
