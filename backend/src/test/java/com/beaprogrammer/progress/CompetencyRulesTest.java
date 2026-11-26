package com.beaprogrammer.progress;

import com.beaprogrammer.progress.SkillService.Competency;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Mastery is earned by assessments - never by opening a lesson. */
class CompetencyRulesTest {

    // competency(lessonCount, lessonsCompleted, lessonsTouched, avgQuiz, challengeCount, challengesSolved, honestSolve, hardSolved)

    @Test
    void openingALessonIsOnlyLearning() {
        assertThat(SkillService.competency(2, 0, 1, 0, 3, 0, false, false)).isEqualTo(Competency.LEARNING);
        assertThat(SkillService.competency(2, 0, 0, 0, 3, 0, false, false)).isEqualTo(Competency.NOT_STARTED);
    }

    @Test
    void passingLessonsWithoutPracticeIsNotCompetence() {
        assertThat(SkillService.competency(2, 1, 2, 90, 3, 0, false, false)).isEqualTo(Competency.PRACTICING);
        assertThat(SkillService.competency(2, 2, 2, 90, 3, 0, false, false)).isEqualTo(Competency.DEVELOPING);
    }

    @Test
    void competenceNeedsLessonsAndHalfTheChallengesSolvedHonestly() {
        assertThat(SkillService.competency(2, 2, 2, 80, 3, 2, true, false)).isEqualTo(Competency.COMPETENT);
        // solving only by revealing solutions does not count
        assertThat(SkillService.competency(2, 2, 2, 80, 3, 2, false, false)).isEqualTo(Competency.DEVELOPING);
    }

    @Test
    void advancedNeedsEverythingIncludingAHardChallenge() {
        assertThat(SkillService.competency(2, 2, 2, 95, 3, 3, true, true)).isEqualTo(Competency.ADVANCED);
        assertThat(SkillService.competency(2, 2, 2, 95, 3, 3, true, false)).isEqualTo(Competency.COMPETENT);
    }

    @Test
    void modulesWithoutChallengesNeedHighQuizScores() {
        assertThat(SkillService.competency(1, 1, 1, 90, 0, 0, false, false)).isEqualTo(Competency.COMPETENT);
        assertThat(SkillService.competency(1, 1, 1, 70, 0, 0, false, false)).isEqualTo(Competency.DEVELOPING);
    }
}
