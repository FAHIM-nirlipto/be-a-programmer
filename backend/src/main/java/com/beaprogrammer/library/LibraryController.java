package com.beaprogrammer.library;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.model.Curriculum.Resource;
import com.beaprogrammer.security.CurrentUser;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Resource library (cheat sheets, guides, glossary) plus full-text search across lessons, and bookmarks. */
@RestController
public class LibraryController {

    private static final Set<String> BOOKMARK_TYPES = Set.of("LESSON", "RESOURCE", "CHALLENGE", "PROJECT");

    private final CurriculumService curriculum;
    private final BookmarkRepository bookmarks;
    private final Clock clock;

    public LibraryController(CurriculumService curriculum, BookmarkRepository bookmarks, Clock clock) {
        this.curriculum = curriculum;
        this.bookmarks = bookmarks;
        this.clock = clock;
    }

    public record ResourceSummary(String id, String title, String category, List<String> tracks,
                                  List<String> languages, String summary) {
        static ResourceSummary of(Resource r) {
            return new ResourceSummary(r.id(), r.title(), r.category(), r.tracks(), r.languages(), r.summary());
        }
    }

    @GetMapping("/api/resources")
    public List<ResourceSummary> resources(@RequestParam(required = false) String q,
                                           @RequestParam(required = false) String track,
                                           @RequestParam(required = false) String language,
                                           @RequestParam(required = false) String category) {
        String needle = q == null || q.isBlank() ? null : q.toLowerCase(Locale.ROOT);
        return curriculum.get().resources().values().stream()
                .filter(r -> track == null || track.isBlank() || r.tracks().contains(track))
                .filter(r -> language == null || language.isBlank() || r.languages().contains(language))
                .filter(r -> category == null || category.isBlank() || category.equals(r.category()))
                .filter(r -> needle == null || (r.title() + " " + r.summary() + " " + r.body()).toLowerCase(Locale.ROOT).contains(needle))
                .sorted(Comparator.comparing(Resource::category).thenComparing(Resource::title))
                .map(ResourceSummary::of).toList();
    }

    @GetMapping("/api/resources/{id}")
    public Resource resource(@PathVariable String id) {
        return curriculum.get().resource(id).orElseThrow(() -> ApiException.notFound("Resource"));
    }

    /** Download as a Markdown file for offline reading. */
    @GetMapping("/api/resources/{id}/download")
    public ResponseEntity<String> download(@PathVariable String id) {
        Resource r = resource(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + r.id() + ".md\"")
                .contentType(new MediaType("text", "markdown", StandardCharsets.UTF_8))
                .body("# " + r.title() + "\n\n" + r.body());
    }

    public record SearchHit(String type, String id, String title, String context, String link) {
    }

    /** One search box for everything: lessons, challenges, resources, projects. */
    @GetMapping("/api/search")
    public List<SearchHit> search(@RequestParam String q) {
        String n = q == null ? "" : q.toLowerCase(Locale.ROOT).strip();
        if (n.length() < 2) {
            return List.of();
        }
        CurriculumSnapshot snap = curriculum.get();
        List<SearchHit> hits = new ArrayList<>();
        snap.lessons().values().stream()
                .filter(l -> (l.title() + " " + String.join(" ", l.objectives())).toLowerCase(Locale.ROOT).contains(n)
                        || l.body().toLowerCase(Locale.ROOT).contains(n))
                .sorted(Comparator.comparing(l -> l.title().toLowerCase(Locale.ROOT).contains(n) ? 0 : 1))
                .limit(15)
                .forEach(l -> hits.add(new SearchHit("LESSON", l.id(), l.title(),
                        snap.track(l.trackId()).map(t -> t.title()).orElse(""), "/learn/" + l.id())));
        snap.challenges().values().stream()
                .filter(c -> (c.title() + " " + c.objective()).toLowerCase(Locale.ROOT).contains(n)).limit(10)
                .forEach(c -> hits.add(new SearchHit("CHALLENGE", c.id(), c.title(), c.type() + " · " + c.difficulty(),
                        "/challenges/" + c.id())));
        snap.resources().values().stream()
                .filter(r -> (r.title() + " " + r.summary() + " " + r.body()).toLowerCase(Locale.ROOT).contains(n)).limit(10)
                .forEach(r -> hits.add(new SearchHit("RESOURCE", r.id(), r.title(), r.category(), "/library/" + r.id())));
        snap.projects().values().stream()
                .filter(p -> (p.title() + " " + p.summary()).toLowerCase(Locale.ROOT).contains(n)).limit(5)
                .forEach(p -> hits.add(new SearchHit("PROJECT", p.id(), p.title(), p.level(), "/projects/" + p.id())));
        return hits;
    }

    // ------------------------------------------------------------------------------------------------ bookmarks

    public record BookmarkView(Long id, String itemType, String itemId, String title, String link) {
    }

    @GetMapping("/api/bookmarks")
    public List<BookmarkView> bookmarks() {
        CurriculumSnapshot snap = curriculum.get();
        return bookmarks.findByUserIdOrderByCreatedAtDesc(CurrentUser.id()).stream().map(b -> {
            String title = switch (b.getItemType()) {
                case "LESSON" -> snap.lesson(b.getItemId()).map(l -> l.title()).orElse(null);
                case "RESOURCE" -> snap.resource(b.getItemId()).map(r -> r.title()).orElse(null);
                case "CHALLENGE" -> snap.challenge(b.getItemId()).map(c -> c.title()).orElse(null);
                default -> snap.project(b.getItemId()).map(p -> p.title()).orElse(null);
            };
            String link = switch (b.getItemType()) {
                case "LESSON" -> "/learn/";
                case "RESOURCE" -> "/library/";
                case "CHALLENGE" -> "/challenges/";
                default -> "/projects/";
            } + b.getItemId();
            return title == null ? null : new BookmarkView(b.getId(), b.getItemType(), b.getItemId(), title, link);
        }).filter(b -> b != null).toList();
    }

    public record BookmarkRequest(String itemType, String itemId) {
    }

    @PostMapping("/api/bookmarks")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Bookmark add(@RequestBody BookmarkRequest req) {
        if (req.itemType() == null || !BOOKMARK_TYPES.contains(req.itemType()) || req.itemId() == null
                || req.itemId().length() > 100) {
            throw ApiException.badRequest(com.beaprogrammer.curriculum.Lang.pick("Invalid bookmark", "বুকমার্কটি সঠিক নয়"));
        }
        Long uid = CurrentUser.id();
        return bookmarks.findByUserIdAndItemTypeAndItemId(uid, req.itemType(), req.itemId()).orElseGet(() -> {
            Bookmark b = new Bookmark();
            b.setUserId(uid);
            b.setItemType(req.itemType());
            b.setItemId(req.itemId());
            b.setCreatedAt(clock.instant());
            return bookmarks.save(b);
        });
    }

    @DeleteMapping("/api/bookmarks/{type}/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void remove(@PathVariable String type, @PathVariable String itemId) {
        bookmarks.findByUserIdAndItemTypeAndItemId(CurrentUser.id(), type, itemId).ifPresent(bookmarks::delete);
    }
}
