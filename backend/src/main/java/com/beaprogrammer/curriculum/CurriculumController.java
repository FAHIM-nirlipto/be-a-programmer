package com.beaprogrammer.curriculum;

import com.beaprogrammer.curriculum.model.Curriculum.Module;
import com.beaprogrammer.curriculum.model.Curriculum.Track;
import com.beaprogrammer.progress.SkillService;
import com.beaprogrammer.security.CurrentUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Career roadmaps and the honest content-coverage report. */
@RestController
public class CurriculumController {

    private final CurriculumService curriculum;
    private final SkillService skills;

    public CurriculumController(CurriculumService curriculum, SkillService skills) {
        this.curriculum = curriculum;
        this.skills = skills;
    }

    public record TrackSummary(String id, String title, String tagline, String icon, String color, String description,
                               List<String> prerequisites, List<String> languages, int estimatedHours, int moduleCount,
                               int modulesWithContent, int lessonCount, int challengeCount, int projectCount,
                               int coveragePercent, Integer progressPercent) {
    }

    @GetMapping("/api/tracks")
    public List<TrackSummary> tracks() {
        CurriculumSnapshot snap = curriculum.get();
        SkillService.Evidence ev = CurrentUser.get().map(u -> skills.evidence(u.id())).orElse(null);
        List<TrackSummary> out = new ArrayList<>();
        for (Track t : snap.tracks().values()) {
            List<Module> mods = snap.modulesOfTrack(t.id());
            int withContent = (int) mods.stream().filter(m -> !snap.lessonsOfModule(m.id()).isEmpty()).count();
            int lessons = snap.lessonsOfTrack(t.id()).size();
            int challenges = (int) snap.challenges().values().stream().filter(c -> c.trackId().equals(t.id())).count();
            int projects = (int) snap.projects().values().stream().filter(p -> p.trackId().equals(t.id())).count();
            Integer progress = null;
            if (ev != null && lessons > 0) {
                long done = snap.lessonsOfTrack(t.id()).stream().filter(l -> ev.completed(l.id())).count();
                progress = Math.round(100f * done / lessons);
            }
            out.add(new TrackSummary(t.id(), t.title(), t.tagline(), t.icon(), t.color(), t.description(),
                    t.prerequisites(), t.languages(), t.estimatedHours(), mods.size(), withContent, lessons, challenges,
                    projects, mods.isEmpty() ? 0 : Math.round(100f * withContent / mods.size()), progress));
        }
        return out;
    }

    public record ProjectRef(String id, String title, String level, int hours) {
    }

    public record TrackDetail(TrackSummary summary, List<String> outcomes, List<String> readiness,
                              List<String> portfolio, String interview, SkillService.TrackSkills skills,
                              List<ProjectRef> projects, String nextLessonId) {
    }

    @GetMapping("/api/tracks/{id}")
    public TrackDetail track(@PathVariable String id) {
        Track t = curriculum.track(id);
        TrackSummary summary = tracks().stream().filter(s -> s.id().equals(id)).findFirst().orElseThrow();
        SkillService.Evidence ev = skills.evidence(CurrentUser.id());
        List<ProjectRef> projects = curriculum.get().projects().values().stream().filter(p -> p.trackId().equals(id))
                .sorted((a, b) -> Integer.compare(levelRank(a.level()), levelRank(b.level())))
                .map(p -> new ProjectRef(p.id(), p.title(), p.level(), p.hours())).toList();
        return new TrackDetail(summary, t.outcomes(), t.readiness(), t.portfolio(), t.interview(),
                skills.trackSkills(ev, t), projects, skills.nextLessonInTrack(ev, id).map(l -> l.id()).orElse(null));
    }

    static int levelRank(String level) {
        return List.of("beginner", "elementary", "intermediate", "advanced", "professional").indexOf(level);
    }

    public record ModuleCoverage(String id, String title, String stage, int lessons, int challenges, String status) {
    }

    public record TrackCoverage(String id, String title, int modules, int complete, int planned, int lessons,
                                int challenges, int projects, List<ModuleCoverage> moduleDetails) {
    }

    public record Coverage(List<TrackCoverage> tracks, int totalLessons, int totalChallenges, int totalProjects,
                           int totalResources, int interviewQuestions, int translatedLessons, int issues) {
    }

    /** Computed from the files - the single source of truth for "what is finished". Public. */
    @GetMapping("/api/curriculum/coverage")
    public Coverage coverage() {
        CurriculumSnapshot snap = curriculum.get();
        List<TrackCoverage> out = new ArrayList<>();
        for (Track t : snap.tracks().values()) {
            List<ModuleCoverage> mods = new ArrayList<>();
            t.stages().forEach(s -> s.modules().forEach(m -> {
                int l = snap.lessonsOfModule(m.id()).size();
                int c = snap.challengesOfModule(m.id()).size();
                mods.add(new ModuleCoverage(m.id(), m.title(), s.title(), l, c,
                        l == 0 ? "PLANNED" : c == 0 ? "LESSONS_ONLY" : "COMPLETE"));
            }));
            out.add(new TrackCoverage(t.id(), t.title(), mods.size(),
                    (int) mods.stream().filter(m -> !"PLANNED".equals(m.status())).count(),
                    (int) mods.stream().filter(m -> "PLANNED".equals(m.status())).count(),
                    snap.lessonsOfTrack(t.id()).size(),
                    (int) snap.challenges().values().stream().filter(c -> c.trackId().equals(t.id())).count(),
                    (int) snap.projects().values().stream().filter(p -> p.trackId().equals(t.id())).count(), mods));
        }
        int questions = snap.interviews().values().stream().mapToInt(b -> b.questions().size()).sum();
        int translated = (int) snap.lessons().values().stream().filter(l -> !l.translations().isEmpty()).count();
        return new Coverage(out, snap.lessons().size(), snap.challenges().size(), snap.projects().size(),
                snap.resources().size(), questions, translated, snap.issues().size());
    }

    /** Small public status used by the landing page and Settings. */
    @GetMapping("/api/system/status")
    public Map<String, Object> status() {
        CurriculumSnapshot snap = curriculum.get();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("tracks", snap.tracks().size());
        m.put("lessons", snap.lessons().size());
        m.put("challenges", snap.challenges().size());
        m.put("projects", snap.projects().size());
        return m;
    }
}
