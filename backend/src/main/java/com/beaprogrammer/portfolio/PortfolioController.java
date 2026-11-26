package com.beaprogrammer.portfolio;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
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
    private final Clock clock;

    public PortfolioController(CurriculumService curriculum, SkillService skills, GamificationService gamification,
                               ProjectProgressRepository projects, MilestoneProgressRepository milestones,
                               UserRepository users, UserProfileRepository profiles,
                               LearningSessionRepository sessions, Clock clock) {
        this.curriculum = curriculum;
        this.skills = skills;
        this.gamification = gamification;
        this.projects = projects;
        this.milestones = milestones;
        this.users = users;
        this.profiles = profiles;
        this.sessions = sessions;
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
                            List<SkillEntry> demonstratedSkills, List<ProjectEntry> projects, long studyMinutes) {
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
                gamification.stats(uid), tracks, demonstrated, ps, sessions.totalMinutes(uid));
    }

    /** Markdown progress report / portfolio - readable anywhere, easy to paste into a GitHub profile README. */
    @GetMapping("/api/portfolio/export")
    public ResponseEntity<String> export() {
        Portfolio pf = build(CurrentUser.id());
        StringBuilder md = new StringBuilder();
        md.append("# Learning portfolio - ").append(pf.displayName()).append("\n\n")
                .append("_Generated by Be A Programmer on ").append(LocalDate.now(clock)).append("._\n\n")
                .append("> Achievements and levels below are platform-issued learning records based on assessments ")
                .append("completed in Be A Programmer. They are **not** accredited professional qualifications.\n\n")
                .append("## Summary\n\n")
                .append("- Level: **").append(pf.stats().level().title()).append("** (").append(pf.stats().totalXp()).append(" XP)\n")
                .append("- Learning streak: ").append(pf.stats().currentStreak()).append(" day(s), best ")
                .append(pf.stats().bestStreak()).append("\n")
                .append("- Study time logged: ").append(pf.studyMinutes() / 60).append(" h ").append(pf.studyMinutes() % 60).append(" min\n\n")
                .append("## Progress by track\n\n| Track | Lessons | Skills competent |\n|---|---|---|\n");
        pf.tracks().forEach(t -> md.append("| ").append(t.title()).append(" | ").append(t.lessonsCompleted()).append(" / ")
                .append(t.lessonCount()).append(" | ").append(t.skillsCompetent()).append(" / ").append(t.skillsTotal()).append(" |\n"));
        md.append("\n## Demonstrated skills\n\n");
        if (pf.demonstratedSkills().isEmpty()) {
            md.append("_None yet - skills appear here once lessons are passed and challenges solved._\n");
        } else {
            md.append("| Track | Skill | Competency | Evidence |\n|---|---|---|---|\n");
            pf.demonstratedSkills().forEach(s -> md.append("| ").append(s.trackTitle()).append(" | ").append(s.skill())
                    .append(" | ").append(s.competency()).append(" | ").append(s.lessonsCompleted()).append('/')
                    .append(s.lessonCount()).append(" lessons, ").append(s.challengesSolved()).append('/')
                    .append(s.challengeCount()).append(" challenges |\n"));
        }
        md.append("\n## Projects\n\n");
        if (pf.projects().isEmpty()) {
            md.append("_No projects started yet._\n");
        } else {
            pf.projects().forEach(p -> md.append("- **").append(p.title()).append("** (").append(p.level()).append(", ")
                    .append(p.status().replace('_', ' ').toLowerCase()).append(", ").append(p.milestonesDone()).append('/')
                    .append(p.milestonesTotal()).append(" milestones, self-assessed)")
                    .append(p.repoUrl() == null ? "" : " - " + p.repoUrl()).append('\n'));
        }
        md.append("\n## Achievements\n\n");
        pf.stats().achievements().stream().filter(GamificationService.AchievementView::earned)
                .forEach(a -> md.append("- ").append(a.title()).append(" - ").append(a.description()).append('\n'));
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"be-a-programmer-portfolio.md\"")
                .contentType(new MediaType("text", "markdown", StandardCharsets.UTF_8))
                .body(md.toString());
    }
}
