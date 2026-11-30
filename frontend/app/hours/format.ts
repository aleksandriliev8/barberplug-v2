import type { Locale } from "~/i18n/locales";
import { MESSAGES } from "~/i18n/messages";

import { isClosed, type Range, type SpecialDay, type WeeklyDay } from "./hours-api";

/** "10:00–20:00", or the closed wording. */
export function formatRange(range: Range, closedWording: string): string {
  return isClosed(range) ? closedWording : `${range.opens}–${range.closes}`;
}

/**
 * Footer summary: neighbouring days with the same hours are grouped, for example
 * "Mon–Sat 10:00–20:00 · Sun closed".
 */
export function summarizeWeek(weekly: WeeklyDay[], locale: Locale): string {
  const t = MESSAGES[locale].openingHours;
  const groups: { first: number; last: number; hours: string }[] = [];

  weekly.forEach((day, index) => {
    const hours = formatRange(day, t.closedShort);
    const previous = groups.at(-1);
    if (previous && previous.hours === hours) {
      previous.last = index;
    } else {
      groups.push({ first: index, last: index, hours });
    }
  });

  return groups
    .map(({ first, last, hours }) => {
      const days = first === last ? t.dayShort[first] : `${t.dayShort[first]}–${t.dayShort[last]}`;
      return `${days} ${hours}`;
    })
    .join(" · ");
}

/** "Wed, 24 December" / "ср, 24 декември" for a Special Day's date. */
export function formatDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function noteFor(day: SpecialDay, locale: Locale): string | null {
  return (locale === "bg" ? day.noteBg : day.noteEn) || null;
}
