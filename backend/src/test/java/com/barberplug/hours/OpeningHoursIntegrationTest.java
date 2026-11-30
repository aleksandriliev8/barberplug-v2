package com.barberplug.hours;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.barberplug.IntegrationTest;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@IntegrationTest
class OpeningHoursIntegrationTest {

    /** The schedule V5__opening_hours.sql starts with. */
    private static final String STARTING_WEEK = week("\"10:00\"", "\"20:00\"", "null", "null");

    @Autowired
    private MockMvc mvc;

    @Autowired
    private SpecialDayRepository specialDays;

    @Autowired
    private OpeningHoursService hours;

    private LocalDate today;

    private static RequestPostProcessor owner() {
        return user("owner@test.local").roles("OWNER");
    }

    /** Mon–Sat with the given times, Sunday with its own. */
    private static String week(String opens, String closes, String sundayOpens, String sundayCloses) {
        StringBuilder days = new StringBuilder();
        for (String day : new String[] {"MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"}) {
            days.append("{\"day\":\"%s\",\"opens\":%s,\"closes\":%s},".formatted(day, opens, closes));
        }
        days.append("{\"day\":\"SUNDAY\",\"opens\":%s,\"closes\":%s}".formatted(sundayOpens, sundayCloses));
        return "{\"days\":[" + days + "]}";
    }

    @BeforeEach
    void startingState() throws Exception {
        specialDays.deleteAll();
        today = hours.today();
    }

    @AfterEach
    void restoreWeek() throws Exception {
        saveWeek(STARTING_WEEK).andExpect(status().isNoContent());
    }

    private ResultActions saveWeek(String body) throws Exception {
        return mvc.perform(put("/api/admin/opening-hours/weekly")
                .with(owner())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private ResultActions addSpecialDay(LocalDate date, String opens, String closes, String noteEn) throws Exception {
        String body = "{\"date\":\"%s\",\"opens\":%s,\"closes\":%s,\"noteBg\":null,\"noteEn\":%s}"
                .formatted(date.format(DateTimeFormatter.ISO_DATE), opens, closes, noteEn);
        return mvc.perform(post("/api/admin/opening-hours/special-days")
                .with(owner())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    @Test
    void visitorsSeeTheStartingWeekMondayFirst() throws Exception {
        mvc.perform(get("/api/opening-hours"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.today").value(today.toString()))
                .andExpect(jsonPath("$.weekly", hasSize(7)))
                .andExpect(jsonPath("$.weekly[0].day").value("MONDAY"))
                .andExpect(jsonPath("$.weekly[0].opens").value("10:00"))
                .andExpect(jsonPath("$.weekly[0].closes").value("20:00"))
                .andExpect(jsonPath("$.weekly[6].day").value("SUNDAY"))
                .andExpect(jsonPath("$.weekly[6].opens").doesNotExist())
                .andExpect(jsonPath("$.specialDays", hasSize(0)));
    }

    @Test
    void theOwnerReplacesTheWeek() throws Exception {
        saveWeek(week("\"09:30\"", "\"18:45\"", "\"11:00\"", "\"15:00\"")).andExpect(status().isNoContent());

        mvc.perform(get("/api/opening-hours"))
                .andExpect(jsonPath("$.weekly[2].opens").value("09:30"))
                .andExpect(jsonPath("$.weekly[2].closes").value("18:45"))
                .andExpect(jsonPath("$.weekly[6].opens").value("11:00"));
    }

    @Test
    void weeklyTimesMustMakeSense() throws Exception {
        saveWeek(week("\"10:00\"", "\"09:00\"", "null", "null"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.MONDAY").value("closes_before_opens"));

        saveWeek(week("\"10:10\"", "\"20:00\"", "null", "null"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.MONDAY").value("not_quarter_hour"));

        saveWeek(week("\"10:00\"", "\"20:00\"", "\"10:00\"", "null"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.SUNDAY").value("incomplete"));
    }

    @Test
    void theWeekMustNameEveryDayOnce() throws Exception {
        saveWeek("{\"days\":[{\"day\":\"MONDAY\",\"opens\":null,\"closes\":null}]}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.days").value("incomplete_week"));
    }

    @Test
    void specialDaysShowForTheNext30DaysToVisitorsAndAllUpcomingToTheOwner() throws Exception {
        addSpecialDay(today, "null", "null", "\"Closed today\"").andExpect(status().isCreated());
        addSpecialDay(today.plusDays(30), "\"10:00\"", "\"14:00\"", "null").andExpect(status().isCreated());
        addSpecialDay(today.plusDays(31), "null", "null", "null").andExpect(status().isCreated());

        mvc.perform(get("/api/opening-hours"))
                .andExpect(jsonPath("$.specialDays", hasSize(2)))
                .andExpect(jsonPath("$.specialDays[0].date").value(today.toString()))
                .andExpect(jsonPath("$.specialDays[0].noteEn").value("Closed today"))
                .andExpect(jsonPath("$.specialDays[1].opens").value("10:00"));

        mvc.perform(get("/api/admin/opening-hours").with(owner()))
                .andExpect(jsonPath("$.specialDays", hasSize(3)));
    }

    @Test
    void pastSpecialDaysAreHiddenAndCannotBeAdded() throws Exception {
        // Saved directly, as if it had been added before that date passed.
        specialDays.save(new SpecialDay(today.minusDays(1), null, null, null, null, Instant.now()));

        mvc.perform(get("/api/admin/opening-hours").with(owner())).andExpect(jsonPath("$.specialDays", hasSize(0)));

        addSpecialDay(today.minusDays(1), "null", "null", "null")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.date").value("past"));
    }

    @Test
    void oneSpecialDayPerDate() throws Exception {
        addSpecialDay(today.plusDays(3), "null", "null", "null").andExpect(status().isCreated());

        addSpecialDay(today.plusDays(3), "\"10:00\"", "\"12:00\"", "null")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.date").value("duplicate"));
    }

    @Test
    void specialDayTimesAndNotesAreChecked() throws Exception {
        addSpecialDay(today.plusDays(1), "\"12:00\"", "\"12:00\"", "\"" + "x".repeat(121) + "\"")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.hours").value("closes_before_opens"))
                .andExpect(jsonPath("$.fields.noteEn").value("too_long"));
    }

    @Test
    void theOwnerDeletesASpecialDay() throws Exception {
        LocalDate date = today.plusDays(2);
        addSpecialDay(date, "null", "null", "null").andExpect(status().isCreated());

        mvc.perform(delete("/api/admin/opening-hours/special-days/" + date).with(owner()).with(csrf()))
                .andExpect(status().isNoContent());
        mvc.perform(delete("/api/admin/opening-hours/special-days/" + date).with(owner()).with(csrf()))
                .andExpect(status().isNotFound());
    }

    @Test
    void onlyTheOwnerCanChangeOrSeeTheAdminView() throws Exception {
        mvc.perform(get("/api/admin/opening-hours")).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/admin/opening-hours/weekly")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(STARTING_WEEK))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void closedDaysAreValid() {
        assertThat(
                        OpeningHoursService.check(new OpeningHoursService.Range(null, null)))
                .isEmpty();
        assertThat(OpeningHoursService.check(
                        new OpeningHoursService.Range(LocalTime.of(9, 0), LocalTime.of(23, 45))))
                .isEmpty();
    }
}
