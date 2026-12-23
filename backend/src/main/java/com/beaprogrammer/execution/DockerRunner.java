package com.beaprogrammer.execution;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.execution.ExecutionModels.BatchResult;
import com.beaprogrammer.execution.ExecutionModels.Job;
import com.beaprogrammer.execution.ExecutionModels.RunResult;
import com.beaprogrammer.execution.ExecutionModels.Status;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Docker mode: each compile/run is a throw-away container with no network, a read-only root filesystem, a small
 * tmpfs, dropped capabilities, no-new-privileges, an unprivileged user and memory/CPU/PID limits. Only the per-run
 * temporary workspace is mounted - never a host directory with anything else in it.
 */
@Component
public class DockerRunner implements CodeRunner {

    private final AppProperties.Execution cfg;
    private final AppProperties.Docker docker;
    private final CurriculumService curriculum;

    public DockerRunner(AppProperties props, CurriculumService curriculum) {
        this.cfg = props.getExecution();
        this.docker = props.getExecution().getDocker();
        this.curriculum = curriculum;
    }

    @Override
    public String name() {
        return "docker";
    }

    @Override
    public boolean supports(String language) {
        return ExecutionService.LANGUAGES.contains(language);
    }

    @Override
    public BatchResult execute(Job job, Path jobDir) {
        try {
            Path ws = Files.createDirectories(jobDir.resolve("ws"));
            openPermissions(ws);
            for (SourceFile f : job.files()) {
                Files.writeString(ws.resolve(f.name()), f.content(), StandardCharsets.UTF_8);
            }
            return switch (job.language()) {
                case "java" -> {
                    String sources = String.join(" ", job.files().stream().map(SourceFile::name)
                            .filter(n -> n.endsWith(".java")).toList());
                    RunResult compiled = container(docker.getJavaImage(), ws,
                            "javac -proc:none -encoding UTF-8 -d . " + sources, "", cfg.getCompileTimeout());
                    if (!compiled.ok()) {
                        yield new BatchResult(new RunResult(compiled.status() == Status.RUNTIME_ERROR ? Status.COMPILE_ERROR
                                : compiled.status(), compiled.stdout(), compiled.stderr(), compiled.exitCode(),
                                compiled.durationMs(), compiled.truncated()), List.of(), name());
                    }
                    String cmd = "java -Xmx" + cfg.getJavaMaxHeapMb() + "m -XX:+UseSerialGC -cp . "
                            + LocalProcessRunner.mainClass(job.files());
                    yield new BatchResult(compiled, runAll(docker.getJavaImage(), ws, cmd, job), name());
                }
                case "python" -> new BatchResult(null, runAll(docker.getPythonImage(), ws, "python -B main.py", job), name());
                case "javascript" -> new BatchResult(null, runAll(docker.getNodeImage(), ws, "node main.js", job), name());
                case "sql" -> {
                    Files.copy(curriculum.runnersDir().resolve("sql_runner.py"), ws.resolve("sql_runner.py"));
                    String ds = "-";
                    if (job.dataset() != null && !job.dataset().isBlank()) {
                        Files.copy(curriculum.datasetsDir().resolve(job.dataset() + ".sql"), ws.resolve("dataset.sql"));
                        ds = "dataset.sql";
                    }
                    String cmd = "python -I -B sql_runner.py " + ds + " " + job.files().getFirst().name()
                            + (job.sqlJson() ? " --json" : "");
                    yield new BatchResult(null, runAll(docker.getPythonImage(), ws, cmd, job), name());
                }
                case "c", "cpp" -> {
                    boolean cpp = "cpp".equals(job.language());
                    String sources = String.join(" ", job.files().stream().map(SourceFile::name)
                            .filter(n -> n.endsWith(cpp ? ".cpp" : ".c")).toList());
                    yield compileThenRun(docker.getCImage(), ws, (cpp ? "g++ -std=c++20" : "gcc -std=c17") + " -O1 -o main "
                            + sources + " -lm", "./main", job, List.of());
                }
                case "go" -> {
                    String sources = String.join(" ", job.files().stream().map(SourceFile::name)
                            .filter(n -> n.endsWith(".go")).toList());
                    // build cache inside the workspace: the 32 MB /tmp is too small for the standard library
                    yield compileThenRun(docker.getGoImage(), ws, "go build -o main " + sources, "./main", job,
                            List.of("GOCACHE=/workspace/.gocache", "GOPATH=/workspace/.gopath", "GOTOOLCHAIN=local",
                                    "GOPROXY=off", "CGO_ENABLED=0"));
                }
                case "php" -> new BatchResult(null, runAll(docker.getPhpImage(), ws, "php -d display_errors=stderr main.php", job), name());
                default -> new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE,
                        Lang.pick("Unsupported language", "এই ল্যাঙ্গুয়েজ সাপোর্ট করা হয় না"))), name());            };
        } catch (IOException e) {
            return new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE,
                    Lang.pick("Could not prepare the workspace", "ওয়ার্কস্পেস প্রস্তুত করা যায়নি"))), name());
        }
    }

    private BatchResult compileThenRun(String image, Path ws, String compileCmd, String runCmd, Job job, List<String> env) {
        RunResult compiled = container(image, ws, compileCmd, "", cfg.getCompileTimeout(),
                Math.max(docker.getMemoryMb(), docker.getCompileMemoryMb()), Math.max(docker.getPidsLimit(), docker.getCompilePidsLimit()), env);
        if (!compiled.ok()) {
            return new BatchResult(new RunResult(compiled.status() == Status.RUNTIME_ERROR ? Status.COMPILE_ERROR : compiled.status(),
                    compiled.stdout(), compiled.stderr(), compiled.exitCode(), compiled.durationMs(), compiled.truncated()), List.of(), name());
        }
        List<RunResult> runs = new ArrayList<>();
        for (String stdin : job.stdins()) {
            runs.add(container(image, ws, runCmd, stdin, cfg.getRunTimeout(), docker.getMemoryMb(), docker.getPidsLimit(), env));
        }
        return new BatchResult(compiled, runs, name());
    }

    private List<RunResult> runAll(String image, Path ws, String cmd, Job job) {        List<RunResult> out = new ArrayList<>();
        for (String stdin : job.stdins()) {
            out.add(container(image, ws, cmd, stdin, cfg.getRunTimeout()));
        }
        return out;
    }

    private RunResult container(String image, Path ws, String shellCommand, String stdin, Duration timeout) {
        return container(image, ws, shellCommand, stdin, timeout, docker.getMemoryMb(), docker.getPidsLimit(), List.of());
    }

    private RunResult container(String image, Path ws, String shellCommand, String stdin, Duration timeout,
                                int memoryMb, int pidsLimit, List<String> env) {
        String containerName = "bap-run-" + java.util.UUID.randomUUID();
        List<String> cmd = new ArrayList<>(List.of(docker.getCommand(), "run", "--rm", "-i", "--name", containerName,
                "--network", "none",
                "--memory", memoryMb + "m", "--memory-swap", memoryMb + "m",
                "--cpus", String.valueOf(docker.getCpus()),
                "--pids-limit", String.valueOf(pidsLimit),
                "--read-only", "--tmpfs", "/tmp:rw,size=32m",
                "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
                "--user", "65534:65534",
                "-e", "HOME=/tmp", "-e", "JAVA_TOOL_OPTIONS=-Xshare:off"));
        for (String e : env) {
            cmd.add("-e");
            cmd.add(e);
        }
        cmd.addAll(List.of("-v", ws.toAbsolutePath() + ":/workspace", "-w", "/workspace", image, "sh", "-c", shellCommand));
        // Container start-up costs time; allow a few extra seconds on top of the program's own limit.
        RunResult r = ProcessExecutor.run(cmd, ws, Map.of("PATH", System.getenv().getOrDefault("PATH", "")), stdin,
                timeout.plusSeconds(5), cfg.getMaxOutputBytes());
        if (r.status() == Status.TIMEOUT || r.status() == Status.OUTPUT_LIMIT) {
            // Killing the docker CLI does not stop the container itself.
            ProcessExecutor.run(List.of(docker.getCommand(), "kill", containerName), ws,
                    Map.of("PATH", System.getenv().getOrDefault("PATH", "")), "", Duration.ofSeconds(10), 4096);
        }
        return r;
    }

    private static void openPermissions(Path ws) {
        try {
            Files.setPosixFilePermissions(ws, PosixFilePermissions.fromString("rwxrwxrwx"));
        } catch (UnsupportedOperationException | IOException ignored) {
            // Windows / Docker Desktop: permissions are handled by the file sharing layer
        }
    }
}
