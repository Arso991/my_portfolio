import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { sendContact } from "../../src/lib/contact";
import { renderPage } from "../support/render";
import { Contact } from "../../src/sections/Contact";

const site = vi.hoisted(() => ({ CONTACT_EMAIL: null as string | null, SITE_URL: null }));
vi.mock("../../src/data/site", () => site);
vi.mock("../../src/lib/contact", async (original) => ({
  ...(await original<typeof import("../../src/lib/contact")>()),
  sendContact: vi.fn(),
}));
const send = vi.mocked(sendContact);

const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const submit = () => screen.getByRole<HTMLButtonElement>("button");

async function fill() {
  await userEvent.click(screen.getByLabelText("Une boutique"));
  await userEvent.type(field("Votre nom"), "Awa");
  await userEvent.type(field("Votre e-mail"), "awa@exemple.com");
  await userEvent.type(field("Votre projet en quelques mots"), "Vendre mes tissus");
}

beforeEach(() => {
  site.CONTACT_EMAIL = null;
  send.mockReset().mockResolvedValue(undefined);
  renderPage(<Contact formRef={null} />);
});

test("un envoi vide explique les trois champs et sélectionne le premier", async () => {
  await userEvent.click(submit());
  expect(screen.getByText("Indiquez votre nom.")).toBeTruthy();
  expect(screen.getByText("Indiquez une adresse e-mail valide, par exemple nom@exemple.com.")).toBeTruthy();
  expect(screen.getByText("Dites-moi en une phrase ce que vous voulez.")).toBeTruthy();
  expect(document.activeElement).toBe(field("Votre nom"));
  expect(field("Votre nom").getAttribute("aria-invalid")).toBe("true");
  expect(send).not.toHaveBeenCalled();
});

test("corriger un champ efface son erreur, et seulement la sienne", async () => {
  await userEvent.click(submit());
  await userEvent.type(field("Votre nom"), "A");
  expect(screen.queryByText("Indiquez votre nom.")).toBeNull();
  expect(screen.getByText("Dites-moi en une phrase ce que vous voulez.")).toBeTruthy();
});

test("deux clics rapides n'envoient qu'un message, et le bouton le montre", async () => {
  let finish = () => {};
  send.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
  await fill();
  const form = submit().closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(send).toHaveBeenCalledTimes(1);
  expect(submit().textContent).toBe("Envoi…");
  expect(submit().getAttribute("aria-disabled")).toBe("true");
  expect(submit().disabled).toBe(false); // a disabled button would lose the focus
  finish();
  await waitFor(() => expect(submit().hasAttribute("aria-disabled")).toBe(false));
});

test("réussite : le visiteur est remercié et le formulaire se vide", async () => {
  await fill();
  await userEvent.click(submit());
  expect(send.mock.calls[0][0]).toEqual({
    kind: "shop",
    name: "Awa",
    email: "awa@exemple.com",
    message: "Vendre mes tissus",
    trap: "",
  });
  expect((await screen.findByRole("status")).textContent).toBe(
    "Merci, votre message est bien parti. Je vous réponds par e-mail.",
  );
  expect(field("Votre nom").value).toBe("");
  expect(field("Une boutique").checked).toBe(false);
});

test("échec : message clair, texte conservé, aucun détail technique", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  send.mockRejectedValue(new Error("412 Gmail_API: Request had insufficient scopes"));
  await fill();
  await userEvent.click(submit());
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toBe("Votre message n'est pas parti. Réessayez dans un moment."),
  );
  expect(document.body.textContent).not.toContain("Gmail");
  expect(field("Votre projet en quelques mots").value).toBe("Vendre mes tissus");
});

test("sans réponse à temps, on ne prétend pas savoir si le message est parti", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  send.mockRejectedValue(new DOMException("too long", "TimeoutError"));
  await fill();
  await userEvent.click(submit());
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toBe(
      "La connexion ne répond pas. Votre message n'est peut-être pas parti : réessayez dans un moment.",
    ),
  );
  expect(field("Votre projet en quelques mots").value).toBe("Vendre mes tissus");
});

test("sans adresse connue, la page n'en promet pas", () => {
  expect(screen.queryByText(/Vous préférez écrire directement/)).toBeNull();
});
