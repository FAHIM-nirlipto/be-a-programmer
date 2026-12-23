package com.beaprogrammer.learning;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.CurriculumLoader;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Exercise;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.QuizQuestion;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.execution.Grader;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.gamification.GamificationService.Reward;
import com.beaprogrammer.planner.ScheduledItemRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/** Lesson viewing, server-side quiz grading and real-execution exercise checks. */
@Service
public class LessonService {

    public static final int PASS_MARK = 70;

    private final CurriculumService curriculum;
    private final LessonProgressRepository progress;
    private final ChallengeProgressRepository challengeProgress;
    private final CodeSubmissionRepository submissions;
    private final Grader grader;
    private final GamificationService gamification;
    private final ScheduledItemRepository schedule;
    private final Clock clock;

    public LessonService(CurriculumService curriculum, LessonProgressRepository progress,
                         ChallengeProgressRepository challengeProgress, CodeSubmissionRepository submissions,
                         Grader grader, GamificationService gamification, ScheduledItemRepository schedule,
                         Clock clock) {
        this.schedule = schedule;
        this.curriculum = curriculum;
        this.progress = progress;
        this.challengeProgress = challengeProgress;
        this.submissions = submissions;
        this.grader = grader;
        this.gamification = gamification;
        this.clock = clock;
    }

    // ------------------------------------------------------------------------------------------------ views

    /** Quiz question without the answer. */
    public record QuizQuestionView(int index, String type, String question, String code, List<String> options) {
    }

    /** Exercise without the solution. */
    public record ExerciseView(String prompt, String language, String starter, String input, String expectedOutput,
                               String hint) {
    }

    public record LessonRef(String id, String title, String moduleId, int minutes) {
    }

    public record ChallengeRef(String id, String title, String type, String difficulty, boolean solved) {
    }

    public record ProgressView(String status, int quizBestScore, int quizAttempts, boolean exercisePassed,
                               String completedAt) {
    }

    public record LessonView(String id, String title, String trackId, String trackTitle, String moduleId,
                             String moduleTitle, int order, String difficulty, int minutes, String language,
                             List<String> objectives, List<LessonRef> prerequisites, String body, String lang,
                             boolean translated, List<String> availableLanguages, List<QuizQuestionView> quiz,
                             ExerciseView exercise, List<ChallengeRef> challenges, List<String> projects,
                             LessonRef next, LessonRef previous, ProgressView progress, int passMark) {
    }

    @Transactional
    public LessonView view(Long userId, String lessonId, String lang) {
        // an explicit ?lang= wins; otherwise the language of the request (X-Lang header)
        String language = lang == null || lang.isBlank() ? Lang.current() : Lang.normalize(lang);
        CurriculumSnapshot snap = curriculum.get(language);
        Lesson l = snap.lesson(lessonId).orElseThrow(() -> ApiException.notFound("Lesson"));
        LessonProgress p = progress.findByUserIdAndLessonId(userId, lessonId).orElseGet(() -> {
            LessonProgress n = new LessonProgress();
            n.setUserId(userId);
            n.setLessonId(lessonId);
            n.setStartedAt(clock.instant());
            n.setUpdatedAt(clock.instant());
            return progress.save(n);   // "started" is tracked but never rewarded
        });
        // the snapshot of a language already carries the translated title, objectives, body, quiz and exercise
        boolean translated = l.translations().containsKey(language);
        List<String> langs = new ArrayList<>(List.of("en"));
        langs.addAll(l.translations().keySet());
        var solved = challengeProgress.findByUserId(userId).stream().filter(ChallengeProgress::isSolved)
                .map(ChallengeProgress::getChallengeId).toList();
        List<ChallengeRef> challenges = l.challenges().stream().map(snap::challenge).flatMap(Optional::stream)
                .map(c -> new ChallengeRef(c.id(), c.title(), c.type(), c.difficulty(), solved.contains(c.id()))).toList();
        List<QuizQuestionView> quiz = new ArrayList<>();
        for (int i = 0; i < l.quiz().size(); i++) {
            QuizQuestion q = l.quiz().get(i);
            quiz.add(new QuizQuestionView(i, q.type(), q.question(), q.code(), "choice".equals(q.type()) ? q.options() : null));
        }
        Exercise ex = l.exercise();
        var module = snap.module(l.moduleId()).orElseThrow();
        return new LessonView(l.id(), l.title(), l.trackId(),
                snap.track(l.trackId()).map(t -> t.title()).orElse(l.trackId()), l.moduleId(), module.title(), l.order(),
                l.difficulty(), l.minutes(), l.language(),
                l.objectives(),
                l.prerequisites().stream().map(snap::lesson).flatMap(Optional::stream).map(LessonService::ref).toList(),
                l.body(), translated ? language : "en", translated, langs, quiz,
                ex == null ? null : new ExerciseView(ex.prompt(), ex.language(), ex.starter(), ex.input(),
                        ex.expectedOutput(), ex.hint()),
                challenges, l.projects(), snap.nextLesson(l.id()).map(LessonService::ref).orElse(null),
                snap.previousLesson(l.id()).map(LessonService::ref).orElse(null), progressView(p), PASS_MARK);
    }

    static LessonRef ref(Lesson l) {
        return new LessonRef(l.id(), l.title(), l.moduleId(), l.minutes());
    }

    static ProgressView progressView(LessonProgress p) {
        return new ProgressView(p.getStatus(), p.getQuizBestScore(), p.getQuizAttempts(), p.isExercisePassed(),
                p.getCompletedAt() == null ? null : p.getCompletedAt().toString());
    }

    // ------------------------------------------------------------------------------------------------ quiz

    public record QuestionResult(int index, boolean correct, Integer correctIndex, String correctAnswer,
                                 String explanation) {
    }

    public record QuizResult(int score, boolean passed, int correct, int total, List<QuestionResult> results,
                             ProgressView progress, boolean lessonCompleted, Reward reward, String nextStep) {
    }

    /** {@code answers}: question index → chosen option index (choice) or typed text (output). */
    @Transactional
    public QuizResult submitQuiz(Long userId, String lessonId, Map<String, Object> answers) {
        Lesson l = curriculum.lesson(lessonId);
        List<QuestionResult> results = new ArrayList<>();
        int correct = 0;
        for (int i = 0; i < l.quiz().size(); i++) {
            QuizQuestion q = l.quiz().get(i);
            Object a = answers == null ? null : answers.get(String.valueOf(i));
            boolean ok;
            if ("choice".equals(q.type())) {
                ok = a != null && String.valueOf(q.answerIndex()).equals(String.valueOf(a).trim());
            } else {
                ok = a != null && Grader.normalize(String.valueOf(a)).equalsIgnoreCase(Grader.normalize(q.answerText()));
            }
            if (ok) {
                correct++;
            }
            results.add(new QuestionResult(i, ok, "choice".equals(q.type()) ? q.answerIndex() : null,
                    "choice".equals(q.type()) ? null : q.answerText(), q.explanation()));
        }
        int score = l.quiz().isEmpty() ? 0 : Math.round(100f * correct / l.quiz().size());
        LessonProgress p = load(userId, lessonId);
        boolean firstPerfect = score == 100 && p.getQuizBestScore() < 100;
        p.setQuizAttempts(p.getQuizAttempts() + 1);
        p.setQuizBestScore(Math.max(p.getQuizBestScore(), score));
        p.setUpdatedAt(clock.instant());
        boolean passed = score >= PASS_MARK;
        Reward reward = Reward.none();
        if (passed) {
            gamification.recordOutcome(userId);
            if (firstPerfect) {
                gamification.award(userId, "QUIZ_PERFECT", lessonId, gamification.xpRule("perfectQuiz", 10),
                        Lang.pick("Perfect quiz: " + l.title(), "কুইজে পুরো নম্বর: " + l.title()));
            }
            reward = maybeComplete(userId, l, p);
        }
        progress.save(p);
        String next = !passed
                ? Lang.pick("Re-read the sections behind the questions you missed, then try again - you need "
                                + PASS_MARK + "%.",
                        "যে প্রশ্নগুলো ভুল হয়েছে, সেগুলোর সংশ্লিষ্ট অংশ আবার পড়ুন, তারপর আবার চেষ্টা করুন - আপনার দরকার "
                                + PASS_MARK + "%।")
                : p.isCompleted()
                ? Lang.pick("Lesson complete! Continue with the next lesson or practise with a challenge.",
                        "লেসন শেষ! পরের লেসনে এগিয়ে যান অথবা একটি চ্যালেঞ্জ দিয়ে অনুশীলন করুন।")
                : Lang.pick("Quiz passed. Now solve the exercise to complete the lesson.",
                        "কুইজে পাস করেছেন। এবার লেসনটি শেষ করতে এক্সারসাইজটি সমাধান করুন।");
        return new QuizResult(score, passed, correct, l.quiz().size(), results, progressView(p), p.isCompleted(),
                reward, next);
    }

    // ------------------------------------------------------------------------------------------------ exercise

    public record ExerciseResult(Grader.Report report, ProgressView progress, boolean lessonCompleted, Reward reward,
                                 boolean solutionAvailable) {
    }

    @Transactional
    public ExerciseResult checkExercise(Long userId, String lessonId, String code) {
        Lesson l = curriculum.lesson(lessonId);
        Exercise ex = l.exercise();
        if (ex == null) {
            throw ApiException.badRequest(Lang.pick("This lesson has no exercise.", "এই লেসনে কোনো এক্সারসাইজ নেই।"));
        }
        Grader.Report report = grader.checkOutput(userId, ex.language(),
                List.of(new SourceFile(CurriculumLoader.defaultFileName(ex.language()), code == null ? "" : code)),
                ex.input(), ex.expectedOutput());
        LessonProgress p = load(userId, lessonId);
        Reward reward = Reward.none();
        if (report.available()) {
            CodeSubmission s = new CodeSubmission();
            s.setUserId(userId);
            s.setKind("EXERCISE");
            s.setItemId(lessonId);
            s.setLanguage(ex.language());
            s.setCode(code);
            s.setPassed(report.passed());
            s.setScore(report.score());
            s.setPassedTests(report.passedCount());
            s.setTotalTests(report.total());
            s.setCreatedAt(clock.instant());
            submissions.save(s);
        }
        if (report.passed()) {
            boolean first = !p.isExercisePassed();
            p.setExercisePassed(true);
            p.setUpdatedAt(clock.instant());
            if (first) {
                gamification.award(userId, "EXERCISE", lessonId, gamification.xpRule("exercisePassed", 20),
                        Lang.pick("Exercise solved: " + l.title(), "এক্সারসাইজ সমাধান: " + l.title()));
            }
            reward = maybeComplete(userId, l, p);
            if (reward.xp() == 0 && reward.newAchievements().isEmpty()) {
                reward = gamification.reward(userId, "EXERCISE", lessonId, 0, "");
            }
            progress.save(p);
        }
        long attempts = submissions.findByUserIdAndItemIdOrderByCreatedAtDesc(userId, lessonId, PageRequest.of(0, 5)).size();
        return new ExerciseResult(report, progressView(p), p.isCompleted(), reward, p.isExercisePassed() || attempts >= 3);
    }

    /** The exercise solution is shown only after solving it or after three real attempts. */
    public String exerciseSolution(Long userId, String lessonId) {
        Lesson l = curriculum.lesson(lessonId);
        if (l.exercise() == null) {
            throw ApiException.notFound("Exercise");
        }
        LessonProgress p = load(userId, lessonId);
        long attempts = submissions.findByUserIdAndItemIdOrderByCreatedAtDesc(userId, lessonId, PageRequest.of(0, 5)).size();
        if (!p.isExercisePassed() && attempts < 3) {
            throw ApiException.forbidden(Lang.pick("Try at least three times before looking at the solution - struggling is "
                            + "where the learning happens. Use the hint first.",
                    "সমাধান দেখার আগে অন্তত তিনবার চেষ্টা করুন - হোঁচট খেতে খেতেই আসল শেখাটা হয়। "
                            + "আগে হিন্টটি ব্যবহার করুন।"));
        }
        return l.exercise().solution();
    }

    // ------------------------------------------------------------------------------------------------ helpers

    private Reward maybeComplete(Long userId, Lesson l, LessonProgress p) {
        boolean exerciseOk = l.exercise() == null || p.isExercisePassed();
        if (p.isCompleted() || p.getQuizBestScore() < PASS_MARK || !exerciseOk) {
            return Reward.none();
        }
        p.setStatus(LessonProgress.COMPLETED);
        p.setCompletedAt(clock.instant());
        progress.saveAndFlush(p);
        schedule.findByUserIdAndItemTypeAndItemIdAndDoneFalse(userId, "LESSON", l.id()).forEach(s -> s.setDone(true));
        return gamification.reward(userId, "LESSON", l.id(), gamification.xpRule("lessonCompleted", 50),
                Lang.pick("Lesson completed: " + l.title(), "লেসন শেষ: " + l.title()));
    }

    private LessonProgress load(Long userId, String lessonId) {
        return progress.findByUserIdAndLessonId(userId, lessonId).orElseGet(() -> {
            LessonProgress n = new LessonProgress();
            n.setUserId(userId);
            n.setLessonId(lessonId);
            n.setStartedAt(clock.instant());
            n.setUpdatedAt(clock.instant());
            return n;
        });
    }

    /** Challenges of the lesson's module that the learner has not solved yet. */
    public List<Challenge> practiceFor(Long userId, String lessonId) {
        Lesson l = curriculum.lesson(lessonId);
        var solved = challengeProgress.findByUserId(userId).stream().filter(ChallengeProgress::isSolved)
                .map(ChallengeProgress::getChallengeId).toList();
        return curriculum.get().challengesOfModule(l.moduleId()).stream().filter(c -> !solved.contains(c.id())).toList();
    }
}
