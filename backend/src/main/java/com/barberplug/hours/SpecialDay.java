package com.barberplug.hours;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

/** A date whose hours differ from the weekly schedule (GLOSSARY.md). Closed when both times are null. */
@Entity
@Table(name = "special_day")
public class SpecialDay {

    @Id
    private LocalDate day;

    private LocalTime opens;

    private LocalTime closes;

    @Column(name = "note_bg")
    private String noteBg;

    @Column(name = "note_en")
    private String noteEn;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected SpecialDay() {
        // for JPA
    }

    SpecialDay(LocalDate day, LocalTime opens, LocalTime closes, String noteBg, String noteEn, Instant now) {
        this.day = day;
        this.opens = opens;
        this.closes = closes;
        this.noteBg = noteBg;
        this.noteEn = noteEn;
        this.createdAt = now;
    }

    public LocalDate getDay() {
        return day;
    }

    public LocalTime getOpens() {
        return opens;
    }

    public LocalTime getCloses() {
        return closes;
    }

    public String getNoteBg() {
        return noteBg;
    }

    public String getNoteEn() {
        return noteEn;
    }
}
