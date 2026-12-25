// The states of the model: every number it needs, so that any two can be blended.
// Approved on the prototype. Do not change a value without comparing with tests/scene/fixtures/poses.json.
import { clamp, lerp, ramp, settle } from "./math";

/** What the site on show is made of: d sheets (page and blocks), c texts, and how far each sheet floats when apart. */
export interface Counts {
  d: number;
  c: number;
  rise: number[];
}

export interface Pose {
  /** rotation */
  rx: number;
  ry: number;
  rz: number;
  /** height (Z) and opacity (A) of the device, the plan, the sheets and the texts */
  baseZ: number;
  baseA: number;
  planZ: number;
  planA: number;
  dZ: number[];
  dA: number[];
  cZ: number[];
  cA: number[];
  /** 1: the screen gives its own light and ignores the lamps */
  lit: number;
  /** the phone: opacity, place, scale */
  pA: number;
  px: number;
  py: number;
  pz: number;
  ps: number;
  /** the box to fit in the slot */
  z0: number;
  z1: number;
  hw: number;
  hh: number;
  /** shade on the ground, labels, and the axis used to turn by hand (1: flat on the table) */
  wall: number;
  tag: number;
  tt: number;
}

const each = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  const mixed: Record<string, number | number[]> = {};
  for (const key of Object.keys(a) as (keyof Pose)[]) {
    const [from, to] = [a[key], b[key]];
    mixed[key] = Array.isArray(from)
      ? from.map((v, i) => lerp(v, (to as number[])[i], t))
      : lerp(from, to as number, t);
  }
  return mixed as unknown as Pose;
}

export function exploded({ d, c, rise }: Counts): Pose {
  return {
    rx: -0.98,
    ry: 0,
    rz: 0.6,
    baseZ: 0,
    baseA: 1,
    planZ: 400,
    planA: 1,
    dZ: each(d, (i) => 800 + rise[i]),
    dA: each(d, () => 1),
    cZ: each(c, (i) => 1290 + (i % 3) * 8),
    cA: each(c, () => 1),
    lit: 0,
    pA: 0,
    px: 820,
    py: -230,
    pz: 700,
    ps: 1,
    z0: 0,
    z1: 1300,
    hw: 845,
    hh: 545,
    wall: 1,
    tag: 1,
    tt: 1,
  };
}

/** On arrival the finished stack comes apart, once. */
export function opening(t: number, counts: Counts): Pose {
  const open = exploded(counts);
  if (t >= 1) return open;
  const shut = { ...open, planZ: 0, dZ: open.dZ.map(() => 0), cZ: open.cZ.map(() => 0), tag: 0 };
  return mixPose(shut, open, t);
}

/** m runs from 0 to 4 through the four steps. */
export function assembling(m: number, { d, c }: Counts): Pose {
  const land = (from: number, n: number) =>
    each(n, (i) => settle((m - from - (i * 0.42) / Math.max(n, 1)) / 0.42));
  const sheets = land(1, d);
  const texts = land(2, c);
  const up = ramp(m, 3.3, 3.85);
  const base = settle((m - 3) / 0.4);
  const phone = settle((m - 3.55) / 0.4);
  const tilt = ramp(m, 0.1, 3.2);
  return {
    rx: lerp(lerp(-0.86, -0.68, tilt), -0.09, up),
    ry: lerp(0, -0.4, up),
    rz: lerp(lerp(0.5, 0.32, tilt), 0, up),
    baseZ: -620 * (1 - base),
    baseA: clamp((m - 3) / 0.15),
    planZ: 0,
    planA: 1,
    dZ: sheets.map((q) => 560 * (1 - q)),
    dA: sheets.map((q) => clamp(q * 2.2)),
    cZ: texts.map((q) => 460 * (1 - q)),
    cA: texts.map((q) => clamp(q * 2.2)),
    lit: ramp(m, 3.6, 3.9),
    pA: clamp(phone * 2),
    px: 800,
    py: -190,
    pz: 150 + 520 * (1 - phone),
    ps: 1,
    z0: -20,
    z1: lerp(lerp(120, 320, ramp(m, 0.9, 1.2)), 60, ramp(m, 3, 3.6)),
    hw: lerp(845, 930, up),
    hh: lerp(545, 600, up),
    wall: 1,
    tag: 0,
    tt: 1 - up,
  };
}

export function onPhone(counts: Counts): Pose {
  const none = (n: number) => each(n, () => 0);
  return {
    ...assembling(4, counts),
    rx: -0.05,
    ry: -0.42,
    baseA: 0,
    planA: 0,
    dA: none(counts.d),
    cA: none(counts.c),
    px: 0,
    py: 0,
    pz: 0,
    hw: 260,
    hh: 440,
    wall: 0,
  };
}
