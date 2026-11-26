package com.beaprogrammer.interview;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
@Entity
@Table(name = "interview_attempts")
@Getter
@Setter
@NoArgsConstructor
public class InterviewAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "bank_id", nullable = false)
    private String bankId;

    @Column(name = "question_id", nullable = false)
    private String questionId;

    @Column(nullable = false)
    private String answer;

    @Column(name = "keypoint_coverage", nullable = false)
    private int keypointCoverage;

    @Column(name = "self_score")
    private Integer selfScore;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}