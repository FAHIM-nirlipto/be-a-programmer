package com.beaprogrammer.curriculum.model;

import java.util.List;
import java.util.Map;

/**
 * Immutable model of everything under curriculum/. These records hold the FULL content, including quiz answers,
 * hidden tests and solutions - never serialise them to the browser directly; the API layer maps them to views.
 */
public final class Curriculum {

    private Curriculum() {
    }

    public record Track(String id, String title, String tagline, String icon, String color, int order,
                        String description, List<String> prerequisites, List<String> languages, int estimatedHours,
                        List<String> outcomes, List<String> readiness, List<String> portfolio, String interview,
                        List<Stage> stages) {
    }

    public record Stage(String id, String title, String summary, List<Module> modules) {
    }

    /** A module is also a SKILL: competency is measured per module. */
    public record Module(String id, String title, String summary, String trackId, String stageId, int position) {
    }

    public record Lesson(String id, String title, String moduleId, String trackId, int order, String difficulty,
                         int minutes, String language, List<String> prerequisites, List<String> objectives,
                         List<String> challenges, List<String> projects, List<QuizQuestion> quiz, Exercise exercise,
                         String body, Map<String, Translation> translations, String sourcePath) {
    }

    public record Translation(String title, List<String> objectives, String body) {
    }

    /** type = choice (options + answerIndex) or output (code + answerText). */
    public record QuizQuestion(String type, String question, String code, List<String> options, int answerIndex,
                               String answerText, String explanation) {
    }

    public record Exercise(String prompt, String language, String starter, String input, String expectedOutput,
                           String hint, String solution) {
    }

    public record SourceFile(String name, String content) {
    }

    public record TestCase(String name, String input, String expected, boolean hidden) {
    }

    public record Hypothesis(String text, boolean correct, String why) {
    }

    public record Challenge(String id, String title, String moduleId, String trackId, String type, String difficulty,
                            int minutes, String objective, List<String> lessons, String language, String instructions,
                            List<SourceFile> starterFiles, List<String> hints, List<TestCase> tests,
                            List<String> mustContain, List<String> mustNotContain, String explanation,
                            List<SourceFile> solutionFiles, String code, String question, List<String> options,
                            int answerIndex, String answerText, String dataset, boolean ordered, String scenario,
                            String errorOutput, List<Hypothesis> hypotheses, String rootCause, String sourcePath) {

        public boolean isRunnable() {
            return ChallengeTypes.RUN_TYPES.contains(type);
        }
    }

    public record ApiEndpoint(String method, String path, String description) {
    }

    public record Milestone(String id, String title, String description, List<String> acceptance) {
    }

    public record Implementation(String stack, String path, String run) {
    }

    public record Project(String id, String title, String trackId, String level, int hours, String summary,
                          String scenario, List<String> functional, List<String> nonFunctional, String architecture,
                          String schema, List<ApiEndpoint> api, List<String> tasks, List<Milestone> milestones,
                          List<Implementation> implementations, String readme, List<String> reviewChecklist) {
    }

    public record InterviewQuestion(String id, String type, String difficulty, String question, List<String> keyPoints,
                                    String answer, String challenge) {
    }

    public record InterviewBank(String id, String title, String trackId, List<InterviewQuestion> questions) {
    }

    public record Resource(String id, String title, String category, List<String> tracks, List<String> languages,
                           String summary, String body, String sourcePath) {
    }

    public record Level(int level, String title, int minXp) {
    }

    /** rule keys: see curriculum/gamification.yaml. */
    public record AchievementDef(String id, String title, String description, String icon, Map<String, Object> rule) {
    }

    public record Gamification(List<Level> levels, List<AchievementDef> achievements, Map<String, Integer> xp) {
    }

    public record Issue(String path, String message) {
    }
}
