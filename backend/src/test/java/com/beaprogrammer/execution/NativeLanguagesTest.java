package com.beaprogrammer.execution;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.model.Curriculum.SourceFile;
import com.beaprogrammer.execution.ExecutionModels.BatchResult;
import com.beaprogrammer.execution.ExecutionModels.Job;
import com.beaprogrammer.execution.ExecutionModels.RuntimeInfo;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * C, C++, Go and PHP: detection, the native-code opt-in, and the exact Docker commands. Fake executables stand in
 * for gcc/docker so this runs on machines without those toolchains.
 */
class NativeLanguagesTest {

    /** A script that prints its first line and exits 0 (a stand-in for "gcc --version"). */
    private static String fakeTool(Path dir, String name, String body) throws IOException {
        Path script = dir.resolve(Toolchain.WINDOWS ? name + ".cmd" : name);
        Files.writeString(script, Toolchain.WINDOWS ? "@echo off\r\n" + body + "\r\n" : "#!/bin/sh\n" + body + "\n", StandardCharsets.UTF_8);
        script.toFile().setExecutable(true);
        return script.toAbsolutePath().toString();
    }

    private static AppProperties props(String gcc, boolean allowNative) {
        AppProperties p = new AppProperties();
        p.getExecution().setGccCommand(gcc);
        p.getExecution().setGppCommand("bap-missing-gpp");
        p.getExecution().setGoCommand("bap-missing-go");
        p.getExecution().setPhpCommand("bap-missing-php");
        p.getExecution().setAllowNativeLocal(allowNative);
        return p;
    }

    @Test
    void missingToolchainsAreReportedNotFaked() {
        Toolchain t = new Toolchain(props("bap-missing-gcc", true));
        for (String lang : List.of("c", "cpp", "go", "php")) {
            RuntimeInfo i = t.infos().get(lang);
            assertThat(i.available()).as(lang).isFalse();
            assertThat(i.detail()).contains("not found").contains("EXECUTION_MODE=docker");
        }
    }

    @Test
    void nativeCodeRunsLocallyOnlyWhenExplicitlyAllowed(@TempDir Path dir) throws IOException {
        String gcc = fakeTool(dir, "fakegcc", "echo gcc (fake) 14.2.0");
        RuntimeInfo blocked = new Toolchain(props(gcc, false)).infos().get("c");
        assertThat(blocked.available()).isFalse();
        assertThat(blocked.version()).isEqualTo("gcc (fake) 14.2.0");
        assertThat(blocked.detail()).contains("without a sandbox").contains("RUNNER_ALLOW_NATIVE");
        Toolchain allowed = new Toolchain(props(gcc, true));
        assertThat(allowed.infos().get("c").available()).isTrue();
        assertThat(allowed.infos().get("c").detail()).contains("no sandbox");
        assertThat(allowed.command("c")).isEqualTo(gcc);
    }

    @Test
    void dockerCompilesAndRunsNativeLanguagesInLockedDownContainers(@TempDir Path dir) throws IOException {
        AppProperties p = new AppProperties();
        p.getExecution().getDocker().setCommand(fakeTool(dir, "fakedocker", Toolchain.WINDOWS ? "echo %*" : "echo \"$@\""));
        DockerRunner runner = new DockerRunner(p, null);
        assertThat(runner.supports("cpp")).isTrue();
        assertThat(runner.supports("rust")).isFalse();

        BatchResult c = runner.execute(new Job("c", List.of(new SourceFile("main.c", "int main(){return 0;}")), List.of(""), null, false),
                Files.createDirectories(dir.resolve("c")));
        assertThat(c.compile().stdout()).contains("--network none").contains("--read-only").contains("--cap-drop ALL")
                .contains("--memory 768m").contains("--pids-limit 256").contains("gcc:14").contains("gcc -std=c17 -O1 -o main main.c -lm");
        assertThat(c.runs()).singleElement().satisfies(r -> assertThat(r.stdout()).contains("--memory 256m").contains("./main"));

        BatchResult go = runner.execute(new Job("go", List.of(new SourceFile("main.go", "package main\nfunc main(){}")), List.of(""), null, false),
                Files.createDirectories(dir.resolve("go")));
        assertThat(go.compile().stdout()).contains("golang:1.23").contains("GOPROXY=off").contains("GOTOOLCHAIN=local").contains("go build -o main main.go");

        BatchResult php = runner.execute(new Job("php", List.of(new SourceFile("main.php", "<?php echo 1;")), List.of(""), null, false),
                Files.createDirectories(dir.resolve("php")));
        assertThat(php.compile()).isNull();
        assertThat(php.runs().getFirst().stdout()).contains("php:8.3-cli").contains("php -d display_errors=stderr main.php");
    }
}
