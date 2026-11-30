package com.barberplug.contact;

import com.barberplug.web.ApiError;
import com.barberplug.web.SlidingWindowLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Clock;
import java.time.Duration;
import java.util.Optional;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** The Help form. Public; spam is limited by a honeypot field and a per-IP limit (ADR-0007). */
@RestController
class ContactMessageController {

    static final int MAX_PER_HOUR = 5;

    private final ContactMessageService messages;
    private final SlidingWindowLimiter limiter;

    ContactMessageController(ContactMessageService messages, Clock clock) {
        this.messages = messages;
        this.limiter = new SlidingWindowLimiter(MAX_PER_HOUR, Duration.ofHours(1), clock);
    }

    record ContactRequest(
            @NotBlank(message = "required") @Size(max = 100, message = "too_long") String name,
            @NotBlank(message = "required")
                    @Size(max = 254, message = "too_long")
                    @Email(regexp = ".+@.+\\..+", message = "invalid")
                    String email,
            @Size(max = 40, message = "too_long") @Pattern(regexp = "[0-9+()\\-\\s]*", message = "invalid")
                    String phone,
            @NotBlank(message = "required") @Size(max = 2000, message = "too_long") String message,
            @NotNull(message = "required") @Pattern(regexp = "bg|en", message = "invalid") String locale,
            /** Hidden in the form; people leave it empty, bots fill it in. */
            String website) {}

    @PostMapping("/api/contact-messages")
    ResponseEntity<?> send(@Valid @RequestBody ContactRequest request, HttpServletRequest http) {
        String ip = "ip:" + http.getRemoteAddr();
        Optional<Duration> blocked = limiter.blockedFor(ip);
        if (blocked.isPresent()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .header(HttpHeaders.RETRY_AFTER, Long.toString(Math.max(1, blocked.get().toSeconds())))
                    .body(ApiError.of("too_many_messages"));
        }
        limiter.record(ip);

        // A bot gets the same answer as a person, so it learns nothing.
        if (!StringUtils.hasText(request.website())) {
            messages.receive(request.name(), request.email(), request.phone(), request.message(), request.locale());
        }
        return ResponseEntity.accepted().build();
    }
}
