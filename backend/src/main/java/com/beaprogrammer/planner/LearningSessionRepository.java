package com.beaprogrammer.planner;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface LearningSessionRepository extends JpaRepository<LearningSession, Long> {

    List<LearningSession> findByUserIdAndDayBetweenOrderByDayDesc(Long userId, LocalDate from, LocalDate to);

    @Query("select coalesce(sum(s.minutes), 0) from LearningSession s where s.userId = ?1")
    long totalMinutes(Long userId);
}