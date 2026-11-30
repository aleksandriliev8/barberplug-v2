package com.barberplug.hours;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalTime;
import java.util.Objects;

/** One weekday of the weekly schedule: closed (both times null) or open for one range. */
@Entity
@Table(name = "weekly_hours")
public class WeeklyHours {

    /** ISO weekday number: 1 = Monday ... 7 = Sunday. */
    @Id
    @Column(name = "day_of_week")
    private int dayOfWeek;

    private LocalTime opens;

    private LocalTime closes;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected WeeklyHours() {
        // for JPA
    }

    void change(LocalTime opens, LocalTime closes, Instant now) {
        if (!Objects.equals(this.opens, opens) || !Objects.equals(this.closes, closes)) {
            this.opens = opens;
            this.closes = closes;
            this.updatedAt = now;
        }
    }

    public DayOfWeek getDay() {
        return DayOfWeek.of(dayOfWeek);
    }

    public LocalTime getOpens() {
        return opens;
    }

    public LocalTime getCloses() {
        return closes;
    }
}
