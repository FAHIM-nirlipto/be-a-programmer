package com.beaprogrammer.gamification;

import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class AchievementRulesTest {

    private static Challenge challenge(String id, String type, String module) {
        return new Challenge(id, id, module, "java", type, "easy", 5, "o", List.of(), "java", "i", List.of(), List.of(),
                List.of(), List.of(), List.of(), "e", List.of(), null, null, List.of(), -1, null, null, false, null,
                null, List.of(), null, "x");
    }

    private static Lesson lesson(String id, String module, String track) {
        return new Lesson(id, id, module, track, 1, "beginner", 10, "java", List.of(), List.of(), List.of(), List.of(),
                List.of(), null, "", Map.of(), "x");
    }

    private static GamificationService.Facts facts(List<Lesson> lessons, List<Challenge> solved, int streak) {
        return new GamificationService.Facts(lessons, 1, 0, solved, 0, List.of(), streak, 0);
    }

    @Test
    void firstBugFixedNeedsADebuggingTypeChallenge() {
        Map<String, Object> rule = Map.of("challengesSolved", 1, "types", List.of("find-bug", "debugging-mission"));
        assertThat(GamificationService.holds(rule, facts(List.of(), List.of(challenge("a", "write-code", "m")), 0))).isFalse();
        assertThat(GamificationService.holds(rule, facts(List.of(), List.of(challenge("b", "find-bug", "m")), 0))).isTrue();
    }

    @Test
    void moduleAndTrackFiltersApply() {
        Map<String, Object> api = Map.of("lessonsCompleted", 1, "modules", List.of("spring-mvc"));
        assertThat(GamificationService.holds(api, facts(List.of(lesson("l", "java-loops", "java")), List.of(), 0))).isFalse();
        assertThat(GamificationService.holds(api, facts(List.of(lesson("l", "spring-mvc", "java")), List.of(), 0))).isTrue();
        Map<String, Object> explorer = Map.of("lessonsCompleted", 2, "tracks", List.of("fundamentals"));
        assertThat(GamificationService.holds(explorer, facts(List.of(lesson("a", "m", "fundamentals"),
                lesson("b", "m", "java")), List.of(), 0))).isFalse();
    }

    @Test
    void streaksAndEmptyRules() {
        assertThat(GamificationService.holds(Map.of("streakDays", 7), facts(List.of(), List.of(), 6))).isFalse();
        assertThat(GamificationService.holds(Map.of("streakDays", 7), facts(List.of(), List.of(), 7))).isTrue();
        assertThat(GamificationService.holds(Map.of(), facts(List.of(), List.of(), 99))).isFalse();
    }
}
