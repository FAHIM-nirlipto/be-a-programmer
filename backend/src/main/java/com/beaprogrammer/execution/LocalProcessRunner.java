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
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Local mode: every compile and every run is a separate, short-lived OS process in a private temporary workspace
 * with a scrubbed environment, a wall-clock timeout, an output cap and language-level guards:
 * <ul>
 *   <li>Java: {@code -Xmx}, single compiler thread, no annotation processing, and (JDK 21-23) a Security Manager
 *       policy that only allows file access inside the workspace and no sockets or processes.</li>
 *   <li>Python: isolated mode ({@code -I}) plus an audit-hook sandbox (no network, processes, ctypes, or file
 *       writes outside the workspace) - see execution-engine/runners/python_sandbox.py.</li>
 *   <li>JavaScript: Node's permission model ({@code --permission}) limits file reads/writes to the workspace and
 *       forbids child processes and workers.</li>
 *   <li>SQL: in-memory SQLite with ATTACH disabled.</li>
 *   <li>PHP: no php.ini, open_basedir = workspace, process/socket functions disabled.</li>
 *   <li>C, C++, Go: native binaries with timeout/output limits only - offered locally just with allow-native-local.</li>
 * </ul>
 * This is appropriate for one learner on their own computer. For shared hosting use {@link DockerRunner}.
 */
@Component
public class LocalProcessRunner implements CodeRunner {

    private static final Pattern MAIN = Pattern.compile("static\\s+(?:public\\s+)?void\\s+main\\s*\\(");
    private static final Pattern PACKAGE = Pattern.compile("^\\s*package\\s+([\\w.]+)\\s*;", Pattern.MULTILINE);

    private final Toolchain tools;
    private final AppProperties.Execution cfg;
    private final CurriculumService curriculum;

    public LocalProcessRunner(Toolchain tools, AppProperties props, CurriculumService curriculum) {
        this.tools = tools;
        this.cfg = props.getExecution();
        this.curriculum = curriculum;
    }

    @Override
    public String name() {
        return "local";
    }

    @Override
    public boolean supports(String language) {
        return tools.available(language);
    }

    @Override
    public BatchResult execute(Job job, Path jobDir) {
        try {
            Path ws = Files.createDirectories(jobDir.resolve("ws"));
            for (SourceFile f : job.files()) {
                Files.writeString(ws.resolve(f.name()), f.content(), StandardCharsets.UTF_8);
            }
            return switch (job.language()) {
                case "java" -> java(job, jobDir, ws);
                case "python" -> python(job, ws);
                case "javascript" -> javascript(job, ws);
                case "sql" -> sql(job, ws);
                case "c", "cpp" -> cFamily(job, ws);
                case "go" -> go(job, ws);
                case "php" -> php(job, ws);
                default -> new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE,
                        Lang.pick("Unsupported language", "এই ল্যাঙ্গুয়েজ সাপোর্ট করা হয় না"))), name());
            };
        } catch (IOException e) {
            return new BatchResult(null, List.of(RunResult.of(Status.UNAVAILABLE,
                    Lang.pick("Could not prepare the workspace", "ওয়ার্কস্পেস প্রস্তুত করা যায়নি"))), name());
        }
    }

    private BatchResult java(Job job, Path jobDir, Path ws) throws IOException {
        List<String> sources = job.files().stream().map(SourceFile::name).filter(n -> n.endsWith(".java")).toList();
        List<String> compile = new ArrayList<>(List.of(tools.javac(), "-J-Xmx384m", "-J-XX:+UseSerialGC",
                "-J-XX:TieredStopAtLevel=1", "-proc:none", "-encoding", "UTF-8", "-Xlint:none", "-d", "."));
        compile.addAll(sources);
        RunResult compiled = ProcessExecutor.run(compile, ws, env(ws), "", cfg.getCompileTimeout(), cfg.getMaxOutputBytes());
        if (!compiled.ok()) {
            Status s = compiled.status() == Status.RUNTIME_ERROR ? Status.COMPILE_ERROR : compiled.status();
            return new BatchResult(new RunResult(s, compiled.stdout(), compiled.stderr(), compiled.exitCode(),
                    compiled.durationMs(), compiled.truncated()), List.of(), name());
        }
        String mainClass = mainClass(job.files());
        List<String> run = new ArrayList<>(List.of(tools.java(), "-Xmx" + cfg.getJavaMaxHeapMb() + "m", "-Xss8m",
                "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:-UsePerfData", "-Dfile.encoding=UTF-8",
                "-Dstdout.encoding=UTF-8", "-Duser.language=en", "-Duser.country=US"));
        boolean securityManager = cfg.isJavaSecurityManager() && tools.javaMajor() > 0 && tools.javaMajor() <= 23;
        if (securityManager) {
            Path policy = jobDir.resolve("sandbox.policy");
            Files.writeString(policy, policy(ws), StandardCharsets.UTF_8);
            run.add("-Djava.security.manager");
            run.add("-Djava.security.policy==" + policy.toAbsolutePath());
        }
        run.addAll(List.of("-cp", ".", mainClass));
        List<RunResult> runs = new ArrayList<>();
        for (String stdin : job.stdins()) {
            RunResult r = ProcessExecutor.run(run, ws, env(ws), stdin, cfg.getRunTimeout(), cfg.getMaxOutputBytes());
            runs.add(securityManager ? stripSecurityManagerWarnings(r) : r);
        }
        return new BatchResult(compiled, runs, name());
    }

    private BatchResult python(Job job, Path ws) {
        String main = job.files().stream().map(SourceFile::name).filter("main.py"::equals).findFirst()
                .orElse(job.files().getFirst().name());
        String boot = curriculum.runnersDir().resolve("python_sandbox.py").toString();
        List<String> cmd = List.of(tools.python(), "-I", "-B", "-X", "utf8", boot, main);
        List<RunResult> runs = new ArrayList<>();
        for (String stdin : job.stdins()) {
            runs.add(ProcessExecutor.run(cmd, ws, env(ws), stdin, cfg.getRunTimeout(), cfg.getMaxOutputBytes()));
        }
        return new BatchResult(null, runs, name());
    }

    private BatchResult javascript(Job job, Path ws) {
        String main = job.files().stream().map(SourceFile::name).filter("main.js"::equals).findFirst()
                .orElse(job.files().getFirst().name());
        List<String> cmd = new ArrayList<>(List.of(tools.node(), "--max-old-space-size=128", "--permission",
                "--allow-fs-read=" + ws.toAbsolutePath(), "--allow-fs-write=" + ws.toAbsolutePath(), main));
        List<RunResult> runs = new ArrayList<>();
        for (String stdin : job.stdins()) {
            runs.add(ProcessExecutor.run(cmd, ws, env(ws), stdin, cfg.getRunTimeout(), cfg.getMaxOutputBytes()));
        }
        return new BatchResult(null, runs, name());
    }

    private BatchResult sql(Job job, Path ws) throws IOException {
        String dataset = "-";
        if (job.dataset() != null && !job.dataset().isBlank()) {
            Path src = curriculum.datasetsDir().resolve(job.dataset() + ".sql");
            if (!Files.isRegularFile(src)) {
                return new BatchResult(null, List.of(RunResult.of(Status.REJECTED,
                        Lang.pick("Unknown dataset " + job.dataset(), "অজানা ডেটাসেট " + job.dataset()))), name());
            }
            Files.copy(src, ws.resolve("dataset.sql"));
            dataset = "dataset.sql";
        }
        String query = job.files().getFirst().name();
        List<String> cmd = new ArrayList<>(List.of(tools.python(), "-I", "-B", "-X", "utf8",
                curriculum.runnersDir().resolve("sql_runner.py").toString(), dataset, query));
        if (job.sqlJson()) {
            cmd.add("--json");
        }
        List<RunResult> runs = new ArrayList<>();
        for (String stdin : job.stdins()) {
            runs.add(ProcessExecutor.run(cmd, ws, env(ws), stdin, cfg.getRunTimeout(), cfg.getMaxOutputBytes()));
        }
        return new BatchResult(null, runs, name());
    }

    /** C / C++: compile every source file into one binary, then run it per test input. Native code: no guard. */
    private BatchResult cFamily(Job job, Path ws) {
        boolean cpp = "cpp".equals(job.language());
        String ext = cpp ? ".cpp" : ".c";
        List<String> compile = new ArrayList<>(List.of(tools.command(job.language()), cpp ? "-std=c++20" : "-std=c17", "-O1",
                "-o", binaryName()));
        compile.addAll(job.files().stream().map(SourceFile::name).filter(n -> n.endsWith(ext)).toList());
        compile.add("-lm");
        return compileThenRun(job, ws, compile, List.of(ws.resolve(binaryName()).toAbsolutePath().toString()));
    }

    private BatchResult go(Job job, Path ws) {
        List<String> compile = new ArrayList<>(List.of(tools.command("go"), "build", "-o", binaryName()));
        compile.addAll(job.files().stream().map(SourceFile::name).filter(n -> n.endsWith(".go")).toList());
        return compileThenRun(job, ws, compile, List.of(ws.resolve(binaryName()).toAbsolutePath().toString()));
    }

    private BatchResult php(Job job, Path ws) {
        String main = job.files().stream().map(SourceFile::name).filter("main.php"::equals).findFirst()
                .orElse(job.files().getFirst().name());
        List<String> cmd = List.of(tools.command("php"), "-n", "-d", "open_basedir=" + ws.toAbsolutePath(),
                "-d", "disable_functions=" + PHP_DISABLED, "-d", "allow_url_fopen=0", "-d", "allow_url_include=0",
                "-d", "memory_limit=128M", "-d", "display_errors=stderr", main);
        List<RunResult> runs = new ArrayList<>();
        for (String stdin : job.stdins()) {
            runs.add(ProcessExecutor.run(cmd, ws, env(ws), stdin, cfg.getRunTimeout(), cfg.getMaxOutputBytes()));
        }
        return new BatchResult(null, runs, name());
    }

    static final String PHP_DISABLED = "exec,shell_exec,system,passthru,proc_open,popen,pcntl_exec,pcntl_fork,dl,putenv,mail,"
            + "fsockopen,pfsockopen,stream_socket_client,stream_socket_server,socket_create,curl_exec,curl_multi_exec";

    private BatchResult compileThenRun(Job job, Path ws, List<String> compile, List<String> run) {
        RunResult compiled = ProcessExecutor.run(compile, ws, env(ws), "", cfg.getCompileTimeout(), cfg.getMaxOutputBytes());
        if (!compiled.ok()) {
            Status s = compiled.status() == Status.RUNTIME_ERROR ? Status.COMPILE_ERROR : compiled.status();
            return new BatchResult(new RunResult(s, compiled.stdout(), compiled.stderr(), compiled.exitCode(),
                    compiled.durationMs(), compiled.truncated()), List.of(), name());
        }
        List<RunResult> runs = new ArrayList<>();
        for (String stdin : job.stdins()) {
            runs.add(ProcessExecutor.run(run, ws, env(ws), stdin, cfg.getRunTimeout(), cfg.getMaxOutputBytes()));
        }
        return new BatchResult(compiled, runs, name());
    }

    private static String binaryName() {
        return Toolchain.WINDOWS ? "main.exe" : "main";
    }

    static String mainClass(List<SourceFile> files) {
        for (SourceFile f : files) {
            if (f.name().endsWith(".java") && MAIN.matcher(f.content()).find()) {
                Matcher pkg = PACKAGE.matcher(f.content());
                String simple = f.name().substring(0, f.name().length() - 5);
                return pkg.find() ? pkg.group(1) + "." + simple : simple;
            }
        }
        return "Main";
    }

    /** Minimal environment: nothing from the backend's own environment (no secrets, no API keys) leaks in. */
    private Map<String, String> env(Path ws) {
        Map<String, String> env = new LinkedHashMap<>();
        String path = List.of(tools.java(), tools.python(), tools.node()).stream()
                .filter(c -> c != null && (c.contains("/") || c.contains("\\")))
                .map(c -> Path.of(c).getParent().toString())
                .distinct().collect(Collectors.joining(java.io.File.pathSeparator));
        env.put("PATH", path.isEmpty() ? System.getenv().getOrDefault("PATH", "") : path + java.io.File.pathSeparator
                + System.getenv().getOrDefault("PATH", ""));
        String wsPath = ws.toAbsolutePath().toString();
        env.put("HOME", wsPath);
        env.put("USERPROFILE", wsPath);
        env.put("TEMP", wsPath);
        env.put("TMP", wsPath);
        env.put("TMPDIR", wsPath);
        env.put("PYTHONIOENCODING", "utf-8");
        env.put("PYTHONDONTWRITEBYTECODE", "1");
        env.put("LANG", "C.UTF-8");
        env.put("NODE_OPTIONS", "");
        // Go: caches inside the workspace, never download modules or toolchains
        env.put("GOCACHE", ws.resolve(".gocache").toAbsolutePath().toString());
        env.put("GOPATH", ws.resolve(".gopath").toAbsolutePath().toString());
        env.put("GOTOOLCHAIN", "local");
        env.put("GOPROXY", "off");
        env.put("CGO_ENABLED", "0");
        return env;
    }

    private static String policy(Path ws) {
        String dir = ws.toAbsolutePath().toString().replace("\\", "\\\\");
        String sep = Toolchain.WINDOWS ? "\\\\" : "/";
        return """
                // Generated per run. Learner code may only touch its own workspace.
                grant {
                    permission java.io.FilePermission "%1$s", "read";
                    permission java.io.FilePermission "%1$s%2$s-", "read,write,delete";
                    permission java.util.PropertyPermission "*", "read";
                    permission java.lang.RuntimePermission "modifyThread";
                    permission java.lang.RuntimePermission "modifyThreadGroup";
                    permission java.lang.RuntimePermission "accessDeclaredMembers";
                    permission java.lang.RuntimePermission "getStackWalkerWithClassReference";
                };
                """.formatted(dir, sep);
    }

    private static RunResult stripSecurityManagerWarnings(RunResult r) {
        String cleaned = r.stderr().lines()
                .filter(l -> !(l.startsWith("WARNING:") && (l.contains("Security Manager") || l.contains("security manager"))))
                .collect(Collectors.joining("\n"));
        if (!cleaned.isEmpty() && r.stderr().endsWith("\n")) {
            cleaned += "\n";
        }
        return new RunResult(r.status(), r.stdout(), cleaned, r.exitCode(), r.durationMs(), r.truncated());
    }
}
