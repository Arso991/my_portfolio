import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { installIntersectionObserver } from "./intersection";
import { setSystemDark } from "./media";

beforeEach(() => {
  setSystemDark(false);
  installIntersectionObserver();
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("class");
  document.documentElement.removeAttribute("data-theme");
  localStorage.clear();
  sessionStorage.clear();
});
