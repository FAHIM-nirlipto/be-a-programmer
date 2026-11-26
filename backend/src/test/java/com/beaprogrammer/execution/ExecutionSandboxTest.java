package com.beaprogrammer.execution;

import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.execution.ExecutionModels.BatchResult;
import com.beaprogrammer.execution.ExecutionModels.Job;
import com.beaprogrammer.execution.ExecutionModels.RunResult;
import com.beaprogrammer.execution.ExecutionModels.Status;
import com.beaprogrammer.common.error.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

/**
 * Real executions through the local runner: correct results, limits, and the guards that keep learner code away
 * from the network and the rest of the file system. Tests are skipped (not failed) when a runtime is missing.
 */
@SpringBootTest
@ActiveProfiles("test")
class ExecutionSandboxTest {

    private static final String OUTSIDE = Toolchain.WINDOWS ? "C:/Windows/win.ini" : "/etc/hostname";

    @Autowired
    ExecutionService execution;

    private RunResult run(String language, String code, String stdin) {
        BatchResult b = execution.execute(null, "TEST", new Job(language,
                List.of(new SourceFile(com.beaprogrammer.curriculum.CurriculumLoader.defaultFileName(language), code)),
                List.of(stdin), null, false));
        return b.compile() != null && !b.compile().ok() ? b.compile() : b.runs().getFirst();
    }

    @Test
    void pythonRunsWithStdinAndReportsTracebacks() {
        assumeTrue(execution.canRun("python"));
        RunResult ok = run("python", "name = input()\nprint(f'Hello, {name}!')", "Rina\n");
        assertThat(ok.status()).isEqualTo(Status.OK);
        assertThat(ok.stdout().trim()).isEqualTo("Hello, Rina!");
        RunResult err = run("python", "items = [1, 2]\nprint(items[5])", "");
        assertThat(err.status()).isEqualTo(Status.RUNTIME_ERROR);
        assertThat(err.stderr()).contains("IndexError").doesNotContain("python_sandbox");
    }

    @Test
    void pythonCannotUseTheNetworkProcessesOrForeignFiles() {
        assumeTrue(execution.canRun("python"));
        assertThat(run("python", "import socket\nsocket.create_connection(('example.com', 80))", "").stderr())
                .contains("Blocked by the learning sandbox");
        assertThat(run("python", "import subprocess\nsubprocess.run(['whoami'])", "").stderr())
                .contains("Blocked by the learning sandbox");
        assertThat(run("python", "print(open('" + OUTSIDE + "').read())", "").stderr())
                .contains("Blocked by the learning sandbox");
        // ... but its own workspace is fine
        assertThat(run("python", "open('notes.txt','w').write('hi')\nprint(open('notes.txt').read())", "").stdout().trim())
                .isEqualTo("hi");
    }

    @Test
    void javaCompilesRunsAndReportsCompileErrors() {
        assumeTrue(execution.canRun("java"));
        RunResult ok = run("java", "public class Main { public static void main(String[] a) { System.out.println(6 * 7); } }", "");
        assertThat(ok.status()).isEqualTo(Status.OK);
        assertThat(ok.stdout().trim()).isEqualTo("42");
        assertThat(ok.stderr()).doesNotContain("Security Manager");
        RunResult bad = run("java", "public class Main { public static void main(String[] a) { int x = \"no\"; } }", "");
        assertThat(bad.status()).isEqualTo(Status.COMPILE_ERROR);
        assertThat(bad.stderr()).contains("incompatible types");
    }

    @Test
    void javaCannotReadFilesOutsideItsWorkspace() {
        assumeTrue(execution.canRun("java"));
        RunResult r = run("java", "import java.nio.file.*; public class Main { public static void main(String[] a) throws Exception {"
                + " System.out.println(Files.readString(Path.of(\"" + OUTSIDE + "\"))); } }", "");
        assertThat(r.status()).isEqualTo(Status.RUNTIME_ERROR);
        assertThat(r.stderr()).contains("AccessControlException");
    }

    @Test
    void javascriptIsLimitedToItsWorkspace() {
        assumeTrue(execution.canRun("javascript"));
        assertThat(run("javascript", "console.log([1,2,3].map(x => x * 2).join(','))", "").stdout().trim()).isEqualTo("2,4,6");
        RunResult r = run("javascript", "console.log(require('fs').readFileSync('" + OUTSIDE + "', 'utf8'))", "");
        assertThat(r.status()).isEqualTo(Status.RUNTIME_ERROR);
    }

    @Test
    void sqlRunsAgainstAFreshDatasetAndCannotAttachFiles() {
        assumeTrue(execution.canRun("sql"));
        BatchResult b = execution.execute(null, "TEST", new Job("sql",
                List.of(new SourceFile("query.sql", "DELETE FROM enrollments; SELECT COUNT(*) AS n FROM enrollments;")),
                List.of(""), "school", false));
        assertThat(b.runs().getFirst().stdout()).contains("| 0 ");
        // every run starts from the original data again
        BatchResult again = execution.execute(null, "TEST", new Job("sql",
                List.of(new SourceFile("query.sql", "SELECT COUNT(*) AS n FROM enrollments;")), List.of(""), "school", false));
        assertThat(again.runs().getFirst().stdout()).doesNotContain("| 0 ").contains("1 row(s)");
        BatchResult attach = execution.execute(null, "TEST", new Job("sql",
                List.of(new SourceFile("query.sql", "ATTACH DATABASE 'evil.db' AS evil;")), List.of(""), null, false));
        assertThat(attach.runs().getFirst().stderr()).contains("not authorized");
    }

    @Test
    void infiniteLoopsAndOutputFloodsAreStopped() {
        assumeTrue(execution.canRun("python"));
        assertThat(run("python", "while True:\n    pass", "").status()).isEqualTo(Status.TIMEOUT);
        RunResult flood = run("python", "while True:\n    print('spam' * 100)", "");
        assertThat(flood.status()).isEqualTo(Status.OUTPUT_LIMIT);
        assertThat(flood.truncated()).isTrue();
    }

    @Test
    void invalidRequestsAreRejectedBeforeAnythingRuns() {
        assertThatThrownBy(() -> execution.execute(null, "TEST", new Job("cobol",
                List.of(new SourceFile("main.cob", "x")), List.of(""), null, false))).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> execution.execute(null, "TEST", new Job("python",
                List.of(new SourceFile("../escape.py", "print(1)")), List.of(""), null, false))).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> execution.execute(null, "TEST", new Job("sql",
                List.of(new SourceFile("query.sql", "select 1;")), List.of(""), "../../secret", false))).isInstanceOf(ApiException.class);
    }

    @Test
    void graderNormalisesLineEndingsAndTrailingSpace() {
        assertThat(Grader.normalize("a \r\nb\r\n\r\n")).isEqualTo("a\nb");
        assertThat(Grader.normalize(null)).isEmpty();
    }
}
