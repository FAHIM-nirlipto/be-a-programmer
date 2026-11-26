package com.beaprogrammer.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;

/** Onboarding answers and learning preferences. */
@Entity
@Table(name = "user_profiles")
@Getter
@Setter
@NoArgsConstructor
public class UserProfile {

    @Id
    @Column(name = "user_id")
    private Long userId;

    private boolean onboarded;

    /** NONE, BEGINNER, SOME, PROFESSIONAL. */
    @Column(name = "experience_level", nullable = false)
    private String experienceLevel = "NONE";

    /** Primary career track id (e.g. "java"). */
    @Column(name = "career_track", nullable = false)
    private String careerTrack = "fundamentals";

    /** Other tracks the learner follows, comma separated. */
    @Column(name = "extra_tracks", nullable = false)
    private String extraTracks = "";

    @Column(name = "daily_minutes", nullable = false)
    private int dailyMinutes = 60;

    @Column(name = "study_days_per_week", nullable = false)
    private int studyDaysPerWeek = 5;

    @Column(name = "target_months", nullable = false)
    private int targetMonths = 12;

    /** Explanation language: en or bn. */
    @Column(nullable = false)
    private String language = "en";

    @Column(name = "has_local_env", nullable = false)
    private boolean hasLocalEnv;

    @Column(nullable = false)
    private String theme = "system";

    /** HH:mm local time for the browser reminder, or null. */
    @Column(name = "reminder_time")
    private String reminderTime;

    @Column(name = "mentor_mode", nullable = false)
    private String mentorMode = "BEGINNER_TEACHER";

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public List<String> extraTrackList() {
        return extraTracks == null || extraTracks.isBlank() ? List.of()
                : Arrays.stream(extraTracks.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }
}
