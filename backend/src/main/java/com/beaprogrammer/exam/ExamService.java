package com.beaprogrammer.exam;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.ChallengeTypes;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Module;
import com.beaprogrammer.curriculum.model.Curriculum.QuizQuestion;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.curriculum.model.Curriculum.Stage;
import com.beaprogrammer.curriculum.model.Curriculum.Track;
import com.beaprogrammer.execution.ExecutionService;
import com.beaprogrammer.execution.Grader;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.gamification.GamificationService.Reward;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Practical examinations. The server draws the questions and coding tasks, keeps the clock and grades by running the
 * code. Nothing about the right answers is sent before the exam is handed in.
 */
@Service
public class ExamService {

    public static final int PASS_MARK = 70;
    /** A good theory result cannot hide a failed coding part. */
    public static final int PRACTICAL_MINIMUM = 50;
    static final int STAGE_QUESTIONS = 10;
    static final int FINAL_QUESTIONS = 20;
    static final int STAGE_TASKS = 2;
    static final int FINAL_TASKS = 3;
    private static final int SECONDS_PER_QUESTION = 90;
    /** Covers a slow connection, not extra working time. */
    private static final Duration GRACE = Duration.ofSeconds(30);
    private static final Set<String> TASK_TYPES = Set.of("write-code", "find-bug", "complete-code", "build-feature");

    private final CurriculumService curriculum;
    private final ExamAttemptRepository attempts;
    private final ExecutionService execution;
    private final Grader grader;
    private final GamificationService gamification;
    private final Clock clock;

    public ExamService(CurriculumService curriculum, ExamAttemptRepository attempts, ExecutionService execution,
                       Grader grader, GamificationService gamification, Clock clock) {
        this.curriculum = curriculum;
        this.attempts = attempts;
        this.execution = execution;
        this.grader = grader;
        this.gamification = gamification;
        this.clock = clock;
    }

    // ------------------------------------------------------------------------------------------------ views

    public record AttemptSummary(Long id, String trackId, String trackTitle, String stageId, String stageTitle,
                                 String startedAt, boolean open, boolean submitted, int score, int theoryScore,
                                 Integer practicalScore, boolean passed) {
    }

    public record QuestionView(String key, String type, String question, String code, List<String> options) {
    }

    public record PublicTest(String name, String input, String expected) {
    }

    public record TaskView(String id, String title, String instructions, String language, String starter,
                           String dataset, List<PublicTest> publicTests, int hiddenTestCount) {
    }

    public record ExamView(AttemptSummary summary, long secondsLeft, int passMark, int practicalMinimum,
                           List<QuestionView> questions, List<TaskView> tasks) {
    }

    public List<AttemptSummary> history(Long userId) {
        CurriculumSnapshot snap = curriculum.get();
        return attempts.findByUserIdOrderByStartedAtDesc(userId).stream().map(a -> summary(snap, a)).toList();
    }

    /** The best passed attempt of every exam, for the portfolio. */
    public List<AttemptSummary> passed(Long userId) {
        Map<String, AttemptSummary> best = new LinkedHashMap<>();
        history(userId).stream().filter(AttemptSummary::passed)
                .forEach(a -> best.merge(a.trackId() + ":" + a.stageId(), a, (x, y) -> y.score() > x.score() ? y : x));
        return List.copyOf(best.values());
    }

    public ExamView view(Long userId, Long id) {
        return view(own(userId, id));
    }

    private ExamView view(ExamAttempt a) {
        CurriculumSnapshot snap = curriculum.get();
        long left = Math.max(0, Duration.between(clock.instant(), a.getExpiresAt()).getSeconds());
        List<QuestionView> questions = new ArrayList<>();
        List<TaskView> tasks = new ArrayList<>();
        if (a.getSubmittedAt() == null) {
            for (String ref : a.questionRefList()) {
                question(snap, ref).ifPresent(q -> questions.add(new QuestionView(ref, q.type(), q.question(), q.code(),
                        "choice".equals(q.type()) ? q.options() : null)));
            }
            a.challengeIdList().stream().map(snap::challenge).flatMap(Optional::stream).forEach(c -> tasks.add(
                    new TaskView(c.id(), c.title(), c.instructions(), c.language(), starter(c), c.dataset(),
                            c.tests().stream().filter(t -> !t.hidden())
                                    .map(t -> new PublicTest(t.name(), t.input(), t.expected())).toList(),
                            (int) c.tests().stream().filter(t -> t.hidden()).count())));
        }
        return new ExamView(summary(snap, a), left, PASS_MARK, PRACTICAL_MINIMUM, questions, tasks);
    }

    private AttemptSummary summary(CurriculumSnapshot snap, ExamAttempt a) {
        Optional<Track> track = snap.track(a.getTrackId());
        String stageTitle = a.getStageId() == null ? null : track.flatMap(t -> stage(t, a.getStageId()))
                .map(Stage::title).orElse(a.getStageId());
        return new AttemptSummary(a.getId(), a.getTrackId(), track.map(Track::title).orElse(a.getTrackId()),
                a.getStageId(), stageTitle, a.getStartedAt().toString(),
                a.getSubmittedAt() == null && clock.instant().isBefore(a.getExpiresAt()), a.getSubmittedAt() != null,
                a.getScore(), a.getTheoryScore(), a.getPracticalScore(), a.isPassed());
    }

    // ------------------------------------------------------------------------------------------------ start

    /** Starts an exam, or returns the one that is still running for the same scope. */
    @Transactional
    public ExamView start(Long userId, String trackId, String stageId) {
        CurriculumSnapshot snap = curriculum.get();
        Track track = snap.track(trackId == null ? "" : trackId).orElseThrow(() -> ApiException.notFound("Track"));
        boolean finalExam = stageId == null || stageId.isBlank();
        List<Module> modules = finalExam ? track.stages().stream().flatMap(s -> s.modules().stream()).toList()
                : stage(track, stageId).orElseThrow(() -> ApiException.notFound("Stage")).modules();
        String scope = finalExam ? null : stageId;
        Instant now = clock.instant();
        Optional<ExamAttempt> running = attempts.findByUserIdOrderByStartedAtDesc(userId).stream()
                .filter(a -> a.getSubmittedAt() == null && now.isBefore(a.getExpiresAt()))
                .filter(a -> a.getTrackId().equals(track.id()) && java.util.Objects.equals(a.getStageId(), scope))
                .findFirst();
        if (running.isPresent()) {
            return view(running.get());
        }

        List<String> refs = drawQuestions(snap, modules, finalExam ? FINAL_QUESTIONS : STAGE_QUESTIONS);
        if (refs.isEmpty()) {
            throw ApiException.badRequest(Lang.pick("There is nothing to examine here yet.", "এখানে পরীক্ষা নেওয়ার মতো কিছু এখনো নেই।"));
        }
        List<Challenge> tasks = drawTasks(snap, modules, finalExam ? FINAL_TASKS : STAGE_TASKS);
        long seconds = (long) refs.size() * SECONDS_PER_QUESTION + tasks.stream().mapToLong(c -> c.minutes() * 60L).sum();

        ExamAttempt a = new ExamAttempt();
        a.setUserId(userId);
        a.setTrackId(track.id());
        a.setStageId(scope);
        a.setQuestionRefs(String.join(",", refs));
        a.setChallengeIds(String.join(",", tasks.stream().map(Challenge::id).toList()));
        a.setStartedAt(now);
        a.setExpiresAt(now.plusSeconds(seconds));
        return view(attempts.save(a));
    }

    /** Takes one question from each module in turn, so that every topic has a chance to appear. */
    private static List<String> drawQuestions(CurriculumSnapshot snap, List<Module> modules, int count) {
        List<List<String>> pools = new ArrayList<>();
        for (Module m : modules) {
            List<String> pool = new ArrayList<>();
            for (Lesson l : snap.lessonsOfModule(m.id())) {
                for (int i = 0; i < l.quiz().size(); i++) {
                    pool.add(l.id() + ":" + i);
                }
            }
            Collections.shuffle(pool);
            if (!pool.isEmpty()) {
                pools.add(pool);
            }
        }
        Collections.shuffle(pools);
        List<String> out = new ArrayList<>();
        for (int round = 0; out.size() < count; round++) {
            int before = out.size();
            for (List<String> pool : pools) {
                if (round < pool.size() && out.size() < count) {
                    out.add(pool.get(round));
                }
            }
            if (out.size() == before) {
                break;
            }
        }
        return out;
    }

    /** Only tasks that this installation can really run, at most one per module. */
    private List<Challenge> drawTasks(CurriculumSnapshot snap, List<Module> modules, int count) {
        List<Module> shuffled = new ArrayList<>(modules);
        Collections.shuffle(shuffled);
        List<Challenge> out = new ArrayList<>();
        for (Module m : shuffled) {
            List<Challenge> pool = new ArrayList<>(snap.challengesOfModule(m.id()).stream()
                    .filter(c -> TASK_TYPES.contains(c.type()) || ChallengeTypes.SQL.equals(c.type()))
                    .filter(c -> !"hard".equals(c.difficulty()) && c.starterFiles().size() <= 1)
                    .filter(c -> execution.canRun(c.language())).toList());
            Collections.shuffle(pool);
            if (!pool.isEmpty() && out.size() < count) {
                out.add(pool.getFirst());
            }
        }
        return out;
    }

    // ------------------------------------------------------------------------------------------------ submit

    public record QuestionResult(String key, boolean correct, Integer correctIndex, String correctAnswer,
                                 String explanation) {
    }

    public record TaskResult(String id, boolean passed, int score, String message) {
    }

    public record Revision(String lessonId, String title) {
    }

    public record ExamResult(AttemptSummary summary, boolean late, List<QuestionResult> questions,
                             List<TaskResult> tasks, List<Revision> revise, Reward reward) {
    }

    @Transactional
    public ExamResult submit(Long userId, Long id, Map<String, Object> answers, Map<String, String> code) {
        ExamAttempt a = own(userId, id);
        if (a.getSubmittedAt() != null) {
            throw ApiException.badRequest(Lang.pick("This exam has already been handed in.", "এই পরীক্ষা আগেই জমা দেওয়া হয়েছে।"));
        }
        boolean late = clock.instant().isAfter(a.getExpiresAt().plus(GRACE));
        CurriculumSnapshot snap = curriculum.get();
        Map<String, Object> given = answers == null ? Map.of() : answers;
        Map<String, String> sources = code == null ? new HashMap<>() : code;
        Map<String, Revision> revise = new LinkedHashMap<>();

        List<QuestionResult> questions = new ArrayList<>();
        int correct = 0;
        for (String ref : a.questionRefList()) {
            QuizQuestion q = question(snap, ref).orElse(null);
            if (q == null) {
                continue;   // the lesson was changed while the exam was running
            }
            boolean choice = "choice".equals(q.type());
            Object g = given.get(ref);
            boolean ok = g != null && (choice ? String.valueOf(q.answerIndex()).equals(String.valueOf(g).trim())
                    : Grader.normalize(String.valueOf(g)).equalsIgnoreCase(Grader.normalize(q.answerText())));
            if (ok) {
                correct++;
            } else {
                snap.lesson(lessonOf(ref)).ifPresent(l -> revise.put(l.id(), new Revision(l.id(), l.title())));
            }
            questions.add(new QuestionResult(ref, ok, choice ? q.answerIndex() : null, choice ? null : q.answerText(), q.explanation()));
        }

        List<TaskResult> tasks = new ArrayList<>();
        for (String cid : a.challengeIdList()) {
            Challenge c = snap.challenge(cid).orElse(null);
            if (c == null) {
                continue;
            }
            TaskResult r = grade(userId, c, sources.get(cid));
            tasks.add(r);
            if (!r.passed()) {
                Set<String> known = new HashSet<>(revise.keySet());
                snap.lessonsOfModule(c.moduleId()).stream().filter(l -> !known.contains(l.id())).findFirst()
                        .ifPresent(l -> revise.put(l.id(), new Revision(l.id(), l.title())));
            }
        }

        int theory = questions.isEmpty() ? 0 : Math.round(100f * correct / questions.size());
        Integer practical = tasks.isEmpty() ? null
                : (int) Math.round(tasks.stream().mapToInt(TaskResult::score).average().orElse(0));
        int score = total(theory, practical);
        a.setTheoryScore(theory);
        a.setPracticalScore(practical);
        a.setScore(score);
        a.setPassed(!late && passes(theory, practical));
        a.setSubmittedAt(clock.instant());
        attempts.saveAndFlush(a);

        AttemptSummary summary = summary(snap, a);
        Reward reward = Reward.none();
        if (a.isPassed()) {
            boolean finalExam = a.getStageId() == null;
            String title = finalExam ? summary.trackTitle() : summary.stageTitle();
            reward = gamification.reward(userId, "EXAM", a.getTrackId() + ":" + (finalExam ? "final" : a.getStageId()),
                    finalExam ? gamification.xpRule("finalExamPassed", 300) : gamification.xpRule("stageExamPassed", 120),
                    Lang.pick("Exam passed: " + title, "পরীক্ষায় পাস: " + title));
        }
        return new ExamResult(summary, late, questions, tasks, List.copyOf(revise.values()), reward);
    }

    static int total(int theory, Integer practical) {
        return practical == null ? theory : Math.round((theory + practical) / 2f);
    }

    static boolean passes(int theory, Integer practical) {
        return total(theory, practical) >= PASS_MARK && (practical == null || practical >= PRACTICAL_MINIMUM);
    }

    private TaskResult grade(Long userId, Challenge c, String source) {
        if (source == null || source.isBlank() || Grader.normalize(source).equals(Grader.normalize(starter(c)))) {
            // an unchanged starter may pass a few tests by accident; that proves nothing
            return new TaskResult(c.id(), false, 0, Lang.pick("Not attempted.", "চেষ্টা করা হয়নি।"));
        }
        if (ChallengeTypes.SQL.equals(c.type())) {
            Grader.SqlReport r = grader.gradeSql(userId, c.dataset(), source, c.solutionFiles().getFirst().content(), c.ordered());
            requireRunner(r.available(), r.message());
            return new TaskResult(c.id(), r.passed(), r.score(), r.message());
        }
        Grader.Report r = grader.runTests(userId, "EXAM", c.language(),
                List.of(new SourceFile(c.starterFiles().getFirst().name(), source)), c.tests(), c.mustContain(), c.mustNotContain());
        requireRunner(r.available(), r.message());
        return new TaskResult(c.id(), r.passed(), r.score(), r.message());
    }

    /** No runner, no grade: the attempt stays open instead of being failed for a technical reason. */
    private static void requireRunner(boolean available, String detail) {
        if (!available) {
            throw ApiException.badRequest(Lang.pick("The code could not be run, so nothing was graded: " + detail,
                    "কোড রান করা যায়নি, তাই কিছুই মূল্যায়ন করা হয়নি: " + detail));
        }
    }

    // ------------------------------------------------------------------------------------------------ helpers

    private ExamAttempt own(Long userId, Long id) {
        return attempts.findByIdAndUserId(id, userId).orElseThrow(() -> ApiException.notFound("Exam"));
    }

    private static Optional<Stage> stage(Track t, String stageId) {
        return t.stages().stream().filter(s -> s.id().equals(stageId)).findFirst();
    }

    private static String starter(Challenge c) {
        return c.starterFiles().isEmpty() ? "" : c.starterFiles().getFirst().content();
    }

    private static String lessonOf(String ref) {
        return ref.substring(0, ref.lastIndexOf(':'));
    }

    private static Optional<QuizQuestion> question(CurriculumSnapshot snap, String ref) {
        int i = Integer.parseInt(ref.substring(ref.lastIndexOf(':') + 1));
        return snap.lesson(lessonOf(ref)).filter(l -> i < l.quiz().size()).map(l -> l.quiz().get(i));
    }
}
