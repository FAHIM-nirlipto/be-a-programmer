package com.beaprogrammer.portfolio;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.exam.ExamService;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.planner.LearningSessionRepository;
import com.beaprogrammer.progress.SkillService;
import com.beaprogrammer.project.MilestoneProgress;
import com.beaprogrammer.project.MilestoneProgressRepository;
import com.beaprogrammer.project.ProjectProgress;
import com.beaprogrammer.project.ProjectProgressRepository;
import com.beaprogrammer.security.CurrentUser;
import com.beaprogrammer.user.User;
import com.beaprogrammer.user.UserProfile;
import com.beaprogrammer.user.UserProfileRepository;
import com.beaprogrammer.user.UserRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * The learner's portfolio and a downloadable progress report. Everything is computed from evidence (passed quizzes,
 * solved challenges, completed milestones). Platform achievements are NOT accredited qualifications - the export says so.
 */
@RestController
public class PortfolioController {

    private final CurriculumService curriculum;
    private final SkillService skills;
    private final GamificationService gamification;
    private final ProjectProgressRepository projects;
    private final MilestoneProgressRepository milestones;
    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final LearningSessionRepository sessions;
    private final ExamService exams;
    private final Clock clock;

    public PortfolioController(CurriculumService curriculum, SkillService skills, GamificationService gamification,
                               ProjectProgressRepository projects, MilestoneProgressRepository milestones,
                               UserRepository users, UserProfileRepository profiles,
                               LearningSessionRepository sessions, ExamService exams, Clock clock) {
        this.curriculum = curriculum;
        this.skills = skills;
        this.gamification = gamification;
        this.projects = projects;
        this.milestones = milestones;
        this.users = users;
        this.profiles = profiles;
        this.sessions = sessions;
        this.exams = exams;
        this.clock = clock;
    }

    public record ProjectEntry(String id, String title, String trackId, String level, String status, String repoUrl,
                               String implementation, int milestonesDone, int milestonesTotal) {
    }

    public record SkillEntry(String trackTitle, String skill, String competency, int lessonsCompleted,
                             int lessonCount, int challengesSolved, int challengeCount) {
    }

    public record Portfolio(String displayName, String username, String careerTrack, String memberSince,
                            GamificationService.Stats stats, List<SkillService.TrackSkills> tracks,
                            List<SkillEntry> demonstratedSkills, List<ProjectEntry> projects, long studyMinutes,
                            List<ExamService.AttemptSummary> exams) {
    }

    @GetMapping("/api/portfolio")
    public Portfolio portfolio() {
        return build(CurrentUser.id());
    }

    Portfolio build(Long uid) {
        CurriculumSnapshot snap = curriculum.get();
        User u = users.findById(uid).orElseThrow();
        UserProfile p = profiles.findById(uid).orElse(new UserProfile());
        SkillService.Evidence ev = skills.evidence(uid);
        List<SkillService.TrackSkills> tracks = new ArrayList<>();
        List<SkillEntry> demonstrated = new ArrayList<>();
        snap.tracks().values().forEach(t -> {
            SkillService.TrackSkills ts = skills.trackSkills(ev, t);
            if (ts.lessonsCompleted() > 0 || t.id().equals(p.getCareerTrack())) {
                tracks.add(ts);
            }
            ts.stages().forEach(s -> s.skills().stream()
                    .filter(k -> k.competency().ordinal() >= SkillService.Competency.DEVELOPING.ordinal())
                    .forEach(k -> demonstrated.add(new SkillEntry(t.title(), k.title(), k.competency().name(),
                            k.lessonsCompleted(), k.lessonCount(), k.challengesSolved(), k.challengeCount()))));
        });
        List<ProjectEntry> ps = projects.findByUserId(uid).stream()
                .map(pp -> snap.project(pp.getProjectId()).map(pr -> {
                    int done = (int) milestones.findByUserIdAndProjectId(uid, pr.id()).stream()
                            .filter(MilestoneProgress::isCompleted).count();
                    return new ProjectEntry(pr.id(), pr.title(), pr.trackId(), pr.level(), pp.getStatus(),
                            pp.getRepoUrl(), pp.getImplementation(), done, pr.milestones().size());
                }).orElse(null))
                .filter(x -> x != null).toList();
        return new Portfolio(u.getDisplayName(), u.getUsername(), p.getCareerTrack(), u.getCreatedAt().toString(),
                gamification.stats(uid), tracks, demonstrated, ps, sessions.totalMinutes(uid),
                exams.passed(uid));
    }

    /** Markdown progress report / portfolio - readable anywhere, easy to paste into a GitHub profile README. */
    @GetMapping("/api/portfolio/export")
    public ResponseEntity<String> export() {
        Portfolio pf = build(CurrentUser.id());
        StringBuilder md = new StringBuilder();
        md.append(Lang.pick("# Learning portfolio - ", "# লার্নিং পোর্টফোলিও - ")).append(pf.displayName()).append("\n\n")
                .append(Lang.pick("_Generated by Be A Programmer on " + LocalDate.now(clock) + "._\n\n",
                        "_Be A Programmer থেকে " + LocalDate.now(clock) + " তারিখে তৈরি।_\n\n"))
                .append(Lang.pick("> Achievements and levels below are platform-issued learning records based on assessments "
                        + "completed in Be A Programmer. They are **not** accredited professional qualifications.\n\n",
                        "> নিচের অ্যাচিভমেন্ট ও লেভেলগুলো Be A Programmer-এ সম্পন্ন করা মূল্যায়নের ভিত্তিতে প্ল্যাটফর্মের দেওয়া "
                        + "শেখার রেকর্ড। এগুলো কোনো স্বীকৃত পেশাগত যোগ্যতার সনদ **নয়**।\n\n"))
                .append(Lang.pick("## Summary\n\n", "## সারসংক্ষেপ\n\n"))
                .append(Lang.pick("- Level: **", "- লেভেল: **")).append(pf.stats().level().title()).append("** (").append(pf.stats().totalXp()).append(" XP)\n")
                .append(Lang.pick("- Learning streak: " + pf.stats().currentStreak() + " day(s), best " + pf.stats().bestStreak() + "\n",
                        "- শেখার স্ট্রিক: " + pf.stats().currentStreak() + " দিন, সেরা " + pf.stats().bestStreak() + "\n"))
                .append(Lang.pick("- Study time logged: " + pf.studyMinutes() / 60 + " h " + pf.studyMinutes() % 60 + " min\n\n",
                        "- রেকর্ড করা পড়ার সময়: " + pf.studyMinutes() / 60 + " ঘণ্টা " + pf.studyMinutes() % 60 + " মিনিট\n\n"))
                .append(Lang.pick("## Progress by track\n\n| Track | Lessons | Skills competent |\n|---|---|---|\n",
                        "## ট্র্যাক অনুযায়ী অগ্রগতি\n\n| ট্র্যাক | লেসন | আয়ত্ত করা স্কিল |\n|---|---|---|\n"));
        pf.tracks().forEach(t -> md.append("| ").append(t.title()).append(" | ").append(t.lessonsCompleted()).append(" / ")
                .append(t.lessonCount()).append(" | ").append(t.skillsCompetent()).append(" / ").append(t.skillsTotal()).append(" |\n"));
        md.append(Lang.pick("\n## Demonstrated skills\n\n", "\n## প্রমাণিত স্কিল\n\n"));
        if (pf.demonstratedSkills().isEmpty()) {
            md.append(Lang.pick("_None yet - skills appear here once lessons are passed and challenges solved._\n",
                    "_এখনো কিছু নেই - লেসন পাস করলে ও চ্যালেঞ্জ সমাধান করলে স্কিলগুলো এখানে দেখা যাবে।_\n"));
        } else {
            md.append(Lang.pick("| Track | Skill | Competency | Evidence |\n|---|---|---|---|\n",
                    "| ট্র্যাক | স্কিল | দক্ষতার স্তর | প্রমাণ |\n|---|---|---|---|\n"));
            pf.demonstratedSkills().forEach(s -> md.append("| ").append(s.trackTitle()).append(" | ").append(s.skill())
                    .append(" | ").append(s.competency()).append(" | ")
                    .append(Lang.pick(s.lessonsCompleted() + "/" + s.lessonCount() + " lessons, " + s.challengesSolved() + "/"
                                    + s.challengeCount() + " challenges |\n",
                            s.lessonsCompleted() + "/" + s.lessonCount() + " লেসন, " + s.challengesSolved() + "/"
                                    + s.challengeCount() + " চ্যালেঞ্জ |\n")));
        }
        if (!pf.exams().isEmpty()) {
            md.append(Lang.pick("\n## Exams passed\n\n", "\n## যেসব পরীক্ষায় পাস\n\n"));
            pf.exams().forEach(e -> md.append("- **").append(e.trackTitle()).append("**, ")
                    .append(e.stageTitle() == null ? Lang.pick("final exam", "চূড়ান্ত পরীক্ষা") : e.stageTitle())
                    .append(": ").append(e.score()).append("% (").append(e.startedAt(), 0, 10).append(")\n"));
        }
        md.append(Lang.pick("\n## Projects\n\n", "\n## প্রজেক্ট\n\n"));
        if (pf.projects().isEmpty()) {
            md.append(Lang.pick("_No projects started yet._\n", "_এখনো কোনো প্রজেক্ট শুরু করা হয়নি।_\n"));
        } else {
            pf.projects().forEach(p -> md.append("- **").append(p.title()).append("** (").append(p.level()).append(", ")
                    .append(Lang.pick(p.status().replace('_', ' ').toLowerCase() + ", " + p.milestonesDone() + "/"
                                    + p.milestonesTotal() + " milestones, self-assessed)",
                            statusBn(p.status()) + ", " + p.milestonesDone() + "/"
                                    + p.milestonesTotal() + " মাইলস্টোন, নিজের মূল্যায়নে)"))
                    .append(p.repoUrl() == null ? "" : " - " + p.repoUrl()).append('\n'));
        }
        md.append(Lang.pick("\n## Achievements\n\n", "\n## অ্যাচিভমেন্ট\n\n"));
        pf.stats().achievements().stream().filter(GamificationService.AchievementView::earned)
                .forEach(a -> md.append("- ").append(a.title()).append(" - ").append(a.description()).append('\n'));
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"be-a-programmer-portfolio.md\"")
                .contentType(new MediaType("text", "markdown", StandardCharsets.UTF_8))
                .body(md.toString());
    }

    private static String statusBn(String status) {
        return switch (status) {
            case "COMPLETED" -> "সম্পন্ন";
            case "IN_PROGRESS" -> "চলমান";
            default -> status.replace('_', ' ').toLowerCase();
        };
    }
}
