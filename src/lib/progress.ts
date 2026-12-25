export const STEPS = 4;

/** Where the page stands in the method, from 0 (not started) to 4 (site online). */
export function methodProgress(scrollY: number, top: number, height: number, viewport: number): number {
  const done = (scrollY - top) / (height - viewport);
  return Math.min(1, Math.max(0, done)) * STEPS;
}

export const stepAt = (progress: number): 0 | 1 | 2 | 3 =>
  Math.min(STEPS - 1, Math.floor(progress + 0.001)) as 0 | 1 | 2 | 3;

/** Scroll position that shows a step almost finished. */
export const stepScroll = (step: number, top: number, height: number, viewport: number): number =>
  top + ((height - viewport) * (step + 0.8)) / STEPS;
