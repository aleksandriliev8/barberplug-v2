package com.barberplug.web;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Counts events per key (an IP, an email) over a sliding time window: once a key has
 * {@code max} events within {@code window}, it is blocked until the oldest one ages out.
 *
 * <p>Kept in memory: production runs a single backend task. With several tasks each would count
 * on its own, which still limits abuse but more loosely.
 */
public class SlidingWindowLimiter {

    private static final int PRUNE_ALL_ABOVE_KEYS = 10_000;

    private final int max;
    private final Duration window;
    private final Clock clock;
    private final Map<String, Deque<Instant>> events = new ConcurrentHashMap<>();

    public SlidingWindowLimiter(int max, Duration window, Clock clock) {
        this.max = max;
        this.window = window;
        this.clock = clock;
    }

    /** How long until another event is allowed, or empty when it may go ahead. */
    public Optional<Duration> blockedFor(String... keys) {
        Instant now = clock.instant();
        Duration longest = Duration.ZERO;
        for (String key : keys) {
            Deque<Instant> times = events.get(key);
            if (times == null) {
                continue;
            }
            synchronized (times) {
                prune(times, now);
                if (times.size() >= max) {
                    Duration wait = Duration.between(now, times.peekFirst().plus(window));
                    if (wait.compareTo(longest) > 0) {
                        longest = wait;
                    }
                }
            }
        }
        return longest.isZero() ? Optional.empty() : Optional.of(longest);
    }

    public void record(String... keys) {
        Instant now = clock.instant();
        if (events.size() > PRUNE_ALL_ABOVE_KEYS) {
            pruneAll(now);
        }
        for (String key : keys) {
            Deque<Instant> times = events.computeIfAbsent(key, k -> new ArrayDeque<>());
            synchronized (times) {
                prune(times, now);
                times.addLast(now);
            }
        }
    }

    public void reset(String... keys) {
        for (String key : keys) {
            events.remove(key);
        }
    }

    private void pruneAll(Instant now) {
        events.entrySet().removeIf(entry -> {
            synchronized (entry.getValue()) {
                prune(entry.getValue(), now);
                return entry.getValue().isEmpty();
            }
        });
    }

    private void prune(Deque<Instant> times, Instant now) {
        Instant cutoff = now.minus(window);
        while (!times.isEmpty() && !times.peekFirst().isAfter(cutoff)) {
            times.removeFirst();
        }
    }
}
