import { act } from "@testing-library/react";

type Callback = (entries: { target: Element; isIntersecting: boolean }[]) => void;

const observers = new Set<{ callback: Callback; targets: Set<Element> }>();

/** jsdom has no IntersectionObserver: tests say themselves what is on screen. */
export function installIntersectionObserver() {
  observers.clear();
  window.IntersectionObserver = class {
    private entry;
    constructor(callback: Callback) {
      this.entry = { callback, targets: new Set<Element>() };
      observers.add(this.entry);
    }
    observe(target: Element) {
      this.entry.targets.add(target);
    }
    unobserve(target: Element) {
      this.entry.targets.delete(target);
    }
    disconnect() {
      observers.delete(this.entry);
    }
  } as unknown as typeof IntersectionObserver;
}

export function setOnScreen(target: Element, isIntersecting: boolean) {
  act(() => {
    for (const { callback, targets } of observers) {
      if (targets.has(target)) callback([{ target, isIntersecting }]);
    }
  });
}
