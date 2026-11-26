package com.beaprogrammer.execution;

import com.beaprogrammer.execution.ExecutionModels.BatchResult;
import com.beaprogrammer.execution.ExecutionModels.Job;

import java.nio.file.Path;

/** An execution back-end (adapter). Implementations: {@link LocalProcessRunner}, {@link DockerRunner}. */
public interface CodeRunner {

    String name();

    boolean supports(String language);

    /**
     * Runs the job inside {@code jobDir}, a fresh private temporary folder that the caller deletes afterwards.
     * The program's working directory is {@code jobDir/ws}.
     */
    BatchResult execute(Job job, Path jobDir);
}
