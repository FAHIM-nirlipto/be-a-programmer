package com.beaprogrammer.curriculum;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Consumer;

/**
 * Merges a translation overlay ({@code x.bn.yaml}, or the front matter of {@code x.bn.md}) into the English
 * content it sits next to. An overlay holds ONLY the texts a learner reads; everything that drives behaviour
 * (ids, code, tests, answers, expected output) always comes from the English file, so a translation can never
 * change how something is graded.
 *
 * <p>Rules: a text replaces the English text; a list of texts must have the same number of items as the English
 * list; a list of objects is matched by {@code id} when the English items have one, otherwise by position.
 * Anything else in an overlay is reported and ignored.
 */
final class Overlay {

    /** Which keys of an object may be translated, and which keys hold nested objects with their own rules. */
    record Spec(Set<String> fields, Map<String, Spec> children) {
        static Spec of(String... fields) {
            return new Spec(Set.of(fields), Map.of());
        }

        Spec with(String key, Spec child) {
            Map<String, Spec> c = new LinkedHashMap<>(children);
            c.put(key, child);
            return new Spec(fields, Map.copyOf(c));
        }
    }

    static final Spec TRACK = Spec.of("title", "tagline", "description", "outcomes", "readiness", "portfolio")
            .with("stages", Spec.of("title", "summary").with("modules", Spec.of("title", "summary")));
    static final Spec LESSON = Spec.of("title", "objectives")
            .with("quiz", Spec.of("question", "options", "explanation"))
            .with("exercise", Spec.of("prompt", "hint"));
    static final Spec CHALLENGE = Spec.of("title", "objective", "instructions", "hints", "explanation", "question",
                    "options", "scenario", "rootCause")
            .with("hypotheses", Spec.of("text", "why"));
    static final Spec PROJECT = Spec.of("title", "summary", "scenario", "functional", "nonFunctional",
                    "architecture", "tasks", "reviewChecklist")
            .with("milestones", Spec.of("title", "description", "acceptance"))
            .with("api", Spec.of("description"));
    static final Spec INTERVIEW = Spec.of("title")
            .with("questions", Spec.of("question", "answer", "keyPoints"));
    static final Spec RESOURCE = Spec.of("title", "summary");
    static final Spec GAMIFICATION = new Spec(Set.of(), Map.of())
            .with("levels", Spec.of("title"))
            .with("achievements", Spec.of("title", "description"));

    private Overlay() {
    }

    /** Returns a merged copy of {@code base}; {@code problem} receives one message per ignored overlay entry. */
    @SuppressWarnings("unchecked")
    static Map<String, Object> merge(Map<String, Object> base, Map<String, Object> over, Spec spec,
                                     Consumer<String> problem) {
        Map<String, Object> out = new LinkedHashMap<>(base);
        for (Map.Entry<String, Object> e : over.entrySet()) {
            String key = e.getKey();
            Object value = e.getValue();
            Object original = base.get(key);
            if ("id".equals(key) || value == null) {
                continue;
            }
            if (spec.fields().contains(key)) {
                if (original == null) {
                    problem.accept("'" + key + "' does not exist in the English file");
                } else if (original instanceof List<?> list) {
                    if (value instanceof List<?> tr && tr.size() == list.size() && tr.stream().noneMatch(Overlay::blank)) {
                        out.put(key, tr);
                    } else {
                        problem.accept("'" + key + "' must be a list of " + list.size() + " text(s) like the English file");
                    }
                } else if (value instanceof List<?> || value instanceof Map<?, ?> || blank(value)) {
                    problem.accept("'" + key + "' must be a non-empty text");
                } else {
                    out.put(key, String.valueOf(value));
                }
            } else if (spec.children().containsKey(key)) {
                Spec child = spec.children().get(key);
                if (original instanceof Map<?, ?> m && value instanceof Map<?, ?> v) {
                    out.put(key, merge((Map<String, Object>) m, (Map<String, Object>) v, child,
                            msg -> problem.accept(key + ": " + msg)));
                } else if (original instanceof List<?> list && value instanceof List<?> v) {
                    out.put(key, mergeList((List<Object>) list, (List<Object>) v, child, key, problem));
                } else {
                    problem.accept("'" + key + "' has a different shape than the English file");
                }
            } else {
                problem.accept("'" + key + "' is not a translatable field");
            }
        }
        return out;
    }

    @SuppressWarnings("unchecked")
    private static List<Object> mergeList(List<Object> base, List<Object> over, Spec spec, String key,
                                          Consumer<String> problem) {
        List<Object> out = new ArrayList<>(base);
        boolean byId = !base.isEmpty() && base.stream().allMatch(o -> o instanceof Map<?, ?> m && m.get("id") != null);
        for (int i = 0; i < over.size(); i++) {
            if (!(over.get(i) instanceof Map<?, ?> item)) {
                problem.accept(key + "[" + i + "] must be an object");
                continue;
            }
            int target = -1;
            String label;
            if (byId) {
                String id = item.get("id") == null ? null : String.valueOf(item.get("id"));
                label = key + "[" + id + "]";
                for (int j = 0; j < base.size() && id != null; j++) {
                    if (id.equals(String.valueOf(((Map<?, ?>) base.get(j)).get("id")))) {
                        target = j;
                    }
                }
            } else {
                label = key + "[" + i + "]";
                target = i < base.size() && base.get(i) instanceof Map<?, ?> ? i : -1;
            }
            if (target < 0) {
                problem.accept(label + " does not exist in the English file");
                continue;
            }
            out.set(target, merge((Map<String, Object>) base.get(target), (Map<String, Object>) item, spec,
                    msg -> problem.accept(label + ": " + msg)));
        }
        return out;
    }

    private static boolean blank(Object o) {
        return o == null || String.valueOf(o).isBlank();
    }
}
