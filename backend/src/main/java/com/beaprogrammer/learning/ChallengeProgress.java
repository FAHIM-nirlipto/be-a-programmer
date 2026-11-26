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
@Table(name = "challenge_progress")
@Getter
@Setter
@NoArgsConstructor
public class ChallengeProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "challenge_id", nullable = false)
    private String challengeId;

    @Column(nullable = false)
    private int attempts;

    @Column(name = "hints_revealed", nullable = false)
    private int hintsRevealed;

    @Column(name = "best_score", nullable = false)
    private int bestScore;

    @Column(nullable = false)
    private boolean solved;

    @Column(name = "solution_revealed", nullable = false)
    private boolean solutionRevealed;

    /** Debugging missions: did the learner pick the right root-cause hypothesis on the first try? */
    @Column(name = "hypothesis_correct")
    private Boolean hypothesisCorrect;

    @Column(name = "first_solved_at")
    private Instant firstSolvedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
