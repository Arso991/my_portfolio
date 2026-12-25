import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { setSystemDark } from "./media";

beforeEach(() => setSystemDark(false));

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("class");
  document.documentElement.removeAttribute("data-theme");
  localStorage.clear();
});
