package com.beaprogrammer.execution;

import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.curriculum.model.Curriculum.TestCase;
import com.beaprogrammer.execution.ExecutionModels.BatchResult;
import com.beaprogrammer.execution.ExecutionModels.Job;
import com.beaprogrammer.execution.ExecutionModels.RunResult;
import com.beaprogrammer.execution.ExecutionModels.Status;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Turns real executions into grades. Hidden test inputs/expected outputs are used here on the server and are never
 * included in the report for hidden tests.
 */
@Component
public class Grader {

    private final ExecutionService execution;
    private final ObjectMapper mapper;
    /** Reference SQL results, keyed by dataset + solution text. Datasets are immutable, so caching is safe. */
    private final Map<String, SqlResult> sqlCache = new ConcurrentHashMap<>();

    public Grader(ExecutionService execution, ObjectMapper mapper) {
        this.execution = execution;
        this.mapper = mapper;
    }

    public record TestOutcome(String name, boolean hidden, boolean passed, String input, String expected,
                              String actual, String error, String status, long durationMs) {
    }

    public record CheckOutcome(String rule, boolean passed, String message) {
    }

    /** {@code available=false} means nothing could be executed (runtime missing) - the UI must say so honestly. */
    public record Report(boolean available, boolean passed, int score, int passedCount, int total,
                         String compileOutput, List<TestOutcome> tests, List<CheckOutcome> checks, String engine,
                         String message) {
    }

    public record SqlResult(List<String> columns, List<List<String>> rows, String error) {
    }

    // ------------------------------------------------------------------------------------------- program tests

    public Report runTests(Long userId, String purpose, String language, List<SourceFile> files, List<TestCase> tests,
                           List<String> mustContain, List<String> mustNotContain) {
        List<CheckOutcome> checks = staticChecks(files, mustContain, mustNotContain);
        BatchResult batch = execution.execute(userId, purpose,
                new Job(language, files, tests.stream().map(t -> t.input() == null ? "" : t.input()).toList(), null, false));
        if (!batch.runs().isEmpty() && batch.runs().getFirst().status() == Status.UNAVAILABLE) {
            return new Report(false, false, 0, 0, tests.size(), null, List.of(), checks, batch.engine(),
                    batch.runs().getFirst().stderr());
        }
        if (!batch.compiled()) {
            List<TestOutcome> failed = tests.stream().map(t -> new TestOutcome(t.name(), t.hidden(), false,
                    t.hidden() ? null : t.input(), t.hidden() ? null : t.expected(), null, "Did not compile",
                    Status.COMPILE_ERROR.name(), 0)).toList();
            return new Report(true, false, 0, 0, tests.size(), batch.compile().stderr() + batch.compile().stdout(),
                    failed, checks, batch.engine(), "Your code does not compile yet. Read the first error carefully.");
        }
        List<TestOutcome> outcomes = new ArrayList<>();
        int passed = 0;
        for (int i = 0; i < tests.size(); i++) {
            TestCase t = tests.get(i);
            RunResult r = i < batch.runs().size() ? batch.runs().get(i) : RunResult.of(Status.UNAVAILABLE, "not run");
            boolean ok = r.status() == Status.OK && normalize(r.stdout()).equals(normalize(t.expected()));
            if (ok) {
                passed++;
            }
            String error = r.status() == Status.OK ? (ok ? null : "Output differs from the expected output")
                    : tail(r.stderr(), 4000);
            if (t.hidden()) {
                // Never reveal hidden data; give a useful but generic reason.
                outcomes.add(new TestOutcome(t.name(), true, ok, null, null, null,
                        ok ? null : r.status() == Status.OK ? "Wrong output for a hidden case - think about edge cases"
                                : r.status().name().replace('_', ' ').toLowerCase() + " on a hidden case",
                        r.status().name(), r.durationMs()));
            } else {
                outcomes.add(new TestOutcome(t.name(), false, ok, t.input(), t.expected(), tail(r.stdout(), 8000), error,
                        r.status().name(), r.durationMs()));
            }
        }
        boolean checksOk = checks.stream().allMatch(CheckOutcome::passed);
        int score = tests.isEmpty() ? 0 : Math.round(100f * passed / tests.size());
        if (!checksOk) {
            score = Math.min(score, 90);
        }
        boolean all = passed == tests.size() && checksOk;
        return new Report(true, all, score, passed, tests.size(), null, outcomes, checks, batch.engine(),
                all ? "All tests passed." : passed + " of " + tests.size() + " tests passed.");
    }

    /** Exercise check: run once, compare stdout with the expected output (exercise data is public). */
    public Report checkOutput(Long userId, String language, List<SourceFile> files, String stdin, String expected) {
        return runTests(userId, "EXERCISE", language, files, List.of(new TestCase("expected output", stdin, expected, false)),
                List.of(), List.of());
    }

    static List<CheckOutcome> staticChecks(List<SourceFile> files, List<String> mustContain, List<String> mustNotContain) {
        String src = String.join("\n", files.stream().map(SourceFile::content).toList());
        List<CheckOutcome> out = new ArrayList<>();
        for (String p : mustContain == null ? List.<String>of() : mustContain) {
            boolean ok = Pattern.compile(p).matcher(src).find();
            out.add(new CheckOutcome("must use: " + p, ok, ok ? null : "The solution should use this construct: " + p));
        }
        for (String p : mustNotContain == null ? List.<String>of() : mustNotContain) {
            boolean ok = !Pattern.compile(p).matcher(src).find();
            out.add(new CheckOutcome("must not use: " + p, ok, ok ? null : "Remove this construct: " + p));
        }
        return out;
    }

    // ------------------------------------------------------------------------------------------------- SQL

    public SqlResult runSql(Long userId, String purpose, String dataset, String query) {
        BatchResult b = execution.execute(userId, purpose,
                new Job("sql", List.of(new SourceFile("query.sql", query)), List.of(""), dataset, true));
        RunResult r = b.runs().isEmpty() ? RunResult.of(Status.UNAVAILABLE, "not run") : b.runs().getFirst();
        if (r.status() == Status.UNAVAILABLE || r.status() == Status.TIMEOUT) {
            return new SqlResult(List.of(), List.of(), r.stderr());
        }
        try {
            JsonNode n = mapper.readTree(r.stdout());
            List<String> cols = new ArrayList<>();
            n.path("columns").forEach(c -> cols.add(c.asText()));
            List<List<String>> rows = new ArrayList<>();
            n.path("rows").forEach(row -> {
                List<String> cells = new ArrayList<>();
                row.forEach(c -> cells.add(c.isNull() ? "NULL" : c.asText()));
                rows.add(cells);
            });
            String error = n.path("error").isNull() || n.path("error").isMissingNode() ? null : n.path("error").asText();
            return new SqlResult(cols, rows, error);
        } catch (Exception e) {
            return new SqlResult(List.of(), List.of(), r.stderr().isBlank() ? "The SQL runner returned no result" : r.stderr());
        }
    }

    public record SqlReport(boolean available, boolean passed, int score, SqlResult actual, int expectedRows,
                            int expectedColumns, String message) {
    }

    public SqlReport gradeSql(Long userId, String dataset, String learnerQuery, String solution, boolean ordered) {
        if (!execution.canRun("sql")) {
            return new SqlReport(false, false, 0, null, 0, 0, execution.runtimes().get("sql").detail());
        }
        SqlResult expected = sqlCache.computeIfAbsent(dataset + "\u0000" + solution,
                k -> runSql(null, "REFERENCE", dataset, solution));
        if (expected.error() != null) {
            sqlCache.remove(dataset + "\u0000" + solution);
            return new SqlReport(true, false, 0, null, 0, 0, "The reference solution could not run: " + expected.error());
        }
        SqlResult actual = runSql(userId, "CHALLENGE", dataset, learnerQuery);
        if (actual.error() != null) {
            return new SqlReport(true, false, 0, actual, expected.rows().size(), expected.columns().size(), actual.error());
        }
        if (actual.columns().size() != expected.columns().size()) {
            return new SqlReport(true, false, 10, actual, expected.rows().size(), expected.columns().size(),
                    "Expected " + expected.columns().size() + " column(s) but your query returns " + actual.columns().size() + ".");
        }
        List<List<String>> a = actual.rows();
        List<List<String>> e = expected.rows();
        if (!ordered) {
            a = sorted(a);
            e = sorted(e);
        }
        if (a.equals(e)) {
            return new SqlReport(true, true, 100, actual, e.size(), expected.columns().size(), "Correct - your result matches.");
        }
        if (!ordered || !sorted(a).equals(sorted(e))) {
            String msg = a.size() != e.size()
                    ? "Expected " + e.size() + " row(s) but your query returns " + a.size() + "."
                    : "Same number of rows, but some values differ. Check your filters, joins and calculations.";
            return new SqlReport(true, false, 40, actual, e.size(), expected.columns().size(), msg);
        }
        return new SqlReport(true, false, 80, actual, e.size(), expected.columns().size(),
                "The rows are right but the order is not. Check your ORDER BY.");
    }

    private static List<List<String>> sorted(List<List<String>> rows) {
        List<List<String>> copy = new ArrayList<>(rows);
        copy.sort(Comparator.comparing(r -> String.join("\u0001", r)));
        return copy;
    }

    // ---------------------------------------------------------------------------------------------- helpers

    /** CRLF → LF, strip trailing spaces per line and trailing blank lines. */
    public static String normalize(String text) {
        if (text == null) {
            return "";
        }
        String[] lines = text.replace("\r\n", "\n").replace('\r', '\n').split("\n", -1);
        StringBuilder sb = new StringBuilder();
        int end = lines.length;
        while (end > 0 && lines[end - 1].strip().isEmpty()) {
            end--;
        }
        for (int i = 0; i < end; i++) {
            if (i > 0) {
                sb.append('\n');
            }
            sb.append(lines[i].stripTrailing());
        }
        return sb.toString();
    }

    private static String tail(String s, int max) {
        if (s == null) {
            return null;
        }
        return s.length() <= max ? s : "..." + s.substring(s.length() - max);
    }
}
