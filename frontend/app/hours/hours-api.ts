import { api } from "~/lib/api";
import { loadOnce } from "~/lib/load-once";

/** Monday first, as the API sends them (java.time.DayOfWeek). */
export const WEEKDAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** "HH:mm". Both null means closed. */
export type Range = { opens: string | null; closes: string | null };

export type WeeklyDay = Range & { day: Weekday };

export type SpecialDay = Range & {
  /** "YYYY-MM-DD", the shop's date. */
  date: string;
  noteBg: string | null;
  noteEn: string | null;
};

/** See OpeningHoursController.OpeningHoursResponse. */
export type OpeningHours = {
  /** The shop's date today (Europe/Sofia). */
  today: string;
  weekly: WeeklyDay[];
  specialDays: SpecialDay[];
};

export const MAX_NOTE_LENGTH = 120;

/** For Visitors: weekly schedule + Special Days in the next 30 days. One request per page load. */
export const loadOpeningHours = loadOnce(() => api<OpeningHours>("/api/opening-hours"));

/** For the Owner: weekly schedule + every upcoming Special Day. */
export function fetchAdminOpeningHours(): Promise<OpeningHours> {
  return api<OpeningHours>("/api/admin/opening-hours");
}

export function saveWeekly(days: WeeklyDay[]): Promise<void> {
  return api("/api/admin/opening-hours/weekly", { method: "PUT", body: { days } });
}

export function addSpecialDay(day: SpecialDay): Promise<void> {
  return api("/api/admin/opening-hours/special-days", { method: "POST", body: day });
}

export function deleteSpecialDay(date: string): Promise<void> {
  return api(`/api/admin/opening-hours/special-days/${date}`, { method: "DELETE" });
}

export function isClosed(range: Range): boolean {
  return range.opens === null || range.closes === null;
}
