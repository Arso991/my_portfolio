import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createTicker } from "../../src/scene/ticker";

beforeEach(() => vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] }));
afterEach(() => vi.useRealTimers());

test("la boucle s'arrête au repos et repart au réveil", () => {
  let left = 3;
  const step = vi.fn(() => --left > 0);
  const ticker = createTicker(step);
  vi.advanceTimersByTime(200);
  expect(step).not.toHaveBeenCalled();

  ticker.wake();
  vi.advanceTimersByTime(500);
  expect(step).toHaveBeenCalledTimes(3);

  ticker.wake();
  vi.advanceTimersByTime(500);
  expect(step).toHaveBeenCalledTimes(4);
});

test("plusieurs réveils ne lancent qu'une boucle", () => {
  const step = vi.fn(() => false);
  const ticker = createTicker(step);
  ticker.wake();
  ticker.wake();
  ticker.wake();
  vi.advanceTimersByTime(100);
  expect(step).toHaveBeenCalledTimes(1);
});

test("un réveil pendant le dernier dessin n'est pas perdu", () => {
  let calls = 0;
  const ticker = createTicker(() => {
    if (++calls === 1) ticker.wake();
    return false;
  });
  ticker.wake();
  vi.advanceTimersByTime(200);
  expect(calls).toBe(2);
});

test("après une pause, le temps écoulé reste court", () => {
  const gaps: number[] = [];
  const ticker = createTicker((_, dt) => gaps.push(dt) < 0);
  ticker.wake();
  vi.advanceTimersByTime(5000);
  ticker.wake();
  vi.advanceTimersByTime(100);
  expect(Math.max(...gaps)).toBeLessThanOrEqual(60);
});

test("arrêtée, la boucle ne repart plus", () => {
  const step = vi.fn(() => true);
  const ticker = createTicker(step);
  ticker.wake();
  vi.advanceTimersByTime(50);
  ticker.stop();
  const calls = step.mock.calls.length;
  ticker.wake();
  vi.advanceTimersByTime(200);
  expect(step).toHaveBeenCalledTimes(calls);
});

test("arrêtée pendant un dessin, elle s'arrête vraiment", () => {
  let calls = 0;
  const ticker = createTicker(() => {
    calls++;
    ticker.stop();
    return true;
  });
  ticker.wake();
  vi.advanceTimersByTime(200);
  expect(calls).toBe(1);
});
