import emailjs from "@emailjs/browser";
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

/** Rejects when the message did not leave. */
export async function sendContact(values: ContactValues): Promise<void> {
  if (values.trap) return;

  const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  if (!service || !template || !publicKey) throw new Error("EmailJS settings are missing: see .env.local");

  await emailjs.send(
    service,
    template,
    { name: values.name.trim(), email: values.email.trim(), message: buildMessage(values) },
    { publicKey },
  );
}
