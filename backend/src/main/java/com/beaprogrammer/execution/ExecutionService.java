package com.beaprogrammer.execution;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.execution.ExecutionModels.BatchResult;
import com.beaprogrammer.execution.ExecutionModels.Job;
import com.beaprogrammer.execution.ExecutionModels.RunResult;
import com.beaprogrammer.execution.ExecutionModels.RuntimeInfo;
import com.beaprogrammer.execution.ExecutionModels.Status;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.attribute.BasicFileAttributes;
import java.time.Clock;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

/**
 * Entry point for running learner code: validates the request, picks the configured runner, limits concurrency,
 * creates and always deletes the per-run workspace, and records an audit row (no source code) per execution.
 */
@Slf4j
@Service
public class ExecutionService {

    /** Display order for the UI. */
    public static final List<String> LANGUAGE_ORDER = List.of("java", "python", "javascript", "sql", "c", "cpp", "go", "php");
    public static final Set<String> LANGUAGES = Set.copyOf(LANGUAGE_ORDER);
    private static final Pattern FILE_NAME = Pattern.compile("^[A-Za-z_][A-Za-z0-9_\\-]{0,60}\\.(java|py|js|sql|c|h|cpp|hpp|go|php|txt|csv|json)$");
    private static final int MAX_FILES = 20;
    private static final int MAX_STDIN = 100_000;

    private final AppProperties.Execution cfg;
    private final Toolchain toolchain;
    private final LocalProcessRunner local;
    private final DockerRunner docker;
    private final CodeExecutionRepository audit;
    private final Clock clock;
    private final Semaphore slots;
    private final Path workRoot;

    public ExecutionService(AppProperties props, Toolchain toolchain, LocalProcessRunner local, DockerRunner docker,
                            CodeExecutionRepository audit, Clock clock) throws IOException {
        this.cfg = props.getExecution();
        this.toolchain = toolchain;
        this.local = local;
        this.docker = docker;
        this.audit = audit;
        this.clock = clock;
        this.slots = new Semaphore(Math.max(1, cfg.getMaxConcurrent()), true);
        this.workRoot = Files.createDirectories(cfg.getWorkDir() == null || cfg.getWorkDir().isBlank()
                ? Path.of(System.getProperty("java.io.tmpdir"), "bap-runs") : Path.of(cfg.getWorkDir()));
    }

    public String mode() {
        return cfg.getMode();
    }

    /** What can run right now, for the UI. */
    public Map<String, RuntimeInfo> runtimes() {
        Map<String, RuntimeInfo> out = new LinkedHashMap<>();
        for (String lang : LANGUAGE_ORDER) {
            out.put(lang, switch (cfg.getMode()) {
                case "disabled" -> new RuntimeInfo(lang, false, null, Lang.pick("Code execution is disabled (EXECUTION_MODE=disabled).",
                        "কোড রান করা বন্ধ রাখা আছে (EXECUTION_MODE=disabled)।"));
                case "docker" -> new RuntimeInfo(lang, true, "docker", Lang.pick("Runs in an isolated container",
                        "আলাদা করে রাখা (isolated) একটি কন্টেইনারে রান হয়"));
                default -> toolchain.infos().get(lang);
            });
        }
        return out;
    }

    public boolean canRun(String language) {
        RuntimeInfo info = runtimes().get(language);
        return info != null && info.available();
    }

    /**
     * Runs the job. Never throws for problems in the learner's code - those come back as statuses. Throws
     * {@link ApiException} only for invalid requests.
     */
    public BatchResult execute(Long userId, String purpose, Job job) {
        validate(job);
        if (!canRun(job.language())) {
            RuntimeInfo info = runtimes().get(job.language());
            return new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE,
                    info == null ? Lang.pick("Unsupported language", "এই ল্যাঙ্গুয়েজ সাপোর্ট করা হয় না") : info.detail())), cfg.getMode());
        }
        CodeRunner runner = "docker".equals(cfg.getMode()) ? docker : local;
        long start = System.nanoTime();
        boolean acquired = false;
        Path jobDir = null;
        BatchResult result;
        try {
            acquired = slots.tryAcquire(30, TimeUnit.SECONDS);
            if (!acquired) {
                return new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE,
                        Lang.pick("The code runner is busy. Please try again in a moment.",
                                "কোড রানার এখন ব্যস্ত। একটু পরে আবার চেষ্টা করুন।"))), runner.name());
            }
            jobDir = Files.createTempDirectory(workRoot, "job-");
            result = runner.execute(job, jobDir);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            result = new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE, Lang.pick("Interrupted", "কাজটি মাঝপথে থেমে গেছে"))), runner.name());
        } catch (IOException e) {
            result = new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE,
                    Lang.pick("Could not create a workspace", "ওয়ার্কস্পেস তৈরি করা যায়নি"))), runner.name());
        } finally {
            if (acquired) {
                slots.release();
            }
            deleteQuietly(jobDir);
        }
        record(userId, purpose, job.language(), result, (System.nanoTime() - start) / 1_000_000);
        return result;
    }

    private void validate(Job job) {
        if (job.language() == null || !LANGUAGES.contains(job.language())) {
            throw ApiException.badRequest(Lang.pick("Unsupported language. Use " + String.join(", ", LANGUAGE_ORDER) + ".",
                    "এই ল্যাঙ্গুয়েজ সাপোর্ট করা হয় না। এগুলোর একটি ব্যবহার করুন: " + String.join(", ", LANGUAGE_ORDER) + "।"));
        }
        if (job.files() == null || job.files().isEmpty() || job.files().size() > MAX_FILES) {
            throw ApiException.badRequest(Lang.pick("Send between 1 and " + MAX_FILES + " source files.",
                    "১ থেকে " + MAX_FILES + "টি সোর্স ফাইল পাঠান।"));
        }
        int total = 0;
        Set<String> names = new HashSet<>();
        for (SourceFile f : job.files()) {
            if (f.name() == null || !FILE_NAME.matcher(f.name()).matches() || !names.add(f.name())) {
                throw ApiException.badRequest(Lang.pick("Invalid or duplicate file name: " + f.name(),
                        "ফাইলের নামটি সঠিক নয় অথবা একই নাম দুবার এসেছে: " + f.name()));
            }
            total += f.content() == null ? 0 : f.content().getBytes(StandardCharsets.UTF_8).length;
        }
        if (total > cfg.getMaxSourceBytes()) {
            throw ApiException.badRequest(Lang.pick("Source code is too large (max " + cfg.getMaxSourceBytes() / 1000 + " KB).",
                    "সোর্স কোড অনেক বড় (সর্বোচ্চ " + cfg.getMaxSourceBytes() / 1000 + " KB)।"));
        }
        if (job.stdins().stream().anyMatch(s -> s != null && s.length() > MAX_STDIN)) {
            throw ApiException.badRequest(Lang.pick("Input is too large.", "ইনপুট অনেক বড়।"));
        }
        if (job.dataset() != null && !job.dataset().matches("^[a-z0-9_-]{1,40}$")) {
            throw ApiException.badRequest(Lang.pick("Invalid dataset name.", "ডেটাসেটের নামটি সঠিক নয়।"));
        }
    }

    private void record(Long userId, String purpose, String language, BatchResult result, long ms) {
        if (userId == null) {
            return;
        }
        RunResult last = result.compile() != null && !result.compile().ok() ? result.compile()
                : result.runs().isEmpty() ? null : result.runs().getLast();
        CodeExecution e = new CodeExecution();
        e.setUserId(userId);
        e.setLanguage(language);
        e.setPurpose(purpose);
        e.setStatus(last == null ? "NONE" : last.status().name());
        e.setExitCode(last == null ? null : last.exitCode());
        e.setDurationMs(ms);
        e.setCreatedAt(clock.instant());
        try {
            audit.save(e);
        } catch (RuntimeException ex) {
            log.warn("Could not record execution audit row: {}", ex.getMessage());
        }
    }

    private static void deleteQuietly(Path dir) {
        if (dir == null) {
            return;
        }
        try {
            Files.walkFileTree(dir, new SimpleFileVisitor<>() {
                @Override
                public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException {
                    Files.deleteIfExists(file);
                    return FileVisitResult.CONTINUE;
                }

                @Override
                public FileVisitResult postVisitDirectory(Path d, IOException exc) throws IOException {
                    Files.deleteIfExists(d);
                    return FileVisitResult.CONTINUE;
                }
            });
        } catch (IOException e) {
            log.debug("Workspace {} not fully deleted: {}", dir, e.getMessage());
        }
    }
}
