import emailjs from "@emailjs/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { buildMessage, sendContact, validate } from "./contact";

vi.mock("@emailjs/browser", () => ({ default: { send: vi.fn() } }));
const send = vi.mocked(emailjs.send);

const ok = { kind: "shop", name: "Awa", email: "awa@exemple.com", message: "Vendre mes tissus", trap: "" } as const;

beforeEach(() => {
  send.mockReset().mockResolvedValue({ status: 200, text: "OK" });
  vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "service");
  vi.stubEnv("VITE_EMAILJS_TEMPLATE_ID", "template");
  vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "key");
  return () => vi.unstubAllEnvs();
});

test("le type de projet ouvre le message, toujours en français", () =>
  expect(buildMessage(ok)).toBe("Type de projet : Une boutique\n\nVendre mes tissus"));

test("sans type choisi, le message part tel quel", () =>
  expect(buildMessage({ ...ok, kind: null })).toBe("Vendre mes tissus"));

test("trois champs obligatoires", () =>
  expect(validate({ kind: null, name: " ", email: "awa@", message: "", trap: "" })).toEqual({
    name: "nameError",
    email: "emailError",
    message: "messageError",
  }));

test("une saisie complète n'a pas d'erreur, même avec des espaces autour de l'e-mail", () =>
  expect(validate({ ...ok, email: " awa@exemple.com " })).toEqual({}));

test("un robot piégé ne déclenche aucun envoi", async () => {
  await sendContact({ ...ok, trap: "x" });
  expect(send).not.toHaveBeenCalled();
});

test("variables attendues par le modèle EmailJS", async () => {
  await sendContact({ ...ok, name: " Awa ", email: " awa@exemple.com " });
  expect(send.mock.calls[0]).toEqual([
    "service",
    "template",
    { name: "Awa", email: "awa@exemple.com", message: buildMessage(ok) },
    { publicKey: "key" },
  ]);
});

test("un réglage manquant est un échec, pas un faux succès", async () => {
  vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "");
  await expect(sendContact(ok)).rejects.toThrow();
  expect(send).not.toHaveBeenCalled();
});
