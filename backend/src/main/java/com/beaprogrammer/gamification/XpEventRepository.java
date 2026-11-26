package com.beaprogrammer.gamification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;

public interface XpEventRepository extends JpaRepository<XpEvent, Long> {

    boolean existsByUserIdAndSourceTypeAndSourceId(Long userId, String sourceType, String sourceId);

    @Query("select coalesce(sum(e.xp), 0) from XpEvent e where e.userId = ?1")
    long totalXp(Long userId);

    @Query("select coalesce(sum(e.xp), 0) from XpEvent e where e.userId = ?1 and e.createdAt >= ?2")
    long xpSince(Long userId, Instant since);

    List<XpEvent> findTop20ByUserIdOrderByCreatedAtDesc(Long userId);
}