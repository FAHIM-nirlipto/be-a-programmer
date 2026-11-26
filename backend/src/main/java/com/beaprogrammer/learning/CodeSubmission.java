package com.beaprogrammer.learning;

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
@Table(name = "code_submissions")
@Getter
@Setter
@NoArgsConstructor
public class CodeSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    /** CHALLENGE or EXERCISE. */
    @Column(nullable = false)
    private String kind;

    /** Challenge id or lesson id. */
    @Column(name = "item_id", nullable = false)
    private String itemId;

    private String language;

    private String code;

    @Column(nullable = false)
    private boolean passed;

    @Column(nullable = false)
    private int score;

    @Column(name = "passed_tests", nullable = false)
    private int passedTests;

    @Column(name = "total_tests", nullable = false)
    private int totalTests;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}
