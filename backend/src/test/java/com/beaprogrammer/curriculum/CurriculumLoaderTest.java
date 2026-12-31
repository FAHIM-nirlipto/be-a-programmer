package com.beaprogrammer.curriculum;

import com.beaprogrammer.curriculum.model.Curriculum.Issue;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class CurriculumLoaderTest {

    /** The real curriculum shipped in this repository must load without a single issue. */
    @Test
    void repositoryCurriculumLoadsCleanly() {
        CurriculumSnapshot snap = new CurriculumLoader(Path.of("..", "curriculum")).load();
        String issues = snap.issues().stream().map(i -> i.path() + ": " + i.message()).collect(Collectors.joining("\n"));
        assertThat(snap.issues()).as(issues).isEmpty();
        assertThat(snap.tracks()).containsKeys("fundamentals", "java", "python", "django", "machine-learning",
                "ai-engineering", "full-stack", "database", "qa-automation", "cybersecurity",
                "ai-agent-dev", "blockchain",
                "project-management", "product-management", "business-analysis",
                "computer-fundamentals", "networking", "electronics");
        assertThat(snap.lessons().size()).isGreaterThan(150);
        assertThat(snap.challenges().size()).isGreaterThan(150);
        assertThat(snap.gamification().levels()).hasSizeGreaterThanOrEqualTo(8);
        // every lesson really teaches: required sections, a quiz and practice
        snap.lessons().values().forEach(l -> {
            assertThat(l.quiz()).as(l.id()).hasSizeGreaterThanOrEqualTo(3);
            assertThat(l.body()).as(l.id()).contains("## Summary");
        });
        // learning order follows the roadmap
        assertThat(snap.lessonsOfTrack("java").getFirst().moduleId()).isEqualTo("java-intro");
    }

    @Test
    void parsesALessonWithTranslationAndReportsProblems(@TempDir Path root) throws IOException {
        Path track = Files.createDirectories(root.resolve("demo"));
        Files.writeString(track.resolve("track.yaml"), """
                id: demo
                title: Demo
                stages:
                  - id: s1
                    title: Stage
                    modules:
                      - { id: demo-basics, title: Basics }
                """);
        Path lessons = Files.createDirectories(track.resolve("lessons/demo-basics"));
        StringBuilder body = new StringBuilder();
        for (String s : CurriculumLoader.REQUIRED_SECTIONS) {
            body.append("## ").append(s).append("\n\nText.\n\n");
        }
        Files.writeString(lessons.resolve("demo-hello.md"), """
                ---
                id: demo-hello
                title: Hello
                module: demo-basics
                order: 1
                difficulty: beginner
                minutes: 10
                objectives: [Say hello]
                challenges: [demo-basics-ch-missing]
                quiz:
                  - { type: choice, question: Q1, options: [a, b], answer: 1, explanation: E }
                  - { type: output, question: Q2, code: "print(1)", answer: "1", explanation: E }
                  - { type: choice, question: Q3, options: [a, b], answer: 5, explanation: E }
                ---
                """ + body);
        Files.writeString(lessons.resolve("demo-hello.bn.md"), """
                ---
                title: হ্যালো
                ---
                বাংলা লেখা
                """);
        CurriculumSnapshot snap = new CurriculumLoader(root).load();
        var lesson = snap.lesson("demo-hello").orElseThrow();
        assertThat(lesson.quiz().get(0).answerIndex()).isEqualTo(1);
        assertThat(lesson.quiz().get(1).answerText()).isEqualTo("1");
        assertThat(lesson.translations().get("bn").title()).isEqualTo("হ্যালো");
        assertThat(snap.issues()).extracting(Issue::message)
                .anyMatch(m -> m.contains("invalid answer index"))
                .anyMatch(m -> m.contains("unknown challenge demo-basics-ch-missing"));
    }

    /** Every Bangla overlay in the repository must fit its English file (same ids, same list sizes). */
    @Test
    void repositoryTranslationsLoadCleanly() {
        CurriculumSnapshot en = new CurriculumLoader(Path.of("..", "curriculum")).load();
        CurriculumSnapshot bn = new CurriculumLoader(Path.of("..", "curriculum"), "bn").load();
        String issues = bn.issues().stream().map(i -> i.path() + ": " + i.message()).collect(Collectors.joining("\n"));
        assertThat(bn.issues()).as(issues).isEmpty();
        assertThat(bn.lessons().keySet()).isEqualTo(en.lessons().keySet());
        assertThat(bn.challenges().keySet()).isEqualTo(en.challenges().keySet());
        // a translation may change what a learner reads, never what is graded
        en.lessons().values().forEach(l -> {
            var t = bn.lesson(l.id()).orElseThrow();
            assertThat(t.quiz()).as(l.id()).hasSameSizeAs(l.quiz());
            for (int i = 0; i < l.quiz().size(); i++) {
                assertThat(t.quiz().get(i).answerIndex()).as(l.id()).isEqualTo(l.quiz().get(i).answerIndex());
                assertThat(t.quiz().get(i).answerText()).as(l.id()).isEqualTo(l.quiz().get(i).answerText());
                assertThat(t.quiz().get(i).code()).as(l.id()).isEqualTo(l.quiz().get(i).code());
            }
            assertThat(t.exercise()).as(l.id()).satisfiesAnyOf(
                    e -> assertThat(e).isNull(),
                    e -> assertThat(e.expectedOutput()).isEqualTo(l.exercise().expectedOutput()));
        });
        en.challenges().values().forEach(c -> {
            var t = bn.challenge(c.id()).orElseThrow();
            assertThat(t.tests()).as(c.id()).isEqualTo(c.tests());
            assertThat(t.solutionFiles()).as(c.id()).isEqualTo(c.solutionFiles());
            assertThat(t.starterFiles()).as(c.id()).isEqualTo(c.starterFiles());
            assertThat(t.answerIndex()).as(c.id()).isEqualTo(c.answerIndex());
            assertThat(t.answerText()).as(c.id()).isEqualTo(c.answerText());
            assertThat(t.options()).as(c.id()).hasSameSizeAs(c.options());
        });
        assertThat(bn.lesson("fund-loops").orElseThrow().body()).contains("লুপ");
    }

    @Test
    void overlaysTranslateTextButNeverBehaviour(@TempDir Path root) throws IOException {
        Path track = Files.createDirectories(root.resolve("demo"));
        Files.writeString(track.resolve("track.yaml"), """
                id: demo
                title: Demo
                stages:
                  - id: s1
                    title: Stage
                    modules:
                      - { id: demo-basics, title: Basics }
                      - { id: demo-more, title: More }
                """);
        Files.writeString(track.resolve("track.bn.yaml"), """
                title: ডেমো
                order: 1
                stages:
                  - id: s1
                    title: ধাপ
                    modules:
                      - { id: demo-more, title: আরও }
                      - { id: demo-gone, title: নেই }
                """);
        Path ch = Files.createDirectories(track.resolve("challenges"));
        Files.writeString(ch.resolve("demo-basics-ch-pick.yaml"), """
                id: demo-basics-ch-pick
                title: Pick one
                module: demo-basics
                type: multiple-choice
                question: Which?
                options: [a, b, c]
                answer: 2
                hints: [first, second]
                """);
        Files.writeString(ch.resolve("demo-basics-ch-pick.bn.yaml"), """
                title: একটি বেছে নিন
                question: কোনটি?
                options: [ক, খ, গ]
                answer: 0
                hints: [প্রথম]
                """);
        CurriculumSnapshot en = new CurriculumLoader(root).load();
        CurriculumSnapshot bn = new CurriculumLoader(root, "bn").load();
        assertThat(en.issues()).extracting(Issue::path).containsOnly("gamification.yaml");   // not part of this demo
        assertThat(en.challenges()).hasSize(1);            // the overlay is not loaded as a challenge
        assertThat(en.challenge("demo-basics-ch-pick").orElseThrow().title()).isEqualTo("Pick one");
        var c = bn.challenge("demo-basics-ch-pick").orElseThrow();
        assertThat(c.title()).isEqualTo("একটি বেছে নিন");
        assertThat(c.options()).containsExactly("ক", "খ", "গ");
        assertThat(c.answerIndex()).isEqualTo(2);           // the answer always comes from the English file
        assertThat(c.hints()).containsExactly("first", "second");   // wrong size: English kept
        assertThat(bn.track("demo").orElseThrow().title()).isEqualTo("ডেমো");
        assertThat(bn.module("demo-more").orElseThrow().title()).isEqualTo("আরও");
        assertThat(bn.module("demo-basics").orElseThrow().title()).isEqualTo("Basics");
        assertThat(bn.issues()).extracting(Issue::message)
                .anyMatch(m -> m.contains("'answer' is not a translatable field"))
                .anyMatch(m -> m.contains("'order' is not a translatable field"))
                .anyMatch(m -> m.contains("'hints' must be a list of 2"))
                .anyMatch(m -> m.contains("modules[demo-gone] does not exist"));
    }

    @Test
    void missingSectionsAndUnknownModulesAreReportedNotFatal(@TempDir Path root) throws IOException {
        Path track = Files.createDirectories(root.resolve("demo"));
        Files.writeString(track.resolve("track.yaml"), "id: demo\ntitle: Demo\nstages: []\n");
        Path lessons = Files.createDirectories(track.resolve("lessons/x"));
        Files.writeString(lessons.resolve("demo-x.md"), "---\nid: demo-x\nmodule: nope\n---\nbody\n");
        Files.writeString(lessons.resolve("broken.md"), "no front matter");
        CurriculumSnapshot snap = new CurriculumLoader(root).load();
        assertThat(snap.lessons()).isEmpty();
        assertThat(snap.issues()).extracting(Issue::message)
                .anyMatch(m -> m.contains("unknown module nope"))
                .anyMatch(m -> m.contains("missing YAML front matter"));
    }
}
