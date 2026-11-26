package com.beaprogrammer.mentor;

import jakarta.validation.constraints.Size;

/**
 * What the learner is looking at when they ask. {@code lastRunOutput} must come from a real execution and is
 * labelled as verified in prompts; the mentor never invents execution results.
 */
public record MentorContext(
        @Size(max = 100) String lessonId,
        @Size(max = 100) String challengeId,
        @Size(max = 20) String language,
        @Size(max = 30_000) String code,
        @Size(max = 10_000) String error,
        @Size(max = 10_000) String lastRunOutput,
        @Size(max = 60) String interviewBank) {

    public static MentorContext empty() {
        return new MentorContext(null, null, null, null, null, null, null);
    }
}
