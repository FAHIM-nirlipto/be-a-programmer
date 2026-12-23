package com.beaprogrammer.execution;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.Lang;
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
    private volatile Map<String, String> natives = Map.of();
    private volatile Map<String, RuntimeInfo> infos = Map.of();
    /** The same runtimes with the detail text in Bangla (detection runs once, outside any request). */
    private volatile Map<String, RuntimeInfo> infosBn = Map.of();

    public Toolchain(AppProperties props) {
        this.cfg = props.getExecution();
        detect();
    }

    public synchronized void detect() {
        Map<String, RuntimeInfo> out = new LinkedHashMap<>();
        Map<String, RuntimeInfo> bn = new LinkedHashMap<>();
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
            bn.put("java", new RuntimeInfo("java", true, firstLine(v), "JDK-এর অবস্থান: " + home));
            if (javaMajor >= 24) {
                log.warn("Runner JDK {} has no Security Manager: local-mode Java exercises run without the file/network "
                        + "policy. Use a JDK 21-23 runner (RUNNER_JAVA_HOME) or EXECUTION_MODE=docker.", javaMajor);
            }
        } else {
            javac = null;
            java = null;
            out.put("java", new RuntimeInfo("java", false, null,
                    "No JDK (javac) found in " + home + ". Install JDK 21 or set RUNNER_JAVA_HOME."));
            bn.put("java", new RuntimeInfo("java", false, null,
                    home + " ফোল্ডারে কোনো JDK (javac) পাওয়া যায়নি। JDK 21 ইনস্টল করুন অথবা RUNNER_JAVA_HOME সেট করুন।"));
        }
        python = null;
        List<String> pyCandidates = cfg.getPythonCommand() != null && !cfg.getPythonCommand().isBlank()
                ? List.of(cfg.getPythonCommand()) : WINDOWS ? List.of("python", "py", "python3") : List.of("python3", "python");
        for (String cand : pyCandidates) {
            String v = version(List.of(cand, "--version"));
            if (v != null && v.startsWith("Python 3")) {
                python = cand;
                out.put("python", new RuntimeInfo("python", true, v.trim(), "command: " + cand));
                bn.put("python", new RuntimeInfo("python", true, v.trim(), "কমান্ড: " + cand));
                break;
            }
        }
        if (python == null) {
            out.put("python", new RuntimeInfo("python", false, null, "Python 3 not found. Install Python 3.12+ or set RUNNER_PYTHON."));
            bn.put("python", new RuntimeInfo("python", false, null,
                    "Python 3 পাওয়া যায়নি। Python 3.12+ ইনস্টল করুন অথবা RUNNER_PYTHON সেট করুন।"));
        }
        String nv = version(List.of(cfg.getNodeCommand(), "--version"));
        if (nv != null && nv.startsWith("v")) {
            node = cfg.getNodeCommand();
            out.put("javascript", new RuntimeInfo("javascript", true, "Node " + nv.trim(), "command: " + node));
            bn.put("javascript", new RuntimeInfo("javascript", true, "Node " + nv.trim(), "কমান্ড: " + node));
        } else {
            node = null;
            out.put("javascript", new RuntimeInfo("javascript", false, null, "Node.js not found. Install Node 20+ or set RUNNER_NODE."));
            bn.put("javascript", new RuntimeInfo("javascript", false, null,
                    "Node.js পাওয়া যায়নি। Node 20+ ইনস্টল করুন অথবা RUNNER_NODE সেট করুন।"));
        }
        out.put("sql", python != null
                ? new RuntimeInfo("sql", true, "SQLite (via " + out.get("python").version() + ")", "in-memory SQLite per run")
                : new RuntimeInfo("sql", false, null, "SQL exercises use Python's built-in SQLite. Install Python 3."));
        bn.put("sql", python != null
                ? new RuntimeInfo("sql", true, "SQLite (via " + out.get("python").version() + ")", "প্রতিবার রানের জন্য আলাদা in-memory SQLite")
                : new RuntimeInfo("sql", false, null, "SQL এক্সারসাইজগুলো Python-এর বিল্ট-ইন SQLite ব্যবহার করে। Python 3 ইনস্টল করুন।"));
        Map<String, String> found = new LinkedHashMap<>();
        detectExtra(out, bn, found, "c", cfg.getGccCommand(), List.of(cfg.getGccCommand(), "--version"), "GCC", true);
        detectExtra(out, bn, found, "cpp", cfg.getGppCommand(), List.of(cfg.getGppCommand(), "--version"), "G++", true);
        detectExtra(out, bn, found, "go", cfg.getGoCommand(), List.of(cfg.getGoCommand(), "version"), "Go", true);
        detectExtra(out, bn, found, "php", cfg.getPhpCommand(), List.of(cfg.getPhpCommand(), "-n", "--version"), "PHP", false);
        natives = Map.copyOf(found);
        infos = Map.copyOf(out);
        infosBn = Map.copyOf(bn);
        out.values().forEach(i -> log.info("Runtime {}: {} {}", i.language(), i.available() ? "available" : "UNAVAILABLE",
                i.available() ? i.version() : i.detail()));
    }

    /** Runtime details in the language of the current request. */
    public Map<String, RuntimeInfo> infos() {
        return "bn".equals(Lang.current()) ? infosBn : infos;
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

    /**
     * C, C++ and Go compile to native code that no in-process guard can contain, so local mode offers them only with
     * {@code allow-native-local}. PHP runs with open_basedir and the process functions disabled (defence in depth).
     */
    private void detectExtra(Map<String, RuntimeInfo> out, Map<String, RuntimeInfo> bn, Map<String, String> found, String language, String command,
                             List<String> versionCmd, String label, boolean nativeCode) {
        String v = command == null || command.isBlank() ? null : version(versionCmd);
        if (v == null) {
            out.put(language, new RuntimeInfo(language, false, null, label + " not found (command: " + command
                    + "). Install it, or use EXECUTION_MODE=docker."));
            bn.put(language, new RuntimeInfo(language, false, null, label + " পাওয়া যায়নি (কমান্ড: " + command
                    + ")। এটি ইনস্টল করুন, অথবা EXECUTION_MODE=docker ব্যবহার করুন।"));
            return;
        }
        found.put(language, command);
        if (nativeCode && !cfg.isAllowNativeLocal()) {
            out.put(language, new RuntimeInfo(language, false, firstLine(v), label + " is installed, but local " + label
                    + " programs run without a sandbox. Use EXECUTION_MODE=docker, or set RUNNER_ALLOW_NATIVE=true on your own single-user PC."));
            bn.put(language, new RuntimeInfo(language, false, firstLine(v), label + " ইনস্টল করা আছে, কিন্তু লোকাল " + label
                    + " প্রোগ্রাম কোনো স্যান্ডবক্স ছাড়াই রান হয়। EXECUTION_MODE=docker ব্যবহার করুন, অথবা শুধু নিজে ব্যবহার করেন এমন পিসিতে RUNNER_ALLOW_NATIVE=true সেট করুন।"));
            return;
        }
        out.put(language, new RuntimeInfo(language, true, firstLine(v), "command: " + command
                + (nativeCode ? " (native code, no sandbox)" : "")));
        bn.put(language, new RuntimeInfo(language, true, firstLine(v), "কমান্ড: " + command
                + (nativeCode ? " (নেটিভ কোড, স্যান্ডবক্স নেই)" : "")));
    }

    /** Command for c, cpp, go or php, or null when it was not found. */
    public String command(String language) {
        return natives.get(language);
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
