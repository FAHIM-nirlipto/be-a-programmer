package com.beaprogrammer.progress;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.ChallengeTypes;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Project;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.learning.ChallengeProgress;
import com.beaprogrammer.learning.ChallengeService;
import com.beaprogrammer.learning.LessonProgress;
import com.beaprogrammer.learning.LessonProgressRepository;
import com.beaprogrammer.planner.LearningSession;
import com.beaprogrammer.planner.LearningSessionRepository;
import com.beaprogrammer.planner.ScheduledItem;
import com.beaprogrammer.planner.ScheduledItemRepository;
import com.beaprogrammer.project.MilestoneProgress;
import com.beaprogrammer.project.MilestoneProgressRepository;
import com.beaprogrammer.project.ProjectProgress;
import com.beaprogrammer.project.ProjectProgressRepository;
import com.beaprogrammer.user.User;
import com.beaprogrammer.user.UserProfile;
import com.beaprogrammer.user.UserProfileRepository;
import com.beaprogrammer.user.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** Everything the dashboard shows, in one call. Always includes a concrete next action. */
@Service
public class DashboardService {

    private final CurriculumService curriculum;
    private final SkillService skills;
    private final GamificationService gamification;
    private final ChallengeService challengeService;
    private final LessonProgressRepository lessonProgress;
    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final ProjectProgressRepository projects;
    private final MilestoneProgressRepository milestones;
    private final LearningSessionRepository sessions;
    private final ScheduledItemRepository schedule;

    public DashboardService(CurriculumService curriculum, SkillService skills, GamificationService gamification,
                            ChallengeService challengeService, LessonProgressRepository lessonProgress,
                            UserRepository users, UserProfileRepository profiles, ProjectProgressRepository projects,
                            MilestoneProgressRepository milestones, LearningSessionRepository sessions,
                            ScheduledItemRepository schedule) {
        this.curriculum = curriculum;
        this.skills = skills;
        this.gamification = gamification;
        this.challengeService = challengeService;
        this.lessonProgress = lessonProgress;
        this.users = users;
        this.profiles = profiles;
        this.projects = projects;
        this.milestones = milestones;
        this.sessions = sessions;
        this.schedule = schedule;
    }

    public record LessonCard(String id, String title, String trackId, String moduleTitle, int minutes, String reason) {
    }

    public record Mission(String id, String kind, String title, String description, String link, boolean done) {
    }

    public record ProjectCard(String id, String title, int milestonesDone, int milestonesTotal, String status) {
    }

    public record ChallengeCard(String id, String title, String type, String difficulty, boolean solved, int bestScore) {
    }

    public record Daily(int goalMinutes, int minutesLogged, int outcomesToday, int missionsDone, int missionsTotal) {
    }

    public record Counters(long lessonsCompleted, long challengesSolved, long challengesAttempted, int successRate,
                           long studyMinutes) {
    }

    public record Dashboard(String displayName, String careerTrack, String careerTrackTitle, String experienceLevel,
                            boolean onboarded, GamificationService.Stats stats, LessonCard recommended,
                            LessonCard continueLesson, List<Mission> missions, Daily daily,
                            ChallengeService.ChallengeSummary weeklyChallenge, List<ChallengeCard> recentChallenges,
                            List<ProjectCard> projects, SkillService.TrackSkills trackSkills, Counters counters,
                            List<ScheduledItem> today, String nextAction, String nextActionLink) {
    }

    public Dashboard build(Long userId) {
        CurriculumSnapshot snap = curriculum.get();
        User user = users.findById(userId).orElseThrow();
        UserProfile profile = profiles.findById(userId).orElse(new UserProfile());
        SkillService.Evidence ev = skills.evidence(userId);
        LocalDate today = gamification.today();
        Instant dayStart = today.atStartOfDay(ZoneId.systemDefault()).toInstant();

        Optional<Lesson> rec = skills.recommendedLesson(ev, profile);
        LessonCard recommended = rec.map(l -> {
            String trackTitle = snap.track(l.trackId()).map(t -> t.title()).orElse("");
            return card(snap, l, l.trackId().equals(profile.getCareerTrack())
                    ? Lang.pick("Next step in your " + trackTitle + " roadmap",
                            "আপনার " + trackTitle + " রোডম্যাপের পরের ধাপ")
                    : Lang.pick("Finish the foundations first - they make every career path easier",
                            "আগে ভিত্তিটা শেষ করুন - এতে যেকোনো ক্যারিয়ার পথই সহজ হয়ে যায়"));
        }).orElse(null);

        LessonCard cont = lessonProgress.findByUserIdOrderByUpdatedAtDesc(userId, PageRequest.of(0, 10)).stream()
                .filter(p -> !p.isCompleted()).map(p -> snap.lesson(p.getLessonId()).orElse(null))
                .filter(l -> l != null && (rec.isEmpty() || !rec.get().id().equals(l.id()))).findFirst()
                .map(l -> card(snap, l, Lang.pick("You started this lesson", "এই লেসনটি আপনি শুরু করেছিলেন"))).orElse(null);

        List<ChallengeProgress> cps = new ArrayList<>(ev.challenges().values());
        List<Mission> missions = missions(snap, ev, rec, cps, today, dayStart);
        long completed = ev.lessons().values().stream().filter(LessonProgress::isCompleted).count();
        long solved = cps.stream().filter(ChallengeProgress::isSolved).count();
        long attempted = cps.stream().filter(c -> c.getAttempts() > 0).count();
        int minutesToday = sessions.findByUserIdAndDayBetweenOrderByDayDesc(userId, today, today).stream()
                .mapToInt(LearningSession::getMinutes).sum();
        int outcomesToday = (int) (ev.lessons().values().stream().filter(p -> p.getUpdatedAt().isAfter(dayStart)
                && p.getQuizBestScore() >= 70).count()
                + cps.stream().filter(c -> c.getFirstSolvedAt() != null && c.getFirstSolvedAt().isAfter(dayStart)).count());
        Daily daily = new Daily(profile.getDailyMinutes(), minutesToday, outcomesToday,
                (int) missions.stream().filter(Mission::done).count(), missions.size());

        List<ChallengeCard> recent = cps.stream().filter(c -> c.getAttempts() > 0)
                .sorted(Comparator.comparing(ChallengeProgress::getUpdatedAt).reversed()).limit(5)
                .map(c -> snap.challenge(c.getChallengeId()).map(ch -> new ChallengeCard(ch.id(), ch.title(), ch.type(),
                        ch.difficulty(), c.isSolved(), c.getBestScore())).orElse(null))
                .filter(c -> c != null).toList();

        List<ProjectCard> projectCards = projects.findByUserId(userId).stream()
                .map(pp -> snap.project(pp.getProjectId()).map(p -> projectCard(userId, p, pp)).orElse(null))
                .filter(p -> p != null).toList();

        var weekly = challengeService.weeklyChallenge().map(c -> challengeService.list(userId, null, null, null,
                c.moduleId(), null).stream().filter(s -> s.id().equals(c.id())).findFirst().orElse(null)).orElse(null);

        SkillService.TrackSkills ts = snap.track(profile.getCareerTrack()).map(t -> skills.trackSkills(ev, t)).orElse(null);
        String nextAction;
        String nextLink;
        if (!profile.isOnboarded()) {
            nextAction = Lang.pick("Tell us where you are starting from - it takes one minute.",
                    "আপনি কোথা থেকে শুরু করছেন তা আমাদের জানান - মাত্র এক মিনিট লাগবে।");
            nextLink = "/onboarding";
        } else if (recommended != null) {
            nextAction = Lang.pick("Continue with \"" + recommended.title() + "\"",
                    "\"" + recommended.title() + "\" দিয়ে এগিয়ে যান");
            nextLink = "/learn/" + recommended.id();
        } else {
            nextAction = Lang.pick("Every written lesson of your path is complete - build a project to prove it.",
                    "আপনার পথের লেখা সব লেসন শেষ - এবার একটি প্রজেক্ট বানিয়ে তা প্রমাণ করুন।");
            nextLink = "/projects";
        }
        return new Dashboard(user.getDisplayName(), profile.getCareerTrack(),
                snap.track(profile.getCareerTrack()).map(t -> t.title()).orElse(profile.getCareerTrack()),
                profile.getExperienceLevel(), profile.isOnboarded(), gamification.stats(userId), recommended, cont,
                missions, daily, weekly, recent, projectCards, ts,
                new Counters(completed, solved, attempted, attempted == 0 ? 0 : Math.round(100f * solved / attempted),
                        sessions.totalMinutes(userId)),
                schedule.findByUserIdAndDayBetweenOrderByDayAscIdAsc(userId, today, today), nextAction, nextLink);
    }

    /**
     * Three daily missions - learn, practise, and review or debug. They are completed by outcomes (passing,
     * solving), never by visiting a page.
     */
    List<Mission> missions(CurriculumSnapshot snap, SkillService.Evidence ev, Optional<Lesson> rec,
                           List<ChallengeProgress> cps, LocalDate today, Instant dayStart) {
        List<Mission> out = new ArrayList<>();
        boolean learned = ev.lessons().values().stream()
                .anyMatch(p -> p.getCompletedAt() != null && p.getCompletedAt().isAfter(dayStart));
        out.add(new Mission("learn", "LEARN", Lang.pick("Complete one lesson", "একটি লেসন শেষ করুন"),
                rec.map(l -> Lang.pick("Pass the quiz and exercise of \"" + l.title() + "\".",
                                "\"" + l.title() + "\" লেসনের কুইজ ও এক্সারসাইজে পাস করুন।"))
                        .orElse(Lang.pick("Complete any lesson.", "যেকোনো একটি লেসন শেষ করুন।")),
                rec.map(l -> "/learn/" + l.id()).orElse("/roadmaps"), learned));

        boolean practised = cps.stream().anyMatch(c -> c.getFirstSolvedAt() != null && c.getFirstSolvedAt().isAfter(dayStart));
        Optional<Challenge> practice = suggestChallenge(snap, ev, rec, false);
        out.add(new Mission("practice", "PRACTICE", Lang.pick("Solve one challenge", "একটি চ্যালেঞ্জ সমাধান করুন"),
                practice.map(c -> Lang.pick("Try \"" + c.title() + "\" (" + c.difficulty() + ").",
                                "\"" + c.title() + "\" (" + difficultyBn(c.difficulty()) + ") চেষ্টা করুন।"))
                        .orElse(Lang.pick("Solve any challenge.", "যেকোনো একটি চ্যালেঞ্জ সমাধান করুন।")),
                practice.map(c -> "/challenges/" + c.id()).orElse("/challenges"), practised));

        if (today.getDayOfYear() % 2 == 0) {
            boolean debugged = cps.stream().anyMatch(c -> c.getFirstSolvedAt() != null && c.getFirstSolvedAt().isAfter(dayStart)
                    && snap.challenge(c.getChallengeId()).map(ch -> ChallengeTypes.DEBUG_TYPES.contains(ch.type())).orElse(false));
            Optional<Challenge> bug = suggestChallenge(snap, ev, rec, true);
            out.add(new Mission("debug", "DEBUG", Lang.pick("Fix a bug in the Debugging Lab", "ডিবাগিং ল্যাবে একটি বাগ ঠিক করুন"),
                    bug.map(c -> Lang.pick("Investigate \"" + c.title() + "\": read the error, form a hypothesis, then fix it.",
                                    "\"" + c.title() + "\" তদন্ত করুন: এররটি পড়ুন, একটি অনুমান দাঁড় করান, তারপর ঠিক করুন।"))
                            .orElse(Lang.pick("Investigate any debugging mission.", "যেকোনো একটি ডিবাগিং মিশন তদন্ত করুন।")),
                    bug.map(c -> "/challenges/" + c.id()).orElse("/debug-lab"), debugged));
        } else {
            Optional<LessonProgress> weakest = ev.lessons().values().stream()
                    .filter(p -> p.getQuizAttempts() > 0 && p.getQuizBestScore() < 100)
                    .min(Comparator.comparingInt(LessonProgress::getQuizBestScore));
            boolean reviewed = weakest.map(p -> p.getUpdatedAt().isAfter(dayStart) && p.getQuizBestScore() >= 80).orElse(false);
            out.add(new Mission("review", "REVIEW", Lang.pick("Review your weakest topic", "আপনার সবচেয়ে দুর্বল টপিকটি রিভিউ করুন"),
                    weakest.flatMap(p -> snap.lesson(p.getLessonId()))
                            .map(l -> Lang.pick("Re-read \"" + l.title() + "\" and score at least 80% on its quiz.",
                                    "\"" + l.title() + "\" আবার পড়ুন এবং এর কুইজে অন্তত ৮০% স্কোর করুন।"))
                            .orElse(Lang.pick("Re-take any lesson quiz you have not aced yet.",
                                    "যে লেসনের কুইজে এখনো পুরো নম্বর পাননি, তেমন যেকোনো একটি কুইজ আবার দিন।")),
                    weakest.map(p -> "/learn/" + p.getLessonId()).orElse("/roadmaps"), reviewed));
        }
        return out;
    }

    /** An unsolved challenge from modules the learner has studied (or the recommended lesson's module). */
    Optional<Challenge> suggestChallenge(CurriculumSnapshot snap, SkillService.Evidence ev, Optional<Lesson> rec,
                                         boolean debugOnly) {
        List<String> modules = new ArrayList<>(ev.lessons().values().stream().filter(LessonProgress::isCompleted)
                .map(p -> snap.lesson(p.getLessonId()).map(Lesson::moduleId).orElse(null)).filter(m -> m != null).toList());
        rec.ifPresent(l -> modules.add(l.moduleId()));
        return modules.stream().distinct()
                .flatMap(m -> snap.challengesOfModule(m).stream())
                .filter(c -> !ev.solved(c.id()))
                .filter(c -> !debugOnly || ChallengeTypes.DEBUG_TYPES.contains(c.type()))
                .findFirst()
                .or(() -> debugOnly ? snap.challenges().values().stream()
                        .filter(c -> ChallengeTypes.DEBUG_TYPES.contains(c.type()) && !ev.solved(c.id()))
                        .min(Comparator.comparing((Challenge c) -> CurriculumSnapshot.difficultyRank(c.difficulty()))
                                .thenComparing(Challenge::id)) : Optional.empty());
    }

    /** Bangla word for a difficulty id (easy / medium / hard); unknown ids are shown as they are. */
    public static String difficultyBn(String difficulty) {
        if (difficulty == null) {
            return "";
        }
        return switch (difficulty) {
            case "easy" -> "সহজ";
            case "medium" -> "মাঝারি";
            case "hard" -> "কঠিন";
            default -> difficulty;
        };
    }

    private static LessonCard card(CurriculumSnapshot snap, Lesson l, String reason) {
        return new LessonCard(l.id(), l.title(), l.trackId(), snap.module(l.moduleId()).map(m -> m.title()).orElse(""),
                l.minutes(), reason);
    }

    private ProjectCard projectCard(Long userId, Project p, ProjectProgress pp) {
        long done = milestones.findByUserIdAndProjectId(userId, p.id()).stream().filter(MilestoneProgress::isCompleted).count();
        return new ProjectCard(p.id(), p.title(), (int) done, p.milestones().size(), pp.getStatus());
    }
}
