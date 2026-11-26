package com.beaprogrammer.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface InterviewAttemptRepository extends JpaRepository<InterviewAttempt, Long> {

    List<InterviewAttempt> findByUserIdAndBankIdOrderByCreatedAtDesc(Long userId, String bankId);

    @Query("select count(distinct a.questionId) from InterviewAttempt a where a.userId = ?1")
    long distinctQuestionsAnswered(Long userId);
}