package com.beaprogrammer.execution;

import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.execution.ExecutionModels.RunResult;
import com.beaprogrammer.execution.ExecutionModels.Status;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Starts ONE child process with a scrubbed environment, feeds stdin, captures stdout/stderr up to a byte cap and
 * kills the whole process tree on timeout or when the output cap is exceeded. Learner code never runs inside the
 * backend JVM - only ever in a child process (local mode) or a container (docker mode).
 */
final class ProcessExecutor {

    private ProcessExecutor() {
    }

    static RunResult run(List<String> command, Path workDir, Map<String, String> env, String stdin, Duration timeout,
                         int maxOutputBytes) {
        long start = System.nanoTime();
        ProcessBuilder pb = new ProcessBuilder(command).directory(workDir.toFile());
        Map<String, String> e = pb.environment();
        String systemRoot = System.getenv("SystemRoot");
        e.clear();
        e.putAll(env);
        if (Toolchain.WINDOWS && systemRoot != null) {
            e.put("SystemRoot", systemRoot);   // required by Windows for basic process start-up
        }
        Process p;
        try {
            p = pb.start();
        } catch (IOException ex) {
            return RunResult.of(Status.UNAVAILABLE, Lang.pick("Could not start the program: " + ex.getMessage(),
                    "প্রোগ্রামটি চালু করা যায়নি: " + ex.getMessage()));
        }
        AtomicBoolean overflow = new AtomicBoolean(false);
        Capture out = new Capture(p.getInputStream(), maxOutputBytes, overflow, p);
        Capture err = new Capture(p.getErrorStream(), maxOutputBytes, overflow, p);
        out.start();
        err.start();
        try (OutputStream in = p.getOutputStream()) {
            if (stdin != null && !stdin.isEmpty()) {
                in.write(stdin.getBytes(StandardCharsets.UTF_8));
            }
        } catch (IOException ignored) {
            // the program exited without reading its input - not an error
        }
        boolean finished;
        try {
            finished = p.waitFor(timeout.toMillis(), TimeUnit.MILLISECONDS);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            finished = false;
        }
        if (!finished) {
            killTree(p);
        }
        try {
            out.join(2000);
            err.join(2000);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
        long ms = (System.nanoTime() - start) / 1_000_000;
        String stdout = out.text();
        String stderr = err.text();
        if (overflow.get()) {
            return new RunResult(Status.OUTPUT_LIMIT, stdout, stderr + Lang.pick("\n[Output limit of " + maxOutputBytes
                            + " bytes exceeded - the program was stopped. Is there an infinite loop that prints?]",
                    "\n[" + maxOutputBytes + " বাইটের আউটপুট লিমিট পার হয়ে গেছে - প্রোগ্রামটি থামিয়ে দেওয়া হয়েছে। "
                            + "কোথাও কি এমন ইনফিনিট লুপ আছে যা বারবার প্রিন্ট করছে?]"), null, ms, true);
        }
        if (!finished) {
            return new RunResult(Status.TIMEOUT, stdout, stderr + Lang.pick("\n[Time limit of " + timeout.toSeconds()
                            + " s exceeded - the program was stopped. Check for an infinite loop or a missing input.]",
                    "\n[" + timeout.toSeconds() + " সেকেন্ডের টাইম লিমিট পার হয়ে গেছে - প্রোগ্রামটি থামিয়ে দেওয়া হয়েছে। "
                            + "কোথাও ইনফিনিট লুপ আছে কি না, অথবা কোনো ইনপুট বাদ পড়েছে কি না দেখুন।]"), null, ms, false);
        }
        int code = p.exitValue();
        return new RunResult(code == 0 ? Status.OK : Status.RUNTIME_ERROR, stdout, stderr, code, ms, false);
    }

    static void killTree(Process p) {
        p.descendants().forEach(ProcessHandle::destroyForcibly);
        p.destroyForcibly();
        try {
            p.waitFor(3, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    /** Drains a stream on its own thread, keeping at most {@code cap} bytes; kills the process on overflow. */
    private static final class Capture extends Thread {
        private final InputStream in;
        private final int cap;
        private final AtomicBoolean overflow;
        private final Process process;
        private final ByteArrayOutputStream buf = new ByteArrayOutputStream();

        Capture(InputStream in, int cap, AtomicBoolean overflow, Process process) {
            this.in = in;
            this.cap = cap;
            this.overflow = overflow;
            this.process = process;
            setDaemon(true);
        }

        @Override
        public void run() {
            byte[] chunk = new byte[8192];
            try {
                int n;
                while ((n = in.read(chunk)) != -1) {
                    synchronized (buf) {
                        int room = cap - buf.size();
                        if (room > 0) {
                            buf.write(chunk, 0, Math.min(room, n));
                        }
                        if (n > room) {
                            overflow.set(true);
                            killTree(process);
                            return;
                        }
                    }
                }
            } catch (IOException ignored) {
                // stream closed because the process was killed
            }
        }

        String text() {
            synchronized (buf) {
                return buf.toString(StandardCharsets.UTF_8);
            }
        }
    }
}
