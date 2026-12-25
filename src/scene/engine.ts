// What the model shows at each moment: scrolling, change of project or view, turning by hand.
import { FIRST_PROJECT, type ProjectId, type View } from "../data/projects";
import { methodProgress, stepAt } from "../lib/progress";
import { loadSite } from "./assets";
import { clamp, lerp, ramp } from "./math";
import { Model, type Box } from "./model";
import { assembling, exploded, mixPose, onPhone, opening, type Counts, type Pose } from "./poses";
import { readPalette } from "./textures";
import { createTicker } from "./ticker";
import { Turn } from "./turn";

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  slots: { hero: HTMLElement; method: HTMLElement; projects: HTMLElement };
  method: HTMLElement;
  /** Names of the layers, from top to bottom: texts, design, plan, base. */
  labels: HTMLElement[];
  reducedMotion: boolean;
  /** The project on show when the page opens. */
  project: ProjectId;
  /** The chosen project never arrived and the visitor has left: back to the last one on show. */
  onBackTo(id: ProjectId): void;
  /** The graphics card gave up. */
  onLost(): void;
}

export interface SceneHandle {
  /** The last call wins. Rejects, and the model fades out, when the project cannot be loaded. */
  showProject(id: ProjectId): Promise<void>;
  setView(view: View): void;
  /** After a change of theme or language. */
  refresh(): void;
  destroy(): void;
}

const FLY_OFF = 420;
const LAND = FLY_OFF * 1.7;
const VIEW_CHANGE = 1100;

const POSES: Record<View, (counts: Counts) => Pose> = {
  desktop: (counts) => assembling(4, counts),
  phone: onPhone,
  exploded,
};

const boxOf = (element: HTMLElement): Box => {
  const r = element.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
};
const mixBox = (a: Box, b: Box, t: number): Box => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});

/** Where `ramp(t, 0, 1)` equals q. */
const unramp = (q: number) => 0.5 - Math.sin(Math.asin(1 - 2 * q) / 3);

/**
 * The canvases need the real font: without it they would keep the replacement for ever.
 * Only the first of the list is awaited: a replacement missing from the device would end the wait.
 */
const fontReady = (fonts: string) =>
  Promise.race([
    document.fonts.load(`600 30px ${fonts.split(",")[0]}`),
    new Promise((resolve) => setTimeout(resolve, 3000)),
  ]).catch(() => {});

export async function createScene(options: SceneOptions): Promise<SceneHandle> {
  const { canvas, slots, method, labels, reducedMotion: calm } = options;
  const palette = readPalette();
  const [first] = await Promise.all([
    loadSite(options.project).catch((error) => {
      if (options.project === FIRST_PROJECT) throw error;
      return loadSite(FIRST_PROJECT);
    }),
    fontReady(palette.font),
  ]);

  const model = new Model(canvas, palette);
  model.addSite(first);
  await model.paint(palette);

  const turn = new Turn();
  const events = new AbortController();
  const { signal } = events;

  let width = 1;
  let height = 1;
  let resolution = 2;
  let frameTime = 16;
  let born = 0;

  // The site on show, and the change under way.
  let wanted = first.id;
  let onShow = first.id;
  let swap: { start: number; q: number; next: ProjectId | null; landing: boolean } | null = null;
  let missing = false; // the wanted project could not be loaded
  let absence = 0;
  let left = false; // onBackTo already said

  // The view, and the pose it started from.
  let view: View = "desktop";
  let viewTime = 1;
  let viewFrom: Pose | null = null;
  let shown: Pose | null = null;
  let leftExploded = false;

  let progress = -1; // position in the method, a little behind the scroll
  const look = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  let lastScroll = window.scrollY;
  let tip = 0; // forward tilt of the model as last drawn

  const ticker = createTicker(draw);
  const { wake } = ticker;

  function show(id: ProjectId) {
    model.show(id);
    onShow = id;
    viewFrom = null;
    viewTime = 1;
    shown = null;
    missing = false;
  }

  function resize() {
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    model.resize(width, height, Math.min(window.devicePixelRatio || 1, resolution));
    wake();
  }

  /** Lowers the resolution on slow devices. */
  function adapt(now: number, dt: number) {
    frameTime = lerp(frameTime, dt, 0.04);
    if (now > 6000 && frameTime > 40 && resolution > 1) {
      resolution = Math.max(1, resolution - 0.5);
      frameTime = 16;
      model.resize(width, height, Math.min(window.devicePixelRatio || 1, resolution));
    }
  }

  /** Moves the change of project on. Returns how far the sheets have flown off. */
  function changeSite(now: number): number {
    if (!swap) return 0;
    if (!swap.landing) {
      const t = (now - swap.start) / FLY_OFF;
      swap.q = ramp(t, 0, 1);
      if (t < 1 || !swap.next) return swap.q;
      show(swap.next);
      swap = { start: now, q: 1, next: null, landing: true };
      return 1;
    }
    const t = (now - swap.start) / LAND;
    swap.q = 1 - ramp(t, 0, 1);
    if (t >= 1) swap = null;
    return swap?.q ?? 0;
  }

  /** Draws one picture. True while something still moves. */
  function draw(now: number, dt: number): boolean {
    adapt(now, dt);
    born ||= now;
    const y = window.scrollY;
    const top = method.offsetTop;
    const span = method.offsetHeight;
    const target = methodProgress(y, top, span, height);
    const hero = clamp(y / top); // 0 at home, 1 when the method starts
    const out = clamp((y - (top + span - height)) / height); // 1 in the projects

    if (Math.abs(y - lastScroll) > 1 && !turn.held) turn.goHome();
    lastScroll = y;
    let moving = turn.step(dt, calm);

    const goal = calm ? stepAt(target) + 1 : target;
    const follow = calm || progress < 0 || Math.abs(goal - progress) > 1.6;
    progress = follow ? goal : lerp(progress, goal, 1 - Math.pow(0.0012, (dt / 1000) * 1.6));
    if (Math.abs(goal - progress) < 0.0005) progress = goal;
    moving ||= progress !== goal;

    const lean = 1 - Math.pow(0.94, dt / (1000 / 60));
    for (const axis of ["x", "y"] as const) {
      look[axis] = lerp(look[axis], pointer[axis], lean);
      if (Math.abs(look[axis] - pointer[axis]) < 0.0005) look[axis] = pointer[axis];
      moving ||= look[axis] !== pointer[axis];
    }

    if (out >= 0.02) left = false;
    else if (missing && !left) {
      left = true;
      options.onBackTo(onShow);
    }

    const gone = changeSite(now);
    moving ||= swap !== null && (swap.landing || swap.next !== null || swap.q < 1);

    const boxes = { hero: boxOf(slots.hero), method: boxOf(slots.method), projects: boxOf(slots.projects) };
    if (boxes.projects.y + boxes.projects.h < -200) {
      canvas.style.visibility = "hidden";
      for (const label of labels) label.style.opacity = "0";
      return moving;
    }
    canvas.style.visibility = "";

    const counts = model.counts();
    let box: Box;
    let pose: Pose;
    if (hero < 1) {
      const t = calm ? Number(hero > 0.5) : ramp(hero, 0.05, 0.95);
      const age = calm ? 1 : ramp(now - born, 250, 1900);
      moving ||= age < 1;
      box = mixBox(boxes.hero, boxes.method, t);
      pose = mixPose(opening(age, counts), assembling(progress, counts), t);
      // The finished site leaves; the method starts again from the plan.
      const sheets = clamp(1 - t * 1.7);
      pose.dA = pose.dA.map(() => sheets);
      pose.cA = pose.cA.map(() => clamp(1 - t * 2.3));
      pose.baseA = sheets;
      pose.tag = 1 - t * 4;
    } else {
      const t = calm ? Number(out > 0.5) : ramp(out, 0, 1);
      box = mixBox(boxes.method, boxes.projects, t);
      pose = assembling(progress, counts);
      if (view !== "desktop" || viewTime < 1) {
        viewTime = calm ? 1 : Math.min(1, viewTime + dt / VIEW_CHANGE);
        moving ||= viewTime < 1;
        const goalPose = POSES[view](counts);
        const e = ramp(viewTime, 0, 1);
        shown = viewFrom ? mixPose(viewFrom, goalPose, e) : goalPose;
        pose = mixPose(pose, shown, t);
        if (view === "exploded") pose.tag = t * ramp(viewTime, 0.7, 1);
        // Leave room for the labels.
        const share = view === "exploded" ? e : leftExploded ? 1 - e : 0;
        const room = (width <= 860 ? 96 : width <= 1100 ? 110 : 60) * t * share;
        box = { ...box, x: box.x - room / 2, w: box.w - room };
      }

      const absent = missing ? 1 : 0;
      absence = calm ? absent : absence + clamp(absent - absence, -dt / FLY_OFF, dt / FLY_OFF);
      moving ||= absence !== absent;
      fade(pose, 1 - absence * t);
    }

    if (gone) {
      pose.dA = pose.dA.map((a) => a * (1 - gone));
      pose.cA = pose.cA.map((a) => a * (1 - gone));
      pose.dZ = pose.dZ.map((z, i) => z + (i ? 330 : 60) * gone);
      pose.cZ = pose.cZ.map((z) => z + 420 * gone);
    }

    model.pose(pose, box, turn, look, 1 - gone);
    tip = pose.rx + look.y * 0.12 + turn.tip;
    placeLabels(pose);
    model.render();
    return moving;
  }

  function fade(pose: Pose, share: number) {
    if (share === 1) return;
    pose.dA = pose.dA.map((a) => a * share);
    pose.cA = pose.cA.map((a) => a * share);
    pose.baseA *= share;
    pose.planA *= share;
    pose.pA *= share;
    pose.wall *= share;
    pose.tag *= share;
  }

  function placeLabels(pose: Pose) {
    const heights = [pose.cZ[0], pose.dZ[0], pose.planZ, pose.baseZ];
    labels.forEach((label, i) => {
      label.style.opacity = String(clamp(pose.tag * 3 - 2) * turn.still);
      if (pose.tag < 0.6) return;
      const base = i === labels.length - 1;
      const { x, y } = model.corner(base ? 845 : 800, base ? 545 : 500, heights[i]);
      label.style.transform = `translate(${x}px,${y}px) translateY(-50%)`;
    });
  }

  // ---------- the visitor ----------

  /** Lying flat, the model turns around the vertical of the page: seen from below, the hand goes the other way. */
  const lyingFlat = () => window.scrollY < method.offsetTop + method.offsetHeight * 0.7 || view === "exploded";

  let hand = -1; // the pointer that holds the model: a second finger changes nothing
  for (const slot of Object.values(slots)) {
    slot.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button || turn.held) return;
        hand = event.pointerId;
        turn.grab(event.clientX, event.clientY, performance.now(), {
          width: clamp(slot.clientWidth, 260, 620),
          touch: event.pointerType === "touch",
          reversed: tip > 0.05 && lyingFlat(),
        });
        slot.setPointerCapture(event.pointerId);
        slot.classList.add("held");
        wake();
      },
      { signal },
    );
    slot.addEventListener(
      "pointermove",
      (event) => {
        if (!turn.held || event.pointerId !== hand) return;
        turn.drag(event.clientX, event.clientY, performance.now());
        wake();
      },
      { signal },
    );
    for (const end of ["pointerup", "pointercancel"] as const) {
      slot.addEventListener(
        end,
        (event) => {
          if (event.pointerId !== hand) return;
          turn.release(performance.now());
          slot.classList.remove("held");
          wake();
        },
        { signal },
      );
    }
  }

  if (!calm && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener(
      "pointermove",
      (event) => {
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
        wake();
      },
      { passive: true, signal },
    );
  }

  window.addEventListener("scroll", wake, { passive: true, signal });
  let resizing: ReturnType<typeof setTimeout>;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizing);
      resizing = setTimeout(resize, 120);
      wake();
    },
    { signal },
  );
  // Texts that unfold or change language move the slots without any scroll.
  const layout = new ResizeObserver(wake);
  for (const element of [document.body, ...Object.values(slots)]) layout.observe(element);

  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      ticker.stop();
      options.onLost();
    },
    { signal },
  );

  // ---------- start ----------

  show(first.id);
  resize();

  let arriving = Promise.resolve();
  async function bring(id: ProjectId) {
    wanted = id;
    turn.goHome(); // a new project always arrives facing you
    if (!calm) {
      const now = performance.now();
      // A change already under way goes on from where it is.
      if (!swap) swap = { start: now, q: 0, next: null, landing: false };
      else if (swap.landing) swap = { start: now - FLY_OFF * unramp(swap.q), q: swap.q, next: null, landing: false };
      else swap.next = null;
    }
    wake();

    try {
      const site = await loadSite(id);
      if (wanted !== id || signal.aborted) return;
      model.addSite(site);
    } catch (error) {
      if (wanted !== id || signal.aborted) return;
      missing = true; // the sheets stay away and the device fades out too
      wake();
      throw error;
    }
    if (swap) swap.next = id;
    else show(id);
    wake();
  }

  return {
    showProject(id) {
      if (id !== wanted || missing) arriving = bring(id);
      return arriving;
    },

    setView(next) {
      if (next === view) return;
      viewFrom = shown ?? POSES[view](model.counts());
      leftExploded = view === "exploded";
      view = next;
      viewTime = 0;
      turn.goHome();
      wake();
    },

    refresh() {
      void model.paint(readPalette()).then(wake);
      wake();
    },

    destroy() {
      events.abort();
      clearTimeout(resizing);
      layout.disconnect();
      ticker.stop();
      model.dispose();
    },
  };
}
