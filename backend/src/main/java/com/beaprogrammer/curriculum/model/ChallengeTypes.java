package com.beaprogrammer.curriculum.model;

import java.util.Set;

public final class ChallengeTypes {

    /** Graded by running the learner's code against test cases. */
    public static final Set<String> RUN_TYPES = Set.of("write-code", "find-bug", "complete-code", "refactor",
            "build-feature", "debugging-mission");
    public static final Set<String> CHOICE_TYPES = Set.of("multiple-choice", "code-reading");
    public static final String SQL = "sql";
    public static final String PREDICT = "predict-output";
    /** Put shuffled steps in order: options = steps as displayed, answerText = "2,0,1" (option indexes in correct order). */
    public static final String ARRANGE = "arrange-steps";
    public static final Set<String> ALL = Set.of("write-code", "find-bug", "complete-code", "refactor",
            "build-feature", "debugging-mission", "multiple-choice", "code-reading", SQL, PREDICT, ARRANGE);

    /** Types that count as "fixing a bug" for achievements and the Debugging Lab. */
    public static final Set<String> DEBUG_TYPES = Set.of("find-bug", "debugging-mission");

    private ChallengeTypes() {
    }
}
