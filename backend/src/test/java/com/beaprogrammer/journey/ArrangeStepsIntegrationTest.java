package com.beaprogrammer.journey;

import com.beaprogrammer.support.IntegrationTestBase;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class ArrangeStepsIntegrationTest extends IntegrationTestBase {

    private static final String URL = "/api/challenges/net-dns-ch-follow-the-question";

    @Test
    void theOrderIsGradedOnTheServer() throws Exception {
        String token = newLearner();
        JsonNode view = getJson(URL, token);
        assertThat(view.get("type").asText()).isEqualTo("arrange-steps");
        assertThat(view.get("options")).hasSize(7);
        assertThat(view.toString()).doesNotContain("2,6,4,0,3,1,5");

        // last two steps swapped: five of seven are in the right place
        JsonNode wrong = postJson(URL + "/submit", Map.of("answerText", "2,6,4,0,3,5,1"), token);
        assertThat(wrong.get("passed").asBoolean()).isFalse();
        assertThat(wrong.get("score").asInt()).isEqualTo(71);

        JsonNode garbage = postJson(URL + "/submit", Map.of("answerText", "x,,99"), token);
        assertThat(garbage.get("score").asInt()).isZero();

        JsonNode right = postJson(URL + "/submit", Map.of("answerText", "2,6,4,0,3,1,5"), token);
        assertThat(right.get("passed").asBoolean()).isTrue();
        assertThat(right.at("/reward/xp").asInt()).isPositive();
    }
}
