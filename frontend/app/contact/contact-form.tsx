import { useRef, useState, type FormEvent } from "react";

import { FormMessage, SubmitButton, TextAreaField, TextField } from "~/components/form-controls";
import { useLocale, useMessages } from "~/i18n/use-locale";
import { ApiError } from "~/lib/api";

import { LIMITS, sendContactMessage } from "./contact-api";

type Fields = { name: string; email: string; phone: string; message: string };
type Field = keyof Fields;

const EMPTY: Fields = { name: "", email: "", phone: "", message: "" };

/**
 * The Help form. Saved and emailed to the shop by the backend (ADR-0007). On failure the typed
 * text stays, so nothing is lost; on success the form is replaced by a thank-you message.
 */
export function ContactForm() {
  const locale = useLocale();
  const t = useMessages().contact;
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);

  function set(field: Field) {
    return (event: { target: { value: string } }) => setFields((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const missing: Partial<Record<Field, string>> = {};
    for (const field of ["name", "email", "message"] as const) {
      if (!fields[field].trim()) missing[field] = t.errors.required;
    }
    setErrors(missing);
    setFormError(null);
    if (Object.keys(missing).length > 0) return;

    setBusy(true);
    try {
      await sendContactMessage({ ...fields, locale, website: honeypot.current?.value ?? "" });
      setSent(true);
      setFields(EMPTY);
    } catch (error) {
      if (error instanceof ApiError && error.code === "validation_failed") {
        const next: Partial<Record<Field, string>> = {};
        for (const [field, code] of Object.entries(error.fields)) {
          next[field as Field] = t.errors[code as keyof typeof t.errors] ?? t.errors.invalid;
        }
        setErrors(next);
      } else if (error instanceof ApiError && error.status === 429) {
        setFormError(t.tooMany);
      } else {
        setFormError(t.failed);
      }
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="max-w-xl">
        <h2 className="type-heading text-h2">{t.sentTitle}</h2>
        <p className="mt-4 text-fg-muted">{t.sentBody}</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="type-label mt-8 inline-flex min-h-12 items-center border border-fg px-8 transition-colors duration-200 hover:bg-fg hover:text-bg"
        >
          {t.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="contact-title" className="max-w-xl">
      <h2 id="contact-title" className="type-heading text-h2">
        {t.formTitle}
      </h2>
      <div className="mt-8 grid gap-6">
        <TextField
          label={t.name}
          autoComplete="name"
          required
          maxLength={LIMITS.name}
          value={fields.name}
          error={errors.name}
          onChange={set("name")}
        />
        <TextField
          label={t.email}
          type="email"
          autoComplete="email"
          required
          maxLength={LIMITS.email}
          value={fields.email}
          error={errors.email}
          onChange={set("email")}
        />
        <TextField
          label={`${t.phone} (${t.optional})`}
          type="tel"
          autoComplete="tel"
          maxLength={LIMITS.phone}
          value={fields.phone}
          error={errors.phone}
          onChange={set("phone")}
        />
        <TextAreaField
          label={t.message}
          required
          rows={6}
          maxLength={LIMITS.message}
          value={fields.message}
          error={errors.message}
          onChange={set("message")}
        />
        {/* Honeypot: hidden from people and screen readers; bots tend to fill every field. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        {formError && <FormMessage tone="error">{formError}</FormMessage>}
        <p className="text-small text-fg-muted">{t.privacy}</p>
        <SubmitButton busy={busy} label={t.send} busyLabel={t.sending} className="justify-self-start" />
      </div>
    </form>
  );
}
