import { beforeEach, expect, test, vi } from "vitest";
import { buildMessage, sendContact, validate } from "../../src/lib/contact";

const send = vi.fn<typeof fetch>();

const ok = { kind: "shop", name: "Awa", email: "awa@exemple.com", message: "Vendre mes tissus", trap: "" } as const;

beforeEach(() => {
  send.mockReset().mockResolvedValue(new Response("OK"));
  vi.stubGlobal("fetch", send);
  vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "service");
  vi.stubEnv("VITE_EMAILJS_TEMPLATE_ID", "template");
  vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "key");
  return () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  };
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
  const [url, request] = send.mock.calls[0];
  expect(url).toBe("https://api.emailjs.com/api/v1.0/email/send");
  expect(request).toMatchObject({ method: "POST", headers: { "Content-Type": "application/json" } });
  expect(JSON.parse(request!.body as string)).toEqual({
    service_id: "service",
    template_id: "template",
    user_id: "key",
    template_params: { name: "Awa", email: "awa@exemple.com", message: buildMessage(ok) },
  });
});

test("un refus d'EmailJS est un échec, avec sa raison pour Arsène", async () => {
  send.mockResolvedValue(new Response("The service ID not found", { status: 400 }));
  await expect(sendContact(ok)).rejects.toThrow("400 The service ID not found");
});

test("une connexion qui ne répond pas finit par rendre la main", async () => {
  const limit = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(limit.signal);
  send.mockImplementation(
    (_, request) =>
      new Promise((_, reject) => request!.signal!.addEventListener("abort", () => reject(request!.signal!.reason))),
  );
  const sending = sendContact(ok);
  expect(timeout).toHaveBeenCalledWith(25_000);
  limit.abort(new DOMException("too long", "TimeoutError"));
  await expect(sending).rejects.toMatchObject({ name: "TimeoutError" });
});

test("un réglage manquant est un échec, pas un faux succès", async () => {
  vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "");
  await expect(sendContact(ok)).rejects.toThrow();
  expect(send).not.toHaveBeenCalled();
});
