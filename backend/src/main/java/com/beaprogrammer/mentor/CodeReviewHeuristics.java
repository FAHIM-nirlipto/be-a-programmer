package com.beaprogrammer.mentor;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Deterministic code review used when no AI model is configured. It cannot judge design like a human, but it catches
 * the habits beginners most often need to unlearn, each with a concrete example.
 */
final class CodeReviewHeuristics {

    record Finding(String area, String message) {
    }

    private CodeReviewHeuristics() {
    }

    static List<Finding> review(String code, String language) {
        List<Finding> out = new ArrayList<>();
        if (code == null || code.isBlank()) {
            return out;
        }
        String[] lines = code.split("\n", -1);
        int longLines = 0;
        int maxIndent = 0;
        for (String l : lines) {
            if (l.length() > 120) {
                longLines++;
            }
            int indent = l.length() - l.stripLeading().length();
            if (!l.isBlank()) {
                maxIndent = Math.max(maxIndent, indent);
            }
        }
        if (longLines > 0) {
            out.add(new Finding("Readability", longLines + " line(s) are longer than 120 characters. Split long "
                    + "expressions into well-named variables so each line says one thing."));
        }
        if (maxIndent >= 20) {
            out.add(new Finding("Design", "The code nests 5+ levels deep. Extract inner blocks into small methods "
                    + "or return early (`if (invalid) return;`) to flatten it."));
        }
        Matcher single = Pattern.compile("\\b(?:int|double|String|var|long|float|boolean|char)\\s+([a-z])\\s*[=;]").matcher(code);
        List<String> names = new ArrayList<>();
        while (single.find()) {
            if (!List.of("i", "j", "k", "n", "x", "y").contains(single.group(1))) {
                names.add(single.group(1));
            }
        }
        if ("python".equals(language)) {
            Matcher py = Pattern.compile("^\\s*([a-z])\\s*=", Pattern.MULTILINE).matcher(code);
            while (py.find()) {
                if (!List.of("i", "j", "k", "n", "x", "y", "_").contains(py.group(1))) {
                    names.add(py.group(1));
                }
            }
        }
        if (!names.isEmpty()) {
            out.add(new Finding("Naming", "Single-letter names (" + String.join(", ", names.stream().distinct().toList())
                    + ") hide intent. Prefer names like `total`, `studentCount`, `average_score`."));
        }
        Matcher magic = Pattern.compile("[^\\w.\\[](\\d{3,})\\b").matcher(code);
        if (magic.find()) {
            out.add(new Finding("Maintainability", "Magic number `" + magic.group(1) + "` - give it a name "
                    + "(a constant such as `MAX_STUDENTS`) so readers know what it means."));
        }
        if ("java".equals(language)) {
            if (Pattern.compile("catch\\s*\\(\\s*(Exception|Throwable)\\s+\\w+\\s*\\)\\s*\\{\\s*\\}").matcher(code).find()) {
                out.add(new Finding("Error handling", "An empty `catch (Exception e) {}` swallows every error silently. "
                        + "Catch the specific exception and handle or log it."));
            } else if (code.contains("catch (Exception")) {
                out.add(new Finding("Error handling", "`catch (Exception e)` is very broad. Catch the specific exceptions "
                        + "you expect (e.g. `NumberFormatException`)."));
            }
            if (Pattern.compile("\"[^\"]*\"\\s*==|==\\s*\"").matcher(code).find()
                    || Pattern.compile("\\b\\w+\\s*==\\s*\\w+\\.(next|nextLine|getText)\\(").matcher(code).find()) {
                out.add(new Finding("Correctness", "Strings are compared with `==`, which compares references. "
                        + "Use `a.equals(b)`."));
            }
            if (code.contains("System.exit(")) {
                out.add(new Finding("Design", "`System.exit` stops the whole JVM - in real applications return or throw instead."));
            }
            if (Pattern.compile("\\+=\\s*\\w+.*;").matcher(code).find() && code.contains("String ") && code.contains("for")) {
                out.add(new Finding("Performance", "Building a String with `+=` inside a loop creates many objects; "
                        + "use `StringBuilder`."));
            }
            if (Pattern.compile("\"\\s*\\+\\s*\\w+\\s*\\+\\s*\"").matcher(code).find()
                    && Pattern.compile("(?i)select|insert|update|delete").matcher(code).find()) {
                out.add(new Finding("Security", "SQL is built by string concatenation - this allows SQL injection. "
                        + "Use a `PreparedStatement` with `?` parameters."));
            }
        }
        if ("python".equals(language)) {
            if (Pattern.compile("except\\s*:").matcher(code).find()) {
                out.add(new Finding("Error handling", "A bare `except:` also catches KeyboardInterrupt and typos. "
                        + "Catch specific exceptions: `except ValueError:`."));
            }
            if (Pattern.compile("def \\w+\\([^)]*=\\s*(\\[\\]|\\{\\})").matcher(code).find()) {
                out.add(new Finding("Correctness", "A mutable default argument (`=[]` or `={}`) is shared between calls. "
                        + "Use `None` and create the list inside the function."));
            }
            if (Pattern.compile("range\\(len\\(").matcher(code).find()) {
                out.add(new Finding("Readability", "`for i in range(len(items))` can usually be `for item in items` "
                        + "or `for i, item in enumerate(items)`."));
            }
            if (Pattern.compile("f?\"[^\"]*(SELECT|INSERT|UPDATE|DELETE)[^\"]*\\{").matcher(code).find()) {
                out.add(new Finding("Security", "SQL built with an f-string allows SQL injection. Pass parameters: "
                        + "`cur.execute(\"... WHERE id = ?\", (item_id,))`."));
            }
        }
        long comments = code.lines().filter(l -> l.strip().startsWith("//") || l.strip().startsWith("#")).count();
        if (lines.length > 40 && comments == 0) {
            out.add(new Finding("Documentation", "40+ lines without a single comment. Explain the WHY of non-obvious decisions."));
        }
        if (!Pattern.compile("(?i)test|assert").matcher(code).find() && lines.length > 25) {
            out.add(new Finding("Testing", "How will you know this keeps working? Write a test for the normal case, "
                    + "an edge case (empty input) and an invalid case."));
        }
        return out;
    }
}
