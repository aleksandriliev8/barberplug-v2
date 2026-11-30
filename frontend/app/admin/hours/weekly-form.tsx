import { useState, type FormEvent } from "react";

import { saveWeekly, type WeeklyDay, type Weekday } from "~/hours/hours-api";
import { MESSAGES } from "~/i18n/messages";
import { ApiError } from "~/lib/api";

import { SubmitButton } from "../form-controls";
import { ADMIN } from "../messages";

/** Hours a day gets when the Owner ticks "Open" on a closed day. */
const DEFAULT_RANGE = { opens: "10:00", closes: "20:00" };

const timeInput =
  "min-h-11 rounded-input border border-border bg-bg px-3 text-body text-fg tabular-nums transition-colors duration-150 hover:border-fg-muted disabled:opacity-40";

type Props = {
  initial: WeeklyDay[];
  onSaved: () => void;
  onError: (message: string) => void;
};

/** The weekly schedule: each day closed, or open for one range. Saved as a whole. */
export function WeeklyForm({ initial, onSaved, onError }: Props) {
  const t = ADMIN.hours;
  const dayNames = MESSAGES.en.openingHours.dayLong;
  const [days, setDays] = useState<WeeklyDay[]>(initial);
  const [errors, setErrors] = useState<Partial<Record<Weekday, string>>>({});
  const [busy, setBusy] = useState(false);

  function update(index: number, change: Partial<WeeklyDay>) {
    setDays((current) => current.map((day, i) => (i === index ? { ...day, ...change } : day)));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await saveWeekly(days);
      onSaved();
    } catch (error) {
      if (error instanceof ApiError && error.code === "validation_failed") {
        const next: Partial<Record<Weekday, string>> = {};
        for (const [day, code] of Object.entries(error.fields)) {
          next[day as Weekday] = t.errors[code] ?? t.saveFailed;
        }
        setErrors(next);
      } else {
        onError(t.saveFailed);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="weekly-title">
      <h2 id="weekly-title" className="type-heading text-h3">
        {t.weekTitle}
      </h2>
      <ul className="mt-4 divide-y divide-border rounded-input border border-border bg-surface">
        {days.map((day, index) => {
          const open = day.opens !== null;
          const name = dayNames[index];
          const error = errors[day.day];
          return (
            <li key={day.day} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
              <span className="w-28 font-medium">{name}</span>
              <label className="flex min-h-11 items-center gap-2 text-small">
                <input
                  type="checkbox"
                  checked={open}
                  onChange={(event) =>
                    update(index, event.target.checked ? DEFAULT_RANGE : { opens: null, closes: null })
                  }
                  className="size-5 accent-[var(--color-fg)]"
                />
                {t.open}
              </label>
              {open ? (
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    step={900}
                    aria-label={`${name}: ${t.opens}`}
                    value={day.opens ?? ""}
                    onChange={(event) => update(index, { opens: event.target.value || null })}
                    className={timeInput}
                  />
                  <span aria-hidden="true">–</span>
                  <input
                    type="time"
                    step={900}
                    aria-label={`${name}: ${t.closes}`}
                    value={day.closes ?? ""}
                    onChange={(event) => update(index, { closes: event.target.value || null })}
                    className={timeInput}
                  />
                </div>
              ) : (
                <span className="text-small text-fg-muted">{t.closed}</span>
              )}
              {error && (
                <p role="alert" className="w-full text-small text-danger">
                  {name}: {error}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <SubmitButton busy={busy} label={t.saveWeek} busyLabel={t.saving} className="mt-4" />
    </form>
  );
}
