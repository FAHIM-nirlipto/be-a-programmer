package com.beaprogrammer.mentor;

import com.beaprogrammer.curriculum.Lang;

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

    /** A review area with its Bangla name; findings are written in the language of the current request. */
    private enum Area {
        READABILITY("Readability", "পাঠযোগ্যতা"),
        DESIGN("Design", "ডিজাইন"),
        NAMING("Naming", "নামকরণ"),
        MAINTAINABILITY("Maintainability", "রক্ষণাবেক্ষণযোগ্যতা"),
        ERROR_HANDLING("Error handling", "এরর হ্যান্ডলিং"),
        CORRECTNESS("Correctness", "সঠিকতা"),
        PERFORMANCE("Performance", "পারফরম্যান্স"),
        SECURITY("Security", "সিকিউরিটি"),
        DOCUMENTATION("Documentation", "ডকুমেন্টেশন"),
        TESTING("Testing", "টেস্টিং");

        private final String en;
        private final String bn;

        Area(String en, String bn) {
            this.en = en;
            this.bn = bn;
        }

        Finding finding(String english, String bangla) {
            return new Finding(Lang.pick(en, bn), Lang.pick(english, bangla));
        }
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
            out.add(Area.READABILITY.finding(longLines + " line(s) are longer than 120 characters. Split long "
                            + "expressions into well-named variables so each line says one thing.",
                    longLines + "টি লাইন ১২০ অক্ষরের চেয়ে লম্বা। লম্বা এক্সপ্রেশনগুলোকে ভালো নামের ভেরিয়েবলে ভাগ করুন, "
                            + "যাতে প্রতিটি লাইন একটিই কথা বলে।"));
        }
        if (maxIndent >= 20) {
            out.add(Area.DESIGN.finding("The code nests 5+ levels deep. Extract inner blocks into small methods "
                            + "or return early (`if (invalid) return;`) to flatten it.",
                    "কোডে ৫ বা তার বেশি স্তরের নেস্টিং আছে। একে সমতল করতে ভেতরের ব্লকগুলো ছোট ছোট মেথডে বের করে নিন, "
                            + "অথবা আগেভাগে রিটার্ন করুন (`if (invalid) return;`)।"));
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
            String list = String.join(", ", names.stream().distinct().toList());
            out.add(Area.NAMING.finding("Single-letter names (" + list
                            + ") hide intent. Prefer names like `total`, `studentCount`, `average_score`.",
                    "এক অক্ষরের নাম (" + list
                            + ") কোডের উদ্দেশ্য আড়াল করে। `total`, `studentCount`, `average_score`-এর মতো নাম ব্যবহার করুন।"));
        }
        Matcher magic = Pattern.compile("[^\\w.\\[](\\d{3,})\\b").matcher(code);
        if (magic.find()) {
            out.add(Area.MAINTAINABILITY.finding("Magic number `" + magic.group(1) + "` - give it a name "
                            + "(a constant such as `MAX_STUDENTS`) so readers know what it means.",
                    "ম্যাজিক নাম্বার `" + magic.group(1) + "` - এটিকে একটি নাম দিন "
                            + "(`MAX_STUDENTS`-এর মতো একটি কনস্ট্যান্ট), যাতে পাঠক বুঝতে পারেন এর মানে কী।"));
        }
        if ("java".equals(language)) {
            if (Pattern.compile("catch\\s*\\(\\s*(Exception|Throwable)\\s+\\w+\\s*\\)\\s*\\{\\s*\\}").matcher(code).find()) {
                out.add(Area.ERROR_HANDLING.finding("An empty `catch (Exception e) {}` swallows every error silently. "
                                + "Catch the specific exception and handle or log it.",
                        "খালি `catch (Exception e) {}` প্রতিটি এররকে নিঃশব্দে গিলে ফেলে। "
                                + "নির্দিষ্ট এক্সেপশনটি catch করুন এবং সেটি হ্যান্ডল করুন অথবা লগ করুন।"));
            } else if (code.contains("catch (Exception")) {
                out.add(Area.ERROR_HANDLING.finding("`catch (Exception e)` is very broad. Catch the specific exceptions "
                                + "you expect (e.g. `NumberFormatException`).",
                        "`catch (Exception e)` অনেক বেশি বিস্তৃত। যে নির্দিষ্ট এক্সেপশনগুলো আপনি আশা করছেন, "
                                + "সেগুলোই catch করুন (যেমন `NumberFormatException`)।"));
            }
            if (Pattern.compile("\"[^\"]*\"\\s*==|==\\s*\"").matcher(code).find()
                    || Pattern.compile("\\b\\w+\\s*==\\s*\\w+\\.(next|nextLine|getText)\\(").matcher(code).find()) {
                out.add(Area.CORRECTNESS.finding("Strings are compared with `==`, which compares references. "
                                + "Use `a.equals(b)`.",
                        "String-গুলো `==` দিয়ে তুলনা করা হয়েছে, যা আসলে রেফারেন্স তুলনা করে। "
                                + "`a.equals(b)` ব্যবহার করুন।"));
            }
            if (code.contains("System.exit(")) {
                out.add(Area.DESIGN.finding("`System.exit` stops the whole JVM - in real applications return or throw instead.",
                        "`System.exit` পুরো JVM-কেই থামিয়ে দেয় - বাস্তব অ্যাপ্লিকেশনে এর বদলে return অথবা throw করুন।"));
            }
            if (Pattern.compile("\\+=\\s*\\w+.*;").matcher(code).find() && code.contains("String ") && code.contains("for")) {
                out.add(Area.PERFORMANCE.finding("Building a String with `+=` inside a loop creates many objects; "
                                + "use `StringBuilder`.",
                        "লুপের ভেতরে `+=` দিয়ে String বানালে অনেকগুলো অবজেক্ট তৈরি হয়; "
                                + "`StringBuilder` ব্যবহার করুন।"));
            }
            if (Pattern.compile("\"\\s*\\+\\s*\\w+\\s*\\+\\s*\"").matcher(code).find()
                    && Pattern.compile("(?i)select|insert|update|delete").matcher(code).find()) {
                out.add(Area.SECURITY.finding("SQL is built by string concatenation - this allows SQL injection. "
                                + "Use a `PreparedStatement` with `?` parameters.",
                        "স্ট্রিং জোড়া লাগিয়ে SQL বানানো হয়েছে - এতে SQL injection-এর সুযোগ তৈরি হয়। "
                                + "`?` প্যারামিটারসহ `PreparedStatement` ব্যবহার করুন।"));
            }
        }
        if ("python".equals(language)) {
            if (Pattern.compile("except\\s*:").matcher(code).find()) {
                out.add(Area.ERROR_HANDLING.finding("A bare `except:` also catches KeyboardInterrupt and typos. "
                                + "Catch specific exceptions: `except ValueError:`.",
                        "শুধু `except:` লিখলে KeyboardInterrupt এবং বানান ভুলজনিত এররও ধরা পড়ে যায়। "
                                + "নির্দিষ্ট এক্সেপশন catch করুন: `except ValueError:`।"));
            }
            if (Pattern.compile("def \\w+\\([^)]*=\\s*(\\[\\]|\\{\\})").matcher(code).find()) {
                out.add(Area.CORRECTNESS.finding("A mutable default argument (`=[]` or `={}`) is shared between calls. "
                                + "Use `None` and create the list inside the function.",
                        "mutable ডিফল্ট আর্গুমেন্ট (`=[]` বা `={}`) সব কলের মধ্যে শেয়ার হয়ে যায়। "
                                + "`None` ব্যবহার করুন এবং লিস্টটি ফাংশনের ভেতরে তৈরি করুন।"));
            }
            if (Pattern.compile("range\\(len\\(").matcher(code).find()) {
                out.add(Area.READABILITY.finding("`for i in range(len(items))` can usually be `for item in items` "
                                + "or `for i, item in enumerate(items)`.",
                        "`for i in range(len(items))`-কে সাধারণত `for item in items` "
                                + "অথবা `for i, item in enumerate(items)` হিসেবে লেখা যায়।"));
            }
            if (Pattern.compile("f?\"[^\"]*(SELECT|INSERT|UPDATE|DELETE)[^\"]*\\{").matcher(code).find()) {
                out.add(Area.SECURITY.finding("SQL built with an f-string allows SQL injection. Pass parameters: "
                                + "`cur.execute(\"... WHERE id = ?\", (item_id,))`.",
                        "f-string দিয়ে বানানো SQL-এ SQL injection-এর সুযোগ থাকে। প্যারামিটার আলাদা করে পাঠান: "
                                + "`cur.execute(\"... WHERE id = ?\", (item_id,))`।"));
            }
        }
        long comments = code.lines().filter(l -> l.strip().startsWith("//") || l.strip().startsWith("#")).count();
        if (lines.length > 40 && comments == 0) {
            out.add(Area.DOCUMENTATION.finding("40+ lines without a single comment. Explain the WHY of non-obvious decisions.",
                    "৪০টির বেশি লাইন, অথচ একটিও কমেন্ট নেই। যে সিদ্ধান্তগুলো সহজে বোঝা যায় না, সেগুলো কেন নেওয়া হয়েছে তা ব্যাখ্যা করুন।"));
        }
        if (!Pattern.compile("(?i)test|assert").matcher(code).find() && lines.length > 25) {
            out.add(Area.TESTING.finding("How will you know this keeps working? Write a test for the normal case, "
                            + "an edge case (empty input) and an invalid case.",
                    "এটি যে সব সময় ঠিকঠাক কাজ করছে, তা আপনি বুঝবেন কীভাবে? স্বাভাবিক কেস, "
                            + "একটি এজ কেস (খালি ইনপুট) এবং একটি অবৈধ কেসের জন্য টেস্ট লিখুন।"));
        }
        return out;
    }
}
