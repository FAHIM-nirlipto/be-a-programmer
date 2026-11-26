package com.beaprogrammer.execution;

import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;

import java.util.List;

/** Value types shared by the execution engine. */
public final class ExecutionModels {

    private ExecutionModels() {
    }

    public enum Status {
        /** Program finished with exit code 0. */
        OK,
        COMPILE_ERROR,
        /** Non-zero exit code (exception, traceback, SQL error...). */
        RUNTIME_ERROR,
        TIMEOUT,
        OUTPUT_LIMIT,
        /** The request itself was refused (bad file name, too big...). */
        REJECTED,
        /** The runtime for this language is not installed / execution disabled. */
        UNAVAILABLE
    }

    /**
     * A unit of work: compile {@code files} once (if the language needs it) and run the program once per stdin.
     * {@code dataset} is used by SQL; {@code sqlJson} makes the SQL runner print a JSON result for grading.
     */
    public record Job(String language, List<SourceFile> files, List<String> stdins, String dataset, boolean sqlJson) {
    }

    public record RunResult(Status status, String stdout, String stderr, Integer exitCode, long durationMs,
                            boolean truncated) {

        public static RunResult of(Status status, String message) {
            return new RunResult(status, "", message, null, 0, false);
        }

        public boolean ok() {
            return status == Status.OK;
        }
    }

    /** {@code compile} is null when the language is not compiled or compilation was skipped. */
    public record BatchResult(RunResult compile, List<RunResult> runs, String engine) {

        public boolean compiled() {
            return compile == null || compile.ok();
        }
    }

    public record RuntimeInfo(String language, boolean available, String version, String detail) {
    }
}
