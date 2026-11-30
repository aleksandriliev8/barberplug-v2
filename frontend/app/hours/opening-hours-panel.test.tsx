import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SiteFooter } from "~/components/site-footer";
import { renderAt } from "~/test/render-at";

import * as api from "./hours-api";
import { OpeningHoursPanel } from "./opening-hours-panel";

vi.mock("./hours-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./hours-api")>()),
  loadOpeningHours: vi.fn(),
}));

const loadOpeningHours = vi.mocked(api.loadOpeningHours);

const HOURS: api.OpeningHours = {
  today: "2026-12-20",
  weekly: api.WEEKDAYS.map((day) =>
    day === "SUNDAY" ? { day, opens: null, closes: null } : { day, opens: "10:00", closes: "20:00" },
  ),
  specialDays: [
    { date: "2026-12-24", opens: "10:00", closes: "14:00", noteBg: "Бъдни вечер", noteEn: "Christmas Eve" },
    { date: "2026-12-25", opens: null, closes: null, noteBg: null, noteEn: null },
  ],
};

describe("OpeningHoursPanel", () => {
  beforeEach(() => {
    loadOpeningHours.mockReset();
  });

  it("lists every weekday and the upcoming Special Days", async () => {
    loadOpeningHours.mockResolvedValue(HOURS);
    renderAt("/en/location", OpeningHoursPanel);

    expect(await screen.findByText("Monday")).toBeInTheDocument();
    const sunday = screen.getByText("Sunday").parentElement!;
    expect(within(sunday).getByText("Closed")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Special days" })).toBeInTheDocument();
    expect(screen.getByText("Thu 24 December")).toBeInTheDocument();
    expect(screen.getByText("Christmas Eve")).toBeInTheDocument();
  });

  it("uses Bulgarian wording under /bg", async () => {
    loadOpeningHours.mockResolvedValue({ ...HOURS, specialDays: [] });
    renderAt("/bg/location", OpeningHoursPanel);

    expect(await screen.findByText("Понеделник")).toBeInTheDocument();
    expect(screen.getByText("Почивен ден")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Специални дни" })).not.toBeInTheDocument();
  });

  it("offers a retry when loading fails", async () => {
    const user = userEvent.setup();
    loadOpeningHours.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(HOURS);
    renderAt("/en/location", OpeningHoursPanel);

    await user.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Monday")).toBeInTheDocument();
  });
});

describe("SiteFooter hours", () => {
  beforeEach(() => {
    loadOpeningHours.mockReset();
  });

  it("shows the grouped weekly summary", async () => {
    loadOpeningHours.mockResolvedValue(HOURS);
    renderAt("/en", SiteFooter);

    expect(await screen.findByText("Mon–Sat 10:00–20:00 · Sun closed")).toBeInTheDocument();
  });

  it("hides the hours quietly when they cannot be loaded", async () => {
    loadOpeningHours.mockRejectedValue(new Error("offline"));
    renderAt("/en", SiteFooter);

    await vi.waitFor(() => expect(loadOpeningHours).toHaveBeenCalled());
    expect(screen.queryByText("Opening hours")).not.toBeInTheDocument();
    // The rest of the footer is still there.
    expect(screen.getByText("Address")).toBeInTheDocument();
  });
});
