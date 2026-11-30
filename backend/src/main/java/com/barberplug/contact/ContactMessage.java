package com.barberplug.contact;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** A message a Visitor sent through the Help form (GLOSSARY.md). */
@Entity
@Table(name = "contact_message")
public class ContactMessage {

    @Id
    private UUID id;

    @Column(nullable = false, updatable = false)
    private String name;

    @Column(nullable = false, updatable = false)
    private String email;

    @Column(updatable = false)
    private String phone;

    @Column(nullable = false, updatable = false)
    private String message;

    @Column(nullable = false, updatable = false)
    private String locale;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "emailed_at")
    private Instant emailedAt;

    @Column(name = "email_attempts", nullable = false)
    private int emailAttempts;

    protected ContactMessage() {
        // for JPA
    }

    ContactMessage(String name, String email, String phone, String message, String locale, Instant createdAt) {
        this.id = UUID.randomUUID();
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.message = message;
        this.locale = locale;
        this.createdAt = createdAt;
    }

    void emailed(Instant now) {
        this.emailAttempts++;
        this.emailedAt = now;
    }

    void emailFailed() {
        this.emailAttempts++;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getMessage() {
        return message;
    }

    public String getLocale() {
        return locale;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getEmailedAt() {
        return emailedAt;
    }

    public int getEmailAttempts() {
        return emailAttempts;
    }
}
