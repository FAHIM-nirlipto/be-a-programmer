package com.beaprogrammer.mentor;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.interview.KeyPointScorer;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class MentorUnitTest {

    @Test
    void errorKnowledgeRecognisesCommonErrors() {
        assertThat(ErrorKnowledge.match("Traceback ...\nKeyError: 'apple'")).get()
                .extracting(ErrorKnowledge.Entry::name).isEqualTo("Python KeyError");
        assertThat(ErrorKnowledge.match("Main.java:3: error: cannot find symbol")).get()
                .extracting(ErrorKnowledge.Entry::name).isEqualTo("Java compile: cannot find symbol");
        assertThat(ErrorKnowledge.match("UNIQUE constraint failed: students.email")).isPresent();
        assertThat(ErrorKnowledge.match("all good")).isEmpty();
    }

    @Test
    void failingLineIsFoundInTracebacksAndStackTraces() {
        assertThat(RuleBasedMentor.failingLine("File \"C:\\tmp\\ws\\main.py\", line 7, in <module>")).isEqualTo("main.py line 7");
        assertThat(RuleBasedMentor.failingLine("\tat Main.total(Main.java:12)")).isEqualTo("Main.java line 12");
        assertThat(RuleBasedMentor.failingLine("Main.java:4: error: ';' expected")).isEqualTo("Main.java line 4");
    }

    @Test
    void sectionExtractionReadsLessonMarkdown() {
        String body = "## Why it matters\n\nBecause.\n\n## The simple explanation\n\nA box.\n\n## Real-world analogy\n\nJar.";
        assertThat(RuleBasedMentor.section(body, "The simple explanation")).isEqualTo("A box.");
    }

    @Test
    void codeReviewFlagsBeginnerHabits() {
        var java = CodeReviewHeuristics.review("""
                public class Main { public static void main(String[] a) {
                  String s = "x"; String t = "y";
                  if (s == "x") { }
                  try { int q = 1; } catch (Exception e) {}
                  String sql = "SELECT * FROM users WHERE name = '" + t + "'";
                } }""", "java");
        assertThat(java).extracting(CodeReviewHeuristics.Finding::area).contains("Correctness", "Error handling", "Security", "Naming");
        var py = CodeReviewHeuristics.review("def add(item, items=[]):\n    try:\n        pass\n    except:\n        pass\n", "python");
        assertThat(py).extracting(CodeReviewHeuristics.Finding::area).contains("Correctness", "Error handling");
    }

    @Test
    void keyPointScoringIsCoarseButFair() {
        var r = KeyPointScorer.score(List.of("== compares references", "equals compares content", "string pool"),
                "Using == checks whether both references point to the same object, while equals() compares the content.");
        assertThat(r.coverage()).isEqualTo(67);
        assertThat(r.missed()).containsExactly("string pool");
        assertThat(KeyPointScorer.score(List.of("anything"), "").coverage()).isZero();
    }

    @Test
    void ollamaAdapterTalksToTheChatApiAndFailsCleanly() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        AtomicReference<String> seen = new AtomicReference<>();
        server.createContext("/api/chat", ex -> {
            seen.set(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] out = "{\"message\":{\"role\":\"assistant\",\"content\":\"Try a smaller input first.\"}}".getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(200, out.length);
            ex.getResponseBody().write(out);
            ex.close();
        });
        server.createContext("/api/tags", ex -> {
            ex.sendResponseHeaders(200, 2);
            ex.getResponseBody().write("{}".getBytes(StandardCharsets.UTF_8));
            ex.close();
        });
        server.start();
        try {
            AppProperties props = new AppProperties();
            props.getAi().getOllama().setBaseUrl("http://127.0.0.1:" + server.getAddress().getPort());
            props.getAi().getOllama().setModel("llama3.2");
            OllamaProvider p = new OllamaProvider(props, new ObjectMapper());
            assertThat(p.configured()).isTrue();
            assertThat(p.reachable()).isTrue();
            String reply = p.chat("system rules", List.of(new AiProvider.ChatMessage("user", "help")));
            assertThat(reply).isEqualTo("Try a smaller input first.");
            assertThat(seen.get()).contains("\"model\":\"llama3.2\"").contains("system rules").contains("\"stream\":false");
        } finally {
            server.stop(0);
        }
        AppProperties down = new AppProperties();
        down.getAi().getOllama().setBaseUrl("http://127.0.0.1:1");
        down.getAi().getOllama().setModel("llama3.2");
        OllamaProvider offline = new OllamaProvider(down, new ObjectMapper());
        assertThat(offline.reachable()).isFalse();
        assertThatThrownBy(() -> offline.chat("s", List.of())).isInstanceOf(AiProvider.AiUnavailableException.class);
    }

    @Test
    void openAiAdapterIsDisabledWithoutAKey() {
        AppProperties props = new AppProperties();
        assertThat(new OpenAiCompatibleProvider(props, new ObjectMapper()).configured()).isFalse();
    }
}
