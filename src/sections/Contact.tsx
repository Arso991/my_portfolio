import { useRef, useState, type FormEvent, type Ref } from "react";
import { Button } from "../components/Button";
import { CONTACT_EMAIL } from "../data/site";
import { useLanguage } from "../hooks/useLanguage";
import type { TextKey } from "../i18n/translations";
import { KINDS, sendContact, validate, type ContactErrors, type ContactValues, type Kind } from "../lib/contact";
import { markPointer } from "../lib/pointer";

type Status = "idle" | "sending" | "sent" | "failed" | "unsure";
type FieldName = keyof ContactErrors;

const readForm = (form: HTMLFormElement): ContactValues => {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  return {
    kind: data.get("kind") as Kind | null,
    name: text("name"),
    email: text("email"),
    message: text("message"),
    trap: text("reference"),
  };
};

export function Contact({ formRef }: { formRef: Ref<HTMLFormElement> }) {
  const { t } = useLanguage();
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const sending = useRef(false); // set at once, where the state waits for the next render

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;

    const form = event.currentTarget;
    const values = readForm(form);
    const found = validate(values);
    setErrors(found);
    setStatus("idle");
    const [first] = Object.keys(found);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    sending.current = true;
    setStatus("sending");
    try {
      await sendContact(values);
      form.reset();
      setStatus("sent");
    } catch (error) {
      console.error(error); // for Arsène; the visitor gets a plain sentence
      setStatus((error as Error).name === "TimeoutError" ? "unsure" : "failed");
    } finally {
      sending.current = false;
    }
  };

  const clearError = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    if (errors[name as FieldName]) setErrors({ ...errors, [name]: undefined });
  };

  const answer = {
    idle: "",
    sending: "",
    sent: t("sent"),
    failed: CONTACT_EMAIL ? t("sendFailed").replace("{email}", CONTACT_EMAIL) : t("sendFailedNoEmail"),
    unsure: t("sendUnsure"),
  }[status];

  const field = (name: FieldName, label: TextKey, control: "input" | "textarea", more: object) => {
    const Control = control;
    const error = errors[name];
    return (
      <p>
        <label htmlFor={name}>{t(label)}</label>
        <Control
          id={name}
          name={name}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error && `${name}-error`}
          {...more}
        />
        {error && (
          <span className="error" id={`${name}-error`}>
            {t(error)}
          </span>
        )}
      </p>
    );
  };

  return (
    <section id="contact" className="contact">
      <div className="text">
        <h2>{t("contactTitle")}</h2>
        <p>{t("contactText")}</p>
        <h3>{t("nextTitle")}</h3>
        <ol>
          <li>{t("next1")}</li>
          <li>{t("next2")}</li>
          <li>{t("next3")}</li>
        </ol>
        {CONTACT_EMAIL && (
          <p>
            {t("directTitle")}
            <br />
            <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
        )}
        <p>{t("place")}</p>
      </div>

      <form ref={formRef} noValidate onSubmit={submit} onInput={clearError}>
        <fieldset>
          <legend>{t("kindLabel")}</legend>
          <div className="kinds">
            {KINDS.map(([kind, label]) => (
              <label key={kind} onPointerDown={markPointer}>
                <input type="radio" name="kind" value={kind} />
                <span data-t={t(label)}>{t(label)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="two">
          {field("name", "nameLabel", "input", { autoComplete: "name" })}
          {field("email", "emailLabel", "input", { type: "email", autoComplete: "email" })}
        </div>
        {field("message", "messageLabel", "textarea", { rows: 6 })}
        <div className="trap" aria-hidden="true">
          <input name="reference" tabIndex={-1} autoComplete="off" />
        </div>
        <Button type="submit" tone="accent" busy={status === "sending"}>
          {t(status === "sending" ? "sending" : "send")}
        </Button>
        <p className="note">{t("privacy")}</p>
        <p className="answer" role="status">
          {answer}
        </p>
      </form>
    </section>
  );
}
