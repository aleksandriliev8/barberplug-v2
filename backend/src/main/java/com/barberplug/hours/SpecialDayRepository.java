package com.barberplug.hours;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpecialDayRepository extends JpaRepository<SpecialDay, LocalDate> {

    List<SpecialDay> findAllByDayGreaterThanEqualOrderByDayAsc(LocalDate from);

    List<SpecialDay> findAllByDayBetweenOrderByDayAsc(LocalDate from, LocalDate to);
}
