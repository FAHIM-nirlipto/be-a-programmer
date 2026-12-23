package com.beaprogrammer;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.execution.Grader;
import com.beaprogrammer.support.IntegrationTestBase;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.lang.reflect.Method;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/**
 * The texts the server writes itself come out in Bangla for a request with {@code X-Lang: bn} (or inside
 * {@code Lang.with("bn", ...)}) and stay exactly English without it.
 */
class ServerTextsBanglaTest extends IntegrationTestBase {

    private static final Pattern BANGLA = Pattern.compile("[\\u0980-\\u09FF]");

    private static final String NPE = "Exception in thread \"main\" java.lang.NullPointerException: Cannot invoke "
            + "\"String.length()\" because \"name\" is null\n\tat Main.main(Main.java:5)";

    @Test
    void graderFeedbackFollowsTheLanguage() throws Exception {
        assertThat(staticCheckMessage()).isEqualTo("The solution should use this construct: for");
        assertThat(Lang.with("bn", ServerTextsBanglaTest::staticCheckMessage))
                .isEqualTo("সমাধানে এই কনস্ট্রাক্টটি ব্যবহার করা উচিত: for");
    }

    @Test
    void errorMessagesFollowTheLanguage() {
        assertThat(ApiException.notFound("Lesson").getMessage()).isEqualTo("Lesson not found.");
        assertThat(Lang.with("bn", () -> ApiException.notFound("Lesson").getMessage())).isEqualTo("লেসন পাওয়া যায়নি।");
    }

    @Test
    void dashboardFollowsTheLanguage() throws Exception {
        String token = newLearner();
        JsonNode en = getJson("/api/dashboard", token);
        assertThat(en.get("nextAction").asText()).isEqualTo("Tell us where you are starting from - it takes one minute.");
        assertThat(en.toString()).doesNotContainPattern(BANGLA);

        JsonNode bn = json(mvc.perform(auth(get("/api/dashboard"), token).header(Lang.HEADER, "bn")).andReturn());
        assertThat(bn.get("nextAction").asText()).containsPattern(BANGLA).endsWith("।");
        assertThat(bn.get("missions").get(0).get("title").asText()).containsPattern(BANGLA);
        // links and codes are never translated
        assertThat(bn.get("nextActionLink").asText()).isEqualTo(en.get("nextActionLink").asText());
        assertThat(bn.get("missions").get(0).get("kind").asText()).isEqualTo(en.get("missions").get(0).get("kind").asText());
    }

    @Test
    void offlineMentorExplainsAnErrorInTheLanguage() throws Exception {
        String token = newLearner();
        Map<String, Object> body = Map.of("message", "Why does my program crash?", "context", Map.of("error", NPE));

        String en = postJson("/api/mentor/chat", body, token).get("reply").asText();
        assertThat(en).startsWith("### NullPointerException").contains("**How to investigate:**")
                .contains("Java tried to use an object reference that points to nothing (null)")
                .contains("Your error points at **Main.java line 5**").doesNotContainPattern(BANGLA);

        String bn = json(mvc.perform(auth(post("/api/mentor/chat"), token).header(Lang.HEADER, "bn")
                .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body))).andReturn())
                .get("reply").asText();
        assertThat(bn).startsWith("### NullPointerException").contains("**যেভাবে অনুসন্ধান করবেন:**")
                .contains("Java এমন একটি অবজেক্ট রেফারেন্স ব্যবহার করতে চেয়েছে")
                .contains("`if (x != null)`").contains("**Main.java-এর লাইন 5**")
                .doesNotContain("How to investigate").doesNotContain("Think about it");
    }

    /** {@code Grader.staticChecks} is package-private; the message of a failed "must use" check. */
    private static String staticCheckMessage() {
        try {
            Method m = Grader.class.getDeclaredMethod("staticChecks", List.class, List.class, List.class);
            m.setAccessible(true);
            List<?> out = (List<?>) m.invoke(null, List.of(new SourceFile("main.py", "print(1)")), List.of("for"), List.of());
            return ((Grader.CheckOutcome) out.getFirst()).message();
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }
}
