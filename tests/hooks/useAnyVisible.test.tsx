import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { expect, test } from "vitest";
import { setOnScreen } from "../support/intersection";
import { useAnyVisible } from "../../src/hooks/useAnyVisible";

function Probe() {
  const a = useRef<HTMLElement>(null);
  const b = useRef<HTMLElement>(null);
  return (
    <>
      <i ref={a}>a</i>
      <i ref={b}>b</i>
      <output>{String(useAnyVisible([a, b]))}</output>
    </>
  );
}

test("vrai tant qu'au moins un des éléments est à l'écran", () => {
  render(<Probe />);
  const [a, b, out] = [screen.getByText("a"), screen.getByText("b"), screen.getByRole("status")];
  setOnScreen(a, false);
  setOnScreen(b, false);
  expect(out.textContent).toBe("false");
  setOnScreen(a, true);
  setOnScreen(b, true);
  setOnScreen(a, false);
  expect(out.textContent).toBe("true");
  setOnScreen(b, false);
  expect(out.textContent).toBe("false");
});
