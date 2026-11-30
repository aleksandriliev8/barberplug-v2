package com.barberplug.contact;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, UUID> {

    /**
     * Messages still to email: a first attempt that failed, or one that never ran (the server
     * stopped between saving and sending) and is older than {@code staleBefore}.
     */
    @Query("""
            select m from ContactMessage m
            where m.emailedAt is null and m.emailAttempts < :maxAttempts
              and (m.emailAttempts > 0 or m.createdAt < :staleBefore)
            order by m.createdAt""")
    List<ContactMessage> findToEmail(int maxAttempts, Instant staleBefore);

    @Modifying
    @Query("delete from ContactMessage m where m.createdAt < :cutoff")
    int deleteCreatedBefore(Instant cutoff);
}
