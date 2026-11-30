import { useLocale, useMessages } from "~/i18n/use-locale";

import { formatDate, formatRange, noteFor } from "./format";
import { useOpeningHours } from "./use-opening-hours";

/** Location Section: the weekly schedule, then Special Days in the next 30 days. */
export function OpeningHoursPanel() {
  const locale = useLocale();
  const t = useMessages().openingHours;
  const { state, retry } = useOpeningHours();

  return (
    <section aria-labelledby="opening-hours-title" className="max-w-xl">
      <h2 id="opening-hours-title" className="type-heading text-h2">
        {t.title}
      </h2>

      {state.status === "loading" && (
        <div role="status" aria-label={t.loading} className="mt-8 grid gap-3">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="h-6 animate-pulse bg-surface-2 motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {state.status === "error" && (
        <div role="alert" className="mt-8 flex flex-col items-start gap-6">
          <p className="text-fg-muted">{t.error}</p>
          <button
            type="button"
            onClick={retry}
            className="type-label inline-flex min-h-12 items-center border border-fg px-8 transition-colors duration-200 hover:bg-fg hover:text-bg"
          >
            {t.retry}
          </button>
        </div>
      )}

      {state.status === "ready" && (
        <>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {state.hours.weekly.map((day, index) => (
              <div key={day.day} className="flex justify-between gap-6 py-3">
                <dt>{t.dayLong[index]}</dt>
                <dd className="tabular-nums text-fg-muted">{formatRange(day, t.closed)}</dd>
              </div>
            ))}
          </dl>

          {state.hours.specialDays.length > 0 && (
            <>
              <h3 className="type-heading mt-12 text-h3">{t.specialDays}</h3>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {state.hours.specialDays.map((day) => {
                  const note = noteFor(day, locale);
                  return (
                    <li key={day.date} className="py-3">
                      <div className="flex justify-between gap-6">
                        <span>{formatDate(day.date, locale)}</span>
                        <span className="tabular-nums text-fg-muted">{formatRange(day, t.closed)}</span>
                      </div>
                      {note && <p className="mt-1 text-small text-fg-muted">{note}</p>}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
