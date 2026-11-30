import { describe, expect, it } from "vitest";

import { formatDate, summarizeWeek } from "./format";
import { WEEKDAYS, type WeeklyDay } from "./hours-api";

function week(...ranges: [string | null, string | null][]): WeeklyDay[] {
  return WEEKDAYS.map((day, i) => ({ day, opens: ranges[i][0], closes: ranges[i][1] }));
}

const OPEN: [string, string] = ["10:00", "20:00"];
const CLOSED: [null, null] = [null, null];

describe("summarizeWeek", () => {
  it("groups neighbouring days with the same hours", () => {
    const hours = week(OPEN, OPEN, OPEN, OPEN, OPEN, OPEN, CLOSED);

    expect(summarizeWeek(hours, "en")).toBe("Mon–Sat 10:00–20:00 · Sun closed");
    expect(summarizeWeek(hours, "bg")).toBe("Пон–Съб 10:00–20:00 · Нед почивен ден");
  });

  it("keeps a different day in the middle on its own", () => {
    const hours = week(OPEN, OPEN, CLOSED, OPEN, OPEN, ["10:00", "14:00"], ["10:00", "14:00"]);

    expect(summarizeWeek(hours, "en")).toBe(
      "Mon–Tue 10:00–20:00 · Wed closed · Thu–Fri 10:00–20:00 · Sat–Sun 10:00–14:00",
    );
  });
});

describe("formatDate", () => {
  it("shows the date in the page's language, whatever the browser's time zone", () => {
    expect(formatDate("2026-12-24", "en")).toBe("Thu 24 December");
    expect(formatDate("2026-12-24", "bg")).toMatch(/24 декември/);
  });
});
