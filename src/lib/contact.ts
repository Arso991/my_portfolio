import { translations, type TextKey } from "../i18n/translations";

export type Kind = "site" | "shop" | "app" | "idea";

export interface ContactValues {
  kind: Kind | null;
  name: string;
  email: string;
  message: string;
  /** Hidden field: people never see it, spam robots fill it in. */
  trap: string;
}

export type ContactErrors = Partial<Record<"name" | "email" | "message", TextKey>>;

export const KINDS: [kind: Kind, label: TextKey][] = [
  ["site", "kindSite"],
  ["shop", "kindShop"],
  ["app", "kindApp"],
  ["idea", "kindIdea"],
];

export function validate({ name, email, message }: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!name.trim()) errors.name = "nameError";
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "emailError";
  if (!message.trim()) errors.message = "messageError";
  return errors;
}

/** The chosen kind goes on the first line, in French whatever the language of the page: Arsène reads it. */
export function buildMessage({ kind, message }: ContactValues): string {
  const label = KINDS.find(([id]) => id === kind)?.[1];
  return label ? `Type de projet : ${translations.fr[label]}\n\n${message}` : message;
}

const ANSWER_LIMIT = 25_000;

/**
 * Sends through EmailJS, without its library: that one reads localStorage as soon as it loads,
 * which leaves the whole page blank when the browser blocks site data.
 * Rejects when the message did not leave, with a "TimeoutError" when nobody can tell.
 */
export async function sendContact(values: ContactValues): Promise<void> {
  if (values.trap) return;

  const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  if (!service || !template || !publicKey) throw new Error("EmailJS settings are missing: see .env.local");

  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: service,
      template_id: template,
      user_id: publicKey,
      template_params: { name: values.name.trim(), email: values.email.trim(), message: buildMessage(values) },
    }),
    signal: AbortSignal.timeout(ANSWER_LIMIT),
  });
  if (!response.ok) throw new Error(`EmailJS: ${response.status} ${await response.text()}`);
}
