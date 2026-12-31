package com.beaprogrammer.learning;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.model.ChallengeTypes;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Hypothesis;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.curriculum.model.Curriculum.TestCase;
import com.beaprogrammer.execution.Grader;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.gamification.GamificationService.Reward;
import com.beaprogrammer.planner.ScheduledItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.IsoFields;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * The challenge engine: public views (hidden tests and solutions stripped), progressive hints, grading by real
 * execution, guarded solution reveal and XP.
 */
@Service
public class ChallengeService {

    /** Failed attempts needed (in addition to revealing every hint) before the solution can be revealed. */
    public static final int ATTEMPTS_BEFORE_SOLUTION = 2;

    private final CurriculumService curriculum;
    private final ChallengeProgressRepository progress;
    private final CodeSubmissionRepository submissions;
    private final Grader grader;
    private final GamificationService gamification;
    private final ScheduledItemRepository schedule;
    private final Clock clock;

    public ChallengeService(CurriculumService curriculum, ChallengeProgressRepository progress,
                            CodeSubmissionRepository submissions, Grader grader, GamificationService gamification,
                            ScheduledItemRepository schedule, Clock clock) {
        this.schedule = schedule;
        this.curriculum = curriculum;
        this.progress = progress;
        this.submissions = submissions;
        this.grader = grader;
        this.gamification = gamification;
        this.clock = clock;
    }

    // ------------------------------------------------------------------------------------------------ views

    public record ChallengeSummary(String id, String title, String trackId, String moduleId, String moduleTitle,
                                   String type, String difficulty, int minutes, String objective, String language,
                                   boolean solved, int attempts, int bestScore) {
    }

    public record PublicTest(String name, String input, String expected) {
    }

    public record HypothesisView(int index, String text) {
    }

    public record ProgressView(int attempts, int hintsRevealed, int bestScore, boolean solved, boolean solutionRevealed,
                               Boolean hypothesisCorrect, boolean solutionAvailable) {
    }

    public record ChallengeView(String id, String title, String trackId, String moduleId, String moduleTitle,
                                String type, String difficulty, int minutes, String objective, String instructions,
                                String language, List<SourceFile> starterFiles, int hintCount,
                                List<String> revealedHints, List<PublicTest> publicTests, int hiddenTestCount,
                                List<String> mustContain, List<String> mustNotContain, String code, String question,
                                List<String> options, String dataset, boolean ordered, String scenario,
                                String errorOutput, List<HypothesisView> hypotheses, List<String> relatedLessons,
                                ProgressView progress, String explanation, String rootCause, boolean weekly) {
    }

    public List<ChallengeSummary> list(Long userId, String track, String type, String difficulty, String module,
                                       String q) {
        CurriculumSnapshot snap = curriculum.get();
        Map<String, ChallengeProgress> mine = mine(userId);
        String needle = q == null ? null : q.toLowerCase();
        return snap.challenges().values().stream()
                .filter(c -> track == null || track.isBlank() || track.equals(c.trackId()))
                .filter(c -> type == null || type.isBlank() || matchesType(c, type))
                .filter(c -> difficulty == null || difficulty.isBlank() || difficulty.equals(c.difficulty()))
                .filter(c -> module == null || module.isBlank() || module.equals(c.moduleId()))
                .filter(c -> needle == null || (c.title() + " " + c.objective()).toLowerCase().contains(needle))
                .sorted(Comparator.comparing((Challenge c) -> snap.track(c.trackId()).map(t -> t.order()).orElse(99))
                        .thenComparing(c -> snap.module(c.moduleId()).map(m -> m.position()).orElse(999))
                        .thenComparing(c -> CurriculumSnapshot.difficultyRank(c.difficulty()))
                        .thenComparing(Challenge::id))
                .map(c -> summary(snap, c, mine.get(c.id())))
                .toList();
    }

    private static boolean matchesType(Challenge c, String type) {
        return "debugging".equals(type) ? ChallengeTypes.DEBUG_TYPES.contains(c.type()) : type.equals(c.type());
    }

    ChallengeSummary summary(CurriculumSnapshot snap, Challenge c, ChallengeProgress p) {
        return new ChallengeSummary(c.id(), c.title(), c.trackId(), c.moduleId(),
                snap.module(c.moduleId()).map(m -> m.title()).orElse(c.moduleId()), c.type(), c.difficulty(),
                c.minutes(), c.objective(), c.language(), p != null && p.isSolved(), p == null ? 0 : p.getAttempts(),
                p == null ? 0 : p.getBestScore());
    }

    public ChallengeView view(Long userId, String id) {
        CurriculumSnapshot snap = curriculum.get();
        Challenge c = curriculum.challenge(id);
        ChallengeProgress p = progress.findByUserIdAndChallengeId(userId, id).orElse(null);
        int hints = p == null ? 0 : Math.min(p.getHintsRevealed(), c.hints().size());
        boolean finished = p != null && (p.isSolved() || p.isSolutionRevealed());
        List<HypothesisView> hyps = c.hypotheses().isEmpty() ? null
                : java.util.stream.IntStream.range(0, c.hypotheses().size())
                .mapToObj(i -> new HypothesisView(i, c.hypotheses().get(i).text())).toList();
        return new ChallengeView(c.id(), c.title(), c.trackId(), c.moduleId(),
                snap.module(c.moduleId()).map(m -> m.title()).orElse(c.moduleId()), c.type(), c.difficulty(),
                c.minutes(), c.objective(), c.instructions(), c.language(), c.starterFiles(), c.hints().size(),
                c.hints().subList(0, hints),
                c.tests().stream().filter(t -> !t.hidden()).map(t -> new PublicTest(t.name(), t.input(), t.expected())).toList(),
                (int) c.tests().stream().filter(TestCase::hidden).count(), c.mustContain(), c.mustNotContain(),
                c.code(), c.question(), c.options().isEmpty() ? null : c.options(), c.dataset(), c.ordered(),
                c.scenario(), c.errorOutput(), hyps, c.lessons(), progressView(c, p),
                finished ? c.explanation() : null, finished ? c.rootCause() : null, isWeekly(c));
    }

    private ProgressView progressView(Challenge c, ChallengeProgress p) {
        if (p == null) {
            return new ProgressView(0, 0, 0, false, false, null, false);
        }
        return new ProgressView(p.getAttempts(), p.getHintsRevealed(), p.getBestScore(), p.isSolved(),
                p.isSolutionRevealed(), p.getHypothesisCorrect(), solutionAvailable(c, p));
    }

    private static boolean solutionAvailable(Challenge c, ChallengeProgress p) {
        return p.isSolved() || p.isSolutionRevealed()
                || (p.getAttempts() >= ATTEMPTS_BEFORE_SOLUTION && p.getHintsRevealed() >= c.hints().size());
    }

    // ------------------------------------------------------------------------------------------------ hints

    public record HintResult(int index, String hint, int remaining) {
    }

    @Transactional
    public HintResult revealHint(Long userId, String id) {
        Challenge c = curriculum.challenge(id);
        ChallengeProgress p = load(userId, id);
        if (p.getHintsRevealed() >= c.hints().size()) {
            throw ApiException.badRequest(Lang.pick("No more hints. Try again, ask the mentor, or reveal the solution when it unlocks.",
                    "আর কোনো হিন্ট নেই। আবার চেষ্টা করুন, মেন্টরকে জিজ্ঞেস করুন, অথবা সমাধান আনলক হলে সেটি দেখে নিন।"));
        }
        int i = p.getHintsRevealed();
        p.setHintsRevealed(i + 1);
        p.setUpdatedAt(clock.instant());
        progress.save(p);
        return new HintResult(i, c.hints().get(i), c.hints().size() - i - 1);
    }

    // ------------------------------------------------------------------------------------------------ hypothesis

    public record HypothesisResult(boolean correct, String why, boolean firstTry) {
    }

    /** Debugging missions: pick the root-cause hypothesis BEFORE editing code. */
    @Transactional
    public HypothesisResult checkHypothesis(Long userId, String id, int index) {
        Challenge c = curriculum.challenge(id);
        if (index < 0 || index >= c.hypotheses().size()) {
            throw ApiException.badRequest(Lang.pick("Unknown hypothesis", "অজানা হাইপোথিসিস"));
        }
        Hypothesis h = c.hypotheses().get(index);
        ChallengeProgress p = load(userId, id);
        boolean first = p.getHypothesisCorrect() == null;
        if (first) {
            p.setHypothesisCorrect(h.correct());
        }
        p.setUpdatedAt(clock.instant());
        progress.save(p);
        String why = h.correct()
                ? Lang.pick("Good reasoning. Now prove it: fix the code and run the tests.",
                        "ভালো যুক্তি। এবার প্রমাণ করুন: কোড ঠিক করুন এবং টেস্টগুলো রান করুন।")
                : (h.why() == null ? Lang.pick("That does not explain the evidence. Read the error output again.",
                        "এতে প্রমাণগুলোর ব্যাখ্যা মেলে না। এরর আউটপুটটি আবার পড়ুন।") : h.why());
        return new HypothesisResult(h.correct(), why, first);
    }

    // ------------------------------------------------------------------------------------------------ submit

    public record SubmitRequest(String code, List<SourceFile> files, Integer answerIndex, String answerText) {
    }

    public record SubmitResult(boolean passed, int score, String message, Grader.Report report, Grader.SqlReport sql,
                               ProgressView progress, Reward reward, String explanation, String rootCause) {
    }

    @Transactional
    public SubmitResult submit(Long userId, String id, SubmitRequest req) {
        Challenge c = curriculum.challenge(id);
        ChallengeProgress p = load(userId, id);
        Grader.Report report = null;
        Grader.SqlReport sql = null;
        boolean passed;
        int score;
        String message;
        String language = c.language();
        String code = req.code();

        if (c.isRunnable()) {
            List<SourceFile> files = req.files() != null && !req.files().isEmpty() ? sanitize(c, req.files())
                    : List.of(new SourceFile(c.starterFiles().getFirst().name(), code == null ? "" : code));
            code = files.stream().map(f -> "// " + f.name() + "\n" + f.content()).collect(Collectors.joining("\n"));
            report = grader.runTests(userId, "CHALLENGE", language, files, c.tests(), c.mustContain(), c.mustNotContain());
            if (!report.available()) {
                // Nothing ran: do not count an attempt, do not pretend.
                return new SubmitResult(false, 0, report.message(), report, null, progressView(c, p), Reward.none(), null, null);
            }
            passed = report.passed();
            score = report.score();
            message = report.message();
        } else if (ChallengeTypes.SQL.equals(c.type())) {
            sql = grader.gradeSql(userId, c.dataset(), code == null ? "" : code,
                    c.solutionFiles().getFirst().content(), c.ordered());
            if (!sql.available()) {
                return new SubmitResult(false, 0, sql.message(), null, sql, progressView(c, p), Reward.none(), null, null);
            }
            passed = sql.passed();
            score = sql.score();
            message = sql.message();
        } else if (ChallengeTypes.PREDICT.equals(c.type())) {
            code = req.answerText();
            passed = req.answerText() != null && Grader.normalize(req.answerText()).equals(Grader.normalize(c.answerText()));
            score = passed ? 100 : 0;
            message = passed ? Lang.pick("Exactly right.", "একদম ঠিক।")
                    : Lang.pick("Not quite. Trace the program line by line and write down each value.",
                            "পুরোপুরি ঠিক হয়নি। প্রোগ্রামটি লাইন ধরে ধরে ট্রেস করুন এবং প্রতিটি মান লিখে রাখুন।");
        } else if (ChallengeTypes.ARRANGE.equals(c.type())) {
            code = req.answerText();
            String[] right = c.answerText().split(",");
            String[] given = code == null ? new String[0] : code.split(",");
            int inPlace = 0;
            for (int i = 0; i < Math.min(right.length, given.length); i++) {
                if (right[i].equals(given[i].trim())) {
                    inPlace++;
                }
            }
            passed = inPlace == right.length && given.length == right.length;
            score = passed ? 100 : Math.min(99, 100 * inPlace / right.length);
            message = passed ? Lang.pick("Every step is in the right place.", "প্রতিটি ধাপ ঠিক জায়গায় আছে।")
                    : Lang.pick(inPlace + " of " + right.length + " steps are in the right place. Which step needs the result of another one?",
                            right.length + "টির মধ্যে " + inPlace + "টি ধাপ ঠিক জায়গায় আছে। কোন ধাপটির আগে অন্য একটির ফল দরকার?");
        } else {
            code = String.valueOf(req.answerIndex());
            passed = req.answerIndex() != null && req.answerIndex() == c.answerIndex();
            score = passed ? 100 : 0;
            message = passed ? Lang.pick("Correct.", "সঠিক।")
                    : Lang.pick("Not this one. Re-read the code and question - what does each line really do?",
                            "এটি নয়। কোড ও প্রশ্নটি আবার পড়ুন - প্রতিটি লাইন আসলে কী করছে?");
        }

        boolean firstSolve = passed && !p.isSolved();
        p.setAttempts(p.getAttempts() + 1);
        p.setBestScore(Math.max(p.getBestScore(), score));
        p.setUpdatedAt(clock.instant());
        if (firstSolve) {
            p.setSolved(true);
            p.setFirstSolvedAt(clock.instant());
        }
        progress.saveAndFlush(p);

        CodeSubmission s = new CodeSubmission();
        s.setUserId(userId);
        s.setKind("CHALLENGE");
        s.setItemId(id);
        s.setLanguage(language);
        s.setCode(code);
        s.setPassed(passed);
        s.setScore(score);
        s.setPassedTests(report != null ? report.passedCount() : passed ? 1 : 0);
        s.setTotalTests(report != null ? report.total() : 1);
        s.setCreatedAt(clock.instant());
        submissions.save(s);

        Reward reward = Reward.none();
        if (firstSolve) {
            schedule.findByUserIdAndItemTypeAndItemIdAndDoneFalse(userId, "CHALLENGE", id).forEach(x -> x.setDone(true));
            int xp = xpFor(c, p);
            reward = gamification.reward(userId, "CHALLENGE", id, xp, Lang.pick("Challenge solved: " + c.title(), "চ্যালেঞ্জ সমাধান: " + c.title()));
            if (isWeekly(c)) {
                int bonus = gamification.award(userId, "WEEKLY", weekKey() + ":" + id,
                        gamification.xpRule("weeklyChallengeBonus", 50), Lang.pick("Weekly challenge: " + c.title(), "সাপ্তাহিক চ্যালেঞ্জ: " + c.title()));
                reward = new Reward(reward.xp() + bonus, reward.newAchievements(), reward.level(), reward.levelUp());
            }
        }
        boolean finished = p.isSolved() || p.isSolutionRevealed();
        return new SubmitResult(passed, score, message, report, sql, progressView(c, p), reward,
                finished ? c.explanation() : null, finished ? c.rootCause() : null);
    }

    /** XP shrinks with hints and is small after revealing the solution - honest effort pays most. */
    int xpFor(Challenge c, ChallengeProgress p) {
        int base = switch (c.difficulty()) {
            case "hard" -> gamification.xpRule("challengeHard", 100);
            case "medium" -> gamification.xpRule("challengeMedium", 60);
            default -> gamification.xpRule("challengeEasy", 30);
        };
        if (p.isSolutionRevealed()) {
            return base * gamification.xpRule("solutionRevealedPercent", 25) / 100;
        }
        int penalty = Math.min(50, p.getHintsRevealed() * gamification.xpRule("hintPenaltyPercent", 10));
        return base * (100 - penalty) / 100;
    }

    /** Learners may only send files that exist in the starter (no extra files such as test overrides). */
    private static List<SourceFile> sanitize(Challenge c, List<SourceFile> files) {
        Map<String, SourceFile> sent = files.stream().collect(Collectors.toMap(SourceFile::name, Function.identity(), (a, b) -> b));
        return c.starterFiles().stream().map(f -> Optional.ofNullable(sent.get(f.name())).orElse(f)).toList();
    }

    // ------------------------------------------------------------------------------------------------ solution

    public record SolutionView(List<SourceFile> files, String answerText, Integer answerIndex, String explanation,
                               String rootCause) {
    }

    @Transactional
    public SolutionView revealSolution(Long userId, String id) {
        Challenge c = curriculum.challenge(id);
        ChallengeProgress p = load(userId, id);
        if (!solutionAvailable(c, p)) {
            throw ApiException.forbidden(Lang.pick("The solution unlocks after you reveal all hints and make at least "
                            + ATTEMPTS_BEFORE_SOLUTION + " real attempts. You are closer than you think!",
                    "সব হিন্ট দেখার এবং অন্তত " + ATTEMPTS_BEFORE_SOLUTION
                            + " বার সত্যিকারের চেষ্টা করার পর সমাধান আনলক হবে। আপনি যতটা ভাবছেন, তার চেয়ে অনেক কাছে আছেন!"));
        }
        if (!p.isSolved()) {
            p.setSolutionRevealed(true);
            p.setUpdatedAt(clock.instant());
            progress.save(p);
        }
        return new SolutionView(c.solutionFiles(), c.answerText(),
                ChallengeTypes.CHOICE_TYPES.contains(c.type()) ? c.answerIndex() : null, c.explanation(), c.rootCause());
    }

    // ------------------------------------------------------------------------------------------------ weekly

    public String weekKey() {
        LocalDate d = gamification.today();
        return d.get(IsoFields.WEEK_BASED_YEAR) + "-W" + d.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR);
    }

    /** One medium/hard runnable challenge per ISO week, chosen deterministically so everyone shares it. */
    public Optional<Challenge> weeklyChallenge() {
        List<Challenge> pool = curriculum.get().challenges().values().stream()
                .filter(c -> !"easy".equals(c.difficulty()) && (c.isRunnable() || ChallengeTypes.SQL.equals(c.type())))
                .sorted(Comparator.comparing(Challenge::id)).toList();
        if (pool.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(pool.get(Math.floorMod(weekKey().hashCode(), pool.size())));
    }

    private boolean isWeekly(Challenge c) {
        return weeklyChallenge().map(w -> w.id().equals(c.id())).orElse(false);
    }

    private Map<String, ChallengeProgress> mine(Long userId) {
        return progress.findByUserId(userId).stream()
                .collect(Collectors.toMap(ChallengeProgress::getChallengeId, Function.identity(), (a, b) -> a));
    }

    private ChallengeProgress load(Long userId, String id) {
        return progress.findByUserIdAndChallengeId(userId, id).orElseGet(() -> {
            ChallengeProgress n = new ChallengeProgress();
            n.setUserId(userId);
            n.setChallengeId(id);
            n.setUpdatedAt(clock.instant());
            return n;
        });
    }
}
