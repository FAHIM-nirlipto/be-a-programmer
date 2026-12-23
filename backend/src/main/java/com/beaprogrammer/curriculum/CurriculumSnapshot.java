package com.beaprogrammer.curriculum;

import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Gamification;
import com.beaprogrammer.curriculum.model.Curriculum.InterviewBank;
import com.beaprogrammer.curriculum.model.Curriculum.Issue;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Level;
import com.beaprogrammer.curriculum.model.Curriculum.Module;
import com.beaprogrammer.curriculum.model.Curriculum.Project;
import com.beaprogrammer.curriculum.model.Curriculum.Resource;
import com.beaprogrammer.curriculum.model.Curriculum.Track;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** One consistent, immutable view of the curriculum plus pre-computed indexes. Swapped atomically on reload. */
public final class CurriculumSnapshot {

    private final Map<String, Track> tracks;
    private final Map<String, Module> modules;
    private final Map<String, Lesson> lessons;
    private final Map<String, Challenge> challenges;
    private final Map<String, Project> projects;
    private final Map<String, InterviewBank> interviews;
    private final Map<String, Resource> resources;
    private final Gamification gamification;
    private final List<Issue> issues;

    private final Map<String, List<Lesson>> lessonsByModule = new LinkedHashMap<>();
    private final Map<String, List<Challenge>> challengesByModule = new LinkedHashMap<>();
    /** Track id -> lessons in learning order (stage, module, lesson order). */
    private final Map<String, List<Lesson>> lessonsByTrack = new LinkedHashMap<>();

    CurriculumSnapshot(Map<String, Track> tracks, Map<String, Module> modules, Map<String, Lesson> lessons,
                       Map<String, Challenge> challenges, Map<String, Project> projects,
                       Map<String, InterviewBank> interviews, Map<String, Resource> resources,
                       Gamification gamification, List<Issue> issues) {
        this.tracks = sortTracks(tracks);
        this.modules = Map.copyOf(modules);
        this.lessons = Map.copyOf(lessons);
        this.challenges = Map.copyOf(challenges);
        this.projects = Map.copyOf(projects);
        this.interviews = Map.copyOf(interviews);
        this.resources = Map.copyOf(resources);
        this.gamification = gamification;
        this.issues = issues;
        lessons.values().stream()
                .sorted(Comparator.comparingInt(Lesson::order).thenComparing(Lesson::id))
                .forEach(l -> lessonsByModule.computeIfAbsent(l.moduleId(), k -> new ArrayList<>()).add(l));
        challenges.values().stream()
                .sorted(Comparator.comparing((Challenge c) -> difficultyRank(c.difficulty())).thenComparing(Challenge::id))
                .forEach(c -> challengesByModule.computeIfAbsent(c.moduleId(), k -> new ArrayList<>()).add(c));
        for (Track t : this.tracks.values()) {
            List<Lesson> ordered = new ArrayList<>();
            t.stages().forEach(s -> s.modules().forEach(m -> ordered.addAll(lessonsByModule.getOrDefault(m.id(), List.of()))));
            lessonsByTrack.put(t.id(), List.copyOf(ordered));
        }
    }

    /** The same content with more issues attached (problems found while loading translations). */
    CurriculumSnapshot withExtraIssues(List<Issue> extra) {
        if (extra.isEmpty()) {
            return this;
        }
        List<Issue> all = new ArrayList<>(issues);
        all.addAll(extra);
        return new CurriculumSnapshot(tracks, modules, lessons, challenges, projects, interviews, resources,
                gamification, List.copyOf(all));
    }

    static CurriculumSnapshot empty(List<Issue> issues) {
        return new CurriculumSnapshot(Map.of(), Map.of(), Map.of(), Map.of(), Map.of(), Map.of(), Map.of(),
                new Gamification(List.of(new Level(1, "Curious Beginner", 0)), List.of(), Map.of()), List.copyOf(issues));
    }

    private static Map<String, Track> sortTracks(Map<String, Track> in) {
        Map<String, Track> out = new LinkedHashMap<>();
        in.values().stream().sorted(Comparator.comparingInt(Track::order)).forEach(t -> out.put(t.id(), t));
        return out;
    }

    public static int difficultyRank(String d) {
        return switch (d == null ? "" : d) {
            case "easy", "beginner" -> 0;
            case "medium", "intermediate" -> 1;
            default -> 2;
        };
    }

    public Map<String, Track> tracks() {
        return tracks;
    }

    public Optional<Track> track(String id) {
        return Optional.ofNullable(tracks.get(id));
    }

    public Optional<Module> module(String id) {
        return Optional.ofNullable(modules.get(id));
    }

    public Map<String, Module> modules() {
        return modules;
    }

    public Optional<Lesson> lesson(String id) {
        return Optional.ofNullable(lessons.get(id));
    }

    public Map<String, Lesson> lessons() {
        return lessons;
    }

    public Optional<Challenge> challenge(String id) {
        return Optional.ofNullable(challenges.get(id));
    }

    public Map<String, Challenge> challenges() {
        return challenges;
    }

    public Optional<Project> project(String id) {
        return Optional.ofNullable(projects.get(id));
    }

    public Map<String, Project> projects() {
        return projects;
    }

    public Optional<InterviewBank> interview(String id) {
        return Optional.ofNullable(interviews.get(id));
    }

    public Map<String, InterviewBank> interviews() {
        return interviews;
    }

    public Optional<Resource> resource(String id) {
        return Optional.ofNullable(resources.get(id));
    }

    public Map<String, Resource> resources() {
        return resources;
    }

    public Gamification gamification() {
        return gamification;
    }

    public List<Issue> issues() {
        return issues;
    }

    public List<Lesson> lessonsOfModule(String moduleId) {
        return lessonsByModule.getOrDefault(moduleId, List.of());
    }

    public List<Challenge> challengesOfModule(String moduleId) {
        return challengesByModule.getOrDefault(moduleId, List.of());
    }

    public List<Lesson> lessonsOfTrack(String trackId) {
        return lessonsByTrack.getOrDefault(trackId, List.of());
    }

    public List<Module> modulesOfTrack(String trackId) {
        Track t = tracks.get(trackId);
        if (t == null) {
            return List.of();
        }
        List<Module> out = new ArrayList<>();
        t.stages().forEach(s -> out.addAll(s.modules()));
        return out;
    }

    /** The lesson after {@code lessonId} in its track's learning order, if any. */
    public Optional<Lesson> nextLesson(String lessonId) {
        Lesson l = lessons.get(lessonId);
        if (l == null) {
            return Optional.empty();
        }
        List<Lesson> ordered = lessonsOfTrack(l.trackId());
        int i = ordered.indexOf(l);
        return i >= 0 && i + 1 < ordered.size() ? Optional.of(ordered.get(i + 1)) : Optional.empty();
    }

    public Optional<Lesson> previousLesson(String lessonId) {
        Lesson l = lessons.get(lessonId);
        if (l == null) {
            return Optional.empty();
        }
        List<Lesson> ordered = lessonsOfTrack(l.trackId());
        int i = ordered.indexOf(l);
        return i > 0 ? Optional.of(ordered.get(i - 1)) : Optional.empty();
    }
}
