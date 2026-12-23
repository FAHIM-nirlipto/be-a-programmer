package com.beaprogrammer.curriculum;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Issue;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Project;
import com.beaprogrammer.curriculum.model.Curriculum.Track;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

/** Owns the current {@link CurriculumSnapshot}. Content is read from files at startup and on demand (Admin → Reload). */
@Slf4j
@Service
public class CurriculumService {

    private final Path contentRoot;
    /** language -> snapshot; always holds "en", plus one translated view per language in {@link Lang#TRANSLATIONS}. */
    private final AtomicReference<Map<String, CurriculumSnapshot>> current = new AtomicReference<>(Map.of());

    public CurriculumService(AppProperties props) {
        this.contentRoot = Path.of(props.getContentRoot()).toAbsolutePath().normalize();
        reload();
    }

    public synchronized CurriculumSnapshot reload() {
        long start = System.nanoTime();
        Path dir = contentRoot.resolve("curriculum");
        CurriculumSnapshot english = new CurriculumLoader(dir).load();
        Map<String, CurriculumSnapshot> all = new HashMap<>();
        List<Issue> translationIssues = new ArrayList<>();
        for (String lang : Lang.TRANSLATIONS) {
            CurriculumSnapshot translated = new CurriculumLoader(dir, lang).load();
            all.put(lang, translated);
            // the translated view re-reads the English files; only problems of the overlays themselves are new
            translated.issues().stream().filter(i -> !english.issues().contains(i))
                    .forEach(i -> translationIssues.add(new Issue(i.path(), "[" + lang + "] " + i.message())));
        }
        CurriculumSnapshot snap = english.withExtraIssues(translationIssues);
        all.put(Lang.DEFAULT, snap);
        current.set(Map.copyOf(all));
        log.info("Curriculum loaded from {}: {} tracks, {} lessons, {} challenges, {} projects, {} resources, {} issue(s) in {} ms",
                contentRoot, snap.tracks().size(), snap.lessons().size(), snap.challenges().size(),
                snap.projects().size(), snap.resources().size(), snap.issues().size(),
                (System.nanoTime() - start) / 1_000_000);
        snap.issues().stream().limit(20).forEach(i -> log.warn("Curriculum issue {}: {}", i.path(), i.message()));
        return snap;
    }

    /** The curriculum in the language of the current request (English outside a request). */
    public CurriculumSnapshot get() {
        return get(Lang.current());
    }

    /** The curriculum in the given language; unknown languages get English. */
    public CurriculumSnapshot get(String lang) {
        Map<String, CurriculumSnapshot> all = current.get();
        CurriculumSnapshot s = all.get(Lang.normalize(lang));
        return s != null ? s : all.get(Lang.DEFAULT);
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
