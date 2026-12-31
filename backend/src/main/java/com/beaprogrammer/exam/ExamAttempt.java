package com.beaprogrammer.exam;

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
import java.util.List;

@Entity
@Table(name = "exam_attempts")
@Getter
@Setter
@NoArgsConstructor
public class ExamAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "track_id", nullable = false)
    private String trackId;

    /** null = final exam over the whole track. */
    @Column(name = "stage_id")
    private String stageId;

    /** Comma separated "lessonId:questionIndex". */
    @Column(name = "question_refs", nullable = false)
    private String questionRefs;

    /** Comma separated challenge ids; empty when no coding task could be offered. */
    @Column(name = "challenge_ids", nullable = false)
    private String challengeIds;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Column(name = "theory_score", nullable = false)
    private int theoryScore;

    /** null = the exam had no coding task. */
    @Column(name = "practical_score")
    private Integer practicalScore;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false)
    private boolean passed;

    List<String> questionRefList() {
        return split(questionRefs);
    }

    List<String> challengeIdList() {
        return split(challengeIds);
    }

    private static List<String> split(String s) {
        return s == null || s.isBlank() ? List.of() : List.of(s.split(","));
    }
}
