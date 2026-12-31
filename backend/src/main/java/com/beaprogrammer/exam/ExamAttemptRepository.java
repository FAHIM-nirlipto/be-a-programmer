package com.beaprogrammer.exam;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {

    Optional<ExamAttempt> findByIdAndUserId(Long id, Long userId);

    List<ExamAttempt> findByUserIdOrderByStartedAtDesc(Long userId);
}
