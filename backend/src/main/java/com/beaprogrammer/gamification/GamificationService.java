package com.beaprogrammer.gamification;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.model.Curriculum.AchievementDef;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Level;
import com.beaprogrammer.curriculum.model.Curriculum.Project;
import com.beaprogrammer.interview.InterviewAttemptRepository;
import com.beaprogrammer.learning.ChallengeProgress;
import com.beaprogrammer.learning.ChallengeProgressRepository;
import com.beaprogrammer.learning.LessonProgress;
import com.beaprogrammer.learning.LessonProgressRepository;
import com.beaprogrammer.project.MilestoneProgressRepository;
import com.beaprogrammer.project.ProjectProgress;
import com.beaprogrammer.project.ProjectProgressRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * XP, levels, streaks and achievements. Rewards are paid only for demonstrated outcomes and are idempotent.
 */
@Service
public class GamificationService {

    private final XpEventRepository xpEvents;
    private final UserAchievementRepository achievements;
    private final ActivityDayRepository activity;
    private final LessonProgressRepository lessonProgress;
    private final ChallengeProgressRepository challengeProgress;
    private final MilestoneProgressRepository milestones;
    private final ProjectProgressRepository projects;
    private final InterviewAttemptRepository interviews;
    private final CurriculumService curriculum;
    private final Clock clock;

    public GamificationService(XpEventRepository xpEvents, UserAchievementRepository achievements,
                               ActivityDayRepository activity, LessonProgressRepository lessonProgress,
                               ChallengeProgressRepository challengeProgress, MilestoneProgressRepository milestones,
                               ProjectProgressRepository projects, InterviewAttemptRepository interviews,
                               CurriculumService curriculum, Clock clock) {
        this.xpEvents = xpEvents;
        this.achievements = achievements;
        this.activity = activity;
        this.lessonProgress = lessonProgress;
        this.challengeProgress = challengeProgress;
        this.milestones = milestones;
        this.projects = projects;
        this.interviews = interviews;
        this.curriculum = curriculum;
        this.clock = clock;
    }

    public record AchievementView(String id, String title, String description, String icon, boolean earned,
                                  String earnedAt) {
    }

    public record LevelView(int level, String title, int minXp, Integer nextLevelXp, String nextTitle) {
    }

    public record Stats(long totalXp, LevelView level, int currentStreak, int bestStreak, long xpThisWeek,
                        List<AchievementView> achievements) {
    }

    /** What a single action earned - shown as a toast in the UI. */
    public record Reward(int xp, List<AchievementView> newAchievements, LevelView level, boolean levelUp) {
        public static Reward none() {
            return new Reward(0, List.of(), null, false);
        }
    }

    public int xpRule(String key, int fallback) {
        return curriculum.get().gamification().xp().getOrDefault(key, fallback);
    }

    public LocalDate today() {
        return LocalDate.now(clock.withZone(ZoneId.systemDefault()));
    }

    /** Pays {@code xp} once per (sourceType, sourceId). Returns the XP actually paid (0 if already paid). */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public int award(Long userId, String sourceType, String sourceId, int xp, String reason) {
        if (xp <= 0 || xpEvents.existsByUserIdAndSourceTypeAndSourceId(userId, sourceType, sourceId)) {
            return 0;
        }
        XpEvent e = new XpEvent();
        e.setUserId(userId);
        e.setSourceType(sourceType);
        e.setSourceId(sourceId);
        e.setXp(xp);
        e.setReason(reason.length() > 200 ? reason.substring(0, 200) : reason);
        e.setCreatedAt(clock.instant());
        try {
            xpEvents.saveAndFlush(e);
            return xp;
        } catch (DataIntegrityViolationException race) {
            return 0;
        }
    }

    /** Marks today as a learning day (streaks). Call only for real outcomes. */
    @Transactional
    public void recordOutcome(Long userId) {
        LocalDate day = today();
        ActivityDay.Key key = new ActivityDay.Key();
        key.setUserId(userId);
        key.setDay(day);
        ActivityDay d = activity.findById(key).orElseGet(() -> {
            ActivityDay n = new ActivityDay();
            n.setUserId(userId);
            n.setDay(day);
            return n;
        });
        d.setOutcomes(d.getOutcomes() + 1);
        activity.save(d);
    }

    /**
     * Records the outcome, pays XP and evaluates achievements in one call. Use after every graded success.
     */
    @Transactional
    public Reward reward(Long userId, String sourceType, String sourceId, int xp, String reason) {
        long before = xpEvents.totalXp(userId);
        recordOutcome(userId);
        int paid = award(userId, sourceType, sourceId, xp, reason);
        List<AchievementView> earned = evaluateAchievements(userId);
        long after = xpEvents.totalXp(userId);
        LevelView lv = level(after);
        return new Reward(paid, earned, lv, level(before).level() < lv.level());
    }

    public LevelView level(long xp) {
        List<Level> levels = curriculum.get().gamification().levels();
        Level current = levels.getFirst();
        Level next = null;
        for (Level l : levels) {
            if (xp >= l.minXp()) {
                current = l;
            } else {
                next = l;
                break;
            }
        }
        return new LevelView(current.level(), current.title(), current.minXp(),
                next == null ? null : next.minXp(), next == null ? null : next.title());
    }

    public int[] streaks(Long userId) {
        List<LocalDate> days = activity.findByUserIdOrderByDayDesc(userId).stream().map(ActivityDay::getDay).toList();
        if (days.isEmpty()) {
            return new int[]{0, 0};
        }
        LocalDate today = today();
        int current = 0;
        LocalDate expect = days.getFirst().equals(today) ? today : today.minusDays(1);
        for (LocalDate d : days) {
            if (d.equals(expect)) {
                current++;
                expect = expect.minusDays(1);
            } else if (d.isBefore(expect)) {
                break;
            }
        }
        int best = 0;
        int run = 0;
        LocalDate prev = null;
        for (LocalDate d : days) {
            run = prev != null && d.equals(prev.minusDays(1)) ? run + 1 : 1;
            best = Math.max(best, run);
            prev = d;
        }
        return new int[]{current, best};
    }

    public Stats stats(Long userId) {
        long xp = xpEvents.totalXp(userId);
        int[] s = streaks(userId);
        long week = xpEvents.xpSince(userId, clock.instant().minusSeconds(7L * 24 * 3600));
        return new Stats(xp, level(xp), s[0], s[1], week, achievementViews(userId));
    }

    public List<AchievementView> achievementViews(Long userId) {
        Map<String, UserAchievement> mine = achievements.findByUserId(userId).stream()
                .collect(Collectors.toMap(UserAchievement::getAchievementId, a -> a, (a, b) -> a));
        return curriculum.get().gamification().achievements().stream()
                .map(a -> {
                    UserAchievement ua = mine.get(a.id());
                    return new AchievementView(a.id(), a.title(), a.description(), a.icon(), ua != null,
                            ua == null ? null : ua.getEarnedAt().toString());
                }).toList();
    }

    /** Grants every achievement whose rule now holds. Returns the newly earned ones. */
    @Transactional
    public List<AchievementView> evaluateAchievements(Long userId) {
        Set<String> have = achievements.findByUserId(userId).stream().map(UserAchievement::getAchievementId)
                .collect(Collectors.toSet());
        Facts facts = null;
        List<AchievementView> earned = new ArrayList<>();
        for (AchievementDef def : curriculum.get().gamification().achievements()) {
            if (have.contains(def.id())) {
                continue;
            }
            if (facts == null) {
                facts = facts(userId);
            }
            if (holds(def.rule(), facts)) {
                UserAchievement ua = new UserAchievement();
                ua.setUserId(userId);
                ua.setAchievementId(def.id());
                ua.setEarnedAt(clock.instant());
                achievements.save(ua);
                earned.add(new AchievementView(def.id(), def.title(), def.description(), def.icon(), true,
                        ua.getEarnedAt().toString()));
            }
        }
        return earned;
    }

    /** Everything an achievement rule can ask about, loaded once per evaluation. */
    record Facts(List<Lesson> completedLessons, int exercisesPassed, int perfectQuizzes, List<Challenge> solved,
                 long milestones, List<Project> completedProjects, int bestStreak, long interviewAnswers) {
    }

    Facts facts(Long userId) {
        CurriculumSnapshot snap = curriculum.get();
        List<LessonProgress> lp = lessonProgress.findByUserId(userId);
        List<Lesson> completed = lp.stream().filter(LessonProgress::isCompleted)
                .map(p -> snap.lesson(p.getLessonId()).orElse(null)).filter(l -> l != null).toList();
        int exercises = (int) lp.stream().filter(LessonProgress::isExercisePassed).count();
        int perfect = (int) lp.stream().filter(p -> p.getQuizBestScore() == 100).count();
        List<Challenge> solved = challengeProgress.findByUserId(userId).stream().filter(ChallengeProgress::isSolved)
                .map(c -> snap.challenge(c.getChallengeId()).orElse(null)).filter(c -> c != null).toList();
        List<Project> done = projects.findByUserId(userId).stream().filter(p -> "COMPLETED".equals(p.getStatus()))
                .map(ProjectProgress::getProjectId).map(id -> snap.project(id).orElse(null)).filter(p -> p != null).toList();
        return new Facts(completed, exercises, perfect, solved, milestones.countByUserIdAndCompletedTrue(userId), done,
                streaks(userId)[1], interviews.distinctQuestionsAnswered(userId));
    }

    @SuppressWarnings("unchecked")
    static boolean holds(Map<String, Object> rule, Facts f) {
        if (rule == null || rule.isEmpty()) {
            return false;
        }
        Set<String> modules = set(rule.get("modules"));
        Set<String> tracks = set(rule.get("tracks"));
        Set<String> types = set(rule.get("types"));
        for (Map.Entry<String, Object> e : rule.entrySet()) {
            if (!(e.getValue() instanceof Number n)) {
                continue;
            }
            long need = n.longValue();
            long have = switch (e.getKey()) {
                case "exercisesPassed" -> f.exercisesPassed();
                case "perfectQuizzes" -> f.perfectQuizzes();
                case "lessonsCompleted" -> f.completedLessons().stream()
                        .filter(l -> modules.isEmpty() || modules.contains(l.moduleId()))
                        .filter(l -> tracks.isEmpty() || tracks.contains(l.trackId())).count();
                case "challengesSolved" -> f.solved().stream()
                        .filter(c -> types.isEmpty() || types.contains(c.type()))
                        .filter(c -> modules.isEmpty() || modules.contains(c.moduleId()))
                        .filter(c -> tracks.isEmpty() || tracks.contains(c.trackId())).count();
                case "milestonesCompleted" -> f.milestones();
                case "projectsCompleted" -> f.completedProjects().stream()
                        .filter(p -> tracks.isEmpty() || tracks.contains(p.trackId())).count();
                case "streakDays" -> f.bestStreak();
                case "interviewAnswers" -> f.interviewAnswers();
                default -> Long.MIN_VALUE;
            };
            if (have < need) {
                return false;
            }
        }
        return true;
    }

    private static Set<String> set(Object o) {
        if (o instanceof Collection<?> c) {
            Set<String> s = new HashSet<>();
            c.forEach(x -> s.add(String.valueOf(x)));
            return s;
        }
        return Set.of();
    }
}
