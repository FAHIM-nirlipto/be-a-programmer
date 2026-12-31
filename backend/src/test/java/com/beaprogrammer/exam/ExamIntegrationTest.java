package com.beaprogrammer.exam;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.model.Curriculum.QuizQuestion;
import com.beaprogrammer.execution.ExecutionService;
import com.beaprogrammer.support.IntegrationTestBase;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ExamIntegrationTest extends IntegrationTestBase {

    @Autowired
    CurriculumService curriculum;
    @Autowired
    ExecutionService execution;
    @Autowired
    ExamAttemptRepository attempts;

    private Map<String, Object> rightAnswers(JsonNode exam) {
        Map<String, Object> out = new HashMap<>();
        exam.get("questions").forEach(q -> {
            String key = q.get("key").asText();
            int colon = key.lastIndexOf(':');
            QuizQuestion source = curriculum.get().lesson(key.substring(0, colon)).orElseThrow().quiz()
                    .get(Integer.parseInt(key.substring(colon + 1)));
            out.put(key, "choice".equals(source.type()) ? source.answerIndex() : source.answerText());
        });
        return out;
    }

    private Map<String, String> referenceCode(JsonNode exam) {
        Map<String, String> out = new HashMap<>();
        exam.get("tasks").forEach(t -> out.put(t.get("id").asText(), curriculum.get().challenge(t.get("id").asText())
                .orElseThrow().solutionFiles().getFirst().content()));
        return out;
    }

    private static long id(JsonNode exam) {
        return exam.at("/summary/id").asLong();
    }

    @Test
    void passingAnExamPaysOnceAndShowsInThePortfolio() throws Exception {
        assumeTrue(execution.canRun("python"), "Python runner not available on this machine");
        String token = newLearner();
        String stage = curriculum.get().track("python").orElseThrow().stages().getFirst().id();
        Map<String, String> scope = Map.of("trackId", "python", "stageId", stage);

        JsonNode exam = postJson("/api/exams", scope, token);
        assertThat(exam.get("questions")).hasSize(ExamService.STAGE_QUESTIONS);
        assertThat(exam.get("tasks").size()).isBetween(1, ExamService.STAGE_TASKS);
        assertThat(exam.get("secondsLeft").asLong()).isPositive();
        // nothing that gives an answer away
        assertThat(exam.toString()).doesNotContain("answerIndex").doesNotContain("answerText")
                .doesNotContain("\"explanation\"").doesNotContain("solution\"");

        // asking again returns the running exam instead of drawing easier questions
        assertThat(id(postJson("/api/exams", scope, token))).isEqualTo(id(exam));

        JsonNode result = postJson("/api/exams/" + id(exam) + "/submit",
                Map.of("answers", rightAnswers(exam), "code", referenceCode(exam)), token);
        assertThat(result.at("/summary/score").asInt()).isEqualTo(100);
        assertThat(result.at("/summary/passed").asBoolean()).isTrue();
        assertThat(result.at("/reward/xp").asInt()).isEqualTo(120);
        assertThat(result.get("revise")).isEmpty();
        assertThat(getJson("/api/portfolio", token).get("exams")).hasSize(1);

        // handing in twice is refused
        mvc.perform(auth(post("/api/exams/" + id(exam) + "/submit"), token).contentType(MediaType.APPLICATION_JSON)
                .content("{}")).andExpect(status().isBadRequest());

        // a second pass of the same exam pays nothing
        JsonNode again = postJson("/api/exams", scope, token);
        assertThat(id(again)).isNotEqualTo(id(exam));
        JsonNode second = postJson("/api/exams/" + id(again) + "/submit",
                Map.of("answers", rightAnswers(again), "code", referenceCode(again)), token);
        assertThat(second.at("/summary/passed").asBoolean()).isTrue();
        assertThat(second.at("/reward/xp").asInt()).isZero();
    }

    @Test
    void theoryAloneDoesNotPassAndTheResultSaysWhatToRevise() throws Exception {
        assumeTrue(execution.canRun("python"), "Python runner not available on this machine");
        String token = newLearner();
        JsonNode exam = postJson("/api/exams", Map.of("trackId", "python"), token);
        assertThat(exam.get("questions")).hasSize(ExamService.FINAL_QUESTIONS);

        JsonNode result = postJson("/api/exams/" + id(exam) + "/submit", Map.of("answers", rightAnswers(exam)), token);
        assertThat(result.at("/summary/theoryScore").asInt()).isEqualTo(100);
        assertThat(result.at("/summary/practicalScore").asInt()).isZero();
        assertThat(result.at("/summary/passed").asBoolean()).isFalse();
        assertThat(result.get("revise").size()).isPositive();
        assertThat(result.at("/reward/xp").asInt()).isZero();
        assertThat(getJson("/api/portfolio", token).get("exams")).isEmpty();
    }

    @Test
    void aLateExamIsScoredButNotPassed() throws Exception {
        String token = newLearner();
        // a track without coding tasks keeps this test independent of the runners
        JsonNode exam = postJson("/api/exams", Map.of("trackId", "electronics"), token);
        ExamAttempt a = attempts.findById(id(exam)).orElseThrow();
        a.setExpiresAt(Instant.now().minusSeconds(600));
        attempts.save(a);

        JsonNode result = postJson("/api/exams/" + id(exam) + "/submit",
                Map.of("answers", rightAnswers(exam), "code", referenceCode(exam)), token);
        assertThat(result.get("late").asBoolean()).isTrue();
        assertThat(result.at("/summary/score").asInt()).isEqualTo(100);
        assertThat(result.at("/summary/passed").asBoolean()).isFalse();
    }

    @Test
    void examsArePrivateAndUnknownScopesAre404() throws Exception {
        JsonNode exam = postJson("/api/exams", Map.of("trackId", "networking"), newLearner());
        String other = newLearner();
        mvc.perform(auth(get("/api/exams/" + id(exam)), other)).andExpect(status().isNotFound());
        mvc.perform(auth(post("/api/exams/" + id(exam) + "/submit"), other).contentType(MediaType.APPLICATION_JSON)
                .content("{}")).andExpect(status().isNotFound());
        mvc.perform(auth(post("/api/exams"), other).contentType(MediaType.APPLICATION_JSON)
                .content("{\"trackId\":\"astrology\"}")).andExpect(status().isNotFound());
        mvc.perform(get("/api/exams")).andExpect(status().isUnauthorized());
    }

    @Test
    void passRuleNeedsBothParts() {
        assertThat(ExamService.passes(100, 50)).isTrue();
        assertThat(ExamService.passes(100, 49)).isFalse();
        assertThat(ExamService.passes(69, null)).isFalse();
        assertThat(ExamService.passes(70, null)).isTrue();
    }
}
