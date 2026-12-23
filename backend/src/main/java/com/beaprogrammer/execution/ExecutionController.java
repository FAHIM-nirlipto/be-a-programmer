package com.beaprogrammer.execution;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.CurriculumLoader;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.execution.ExecutionModels.BatchResult;
import com.beaprogrammer.execution.ExecutionModels.Job;
import com.beaprogrammer.execution.ExecutionModels.RunResult;
import com.beaprogrammer.execution.ExecutionModels.RuntimeInfo;
import com.beaprogrammer.security.CurrentUser;
import com.beaprogrammer.security.RateLimitGuard;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.util.List;
import java.util.Map;

/** Playground and "Run" buttons. Every response comes from a real execution - nothing is simulated. */
@RestController
@RequestMapping("/api/run")
public class ExecutionController {

    private final ExecutionService execution;
    private final RateLimitGuard guard;
    private final AppProperties props;
    private final SavedSnippetRepository snippets;
    private final Clock clock;

    public ExecutionController(ExecutionService execution, RateLimitGuard guard, AppProperties props,
                               SavedSnippetRepository snippets, Clock clock) {
        this.execution = execution;
        this.guard = guard;
        this.props = props;
        this.snippets = snippets;
        this.clock = clock;
    }

    public record FileDto(String name, String content) {
    }

    public record RunRequest(@NotBlank String language, String code, List<FileDto> files,
                             @Size(max = 100_000) String stdin, String dataset, String purpose) {
    }

    public record RunResponse(String status, String stdout, String stderr, Integer exitCode, long durationMs,
                              boolean truncated, String compileOutput, String engine, boolean verified) {
    }

    @GetMapping("/runtimes")
    public Map<String, Object> runtimes() {
        Map<String, RuntimeInfo> rt = execution.runtimes();
        return Map.of("mode", execution.mode(), "runtimes", rt,
                "limits", Map.of("timeoutSeconds", props.getExecution().getRunTimeout().toSeconds(),
                        "maxOutputBytes", props.getExecution().getMaxOutputBytes()));
    }

    @PostMapping
    public RunResponse run(@Valid @RequestBody RunRequest req) {
        Long userId = CurrentUser.id();
        guard.check("run", String.valueOf(userId), props.getRateLimit().getRunsPerMinute());
        List<SourceFile> files = req.files() != null && !req.files().isEmpty()
                ? req.files().stream().map(f -> new SourceFile(f.name(), f.content() == null ? "" : f.content())).toList()
                : List.of(new SourceFile(CurriculumLoader.defaultFileName(req.language()), req.code() == null ? "" : req.code()));
        String purpose = req.purpose() != null && req.purpose().matches("PLAYGROUND|EXAMPLE") ? req.purpose() : "PLAYGROUND";
        BatchResult b = execution.execute(userId, purpose,
                new Job(req.language(), files, List.of(req.stdin() == null ? "" : req.stdin()), req.dataset(), false));
        if (b.compile() != null && !b.compile().ok()) {
            RunResult c = b.compile();
            return new RunResponse(c.status().name(), "", "", c.exitCode(), c.durationMs(), c.truncated(),
                    c.stderr() + c.stdout(), b.engine(), true);
        }
        RunResult r = b.runs().getFirst();
        return new RunResponse(r.status().name(), r.stdout(), r.stderr(), r.exitCode(), r.durationMs(), r.truncated(),
                null, b.engine(), r.status() != ExecutionModels.Status.UNAVAILABLE);
    }

    // ------------------------------------------------------------------------------------------ saved snippets

    public record SnippetRequest(@NotBlank @Size(max = 120) String title, @NotBlank String language,
                                 @NotBlank @Size(max = 200_000) String code, @Size(max = 10_000) String stdin) {
    }

    @GetMapping("/snippets")
    public List<SavedSnippet> list() {
        return snippets.findByUserIdOrderByUpdatedAtDesc(CurrentUser.id());
    }

    @PostMapping("/snippets")
    @ResponseStatus(HttpStatus.CREATED)
    public SavedSnippet create(@Valid @RequestBody SnippetRequest req) {
        if (!ExecutionService.LANGUAGES.contains(req.language())) {
            throw ApiException.badRequest(Lang.pick("Unsupported language", "এই ল্যাঙ্গুয়েজ সাপোর্ট করা হয় না"));
        }
        if (snippets.countByUserId(CurrentUser.id()) >= 200) {
            throw ApiException.badRequest(Lang.pick("You can keep up to 200 snippets. Delete some first.",
                    "আপনি সর্বোচ্চ ২০০টি স্নিপেট রাখতে পারবেন। আগে কয়েকটি মুছে ফেলুন।"));
        }
        SavedSnippet s = new SavedSnippet();
        s.setUserId(CurrentUser.id());
        s.setCreatedAt(clock.instant());
        apply(s, req);
        return snippets.save(s);
    }

    @PutMapping("/snippets/{id}")
    public SavedSnippet update(@PathVariable Long id, @Valid @RequestBody SnippetRequest req) {
        SavedSnippet s = own(id);
        apply(s, req);
        return snippets.save(s);
    }

    @DeleteMapping("/snippets/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        snippets.delete(own(id));
    }

    private SavedSnippet own(Long id) {
        return snippets.findById(id).filter(s -> s.getUserId().equals(CurrentUser.id()))
                .orElseThrow(() -> ApiException.notFound("Snippet"));
    }

    private void apply(SavedSnippet s, SnippetRequest req) {
        s.setTitle(req.title().trim());
        s.setLanguage(req.language());
        s.setCode(req.code());
        s.setStdin(req.stdin());
        s.setUpdatedAt(clock.instant());
    }
}
