package com.barberplug.hours;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WeeklyHoursRepository extends JpaRepository<WeeklyHours, Integer> {

    /** Monday first. */
    List<WeeklyHours> findAllByOrderByDayOfWeekAsc();
}
