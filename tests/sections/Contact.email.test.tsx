import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { renderPage } from "../support/render";
import { Contact } from "../../src/sections/Contact";

vi.mock("../../src/data/site", () => ({ CONTACT_EMAIL: "arsene@exemple.com", SITE_URL: null }));
vi.mock("../../src/lib/contact", async (original) => ({
  ...(await original<typeof import("../../src/lib/contact")>()),
  sendContact: vi.fn().mockRejectedValue(new Error("panne")),
}));

test("l'adresse est cliquable, et rappelée si l'envoi échoue", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  renderPage(<Contact formRef={null} />);
  expect(screen.getByText("Vous préférez écrire directement ?", { exact: false })).toBeTruthy();
  expect(screen.getByText("Je travaille depuis Abomey-Calavi, au Bénin.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "arsene@exemple.com" }).getAttribute("href")).toBe(
    "mailto:arsene@exemple.com",
  );
  await userEvent.type(screen.getByLabelText("Votre nom"), "Awa");
  await userEvent.type(screen.getByLabelText("Votre e-mail"), "awa@exemple.com");
  await userEvent.type(screen.getByLabelText("Votre projet en quelques mots"), "Un site");
  await userEvent.click(screen.getByRole("button"));
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toBe(
      "Votre message n'est pas parti. Réessayez, ou écrivez-moi directement à arsene@exemple.com.",
    ),
  );
});
