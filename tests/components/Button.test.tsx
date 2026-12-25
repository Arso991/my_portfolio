import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Button } from "../../src/components/Button";

test("un lien avec href, un bouton sinon", () => {
  render(
    <>
      <Button href="#contact">Écrire</Button>
      <Button type="submit" busy>
        Envoyer
      </Button>
    </>,
  );
  expect(screen.getByRole("link", { name: "Écrire" }).getAttribute("href")).toBe("#contact");
  const button = screen.getByRole<HTMLButtonElement>("button", { name: "Envoyer" });
  expect(button.type).toBe("submit");
  expect(button.getAttribute("aria-disabled")).toBe("true");
  expect(button.disabled).toBe(false);
});

test("la couleur part de l'endroit où le pointeur entre", () => {
  render(<Button href="#contact">Écrire</Button>);
  const link = screen.getByRole("link");
  expect(link.dataset.t).toBe("Écrire");
  fireEvent.pointerEnter(link, { clientX: 12, clientY: 7 });
  expect(link.style.getPropertyValue("--x")).toBe("12px");
  expect(link.style.getPropertyValue("--y")).toBe("7px");
});
