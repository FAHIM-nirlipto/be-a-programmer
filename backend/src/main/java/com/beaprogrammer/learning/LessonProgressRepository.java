package com.beaprogrammer.learning;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {

    Optional<LessonProgress> findByUserIdAndLessonId(Long userId, String lessonId);

    List<LessonProgress> findByUserId(Long userId);

    List<LessonProgress> findByUserIdOrderByUpdatedAtDesc(Long userId, Pageable page);

    long countByUserIdAndStatus(Long userId, String status);
}