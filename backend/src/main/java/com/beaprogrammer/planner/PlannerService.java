package com.beaprogrammer.planner;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.learning.LessonProgress;
import com.beaprogrammer.progress.SkillService;
import com.beaprogrammer.user.UserProfile;
import com.beaprogrammer.user.UserProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Realistic schedules. Estimates come from the curriculum's own lesson times multiplied by a practice factor -
 * nobody becomes a professional developer in 30 days, and the planner says so.
 */
@Service
public class PlannerService {

    /** Reading a lesson is a fraction of the work: exercises, challenges, projects and review take the rest. */
    static final double PRACTICE_FACTOR = 3.0;

    private final CurriculumService curriculum;
    private final SkillService skills;
    private final UserProfileRepository profiles;
    private final ScheduledItemRepository items;
    private final LearningSessionRepository sessions;
    private final GamificationService gamification;
    private final Clock clock;

    public PlannerService(CurriculumService curriculum, SkillService skills, UserProfileRepository profiles,
                          ScheduledItemRepository items, LearningSessionRepository sessions,
                          GamificationService gamification, Clock clock) {
        this.curriculum = curriculum;
        this.skills = skills;
        this.profiles = profiles;
        this.items = items;
        this.sessions = sessions;
        this.gamification = gamification;
        this.clock = clock;
    }

    public record Block(String activity, int minutes, String description) {
    }

    public record WeakTopic(String lessonId, String title, int quizScore) {
    }

    public record Estimate(String trackId, String trackTitle, int remainingLessons, int remainingLessonMinutes,
                           int projectHours, int totalHoursNeeded, int weeklyMinutes, int estimatedWeeks,
                           double estimatedMonths, int targetMonths, String verdict, String note) {
    }

    public record Plan(Estimate estimate, List<Block> dailyTemplate, List<WeakTopic> weakTopics,
                       List<String> nextLessons, List<String> advice) {
    }

    public Plan plan(Long userId) {
        UserProfile p = profile(userId);
        CurriculumSnapshot snap = curriculum.get();
        SkillService.Evidence ev = skills.evidence(userId);
        List<Lesson> remaining = new ArrayList<>();
        if (("NONE".equals(p.getExperienceLevel()) || "BEGINNER".equals(p.getExperienceLevel()))
                && !"fundamentals".equals(p.getCareerTrack())) {
            snap.lessonsOfTrack("fundamentals").stream().filter(l -> !ev.completed(l.id())).forEach(remaining::add);
        }
        snap.lessonsOfTrack(p.getCareerTrack()).stream().filter(l -> !ev.completed(l.id())).forEach(remaining::add);
        int lessonMinutes = remaining.stream().mapToInt(Lesson::minutes).sum();
        int projectHours = snap.projects().values().stream().filter(x -> x.trackId().equals(p.getCareerTrack()))
                .mapToInt(x -> x.hours()).sum();
        var track = snap.track(p.getCareerTrack());
        int trackHours = track.map(t -> t.estimatedHours()).orElse(0);
        // Honest total: our measured remaining work, but never less than the track's published estimate share.
        long done = snap.lessonsOfTrack(p.getCareerTrack()).stream().filter(l -> ev.completed(l.id())).count();
        int all = Math.max(1, snap.lessonsOfTrack(p.getCareerTrack()).size());
        int publishedRemaining = (int) Math.round(trackHours * (1 - (double) done / all));
        int measured = (int) Math.round(lessonMinutes * PRACTICE_FACTOR / 60.0) + projectHours;
        int hours = Math.max(measured, publishedRemaining);
        int weekly = p.getDailyMinutes() * p.getStudyDaysPerWeek();
        int weeks = weekly == 0 ? 0 : (int) Math.ceil(hours * 60.0 / weekly);
        double months = Math.round(weeks / 4.345 * 10) / 10.0;
        String verdict = months <= p.getTargetMonths() ? "REALISTIC" : months <= p.getTargetMonths() * 1.5 ? "TIGHT" : "UNREALISTIC";
        String note = switch (verdict) {
            case "REALISTIC" -> "Your target fits your study time. Consistency matters more than speed.";
            case "TIGHT" -> "Possible, but only with steady daily practice. Consider a little more time per day.";
            default -> "At " + p.getDailyMinutes() + " min/day this path needs about " + months + " months, longer than "
                    + "your " + p.getTargetMonths() + "-month target. Increase study time or extend the target - "
                    + "rushing skips the practice that makes you employable.";
        };
        Estimate est = new Estimate(p.getCareerTrack(), track.map(t -> t.title()).orElse(p.getCareerTrack()),
                remaining.size(), lessonMinutes, projectHours, hours, weekly, weeks, months, p.getTargetMonths(), verdict, note);
        int d = p.getDailyMinutes();
        List<Block> template = List.of(
                new Block("Learn a concept", round5(d * 0.22), "Read the next lesson and its walkthrough."),
                new Block("Write code", round5(d * 0.33), "Run the examples, change them, do the exercise."),
                new Block("Solve a challenge", round5(d * 0.25), "One challenge without hints first."),
                new Block("Review and debug", round5(d * 0.20), "Revisit a weak quiz or a Debugging Lab mission."));
        List<WeakTopic> weak = ev.lessons().values().stream()
                .filter(x -> x.getQuizAttempts() > 0 && x.getQuizBestScore() < 80)
                .sorted(Comparator.comparingInt(LessonProgress::getQuizBestScore)).limit(5)
                .map(x -> new WeakTopic(x.getLessonId(), snap.lesson(x.getLessonId()).map(Lesson::title).orElse(x.getLessonId()),
                        x.getQuizBestScore())).toList();
        List<String> advice = new ArrayList<>();
        advice.add("Study at the same time every day; " + p.getDailyMinutes() + " focused minutes beat a long weekend cram.");
        if (!p.isHasLocalEnv()) {
            advice.add("Set up a local development environment soon (see the setup guides in the Library) - real "
                    + "projects need it.");
        }
        if (!weak.isEmpty()) {
            advice.add("Revise before moving on: " + weak.getFirst().title() + " (quiz " + weak.getFirst().quizScore() + "%).");
        }
        advice.add("Start a beginner project as soon as you finish the core lessons - projects reveal what you really know.");
        return new Plan(est, template, weak, remaining.stream().limit(7).map(Lesson::id).toList(), advice);
    }

    private static int round5(double v) {
        return Math.max(5, (int) (Math.round(v / 5.0) * 5));
    }

    // ------------------------------------------------------------------------------------------------ schedule

    /** Rebuilds the not-done part of the schedule for the next {@code days} days. */
    @Transactional
    public List<ScheduledItem> generate(Long userId, int days) {
        UserProfile p = profile(userId);
        CurriculumSnapshot snap = curriculum.get();
        LocalDate today = gamification.today();
        items.deleteAll(items.findByUserIdAndDayGreaterThanEqualAndDoneFalse(userId, today));
        SkillService.Evidence ev = skills.evidence(userId);
        List<Lesson> queue = new ArrayList<>();
        if (("NONE".equals(p.getExperienceLevel()) || "BEGINNER".equals(p.getExperienceLevel()))
                && !"fundamentals".equals(p.getCareerTrack())) {
            snap.lessonsOfTrack("fundamentals").stream().filter(l -> !ev.completed(l.id())).forEach(queue::add);
        }
        snap.lessonsOfTrack(p.getCareerTrack()).stream().filter(l -> !ev.completed(l.id())).forEach(queue::add);
        List<ScheduledItem> created = new ArrayList<>();
        int qi = 0;
        for (int i = 0; i < days && qi < queue.size(); i++) {
            LocalDate day = today.plusDays(i);
            if (day.getDayOfWeek().getValue() > p.getStudyDaysPerWeek()) {
                continue;   // rest days at the end of the week
            }
            int budget = p.getDailyMinutes();
            boolean first = true;
            while (qi < queue.size()) {
                Lesson l = queue.get(qi);
                int cost = (int) Math.round(l.minutes() * 1.5);
                if (!first && cost > budget) {
                    break;
                }
                created.add(item(userId, day, "LESSON", l.id(), l.title(), cost));
                budget -= cost;
                first = false;
                qi++;
                Challenge c = snap.challengesOfModule(l.moduleId()).stream().filter(x -> !ev.solved(x.id())).findFirst().orElse(null);
                if (c != null && budget >= c.minutes() && created.stream().noneMatch(x -> x.getItemId().equals(c.id()))) {
                    created.add(item(userId, day, "CHALLENGE", c.id(), c.title(), c.minutes()));
                    budget -= c.minutes();
                }
                if (budget < 10) {
                    break;
                }
            }
        }
        return items.saveAll(created);
    }

    private ScheduledItem item(Long userId, LocalDate day, String type, String id, String title, int minutes) {
        ScheduledItem s = new ScheduledItem();
        s.setUserId(userId);
        s.setDay(day);
        s.setItemType(type);
        s.setItemId(id);
        s.setTitle(title.length() > 200 ? title.substring(0, 200) : title);
        s.setMinutes(Math.max(5, minutes));
        s.setCreatedAt(clock.instant());
        return s;
    }

    public List<ScheduledItem> items(Long userId, LocalDate from, LocalDate to) {
        if (to.isBefore(from) || from.plusDays(62).isBefore(to)) {
            throw ApiException.badRequest("Choose a range of at most two months.");
        }
        return items.findByUserIdAndDayBetweenOrderByDayAscIdAsc(userId, from, to);
    }

    @Transactional
    public ScheduledItem setDone(Long userId, Long id, boolean done) {
        ScheduledItem s = items.findById(id).filter(x -> x.getUserId().equals(userId))
                .orElseThrow(() -> ApiException.notFound("Scheduled item"));
        s.setDone(done);
        return items.save(s);
    }

    /** Moves every missed (past, not done) item to upcoming study days, keeping their order. */
    @Transactional
    public int rescheduleMissed(Long userId) {
        UserProfile p = profile(userId);
        LocalDate today = gamification.today();
        List<ScheduledItem> missed = items.findByUserIdAndDayBeforeAndDoneFalse(userId, today);
        missed.sort(Comparator.comparing(ScheduledItem::getDay).thenComparing(ScheduledItem::getId));
        LocalDate day = today;
        int used = items.findByUserIdAndDayBetweenOrderByDayAscIdAsc(userId, today, today).stream()
                .mapToInt(ScheduledItem::getMinutes).sum();
        for (ScheduledItem s : missed) {
            while (day.getDayOfWeek().getValue() > p.getStudyDaysPerWeek() || (used > 0 && used + s.getMinutes() > p.getDailyMinutes())) {
                day = day.plusDays(1);
                used = items.findByUserIdAndDayBetweenOrderByDayAscIdAsc(userId, day, day).stream()
                        .mapToInt(ScheduledItem::getMinutes).sum();
            }
            s.setDay(day);
            used += s.getMinutes();
        }
        items.saveAll(missed);
        return missed.size();
    }

    /** Completing a lesson or challenge ticks its scheduled item automatically. */
    @Transactional
    public void markDoneIfScheduled(Long userId, String type, String id) {
        items.findByUserIdAndItemTypeAndItemIdAndDoneFalse(userId, type, id).forEach(s -> {
            s.setDone(true);
            items.save(s);
        });
    }

    // ------------------------------------------------------------------------------------------------ sessions

    @Transactional
    public LearningSession logSession(Long userId, int minutes, String note) {
        if (minutes < 1 || minutes > 720) {
            throw ApiException.validation("minutes", "must be between 1 and 720");
        }
        LearningSession s = new LearningSession();
        s.setUserId(userId);
        s.setDay(gamification.today());
        s.setMinutes(minutes);
        s.setNote(note == null ? null : note.length() > 300 ? note.substring(0, 300) : note);
        s.setCreatedAt(clock.instant());
        return sessions.save(s);
    }

    public List<LearningSession> recentSessions(Long userId) {
        LocalDate today = gamification.today();
        return sessions.findByUserIdAndDayBetweenOrderByDayDesc(userId, today.minusDays(29), today);
    }

    private UserProfile profile(Long userId) {
        return profiles.findById(userId).orElseThrow(() -> ApiException.notFound("Profile"));
    }
}
