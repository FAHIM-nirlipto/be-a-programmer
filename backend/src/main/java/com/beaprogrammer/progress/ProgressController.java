package com.beaprogrammer.progress;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.gamification.XpEventRepository;
import com.beaprogrammer.security.CurrentUser;
import com.beaprogrammer.user.UserProfileRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
public class ProgressController {

    private final DashboardService dashboard;
    private final SkillService skills;
    private final GamificationService gamification;
    private final XpEventRepository xpEvents;
    private final UserProfileRepository profiles;
    private final CurriculumService curriculum;

    public ProgressController(DashboardService dashboard, SkillService skills, GamificationService gamification,
                              XpEventRepository xpEvents, UserProfileRepository profiles, CurriculumService curriculum) {
        this.dashboard = dashboard;
        this.skills = skills;
        this.gamification = gamification;
        this.xpEvents = xpEvents;
        this.profiles = profiles;
        this.curriculum = curriculum;
    }

    @GetMapping("/api/dashboard")
    public DashboardService.Dashboard dashboard() {
        return dashboard.build(CurrentUser.id());
    }

    /** Skill trees for the learner's tracks (or one track). */
    @GetMapping("/api/skills")
    public List<SkillService.TrackSkills> skills(@RequestParam(required = false) String track) {
        Long id = CurrentUser.id();
        SkillService.Evidence ev = skills.evidence(id);
        if (track != null && !track.isBlank()) {
            return List.of(skills.trackSkills(ev, curriculum.track(track)));
        }
        var p = profiles.findById(id).orElse(null);
        List<String> ids = new java.util.ArrayList<>();
        ids.add("fundamentals");
        if (p != null) {
            if (!ids.contains(p.getCareerTrack())) {
                ids.add(p.getCareerTrack());
            }
            p.extraTrackList().stream().filter(t -> !ids.contains(t)).forEach(ids::add);
        }
        return ids.stream().map(t -> curriculum.get().track(t).orElse(null)).filter(t -> t != null)
                .map(t -> skills.trackSkills(ev, t)).toList();
    }

    @GetMapping("/api/gamification")
    public Map<String, Object> gamification() {
        Long id = CurrentUser.id();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("stats", gamification.stats(id));
        m.put("levels", curriculum.get().gamification().levels());
        m.put("xpRules", curriculum.get().gamification().xp());
        m.put("recentXp", xpEvents.findTop20ByUserIdOrderByCreatedAtDesc(id).stream()
                .map(e -> Map.of("xp", e.getXp(), "reason", e.getReason(), "at", e.getCreatedAt().toString())).toList());
        return m;
    }
}
