import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as api from "~/hours/hours-api";
import { ApiError } from "~/lib/api";

import { SpecialDays } from "./special-days";
import { WeeklyForm } from "./weekly-form";

vi.mock("~/hours/hours-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("~/hours/hours-api")>()),
  saveWeekly: vi.fn(),
  addSpecialDay: vi.fn(),
  deleteSpecialDay: vi.fn(),
}));

const saveWeekly = vi.mocked(api.saveWeekly);
const addSpecialDay = vi.mocked(api.addSpecialDay);
const deleteSpecialDay = vi.mocked(api.deleteSpecialDay);

const WEEK: api.WeeklyDay[] = api.WEEKDAYS.map((day) =>
  day === "SUNDAY" ? { day, opens: null, closes: null } : { day, opens: "10:00", closes: "20:00" },
);

describe("WeeklyForm", () => {
  beforeEach(() => {
    saveWeekly.mockReset();
  });

  it("opens a closed day and saves the whole week", async () => {
    const user = userEvent.setup();
    saveWeekly.mockResolvedValue();
    const onSaved = vi.fn();
    render(<WeeklyForm initial={WEEK} onSaved={onSaved} onError={vi.fn()} />);

    const [, , , , , , sundayOpen] = screen.getAllByRole("checkbox", { name: "Open" });
    await user.click(sundayOpen);
    await user.click(screen.getByRole("button", { name: "Save weekly schedule" }));

    expect(saveWeekly).toHaveBeenCalledWith(
      expect.arrayContaining([{ day: "SUNDAY", opens: "10:00", closes: "20:00" }]),
    );
    expect(onSaved).toHaveBeenCalled();
  });

  it("shows the server's problem next to the day", async () => {
    const user = userEvent.setup();
    saveWeekly.mockRejectedValue(new ApiError(400, "validation_failed", { MONDAY: "closes_before_opens" }));
    render(<WeeklyForm initial={WEEK} onSaved={vi.fn()} onError={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Save weekly schedule" }));

    expect(await screen.findByText("Monday: Closing time must be after opening time.")).toBeInTheDocument();
  });
});

describe("SpecialDays", () => {
  beforeEach(() => {
    addSpecialDay.mockReset();
    deleteSpecialDay.mockReset();
  });

  const DAY: api.SpecialDay = { date: "2026-12-24", opens: null, closes: null, noteBg: null, noteEn: "Christmas" };

  it("adds a closed day with a note", async () => {
    const user = userEvent.setup();
    addSpecialDay.mockResolvedValue();
    const onChanged = vi.fn();
    render(<SpecialDays today="2026-12-20" specialDays={[]} onChanged={onChanged} onError={vi.fn()} />);

    expect(screen.getByText("No upcoming special days.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Date"), "2026-12-31");
    await user.type(screen.getByLabelText("Note (English)"), "New Year's Eve");
    await user.click(screen.getByRole("button", { name: "Add special day" }));

    expect(addSpecialDay).toHaveBeenCalledWith({
      date: "2026-12-31",
      opens: null,
      closes: null,
      noteBg: null,
      noteEn: "New Year's Eve",
    });
    expect(onChanged).toHaveBeenCalledWith("Special day added");
  });

  it("explains a duplicate date", async () => {
    const user = userEvent.setup();
    addSpecialDay.mockRejectedValue(new ApiError(400, "validation_failed", { date: "duplicate" }));
    render(<SpecialDays today="2026-12-20" specialDays={[DAY]} onChanged={vi.fn()} onError={vi.fn()} />);

    await user.type(screen.getByLabelText("Date"), "2026-12-24");
    await user.click(screen.getByRole("button", { name: "Add special day" }));

    expect(await screen.findByText(/already a special day on this date/)).toBeInTheDocument();
  });

  it("deletes a special day after confirmation", async () => {
    const user = userEvent.setup();
    deleteSpecialDay.mockResolvedValue();
    const onChanged = vi.fn();
    render(<SpecialDays today="2026-12-20" specialDays={[DAY]} onChanged={onChanged} onError={vi.fn()} />);

    expect(screen.getByText("Closed · Christmas")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete: Thu 24 December" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(deleteSpecialDay).toHaveBeenCalledWith("2026-12-24");
    expect(onChanged).toHaveBeenCalledWith("Special day deleted");
  });
});
