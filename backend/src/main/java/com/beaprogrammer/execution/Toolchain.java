package com.beaprogrammer.execution;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.execution.ExecutionModels.RuntimeInfo;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Finds the language runtimes on this machine (local mode). Detection runs once at startup; the result is shown on
 * the Playground and Settings pages so the UI never pretends a language can run when it cannot.
 */
@Slf4j
@Component
public class Toolchain {

    public static final boolean WINDOWS = System.getProperty("os.name", "").toLowerCase().contains("win");

    private final AppProperties.Execution cfg;
    private volatile String javac;
    private volatile String java;
    private volatile int javaMajor;
    private volatile String python;
    private volatile String node;
    private volatile Map<String, RuntimeInfo> infos = Map.of();

    public Toolchain(AppProperties props) {
        this.cfg = props.getExecution();
        detect();
    }

    public synchronized void detect() {
        Map<String, RuntimeInfo> out = new LinkedHashMap<>();
        String home = cfg.getJavaHome() == null || cfg.getJavaHome().isBlank()
                ? System.getProperty("java.home") : cfg.getJavaHome();
        Path bin = Path.of(home, "bin");
        Path javacPath = bin.resolve(WINDOWS ? "javac.exe" : "javac");
        Path javaPath = bin.resolve(WINDOWS ? "java.exe" : "java");
        if (Files.isExecutable(javacPath) && Files.isExecutable(javaPath)) {
            javac = javacPath.toString();
            java = javaPath.toString();
            String v = version(List.of(java, "-version"));
            javaMajor = parseJavaMajor(v);
            out.put("java", new RuntimeInfo("java", true, firstLine(v), "JDK at " + home));
            if (javaMajor >= 24) {
                log.warn("Runner JDK {} has no Security Manager: local-mode Java exercises run without the file/network "
                        + "policy. Use a JDK 21-23 runner (RUNNER_JAVA_HOME) or EXECUTION_MODE=docker.", javaMajor);
            }
        } else {
            javac = null;
            java = null;
            out.put("java", new RuntimeInfo("java", false, null,
                    "No JDK (javac) found in " + home + ". Install JDK 21 or set RUNNER_JAVA_HOME."));
        }
        python = null;
        List<String> pyCandidates = cfg.getPythonCommand() != null && !cfg.getPythonCommand().isBlank()
                ? List.of(cfg.getPythonCommand()) : WINDOWS ? List.of("python", "py", "python3") : List.of("python3", "python");
        for (String cand : pyCandidates) {
            String v = version(List.of(cand, "--version"));
            if (v != null && v.startsWith("Python 3")) {
                python = cand;
                out.put("python", new RuntimeInfo("python", true, v.trim(), "command: " + cand));
                break;
            }
        }
        if (python == null) {
            out.put("python", new RuntimeInfo("python", false, null, "Python 3 not found. Install Python 3.12+ or set RUNNER_PYTHON."));
        }
        String nv = version(List.of(cfg.getNodeCommand(), "--version"));
        if (nv != null && nv.startsWith("v")) {
            node = cfg.getNodeCommand();
            out.put("javascript", new RuntimeInfo("javascript", true, "Node " + nv.trim(), "command: " + node));
        } else {
            node = null;
            out.put("javascript", new RuntimeInfo("javascript", false, null, "Node.js not found. Install Node 20+ or set RUNNER_NODE."));
        }
        out.put("sql", python != null
                ? new RuntimeInfo("sql", true, "SQLite (via " + out.get("python").version() + ")", "in-memory SQLite per run")
                : new RuntimeInfo("sql", false, null, "SQL exercises use Python's built-in SQLite. Install Python 3."));
        infos = Map.copyOf(out);
        out.values().forEach(i -> log.info("Runtime {}: {} {}", i.language(), i.available() ? "available" : "UNAVAILABLE",
                i.available() ? i.version() : i.detail()));
    }

    public Map<String, RuntimeInfo> infos() {
        return infos;
    }

    public boolean available(String language) {
        RuntimeInfo i = infos.get(language);
        return i != null && i.available();
    }

    public String javac() {
        return javac;
    }

    public String java() {
        return java;
    }

    public int javaMajor() {
        return javaMajor;
    }

    public String python() {
        return python;
    }

    public String node() {
        return node;
    }

    static int parseJavaMajor(String versionOutput) {
        if (versionOutput == null) {
            return 0;
        }
        Matcher m = Pattern.compile("version \"(\\d+)(?:\\.(\\d+))?").matcher(versionOutput);
        if (!m.find()) {
            return 0;
        }
        int major = Integer.parseInt(m.group(1));
        return major == 1 && m.group(2) != null ? Integer.parseInt(m.group(2)) : major;
    }

    private static String version(List<String> cmd) {
        try {
            Process p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
            p.getOutputStream().close();
            byte[] bytes = p.getInputStream().readNBytes(4096);
            if (!p.waitFor(15, TimeUnit.SECONDS)) {
                p.destroyForcibly();
                return null;
            }
            return p.exitValue() == 0 ? new String(bytes, StandardCharsets.UTF_8) : null;
        } catch (IOException e) {
            return null;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return null;
        }
    }

    private static String firstLine(String s) {
        if (s == null) {
            return null;
        }
        int i = s.indexOf('\n');
        return (i < 0 ? s : s.substring(0, i)).trim();
    }
}
