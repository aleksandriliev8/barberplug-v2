package com.barberplug.contact;

import java.time.Clock;
import java.time.Duration;
import java.time.ZoneId;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Contact Messages are saved first and emailed second, so a failed email never loses a message
 * (ADR-0007). Failed emails are retried every 10 minutes; messages are deleted after 12 months
 * (ADR-0010).
 */
@Service
public class ContactMessageService {

    private static final Logger log = LoggerFactory.getLogger(ContactMessageService.class);

    /** The first try plus 5 retries. */
    static final int MAX_EMAIL_ATTEMPTS = 6;
    /** A message whose first try never ran (server stopped) is picked up after this long. */
    private static final Duration STALE_AFTER = Duration.ofMinutes(5);
    private static final int KEEP_MONTHS = 12;

    private final ContactMessageRepository messages;
    private final ContactMailer mailer;
    private final Clock clock;

    ContactMessageService(ContactMessageRepository messages, ContactMailer mailer, Clock clock) {
        this.messages = messages;
        this.mailer = mailer;
        this.clock = clock;
    }

    /** Saves the message, then tries to email it right away. */
    public ContactMessage receive(String name, String email, String phone, String message, String locale) {
        ContactMessage saved = messages.save(new ContactMessage(
                name.strip(),
                email.strip(),
                StringUtils.hasText(phone) ? phone.strip() : null,
                message.strip(),
                locale,
                clock.instant()));
        email(saved);
        return saved;
    }

    /** Retries emails that failed. Runs every 10 minutes. */
    @Scheduled(fixedDelayString = "PT10M", initialDelayString = "PT10M")
    public void emailPending() {
        messages.findToEmail(MAX_EMAIL_ATTEMPTS, clock.instant().minus(STALE_AFTER)).forEach(this::email);
    }

    /** Deletes messages older than 12 months. Runs every night. */
    @Scheduled(cron = "0 30 3 * * *", zone = "Europe/Sofia")
    @Transactional
    public void deleteOld() {
        var cutoff = clock.instant().atZone(ZoneId.of("Europe/Sofia")).minusMonths(KEEP_MONTHS).toInstant();
        int deleted = messages.deleteCreatedBefore(cutoff);
        if (deleted > 0) {
            log.info("Deleted {} Contact Messages older than {} months", deleted, KEEP_MONTHS);
        }
    }

    private void email(ContactMessage message) {
        try {
            mailer.send(message);
            message.emailed(clock.instant());
        } catch (RuntimeException failed) {
            message.emailFailed();
            if (message.getEmailAttempts() >= MAX_EMAIL_ATTEMPTS) {
                log.error("Gave up emailing Contact Message {} after {} attempts; it is still in the database",
                        message.getId(), message.getEmailAttempts(), failed);
            } else {
                log.warn("Emailing Contact Message {} failed (attempt {}); retrying later",
                        message.getId(), message.getEmailAttempts(), failed);
            }
        }
        messages.save(message);
    }
}
