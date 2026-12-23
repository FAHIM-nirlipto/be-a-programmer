package com.beaprogrammer.project;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.model.Curriculum.Milestone;
import com.beaprogrammer.curriculum.model.Curriculum.Project;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.gamification.GamificationService.Reward;
import com.beaprogrammer.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.file.Files;
import java.time.Clock;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeSet;
import java.util.stream.Collectors;

/** Project-based learning: briefs from curriculum/, self-assessed milestone checklists stored per learner. */
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private static final List<String> LEVELS = List.of("beginner", "elementary", "intermediate", "advanced", "professional");

    private final CurriculumService curriculum;
    private final ProjectProgressRepository projects;
    private final MilestoneProgressRepository milestones;
    private final GamificationService gamification;
    private final Clock clock;

    public ProjectController(CurriculumService curriculum, ProjectProgressRepository projects,
                             MilestoneProgressRepository milestones, GamificationService gamification, Clock clock) {
        this.curriculum = curriculum;
        this.projects = projects;
        this.milestones = milestones;
        this.gamification = gamification;
        this.clock = clock;
    }

    public record ProjectSummary(String id, String title, String trackId, String level, int hours, String summary,
                                 int milestoneCount, List<String> stacks, String status, int milestonesDone) {
    }

    @GetMapping
    public List<ProjectSummary> list(@RequestParam(required = false) String track) {
        Long uid = CurrentUser.id();
        Map<String, ProjectProgress> mine = projects.findByUserId(uid).stream()
                .collect(Collectors.toMap(ProjectProgress::getProjectId, p -> p, (a, b) -> a));
        return curriculum.get().projects().values().stream()
                .filter(p -> track == null || track.isBlank() || track.equals(p.trackId()))
                .sorted(Comparator.comparing((Project p) -> curriculum.get().track(p.trackId()).map(t -> t.order()).orElse(99))
                        .thenComparing(p -> LEVELS.indexOf(p.level())).thenComparing(Project::id))
                .map(p -> {
                    ProjectProgress pp = mine.get(p.id());
                    int done = pp == null ? 0 : (int) milestones.findByUserIdAndProjectId(uid, p.id()).stream()
                            .filter(MilestoneProgress::isCompleted).count();
                    return new ProjectSummary(p.id(), p.title(), p.trackId(), p.level(), p.hours(), p.summary(),
                            p.milestones().size(), p.implementations().stream().map(i -> i.stack()).toList(),
                            pp == null ? "NOT_STARTED" : pp.getStatus(), done);
                }).toList();
    }

    public record MilestoneView(String id, String title, String description, List<String> acceptance,
                                List<Integer> checked, String notes, boolean completed) {
    }

    public record ImplementationView(String stack, String path, String run, boolean availableLocally) {
    }

    public record ProjectDetail(Project project, List<ImplementationView> implementations, String status,
                                String implementation, String repoUrl, List<MilestoneView> milestones) {
    }

    @GetMapping("/{id}")
    public ProjectDetail detail(@PathVariable String id) {
        return detail(CurrentUser.id(), curriculum.project(id));
    }

    private ProjectDetail detail(Long uid, Project p) {
        ProjectProgress pp = projects.findByUserIdAndProjectId(uid, p.id()).orElse(null);
        Map<String, MilestoneProgress> mp = milestones.findByUserIdAndProjectId(uid, p.id()).stream()
                .collect(Collectors.toMap(MilestoneProgress::getMilestoneId, m -> m, (a, b) -> a));
        List<MilestoneView> ms = p.milestones().stream().map(m -> {
            MilestoneProgress x = mp.get(m.id());
            return new MilestoneView(m.id(), m.title(), m.description(), m.acceptance(),
                    x == null ? List.of() : x.checkedList(), x == null ? null : x.getNotes(), x != null && x.isCompleted());
        }).toList();
        List<ImplementationView> impls = p.implementations().stream()
                .map(i -> new ImplementationView(i.stack(), i.path(), i.run(),
                        i.path() != null && Files.isDirectory(curriculum.contentRoot().resolve(i.path())))).toList();
        return new ProjectDetail(p, impls, pp == null ? "NOT_STARTED" : pp.getStatus(),
                pp == null ? null : pp.getImplementation(), pp == null ? null : pp.getRepoUrl(), ms);
    }

    public record StartRequest(@Size(max = 80) String implementation) {
    }

    @PostMapping("/{id}/start")
    @Transactional
    public ProjectDetail start(@PathVariable String id, @RequestBody(required = false) StartRequest req) {
        Long uid = CurrentUser.id();
        Project p = curriculum.project(id);
        ProjectProgress pp = projects.findByUserIdAndProjectId(uid, id).orElseGet(() -> {
            ProjectProgress n = new ProjectProgress();
            n.setUserId(uid);
            n.setProjectId(id);
            n.setStatus("IN_PROGRESS");
            n.setStartedAt(clock.instant());
            return n;
        });
        if (req != null && req.implementation() != null) {
            pp.setImplementation(req.implementation());
        }
        projects.save(pp);
        return detail(uid, p);
    }

    public record RepoRequest(@Size(max = 300) @Pattern(regexp = "^$|^https?://\\S+$", message = "must be an http(s) URL")
                              String repoUrl) {
    }

    @PutMapping("/{id}")
    @Transactional
    public ProjectDetail setRepo(@PathVariable String id, @Valid @RequestBody RepoRequest req) {
        Long uid = CurrentUser.id();
        ProjectProgress pp = projects.findByUserIdAndProjectId(uid, id)
                .orElseThrow(() -> ApiException.badRequest(Lang.pick("Start the project first.", "আগে প্রজেক্টটি শুরু করুন।")));
        pp.setRepoUrl(req.repoUrl() == null || req.repoUrl().isBlank() ? null : req.repoUrl());
        projects.save(pp);
        return detail(uid, curriculum.project(id));
    }

    public record MilestoneRequest(List<Integer> checked, @Size(max = 4000) String notes) {
    }

    public record MilestoneResult(ProjectDetail project, Reward reward, boolean projectCompleted) {
    }

    /** Self-assessment: the milestone completes when every acceptance item is ticked. */
    @PutMapping("/{id}/milestones/{milestoneId}")
    @Transactional
    public MilestoneResult milestone(@PathVariable String id, @PathVariable String milestoneId,
                                     @RequestBody MilestoneRequest req) {
        Long uid = CurrentUser.id();
        Project p = curriculum.project(id);
        Milestone m = p.milestones().stream().filter(x -> x.id().equals(milestoneId)).findFirst()
                .orElseThrow(() -> ApiException.notFound("Milestone"));
        ProjectProgress pp = projects.findByUserIdAndProjectId(uid, id)
                .orElseThrow(() -> ApiException.badRequest(Lang.pick("Start the project first.", "আগে প্রজেক্টটি শুরু করুন।")));
        TreeSet<Integer> checked = new TreeSet<>();
        if (req.checked() != null) {
            req.checked().stream().filter(Objects::nonNull).filter(i -> i >= 0 && i < m.acceptance().size()).forEach(checked::add);
        }
        MilestoneProgress mp = milestones.findByUserIdAndProjectIdAndMilestoneId(uid, id, milestoneId).orElseGet(() -> {
            MilestoneProgress n = new MilestoneProgress();
            n.setUserId(uid);
            n.setProjectId(id);
            n.setMilestoneId(milestoneId);
            return n;
        });
        mp.setCheckedItems(checked.stream().map(String::valueOf).collect(Collectors.joining(",")));
        mp.setNotes(req.notes());
        boolean complete = checked.size() == m.acceptance().size();
        Reward reward = Reward.none();
        if (complete && !mp.isCompleted()) {
            mp.setCompleted(true);
            mp.setCompletedAt(clock.instant());
        } else if (!complete) {
            mp.setCompleted(false);
            mp.setCompletedAt(null);
        }
        mp.setUpdatedAt(clock.instant());
        milestones.saveAndFlush(mp);
        if (complete) {
            reward = gamification.reward(uid, "MILESTONE", id + ":" + milestoneId,
                    gamification.xpRule("milestoneCompleted", 40), Lang.pick("Milestone: " + m.title(), "মাইলস্টোন: " + m.title()));
        }
        long done = milestones.findByUserIdAndProjectId(uid, id).stream().filter(MilestoneProgress::isCompleted).count();
        boolean projectDone = done == p.milestones().size();
        if (projectDone && !"COMPLETED".equals(pp.getStatus())) {
            pp.setStatus("COMPLETED");
            pp.setCompletedAt(clock.instant());
            projects.saveAndFlush(pp);
            Reward r2 = gamification.reward(uid, "PROJECT", id, gamification.xpRule("projectCompleted", 200),
                    Lang.pick("Project completed: " + p.title(), "প্রজেক্ট শেষ: " + p.title()));
            reward = new Reward(reward.xp() + r2.xp(), concat(reward, r2), r2.level(), reward.levelUp() || r2.levelUp());
        } else if (!projectDone && "COMPLETED".equals(pp.getStatus())) {
            pp.setStatus("IN_PROGRESS");
            pp.setCompletedAt(null);
            projects.save(pp);
        }
        return new MilestoneResult(detail(uid, p), reward, projectDone);
    }

    private static List<GamificationService.AchievementView> concat(Reward a, Reward b) {
        return java.util.stream.Stream.concat(a.newAchievements().stream(), b.newAchievements().stream()).toList();
    }

    /** README template as a downloadable Markdown file. */
    @GetMapping("/{id}/readme")
    public ResponseEntity<String> readme(@PathVariable String id) {
        Project p = curriculum.project(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + id + "-README.md\"")
                .contentType(new MediaType("text", "markdown", java.nio.charset.StandardCharsets.UTF_8))
                .body(p.readme() == null ? "# " + p.title() + "\n" : p.readme());
    }
}
