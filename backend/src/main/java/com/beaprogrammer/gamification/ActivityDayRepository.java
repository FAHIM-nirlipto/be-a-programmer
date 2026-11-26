package com.beaprogrammer.gamification;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ActivityDayRepository extends JpaRepository<ActivityDay, ActivityDay.Key> {

    List<ActivityDay> findByUserIdOrderByDayDesc(Long userId);

    List<ActivityDay> findByUserIdAndDayBetween(Long userId, LocalDate from, LocalDate to);
}