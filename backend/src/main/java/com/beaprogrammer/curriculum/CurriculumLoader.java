package com.beaprogrammer.curriculum;

import com.beaprogrammer.curriculum.model.ChallengeTypes;
import com.beaprogrammer.curriculum.model.Curriculum.AchievementDef;
import com.beaprogrammer.curriculum.model.Curriculum.ApiEndpoint;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Exercise;
import com.beaprogrammer.curriculum.model.Curriculum.Gamification;
import com.beaprogrammer.curriculum.model.Curriculum.Hypothesis;
import com.beaprogrammer.curriculum.model.Curriculum.Implementation;
import com.beaprogrammer.curriculum.model.Curriculum.InterviewBank;
import com.beaprogrammer.curriculum.model.Curriculum.InterviewQuestion;
import com.beaprogrammer.curriculum.model.Curriculum.Issue;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Level;
import com.beaprogrammer.curriculum.model.Curriculum.Milestone;
import com.beaprogrammer.curriculum.model.Curriculum.Module;
import com.beaprogrammer.curriculum.model.Curriculum.Project;
import com.beaprogrammer.curriculum.model.Curriculum.QuizQuestion;
import com.beaprogrammer.curriculum.model.Curriculum.Resource;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.curriculum.model.Curriculum.Stage;
import com.beaprogrammer.curriculum.model.Curriculum.TestCase;
import com.beaprogrammer.curriculum.model.Curriculum.Track;
import com.beaprogrammer.curriculum.model.Curriculum.Translation;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.constructor.SafeConstructor;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/**
 * Reads curriculum/ (tracks, lessons, translations, challenges, projects, interview banks, resources and
 * gamification rules) into an immutable {@link CurriculumSnapshot}. A broken file never stops the platform:
 * it is skipped and reported as an {@link Issue} (visible on the Admin page and failing the test suite).
 */
public class CurriculumLoader {

    private static final Pattern FRONT_MATTER = Pattern.compile("\\A\\uFEFF?---\\r?\\n(.*?)\\r?\\n---\\r?\\n?(.*)\\z",
            Pattern.DOTALL);
    static final List<String> REQUIRED_SECTIONS = List.of("Why it matters", "The simple explanation",
            "Real-world analogy", "Code example", "Step-by-step walkthrough", "Common mistakes", "Mini assignment",
            "Summary");
    private static final Set<String> DIFFICULTIES = Set.of("beginner", "intermediate", "advanced");

    /** A translation overlay: x.bn.yaml or x.bn.md next to x.yaml / x.md. */
    private static final Pattern OVERLAY_FILE = Pattern.compile(".*\\.[a-z]{2}\\.(yaml|md)");

    private final Path curriculumDir;
    /** null = English; otherwise the language whose overlays are merged into the English content. */
    private final String lang;
    private final List<Issue> issues = new ArrayList<>();

    public CurriculumLoader(Path curriculumDir) {
        this(curriculumDir, null);
    }

    public CurriculumLoader(Path curriculumDir, String lang) {
        this.curriculumDir = curriculumDir;
        this.lang = lang == null || Lang.DEFAULT.equals(lang) ? null : lang;
    }

    public CurriculumSnapshot load() {
        issues.clear();
        if (!Files.isDirectory(curriculumDir)) {
            issues.add(new Issue(curriculumDir.toString(), "curriculum folder not found - check app.content-root"));
            return CurriculumSnapshot.empty(issues);
        }
        Map<String, Track> tracks = new LinkedHashMap<>();
        Map<String, Module> modules = new LinkedHashMap<>();
        Map<String, Lesson> lessons = new LinkedHashMap<>();
        Map<String, Challenge> challenges = new LinkedHashMap<>();
        Map<String, Project> projects = new LinkedHashMap<>();
        Map<String, InterviewBank> interviews = new LinkedHashMap<>();
        Map<String, Resource> resources = new LinkedHashMap<>();

        for (Path trackFile : list(curriculumDir, 2, p -> p.getFileName().toString().equals("track.yaml"))) {
            Track t = parseTrack(trackFile);
            if (t == null) {
                continue;
            }
            tracks.put(t.id(), t);
            t.stages().forEach(s -> s.modules().forEach(m -> {
                if (modules.putIfAbsent(m.id(), m) != null) {
                    issue(trackFile, "duplicate module id " + m.id());
                }
            }));
        }

        Map<String, Map<String, Translation>> translations = new HashMap<>();
        for (Path f : list(curriculumDir, 6, p -> p.toString().endsWith(".md") && inside(p, "lessons"))) {
            String name = f.getFileName().toString();
            if (name.endsWith(".bn.md")) {
                Translation tr = parseTranslation(f);
                if (tr != null) {
                    translations.computeIfAbsent(name.substring(0, name.length() - 6), k -> new HashMap<>()).put("bn", tr);
                }
                continue;
            }
            Lesson l = parseLesson(f, modules);
            if (l != null && lessons.putIfAbsent(l.id(), l) != null) {
                issue(f, "duplicate lesson id " + l.id());
            }
        }
        translations.forEach((lessonId, map) -> {
            Lesson l = lessons.get(lessonId);
            if (l == null) {
                issues.add(new Issue("lessons/" + lessonId + ".bn.md", "translation for unknown lesson"));
            } else {
                lessons.put(lessonId, withTranslations(l, map));
            }
        });

        for (Path f : list(curriculumDir, 3, p -> p.toString().endsWith(".yaml") && !overlayFile(p) && inside(p, "challenges"))) {
            Challenge c = parseChallenge(f, modules);
            if (c != null && challenges.putIfAbsent(c.id(), c) != null) {
                issue(f, "duplicate challenge id " + c.id());
            }
        }
        for (Path f : list(curriculumDir, 3, p -> p.toString().endsWith(".yaml") && !overlayFile(p) && inside(p, "projects"))) {
            Project p = parseProject(f, tracks);
            if (p != null) {
                projects.put(p.id(), p);
            }
        }
        Path interviewDir = curriculumDir.resolve("interview");
        for (Path f : list(interviewDir, 1, p -> p.toString().endsWith(".yaml") && !overlayFile(p))) {
            InterviewBank b = parseInterview(f);
            if (b != null) {
                interviews.put(b.id(), b);
            }
        }
        Path resourceDir = curriculumDir.resolve("resources");
        for (Path f : list(resourceDir, 3, p -> p.toString().endsWith(".md") && !overlayFile(p))) {
            Resource r = parseResource(f);
            if (r != null) {
                resources.put(r.id(), r);
            }
        }
        Gamification gamification = parseGamification(curriculumDir.resolve("gamification.yaml"));
        if (lang != null) {
            // a translation whose English file is gone (renamed or deleted) would otherwise rot silently
            for (Path f : list(curriculumDir, 6, p -> p.getFileName().toString().matches(".*\\." + lang + "\\.(yaml|md)"))) {
                String name = f.getFileName().toString();
                String ext = name.endsWith(".md") ? ".md" : ".yaml";
                Path base = f.resolveSibling(name.substring(0, name.length() - ext.length() - lang.length() - 1) + ext);
                if (!Files.exists(base)) {
                    issue(f, "translation without an English file");
                }
            }
        }

        // cross references
        lessons.values().forEach(l -> l.challenges().forEach(cid -> {
            if (!challenges.containsKey(cid)) {
                issues.add(new Issue(l.sourcePath(), "unknown challenge " + cid));
            }
        }));
        interviews.values().forEach(b -> b.questions().forEach(q -> {
            if (q.challenge() != null && !challenges.containsKey(q.challenge())) {
                issues.add(new Issue("interview/" + b.id() + ".yaml", "unknown challenge " + q.challenge()));
            }
        }));

        return new CurriculumSnapshot(tracks, modules, lessons, challenges, projects, interviews, resources,
                gamification, List.copyOf(issues));
    }

    // ------------------------------------------------------------------------------------------------ parsing

    private Track parseTrack(Path f) {
        Map<String, Object> y = localized(yamlFile(f), f, Overlay.TRACK);
        if (y == null) {
            return null;
        }
        String id = Y.str(y, "id");
        if (id == null || !id.equals(f.getParent().getFileName().toString())) {
            issue(f, "track id must equal its folder name");
            return null;
        }
        List<Stage> stages = new ArrayList<>();
        int position = 0;
        for (Map<String, Object> s : Y.maps(y, "stages")) {
            String stageId = Y.str(s, "id");
            List<Module> mods = new ArrayList<>();
            for (Map<String, Object> m : Y.maps(s, "modules")) {
                mods.add(new Module(Y.str(m, "id"), Y.str(m, "title"), Y.str(m, "summary"), id, stageId, position++));
            }
            stages.add(new Stage(stageId, Y.str(s, "title"), Y.str(s, "summary"), List.copyOf(mods)));
        }
        return new Track(id, Y.str(y, "title"), Y.str(y, "tagline"), Y.str(y, "icon"), Y.str(y, "color"),
                Y.integer(y, "order", 99), Y.str(y, "description"), Y.strings(y, "prerequisites"),
                Y.strings(y, "languages"), Y.integer(y, "estimatedHours", 0), Y.strings(y, "outcomes"),
                Y.strings(y, "readiness"), Y.strings(y, "portfolio"), Y.str(y, "interview"), List.copyOf(stages));
    }

    private Lesson parseLesson(Path f, Map<String, Module> modules) {
        String[] fm = frontMatter(f);
        if (fm == null) {
            return null;
        }
        Map<String, Object> y = yaml(fm[0], f);
        if (y == null) {
            return null;
        }
        String[] translated = lang == null ? null : overlayFrontMatter(f);
        if (translated != null) {
            Map<String, Object> over = yaml(translated[0], overlayOf(f));
            if (over != null) {
                y = Overlay.merge(y, over, Overlay.LESSON, msg -> issue(overlayOf(f), msg));
            }
        }
        String id = Y.str(y, "id");
        String moduleId = Y.str(y, "module");
        Module module = modules.get(moduleId);
        if (id == null || !f.getFileName().toString().equals(id + ".md")) {
            issue(f, "lesson id must equal the file name");
            return null;
        }
        if (module == null) {
            issue(f, "unknown module " + moduleId);
            return null;
        }
        String body = fm[1];
        List<String> headings = headings(body);
        for (String s : REQUIRED_SECTIONS) {
            if (!headings.contains(s)) {
                issue(f, "missing section '## " + s + "'");
            }
        }
        if (!DIFFICULTIES.contains(Y.str(y, "difficulty"))) {
            issue(f, "difficulty must be beginner, intermediate or advanced");
        }
        List<QuizQuestion> quiz = new ArrayList<>();
        for (Map<String, Object> q : Y.maps(y, "quiz")) {
            String type = Y.strOr(q, "type", "choice");
            List<String> options = Y.strings(q, "options");
            int answerIndex = "choice".equals(type) ? Y.integer(q, "answer", -1) : -1;
            if ("choice".equals(type) && (answerIndex < 0 || answerIndex >= options.size())) {
                issue(f, "quiz question has an invalid answer index: " + Y.str(q, "question"));
            }
            quiz.add(new QuizQuestion(type, Y.str(q, "question"), Y.str(q, "code"), options, answerIndex,
                    "output".equals(type) ? Y.str(q, "answer") : null, Y.str(q, "explanation")));
        }
        if (quiz.size() < 3) {
            issue(f, "quiz needs at least 3 questions");
        }
        Exercise exercise = null;
        Map<String, Object> ex = Y.map(y, "exercise");
        if (ex != null) {
            exercise = new Exercise(Y.str(ex, "prompt"), Y.str(ex, "language"), Y.str(ex, "starter"),
                    Y.strOr(ex, "input", ""), Y.str(ex, "expectedOutput"), Y.str(ex, "hint"), Y.str(ex, "solution"));
        }
        return new Lesson(id, Y.str(y, "title"), moduleId, module.trackId(), Y.integer(y, "order", 1),
                Y.str(y, "difficulty"), Y.integer(y, "minutes", 20), Y.strOr(y, "language", "text"),
                Y.strings(y, "prerequisites"), Y.strings(y, "objectives"), Y.strings(y, "challenges"),
                Y.strings(y, "projects"), List.copyOf(quiz), exercise,
                translated != null && !translated[1].isBlank() ? translated[1] : body, Map.of(), rel(f));
    }

    private Translation parseTranslation(Path f) {
        String[] fm = frontMatter(f);
        if (fm == null) {
            return null;
        }
        Map<String, Object> y = yaml(fm[0], f);
        return y == null ? null : new Translation(Y.str(y, "title"), Y.strings(y, "objectives"), fm[1]);
    }

    private static Lesson withTranslations(Lesson l, Map<String, Translation> tr) {
        return new Lesson(l.id(), l.title(), l.moduleId(), l.trackId(), l.order(), l.difficulty(), l.minutes(),
                l.language(), l.prerequisites(), l.objectives(), l.challenges(), l.projects(), l.quiz(), l.exercise(),
                l.body(), Map.copyOf(tr), l.sourcePath());
    }

    private Challenge parseChallenge(Path f, Map<String, Module> modules) {
        Map<String, Object> y = localized(yamlFile(f), f, Overlay.CHALLENGE);
        if (y == null) {
            return null;
        }
        String id = Y.str(y, "id");
        if (id == null || !f.getFileName().toString().equals(id + ".yaml")) {
            issue(f, "challenge id must equal the file name");
            return null;
        }
        Module module = modules.get(Y.str(y, "module"));
        if (module == null) {
            issue(f, "unknown module " + Y.str(y, "module"));
            return null;
        }
        String type = Y.str(y, "type");
        if (!ChallengeTypes.ALL.contains(type)) {
            issue(f, "unknown challenge type " + type);
            return null;
        }
        String language = Y.str(y, "language");
        List<SourceFile> starter = sourceFiles(y, "files", "starter", language);
        List<SourceFile> solution = sourceFiles(y, "solutionFiles", "solution", language);
        List<TestCase> tests = new ArrayList<>();
        for (Map<String, Object> t : Y.maps(y, "tests")) {
            tests.add(new TestCase(Y.strOr(t, "name", "test " + (tests.size() + 1)), Y.strOr(t, "input", ""),
                    Y.strOr(t, "expected", ""), Y.bool(t, "hidden")));
        }
        if (ChallengeTypes.RUN_TYPES.contains(type) && (tests.isEmpty() || starter.isEmpty() || solution.isEmpty())) {
            issue(f, "runnable challenge needs starter, solution and tests");
        }
        List<Hypothesis> hypotheses = new ArrayList<>();
        for (Map<String, Object> h : Y.maps(y, "hypotheses")) {
            hypotheses.add(new Hypothesis(Y.str(h, "text"), Y.bool(h, "correct"), Y.str(h, "why")));
        }
        Map<String, Object> checks = Y.map(y, "checks");
        String answerText = null;
        int answerIndex = -1;
        Object answer = y.get("answer");
        if (ChallengeTypes.CHOICE_TYPES.contains(type)) {
            answerIndex = answer instanceof Number n ? n.intValue() : -1;
            if (answerIndex < 0 || answerIndex >= Y.strings(y, "options").size()) {
                issue(f, "answer must be a valid option index");
            }
        } else if (answer != null) {
            answerText = String.valueOf(answer);
        }
        if (ChallengeTypes.ARRANGE.equals(type) && !isShuffledOrder(answerText, Y.strings(y, "options").size())) {
            issue(f, "answer must list every option index once, and differ from the displayed order");
        }
        String code = Y.str(y, "code");
        String sqlSolution = ChallengeTypes.SQL.equals(type) ? Y.str(y, "solution") : null;
        return new Challenge(id, Y.str(y, "title"), module.id(), module.trackId(), type,
                Y.strOr(y, "difficulty", "easy"), Y.integer(y, "minutes", 10), Y.str(y, "objective"),
                Y.strings(y, "lessons"), language == null && ChallengeTypes.SQL.equals(type) ? "sql" : language,
                Y.str(y, "instructions"), starter, Y.strings(y, "hints"), List.copyOf(tests),
                checks == null ? List.of() : Y.strings(checks, "mustContain"),
                checks == null ? List.of() : Y.strings(checks, "mustNotContain"), Y.str(y, "explanation"),
                sqlSolution != null ? List.of(new SourceFile("query.sql", sqlSolution)) : solution,
                code, Y.str(y, "question"), Y.strings(y, "options"), answerIndex, answerText, Y.str(y, "dataset"),
                Y.bool(y, "ordered"), Y.str(y, "scenario"), Y.str(y, "errorOutput"), List.copyOf(hypotheses),
                Y.str(y, "rootCause"), rel(f));
    }

    /** "2,0,1": a permutation of the option indexes that is not already in order. */
    private static boolean isShuffledOrder(String answer, int size) {
        List<String> displayed = java.util.stream.IntStream.range(0, size).mapToObj(String::valueOf).toList();
        List<String> order = answer == null ? List.of() : List.of(answer.split(","));
        return size >= 3 && order.size() == size && !order.equals(displayed) && java.util.Set.copyOf(order).equals(java.util.Set.copyOf(displayed));
    }

    private List<SourceFile> sourceFiles(Map<String, Object> y, String multiKey, String singleKey, String language) {
        List<SourceFile> files = new ArrayList<>();
        for (Map<String, Object> m : Y.maps(y, multiKey)) {
            files.add(new SourceFile(Y.str(m, "name"), Y.strOr(m, "content", "")));
        }
        if (files.isEmpty() && y.get(singleKey) != null && language != null) {
            files.add(new SourceFile(defaultFileName(language), String.valueOf(y.get(singleKey))));
        }
        return List.copyOf(files);
    }

    public static String defaultFileName(String language) {
        return switch (language) {
            case "java" -> "Main.java";
            case "python" -> "main.py";
            case "javascript" -> "main.js";
            case "sql" -> "query.sql";
            case "c" -> "main.c";
            case "cpp" -> "main.cpp";
            case "go" -> "main.go";
            case "php" -> "main.php";
            default -> "main.txt";
        };
    }

    private Project parseProject(Path f, Map<String, Track> tracks) {
        Map<String, Object> y = localized(yamlFile(f), f, Overlay.PROJECT);
        if (y == null) {
            return null;
        }
        String id = Y.str(y, "id");
        String trackId = Y.strOr(y, "track", f.getParent().getParent().getFileName().toString());
        if (id == null || !tracks.containsKey(trackId)) {
            issue(f, "project needs an id and a known track");
            return null;
        }
        List<ApiEndpoint> api = Y.maps(y, "api").stream()
                .map(m -> new ApiEndpoint(Y.str(m, "method"), Y.str(m, "path"), Y.str(m, "description"))).toList();
        List<Milestone> milestones = Y.maps(y, "milestones").stream()
                .map(m -> new Milestone(Y.str(m, "id"), Y.str(m, "title"), Y.str(m, "description"),
                        Y.strings(m, "acceptance"))).toList();
        if (milestones.isEmpty()) {
            issue(f, "project needs milestones");
        }
        List<Implementation> impls = Y.maps(y, "implementations").stream()
                .map(m -> new Implementation(Y.str(m, "stack"), Y.str(m, "path"), Y.str(m, "run"))).toList();
        return new Project(id, Y.str(y, "title"), trackId, Y.strOr(y, "level", "beginner"), Y.integer(y, "hours", 0),
                Y.str(y, "summary"), Y.str(y, "scenario"), Y.strings(y, "functional"), Y.strings(y, "nonFunctional"),
                Y.str(y, "architecture"), Y.str(y, "schema"), api, Y.strings(y, "tasks"), milestones, impls,
                Y.str(y, "readme"), Y.strings(y, "reviewChecklist"));
    }

    private InterviewBank parseInterview(Path f) {
        Map<String, Object> y = localized(yamlFile(f), f, Overlay.INTERVIEW);
        if (y == null) {
            return null;
        }
        List<InterviewQuestion> qs = Y.maps(y, "questions").stream()
                .map(q -> new InterviewQuestion(Y.str(q, "id"), Y.strOr(q, "type", "concept"),
                        Y.strOr(q, "difficulty", "medium"), Y.str(q, "question"), Y.strings(q, "keyPoints"),
                        Y.str(q, "answer"), Y.str(q, "challenge")))
                .filter(q -> q.id() != null && q.question() != null)
                .toList();
        String id = Y.strOr(y, "id", stripExt(f));
        return new InterviewBank(id, Y.strOr(y, "title", id), Y.strOr(y, "track", id), qs);
    }

    private Resource parseResource(Path f) {
        String[] fm = frontMatter(f);
        if (fm == null) {
            return null;
        }
        Map<String, Object> y = yaml(fm[0], f);
        if (y == null || Y.str(y, "id") == null) {
            issue(f, "resource needs an id");
            return null;
        }
        String body = fm[1];
        String[] translated = lang == null ? null : overlayFrontMatter(f);
        if (translated != null) {
            Map<String, Object> over = yaml(translated[0], overlayOf(f));
            if (over != null) {
                y = Overlay.merge(y, over, Overlay.RESOURCE, msg -> issue(overlayOf(f), msg));
            }
            if (!translated[1].isBlank()) {
                body = translated[1];
            }
        }
        return new Resource(Y.str(y, "id"), Y.str(y, "title"), Y.strOr(y, "category", "cheatsheet"),
                Y.strings(y, "tracks"), Y.strings(y, "languages"), Y.str(y, "summary"), body, rel(f));
    }

    private Gamification parseGamification(Path f) {
        Map<String, Object> y = Files.exists(f) ? localized(yamlFile(f), f, Overlay.GAMIFICATION) : null;
        if (y == null) {
            issues.add(new Issue("gamification.yaml", "missing or invalid - using defaults"));
            return new Gamification(List.of(new Level(1, "Curious Beginner", 0)), List.of(), Map.of());
        }
        List<Level> levels = new ArrayList<>();
        int n = 1;
        for (Map<String, Object> l : Y.maps(y, "levels")) {
            levels.add(new Level(n++, Y.str(l, "title"), Y.integer(l, "minXp", 0)));
        }
        levels.sort(Comparator.comparingInt(Level::minXp));
        List<AchievementDef> achievements = Y.maps(y, "achievements").stream()
                .map(a -> new AchievementDef(Y.str(a, "id"), Y.str(a, "title"), Y.str(a, "description"),
                        Y.strOr(a, "icon", "award"), Y.map(a, "rule") == null ? Map.of() : Y.map(a, "rule")))
                .toList();
        Map<String, Integer> xp = new LinkedHashMap<>();
        Map<String, Object> xpMap = Y.map(y, "xp");
        if (xpMap != null) {
            xpMap.forEach((k, v) -> xp.put(k, v instanceof Number num ? num.intValue() : 0));
        }
        return new Gamification(List.copyOf(levels), achievements, Collections.unmodifiableMap(xp));
    }

    // ------------------------------------------------------------------------------------------- translations

    private static boolean overlayFile(Path p) {
        return OVERLAY_FILE.matcher(p.getFileName().toString()).matches();
    }

    /** x.yaml -> x.bn.yaml, x.md -> x.bn.md (for the language this loader was created for). */
    private Path overlayOf(Path f) {
        String name = f.getFileName().toString();
        int dot = name.lastIndexOf('.');
        return f.resolveSibling(name.substring(0, dot) + "." + lang + name.substring(dot));
    }

    /** Merges the YAML overlay of {@code f}, when this loader has a language and the overlay exists. */
    private Map<String, Object> localized(Map<String, Object> base, Path f, Overlay.Spec spec) {
        if (base == null || lang == null) {
            return base;
        }
        Path o = overlayOf(f);
        if (!Files.exists(o)) {
            return base;
        }
        Map<String, Object> over = yamlFile(o);
        return over == null ? base : Overlay.merge(base, over, spec, msg -> issue(o, msg));
    }

    /** Front matter and body of the Markdown overlay of {@code f}, or null when there is none. */
    private String[] overlayFrontMatter(Path f) {
        Path o = overlayOf(f);
        return Files.exists(o) ? frontMatter(o) : null;
    }

    // ------------------------------------------------------------------------------------------------ helpers

    private static List<String> headings(String body) {
        List<String> out = new ArrayList<>();
        Matcher m = Pattern.compile("^##\\s+(.+?)\\s*$", Pattern.MULTILINE).matcher(body);
        while (m.find()) {
            out.add(m.group(1));
        }
        return out;
    }

    private String[] frontMatter(Path f) {
        String text = read(f);
        if (text == null) {
            return null;
        }
        Matcher m = FRONT_MATTER.matcher(text);
        if (!m.matches()) {
            issue(f, "missing YAML front matter");
            return null;
        }
        return new String[]{m.group(1), m.group(2)};
    }

    private Map<String, Object> yamlFile(Path f) {
        String text = read(f);
        return text == null ? null : yaml(text, f);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> yaml(String text, Path f) {
        try {
            Object o = new Yaml(new SafeConstructor(new LoaderOptions())).load(text);
            if (o instanceof Map<?, ?> map) {
                return (Map<String, Object>) map;
            }
            issue(f, "YAML top level must be a mapping");
        } catch (RuntimeException e) {
            issue(f, "invalid YAML: " + firstLine(e.getMessage()));
        }
        return null;
    }

    private String read(Path f) {
        try {
            String s = Files.readString(f, StandardCharsets.UTF_8);
            return s.startsWith("﻿") ? s.substring(1) : s;
        } catch (IOException e) {
            issue(f, "cannot read file");
            return null;
        }
    }

    private List<Path> list(Path dir, int depth, java.util.function.Predicate<Path> filter) {
        if (!Files.isDirectory(dir)) {
            return List.of();
        }
        try (Stream<Path> s = Files.walk(dir, depth)) {
            return s.filter(Files::isRegularFile).filter(filter).sorted().toList();
        } catch (IOException e) {
            issues.add(new Issue(rel(dir), "cannot list folder"));
            return List.of();
        }
    }

    private boolean inside(Path p, String folder) {
        for (Path part : curriculumDir.relativize(p)) {
            if (part.toString().equals(folder)) {
                return true;
            }
        }
        return false;
    }

    private void issue(Path f, String message) {
        issues.add(new Issue(rel(f), message));
    }

    private String rel(Path f) {
        return curriculumDir.relativize(f).toString().replace('\\', '/');
    }

    private static String stripExt(Path f) {
        String n = f.getFileName().toString();
        int i = n.lastIndexOf('.');
        return i < 0 ? n : n.substring(0, i);
    }

    private static String firstLine(String s) {
        if (s == null) {
            return "";
        }
        int i = s.indexOf('\n');
        return i < 0 ? s : s.substring(0, i);
    }
}
