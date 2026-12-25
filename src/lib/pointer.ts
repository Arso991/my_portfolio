import type { PointerEvent } from "react";

/** Where the pointer comes in or goes out decides where the button's colour starts. */
export function markPointer(event: PointerEvent<HTMLElement>) {
  const { currentTarget: target, clientX, clientY } = event;
  const box = target.getBoundingClientRect();
  target.style.setProperty("--x", `${clientX - box.left}px`);
  target.style.setProperty("--y", `${clientY - box.top}px`);
}
