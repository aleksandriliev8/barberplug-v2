import { Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { formatDate, formatRange } from "~/hours/format";
import { addSpecialDay, deleteSpecialDay, MAX_NOTE_LENGTH, type SpecialDay } from "~/hours/hours-api";
import { MESSAGES } from "~/i18n/messages";
import { ApiError } from "~/lib/api";

import { ConfirmDialog } from "../confirm-dialog";
import { SubmitButton, TextField } from "../form-controls";
import { ADMIN } from "../messages";

type Props = {
  /** The shop's date today, from the API. */
  today: string;
  specialDays: SpecialDay[];
  /** Load the list again after a change. */
  onChanged: (message: string) => void;
  onError: (message: string) => void;
};

const EMPTY = { date: "", closed: true, opens: "10:00", closes: "14:00", noteBg: "", noteEn: "" };

/** Upcoming Special Days with delete, and a form to add one. */
export function SpecialDays({ today, specialDays, onChanged, onError }: Props) {
  const t = ADMIN.hours;
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<SpecialDay | null>(null);

  async function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (!form.date) {
      setErrors({ date: t.errors.required });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await addSpecialDay({
        date: form.date,
        opens: form.closed ? null : form.opens || null,
        closes: form.closed ? null : form.closes || null,
        noteBg: form.noteBg.trim() || null,
        noteEn: form.noteEn.trim() || null,
      });
      setForm(EMPTY);
      onChanged(t.added);
    } catch (error) {
      if (error instanceof ApiError && error.code === "validation_failed") {
        const next: Record<string, string> = {};
        for (const [field, code] of Object.entries(error.fields)) {
          next[field] = t.errors[code] ?? t.saveFailed;
        }
        setErrors(next);
      } else {
        onError(t.saveFailed);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(day: SpecialDay) {
    setToDelete(null);
    try {
      await deleteSpecialDay(day.date);
      onChanged(t.deleted);
    } catch {
      onError(t.saveFailed);
    }
  }

  const timeInput =
    "min-h-11 rounded-input border border-border bg-bg px-3 text-body text-fg tabular-nums transition-colors duration-150 hover:border-fg-muted";

  return (
    <section aria-labelledby="special-title">
      <h2 id="special-title" className="type-heading text-h3">
        {t.specialTitle}
      </h2>
      <p className="mt-2 max-w-[65ch] text-small text-fg-muted">{t.specialLead}</p>

      {specialDays.length === 0 ? (
        <p className="mt-4 text-fg-muted">{t.specialEmpty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-input border border-border bg-surface">
          {specialDays.map((day) => {
            const label = formatDate(day.date, "en");
            const note = day.noteEn || day.noteBg;
            return (
              <li key={day.date} className="flex items-center gap-4 px-4 py-3">
                <div className="flex-1">
                  <p className="font-medium">{label}</p>
                  <p className="text-small text-fg-muted">
                    {formatRange(day, MESSAGES.en.openingHours.closed)}
                    {note && ` · ${note}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setToDelete(day)}
                  aria-label={`${t.delete}: ${label}`}
                  className="inline-flex size-11 items-center justify-center rounded-input text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-danger"
                >
                  <Trash2 aria-hidden="true" size={20} strokeWidth={1.5} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <form
        onSubmit={handleAdd}
        noValidate
        aria-labelledby="add-special-title"
        className="mt-8 rounded-input border border-border bg-surface p-4 md:p-6"
      >
        <h3 id="add-special-title" className="text-body font-medium">
          {t.addTitle}
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <TextField
            label={t.date}
            type="date"
            min={today}
            value={form.date}
            error={errors.date}
            onChange={(event) => setForm({ ...form, date: event.target.value })}
          />
          <div>
            <label className="flex min-h-11 items-center gap-2 text-small">
              <input
                type="checkbox"
                checked={form.closed}
                onChange={(event) => setForm({ ...form, closed: event.target.checked })}
                className="size-5 accent-[var(--color-fg)]"
              />
              {t.closedAllDay}
            </label>
            {!form.closed && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="time"
                  step={900}
                  aria-label={t.opens}
                  value={form.opens}
                  onChange={(event) => setForm({ ...form, opens: event.target.value })}
                  className={timeInput}
                />
                <span aria-hidden="true">–</span>
                <input
                  type="time"
                  step={900}
                  aria-label={t.closes}
                  value={form.closes}
                  onChange={(event) => setForm({ ...form, closes: event.target.value })}
                  className={timeInput}
                />
              </div>
            )}
            {errors.hours && (
              <p role="alert" className="mt-2 text-small text-danger">
                {errors.hours}
              </p>
            )}
          </div>
          <TextField
            label={t.noteBg}
            lang="bg"
            hint={t.noteHint}
            maxLength={MAX_NOTE_LENGTH}
            value={form.noteBg}
            error={errors.noteBg}
            onChange={(event) => setForm({ ...form, noteBg: event.target.value })}
          />
          <TextField
            label={t.noteEn}
            lang="en"
            hint={t.noteHint}
            maxLength={MAX_NOTE_LENGTH}
            value={form.noteEn}
            error={errors.noteEn}
            onChange={(event) => setForm({ ...form, noteEn: event.target.value })}
          />
        </div>
        <SubmitButton busy={busy} label={t.add} busyLabel={t.adding} className="mt-4" />
      </form>

      {toDelete && (
        <ConfirmDialog
          title={t.deleteTitle}
          body={t.deleteBody}
          confirmLabel={t.deleteConfirm}
          cancelLabel={t.cancel}
          onConfirm={() => handleDelete(toDelete)}
          onCancel={() => setToDelete(null)}
        />
      )}
    </section>
  );
}
