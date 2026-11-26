package com.beaprogrammer.curriculum;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Project;
import com.beaprogrammer.curriculum.model.Curriculum.Track;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.nio.file.Path;
import java.util.concurrent.atomic.AtomicReference;

/** Owns the current {@link CurriculumSnapshot}. Content is read from files at startup and on demand (Admin → Reload). */
@Slf4j
@Service
public class CurriculumService {

    private final Path contentRoot;
    private final AtomicReference<CurriculumSnapshot> current = new AtomicReference<>();

    public CurriculumService(AppProperties props) {
        this.contentRoot = Path.of(props.getContentRoot()).toAbsolutePath().normalize();
        reload();
    }

    public synchronized CurriculumSnapshot reload() {
        long start = System.nanoTime();
        CurriculumSnapshot snap = new CurriculumLoader(contentRoot.resolve("curriculum")).load();
        current.set(snap);
        log.info("Curriculum loaded from {}: {} tracks, {} lessons, {} challenges, {} projects, {} resources, {} issue(s) in {} ms",
                contentRoot, snap.tracks().size(), snap.lessons().size(), snap.challenges().size(),
                snap.projects().size(), snap.resources().size(), snap.issues().size(),
                (System.nanoTime() - start) / 1_000_000);
        snap.issues().stream().limit(20).forEach(i -> log.warn("Curriculum issue {}: {}", i.path(), i.message()));
        return snap;
    }

    public CurriculumSnapshot get() {
        return current.get();
    }

    public Path contentRoot() {
        return contentRoot;
    }

    public Path datasetsDir() {
        return contentRoot.resolve("datasets").resolve("sql");
    }

    public Path runnersDir() {
        return contentRoot.resolve("execution-engine").resolve("runners");
    }

    public Track track(String id) {
        return get().track(id).orElseThrow(() -> ApiException.notFound("Track"));
    }

    public Lesson lesson(String id) {
        return get().lesson(id).orElseThrow(() -> ApiException.notFound("Lesson"));
    }

    public Challenge challenge(String id) {
        return get().challenge(id).orElseThrow(() -> ApiException.notFound("Challenge"));
    }

    public Project project(String id) {
        return get().project(id).orElseThrow(() -> ApiException.notFound("Project"));
    }
}
