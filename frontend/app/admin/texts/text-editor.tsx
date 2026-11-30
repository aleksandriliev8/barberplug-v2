import { useState, type FormEvent } from "react";

import { defaultWording, EDITABLE_TEXTS, resetText, saveText, type TextKey, type Wording } from "~/content/editable-texts";
import { ApiError } from "~/lib/api";

import { ConfirmDialog } from "../confirm-dialog";
import { SubmitButton, TextAreaField, TextField } from "../form-controls";
import { ADMIN } from "../messages";

type Props = {
  textKey: TextKey;
  /** The Owner's saved wording, or undefined while the default shows. */
  changed: Wording | undefined;
  onSaved: (key: TextKey, wording: Wording | undefined) => void;
  onError: (message: string) => void;
};

/** One Editable Text: BG and EN boxes, Save, and Reset to default when the Owner changed it. */
export function TextEditor({ textKey, changed, onSaved, onError }: Props) {
  const t = ADMIN.texts;
  const { maxLength } = EDITABLE_TEXTS[textKey];
  const multiline = maxLength > 120;
  const [wording, setWording] = useState<Wording>(changed ?? defaultWording(textKey));
  const [errors, setErrors] = useState<Partial<Wording>>({});
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next = { bg: wording.bg.trim(), en: wording.en.trim() };
    const missing: Partial<Wording> = {};
    if (!next.bg) missing.bg = t.errors.required;
    if (!next.en) missing.en = t.errors.required;
    setErrors(missing);
    if (missing.bg || missing.en) return;

    setBusy(true);
    try {
      await saveText(textKey, next);
      setWording(next);
      onSaved(textKey, next);
    } catch (error) {
      if (error instanceof ApiError && error.code === "validation_failed") {
        setErrors({
          bg: error.fields.bg && (t.errors[error.fields.bg] ?? t.errors.required),
          en: error.fields.en && (t.errors[error.fields.en] ?? t.errors.required),
        });
      } else {
        onError(t.saveFailed);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    setConfirmReset(false);
    setBusy(true);
    try {
      await resetText(textKey);
      setWording(defaultWording(textKey));
      setErrors({});
      onSaved(textKey, undefined);
    } catch {
      onError(t.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  const Field = multiline ? TextAreaField : TextField;
  const fieldProps = (locale: keyof Wording) => ({
    label: locale === "bg" ? t.bg : t.en,
    lang: locale,
    maxLength,
    value: wording[locale],
    error: errors[locale],
    hint: multiline ? t.storyHint : undefined,
    rows: multiline ? 10 : undefined,
    onChange: (event: { target: { value: string } }) =>
      setWording((current) => ({ ...current, [locale]: event.target.value })),
  });

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={t.labels[textKey]}
      className="rounded-input border border-border bg-surface p-4 md:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-body font-medium">{t.labels[textKey]}</h3>
        <span className="text-small text-fg-muted">{changed ? t.isChanged : t.isDefault}</span>
      </div>
      <div className={`mt-4 grid gap-4 ${multiline ? "" : "md:grid-cols-2"}`}>
        <Field {...fieldProps("bg")} />
        <Field {...fieldProps("en")} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SubmitButton busy={busy} label={t.save} busyLabel={t.saving} />
        {changed && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmReset(true)}
            className="type-label inline-flex min-h-12 items-center rounded-input border border-border px-5 text-fg transition-colors duration-150 hover:bg-surface-2 disabled:opacity-70"
          >
            {t.reset}
          </button>
        )}
      </div>
      {confirmReset && (
        <ConfirmDialog
          title={t.resetTitle}
          body={t.resetBody}
          confirmLabel={t.resetConfirm}
          cancelLabel={t.cancel}
          onConfirm={handleReset}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </form>
  );
}
