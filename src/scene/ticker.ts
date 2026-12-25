/** Calls `step` on every frame while it returns true, then sleeps until the next `wake()`. */
export function createTicker(step: (now: number, dt: number) => boolean) {
  let request = 0;
  let last = 0;
  let awake = false; // woken again while drawing
  let stopped = false;

  const tick = (now: number) => {
    request = 0;
    awake = false;
    const dt = last ? Math.min(60, now - last) : 16;
    last = now;
    const more = step(now, dt) || awake;
    if (more && !stopped) request ||= requestAnimationFrame(tick);
    else last = 0;
  };

  return {
    wake() {
      awake = true;
      if (!stopped) request ||= requestAnimationFrame(tick);
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(request);
      request = 0;
    },
  };
}
