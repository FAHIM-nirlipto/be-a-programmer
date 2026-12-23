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
                "ai-agent-dev", "blockchain");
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
