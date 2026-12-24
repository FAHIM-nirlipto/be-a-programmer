package com.beaprogrammer.journey;

import com.beaprogrammer.execution.ExecutionService;
import com.beaprogrammer.support.IntegrationTestBase;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * The product's core promise end to end, against the real curriculum and the real Java runner:
 * register → onboarding (Java Developer) → roadmap → first lesson → run example → quiz → exercise → challenge →
 * achievement → next lesson → project → offline mentor.
 */
class LearnerJourneyIntegrationTest extends IntegrationTestBase {

    private static final String SOLUTION = """
            public class Main {
                public static void main(String[] args) {
                    double price = 45.5;
                    int quantity = 3;
                    System.out.println(price * quantity);
                }
            }
            """;

    @Autowired
    ExecutionService execution;

    @Test
    void javaLearnerJourney() throws Exception {
        assumeTrue(execution.canRun("java"), "JDK runner not available on this machine");
        String token = newLearner();

        // onboarding: experienced enough to go straight into the Java track
        putJson("/api/me/profile", Map.of("careerTrack", "java", "experienceLevel", "SOME", "dailyMinutes", 60,
                "onboarded", true), token);

        // roadmap with a skill tree and a next lesson
        JsonNode track = getJson("/api/tracks/java", token);
        assertThat(track.at("/skills/stages").size()).isGreaterThan(3);
        assertThat(track.get("nextLessonId").asText()).isNotBlank();

        // the dashboard always offers a concrete next action
        JsonNode dash = getJson("/api/dashboard", token);
        assertThat(dash.get("nextActionLink").asText()).startsWith("/learn/");
        assertThat(dash.get("missions").size()).isEqualTo(3);

        // open the lesson: answers and solutions must not reach the browser
        JsonNode lesson = getJson("/api/lessons/java-variables", token);
        assertThat(lesson.get("body").asText()).contains("## Why it matters");
        String raw = lesson.toString();
        assertThat(raw).doesNotContain("\"answer\"").doesNotContain("\"solution\"").doesNotContain("answerIndex");
        assertThat(lesson.at("/progress/status").asText()).isEqualTo("STARTED");

        // opening is not completing: no XP yet
        assertThat(getJson("/api/gamification", token).at("/stats/totalXp").asLong()).isZero();

        // run the lesson example for real
        JsonNode run = postJson("/api/run", Map.of("language", "java",
                "code", "public class Main { public static void main(String[] a) { System.out.println(7 / 2); } }"), token);
        assertThat(run.get("status").asText()).isEqualTo("OK");
        assertThat(run.get("stdout").asText().trim()).isEqualTo("3");
        assertThat(run.get("verified").asBoolean()).isTrue();

        // a failed quiz does not complete the lesson
        JsonNode badQuiz = postJson("/api/lessons/java-variables/quiz", Map.of("answers", Map.of("0", 0, "1", "3.5")), token);
        assertThat(badQuiz.get("passed").asBoolean()).isFalse();

        // pass the quiz
        JsonNode quiz = postJson("/api/lessons/java-variables/quiz",
                Map.of("answers", Map.of("0", 1, "1", "3", "2", 2, "3", 1, "4", "7 7.9", "5", 1)), token);
        assertThat(quiz.get("score").asInt()).isEqualTo(100);
        assertThat(quiz.get("lessonCompleted").asBoolean()).isFalse(); // the exercise is still open

        // wrong exercise attempt → real failing test
        JsonNode wrong = postJson("/api/lessons/java-variables/exercise", Map.of("code", SOLUTION.replace("45.5", "45")), token);
        assertThat(wrong.at("/report/passed").asBoolean()).isFalse();
        assertThat(wrong.at("/report/tests/0/actual").asText().trim()).isEqualTo("135.0");

        // solve it → lesson completed, XP and the first achievements
        JsonNode ex = postJson("/api/lessons/java-variables/exercise", Map.of("code", SOLUTION), token);
        assertThat(ex.at("/report/passed").asBoolean()).isTrue();
        assertThat(ex.get("lessonCompleted").asBoolean()).isTrue();
        List<String> earned = ex.at("/reward/newAchievements").findValuesAsText("id");
        assertThat(earned).contains("first-program", "first-lesson");

        // challenge: hidden tests stay on the server
        JsonNode ch = getJson("/api/challenges/java-variables-ch-temperature-converter", token);
        assertThat(ch.get("hiddenTestCount").asInt()).isGreaterThan(0);
        assertThat(ch.toString()).doesNotContain("-40.0").doesNotContain("212.0").doesNotContain("solutionFiles");

        // hints are progressive
        JsonNode hint = postJson("/api/challenges/java-variables-ch-temperature-converter/hint", Map.of(), token);
        assertThat(hint.get("index").asInt()).isZero();
        // the solution stays locked until real attempts were made
        mvc.perform(auth(post("/api/challenges/java-variables-ch-temperature-converter/solution"), token))
                .andExpect(status().isForbidden());

        // partial credit for a wrong answer, hidden test details never echoed
        JsonNode partial = postJson("/api/challenges/java-variables-ch-temperature-converter/submit", Map.of("code", """
                import java.util.Scanner;
                public class Main { public static void main(String[] a) {
                  double c = new Scanner(System.in).nextDouble();
                  System.out.println(String.format("%.1f", c * 9 / 5 + 30)); } }"""), token);
        assertThat(partial.get("passed").asBoolean()).isFalse();
        for (JsonNode t : partial.at("/report/tests")) {
            if (t.get("hidden").asBoolean()) {
                assertThat(t.get("input")).isNull();
                assertThat(t.get("expected")).isNull();
                assertThat(t.get("actual")).isNull();
            }
        }

        JsonNode solved = postJson("/api/challenges/java-variables-ch-temperature-converter/submit", Map.of("code", """
                import java.util.Scanner;
                public class Main { public static void main(String[] a) {
                  double c = new Scanner(System.in).nextDouble();
                  System.out.println(String.format("%.1f", c * 9.0 / 5 + 32)); } }"""), token);
        assertThat(solved.get("passed").asBoolean()).isTrue();
        assertThat(solved.get("score").asInt()).isEqualTo(100);
        assertThat(solved.at("/reward/xp").asInt()).isBetween(1, 30); // one hint used → slightly less XP
        assertThat(solved.get("explanation").asText()).isNotBlank();

        // the same challenge never pays twice
        JsonNode again = postJson("/api/challenges/java-variables-ch-temperature-converter/submit", Map.of("code", """
                import java.util.Scanner;
                public class Main { public static void main(String[] a) {
                  double c = new Scanner(System.in).nextDouble();
                  System.out.println(String.format("%.1f", c * 9.0 / 5 + 32)); } }"""), token);
        assertThat(again.at("/reward/xp").asInt()).isZero();

        // predict-output challenge graded on the server
        JsonNode predict = postJson("/api/challenges/java-variables-ch-predict-integer-division/submit",
                Map.of("answerText", "3\n2\n3.4\n3.0"), token);
        assertThat(predict.get("passed").asBoolean()).isTrue();

        // continue to the next lesson
        assertThat(lesson.at("/next/id").asText()).isNotBlank();

        // progress and skills reflect evidence
        JsonNode stats = getJson("/api/gamification", token);
        assertThat(stats.at("/stats/totalXp").asLong()).isGreaterThan(70);
        assertThat(stats.at("/stats/currentStreak").asInt()).isEqualTo(1);
        JsonNode skills = getJson("/api/skills?track=java", token);
        assertThat(skills.toString()).contains("java-variables");

        // start the Spring Boot project and tick a milestone (self-assessed)
        JsonNode projects = getJson("/api/projects?track=java", token);
        if (projects.size() > 0) {
            String pid = projects.get(0).get("id").asText();
            JsonNode detail = postJson("/api/projects/" + pid + "/start", Map.of(), token);
            JsonNode m0 = detail.at("/milestones/0");
            List<Integer> all = new java.util.ArrayList<>();
            for (int i = 0; i < m0.get("acceptance").size(); i++) {
                all.add(i);
            }
            JsonNode ms = putJson("/api/projects/" + pid + "/milestones/" + m0.get("id").asText(),
                    Map.of("checked", all, "notes", "done"), token);
            assertThat(ms.at("/project/milestones/0/completed").asBoolean()).isTrue();
        }

        // the mentor works without any AI provider configured
        JsonNode mentor = postJson("/api/mentor/chat", Map.of("message", "What should I learn next?"), token);
        assertThat(mentor.get("provider").asText()).isEqualTo("rule-based");
        assertThat(mentor.get("aiGenerated").asBoolean()).isFalse();
        assertThat(mentor.get("reply").asText()).contains("/learn/");

        // the portfolio export is honest about what achievements are
        String export = mvc.perform(auth(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                .get("/api/portfolio/export"), token)).andReturn().getResponse().getContentAsString();
        assertThat(export).contains("not** accredited");
    }

    @Test
    void debuggingMentorExplainsErrorsOffline() throws Exception {
        String token = newLearner();
        JsonNode r = postJson("/api/mentor/chat", Map.of("message", "Why does my code fail?",
                "context", Map.of("error", "Exception in thread \"main\" java.lang.NullPointerException: Cannot invoke "
                        + "\"String.length()\" because \"name\" is null\n\tat Main.main(Main.java:5)")), token);
        assertThat(r.get("reply").asText()).contains("NullPointerException").contains("Main.java line 5");
    }
}
