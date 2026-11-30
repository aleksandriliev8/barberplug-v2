package com.barberplug.hours;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Opening Hours: the weekly schedule and Special Days. Problems come back as a map of
 * field -> stable code for the frontend; an empty map means the change was saved.
 */
@Service
public class OpeningHoursService {

    /** The shop's time zone: "today" and "past" are decided here, not by the Visitor's clock. */
    static final ZoneId SHOP_ZONE = ZoneId.of("Europe/Sofia");

    /** How far ahead the public site lists Special Days. */
    static final int PUBLIC_DAYS_AHEAD = 30;

    static final int MAX_NOTE_LENGTH = 120;

    private static final int MINUTE_STEP = 15;

    private final WeeklyHoursRepository weekly;
    private final SpecialDayRepository specialDays;
    private final Clock clock;

    OpeningHoursService(WeeklyHoursRepository weekly, SpecialDayRepository specialDays, Clock clock) {
        this.weekly = weekly;
        this.specialDays = specialDays;
        this.clock = clock;
    }

    /** Opening or closing time of a range; both null means closed. */
    public record Range(LocalTime opens, LocalTime closes) {}

    public LocalDate today() {
        return LocalDate.now(clock.withZone(SHOP_ZONE));
    }

    @Transactional(readOnly = true)
    public List<WeeklyHours> weekly() {
        return weekly.findAllByOrderByDayOfWeekAsc();
    }

    /** Special Days from today on: all of them for the Owner, the next 30 days for Visitors. */
    @Transactional(readOnly = true)
    public List<SpecialDay> upcoming(boolean publicView) {
        LocalDate today = today();
        return publicView
                ? specialDays.findAllByDayBetweenOrderByDayAsc(today, today.plusDays(PUBLIC_DAYS_AHEAD))
                : specialDays.findAllByDayGreaterThanEqualOrderByDayAsc(today);
    }

    /** Replaces the whole weekly schedule. Every weekday must be present exactly once. */
    @Transactional
    public Map<String, String> replaceWeekly(Map<DayOfWeek, Range> days) {
        Map<String, String> problems = new LinkedHashMap<>();
        if (days.size() != DayOfWeek.values().length) {
            problems.put("days", "incomplete_week");
            return problems;
        }
        days.forEach((day, range) -> check(range).ifPresent(problem -> problems.put(day.name(), problem)));
        if (!problems.isEmpty()) {
            return problems;
        }

        var now = clock.instant();
        for (WeeklyHours row : weekly.findAll()) {
            Range range = days.get(row.getDay());
            row.change(range.opens(), range.closes(), now);
        }
        return problems;
    }

    @Transactional
    public Map<String, String> addSpecialDay(LocalDate date, Range range, String noteBg, String noteEn) {
        Map<String, String> problems = new LinkedHashMap<>();
        if (date == null) {
            problems.put("date", "required");
        } else if (date.isBefore(today())) {
            problems.put("date", "past");
        } else if (specialDays.existsById(date)) {
            problems.put("date", "duplicate");
        }
        check(range).ifPresent(problem -> problems.put("hours", problem));
        String bg = blankToNull(noteBg);
        String en = blankToNull(noteEn);
        if (tooLong(bg)) problems.put("noteBg", "too_long");
        if (tooLong(en)) problems.put("noteEn", "too_long");
        if (!problems.isEmpty()) {
            return problems;
        }

        specialDays.save(new SpecialDay(date, range.opens(), range.closes(), bg, en, clock.instant()));
        return problems;
    }

    /** False when there was no Special Day on that date. */
    @Transactional
    public boolean deleteSpecialDay(LocalDate date) {
        if (!specialDays.existsById(date)) {
            return false;
        }
        specialDays.deleteById(date);
        return true;
    }

    /** Closed (both null), or opens before closes on the same day, in 15-minute steps. */
    static Optional<String> check(Range range) {
        LocalTime opens = range.opens();
        LocalTime closes = range.closes();
        if (opens == null && closes == null) {
            return Optional.empty();
        }
        if (opens == null || closes == null) {
            return Optional.of("incomplete");
        }
        if (!onStep(opens) || !onStep(closes)) {
            return Optional.of("not_quarter_hour");
        }
        if (!closes.isAfter(opens)) {
            return Optional.of("closes_before_opens");
        }
        return Optional.empty();
    }

    private static boolean onStep(LocalTime time) {
        return time.getSecond() == 0 && time.getNano() == 0 && time.getMinute() % MINUTE_STEP == 0;
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    private static boolean tooLong(String text) {
        return text != null && text.codePointCount(0, text.length()) > MAX_NOTE_LENGTH;
    }
}
