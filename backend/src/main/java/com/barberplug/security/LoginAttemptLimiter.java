package com.barberplug.security;

import com.barberplug.web.SlidingWindowLimiter;
import java.time.Clock;
import java.time.Duration;
import org.springframework.stereotype.Component;

/**
 * Slows down password guessing (ADR-0006): after {@value #MAX_FAILURES} failed sign-ins within
 * {@link #WINDOW}, further attempts for the same IP or the same email are refused until the
 * oldest failure ages out.
 */
@Component
public class LoginAttemptLimiter extends SlidingWindowLimiter {

    static final int MAX_FAILURES = 5;
    static final Duration WINDOW = Duration.ofMinutes(15);

    public LoginAttemptLimiter(Clock clock) {
        super(MAX_FAILURES, WINDOW, clock);
    }

    public void recordFailure(String... keys) {
        record(keys);
    }
}
