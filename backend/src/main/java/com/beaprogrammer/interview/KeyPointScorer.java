package com.beaprogrammer.interview;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Offline answer evaluation: how many of a question's key points does the learner's answer mention? A key point
 * counts when most of its significant words (or their stems) appear. This is a coarse signal shown together with the
 * model answer and the learner's own self-score - never presented as a definitive grade.
 */
public final class KeyPointScorer {

    private static final Set<String> STOP = Set.of("the", "a", "an", "and", "or", "of", "to", "is", "are", "in",
            "on", "for", "with", "it", "be", "by", "as", "that", "this", "vs", "not", "can", "from", "its", "you");

    public record Result(int coverage, List<String> hit, List<String> missed) {
    }

    private KeyPointScorer() {
    }

    public static Result score(List<String> keyPoints, String answer) {
        if (keyPoints == null || keyPoints.isEmpty()) {
            return new Result(answer == null || answer.isBlank() ? 0 : 100, List.of(), List.of());
        }
        String a = " " + (answer == null ? "" : answer.toLowerCase(Locale.ROOT)).replaceAll("[^a-z0-9+#]+", " ") + " ";
        List<String> hit = new ArrayList<>();
        List<String> missed = new ArrayList<>();
        for (String kp : keyPoints) {
            List<String> words = Arrays.stream(kp.toLowerCase(Locale.ROOT).split("[^a-z0-9+#]+"))
                    .filter(w -> w.length() > 1 && !STOP.contains(w)).toList();
            if (words.isEmpty()) {
                continue;
            }
            long found = words.stream().filter(w -> a.contains(" " + stem(w))).count();
            if (found * 2 >= words.size() + (words.size() > 2 ? 1 : 0)) {
                hit.add(kp);
            } else {
                missed.add(kp);
            }
        }
        int total = hit.size() + missed.size();
        return new Result(total == 0 ? 0 : Math.round(100f * hit.size() / total), hit, missed);
    }

    /** Very small stemmer: "comparisons" and "compares" both match "compar". */
    static String stem(String w) {
        for (String suffix : List.of("ations", "ation", "ings", "ing", "ies", "es", "ed", "s", "e")) {
            if (w.length() > suffix.length() + 3 && w.endsWith(suffix)) {
                return w.substring(0, w.length() - suffix.length());
            }
        }
        return w;
    }
}
