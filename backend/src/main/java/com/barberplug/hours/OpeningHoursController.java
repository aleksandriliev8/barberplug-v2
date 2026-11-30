package com.barberplug.hours;

import com.barberplug.hours.OpeningHoursService.Range;
import com.barberplug.web.ApiError;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.net.URI;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * Opening Hours API. GET /api/opening-hours is public (Visitors); /api/admin/opening-hours needs
 * the signed-in Owner (see SecurityConfig). Times are "HH:mm"; null opens/closes means closed.
 */
@RestController
class OpeningHoursController {

    private final OpeningHoursService hours;

    OpeningHoursController(OpeningHoursService hours) {
        this.hours = hours;
    }

    record Day(
            DayOfWeek day,
            @JsonFormat(pattern = "HH:mm") LocalTime opens,
            @JsonFormat(pattern = "HH:mm") LocalTime closes) {}

    record Special(
            LocalDate date,
            @JsonFormat(pattern = "HH:mm") LocalTime opens,
            @JsonFormat(pattern = "HH:mm") LocalTime closes,
            String noteBg,
            String noteEn) {}

    /** `today` is the shop's date (Europe/Sofia), so the admin form need not trust the browser clock. */
    record OpeningHoursResponse(LocalDate today, List<Day> weekly, List<Special> specialDays) {}

    record WeeklyRequest(List<Day> days) {}

    /** For Visitors: the weekly schedule and Special Days in the next 30 days. */
    @GetMapping("/api/opening-hours")
    OpeningHoursResponse forVisitors() {
        return response(true);
    }

    /** For the Owner: the weekly schedule and every upcoming Special Day. */
    @GetMapping("/api/admin/opening-hours")
    OpeningHoursResponse forOwner() {
        return response(false);
    }

    @PutMapping("/api/admin/opening-hours/weekly")
    ResponseEntity<?> replaceWeekly(@RequestBody WeeklyRequest request) {
        Map<DayOfWeek, Range> days = new EnumMap<>(DayOfWeek.class);
        List<Day> requested = request.days() == null ? List.of() : request.days();
        for (Day day : requested) {
            if (day == null || day.day() == null || days.put(day.day(), new Range(day.opens(), day.closes())) != null) {
                return ResponseEntity.badRequest().body(ApiError.fields(Map.of("days", "incomplete_week")));
            }
        }
        return answer(hours.replaceWeekly(days), ResponseEntity.noContent().build());
    }

    @PostMapping("/api/admin/opening-hours/special-days")
    ResponseEntity<?> addSpecialDay(@RequestBody Special request) {
        Map<String, String> problems = hours.addSpecialDay(
                request.date(), new Range(request.opens(), request.closes()), request.noteBg(), request.noteEn());
        return answer(
                problems,
                ResponseEntity.created(URI.create("/api/admin/opening-hours/special-days/" + request.date())).build());
    }

    @DeleteMapping("/api/admin/opening-hours/special-days/{date}")
    ResponseEntity<?> deleteSpecialDay(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (!hours.deleteSpecialDay(date)) {
            return ResponseEntity.status(404).body(ApiError.of("not_found"));
        }
        return ResponseEntity.noContent().build();
    }

    private OpeningHoursResponse response(boolean publicView) {
        List<Day> weekly = hours.weekly().stream()
                .map(row -> new Day(row.getDay(), row.getOpens(), row.getCloses()))
                .toList();
        List<Special> specialDays = hours.upcoming(publicView).stream()
                .map(day -> new Special(day.getDay(), day.getOpens(), day.getCloses(), day.getNoteBg(), day.getNoteEn()))
                .toList();
        return new OpeningHoursResponse(hours.today(), weekly, specialDays);
    }

    private static ResponseEntity<?> answer(Map<String, String> problems, ResponseEntity<?> success) {
        return problems.isEmpty() ? success : ResponseEntity.badRequest().body(ApiError.fields(problems));
    }
}
