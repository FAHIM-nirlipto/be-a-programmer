package com.beaprogrammer.mentor;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.InterviewBank;
import com.beaprogrammer.curriculum.model.Curriculum.InterviewQuestion;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.interview.KeyPointScorer;
import com.beaprogrammer.learning.ChallengeService;
import com.beaprogrammer.progress.SkillService;
import com.beaprogrammer.user.UserProfile;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * The offline mentor. Deterministic, honest about its limits, and built on the curriculum itself: progressive
 * challenge hints, the error knowledge base, lesson summaries, static code review and interview questions.
 * It always works - no model, network or API key required.
 */
@Component
public class RuleBasedMentor {

    static final String LABEL = "rule-based";
    private static final Pattern QUESTION_MARKER = Pattern.compile("<!-- interview:([\\w-]+):([\\w-]+) -->");
    private static final Set<String> STOP = Set.of("what", "is", "a", "an", "the", "how", "do", "i", "to", "in", "of",
            "explain", "me", "please", "why", "does", "can", "you", "and", "or", "for", "with", "this", "that", "my",
            "simply", "simple", "about", "are", "it", "on", "use", "should", "when", "tell", "work", "works");

    private final CurriculumService curriculum;
    private final ChallengeService challenges;
    private final SkillService skills;

    public RuleBasedMentor(CurriculumService curriculum, ChallengeService challenges, SkillService skills) {
        this.curriculum = curriculum;
        this.challenges = challenges;
        this.skills = skills;
    }

    public String answer(Long userId, UserProfile profile, String mode, String message, MentorContext ctx,
                         String previousAssistant) {
        String m = message == null ? "" : message.toLowerCase(Locale.ROOT);
        CurriculumSnapshot snap = curriculum.get();

        // 1. Interview mode: evaluate the previous question, then ask the next one.
        if ("INTERVIEWER".equals(mode) || ctx.interviewBank() != null) {
            return interview(userId, profile, message, ctx, previousAssistant);
        }
        // 2. Hints for the current challenge (counts as revealing a hint - same rules as the Hint button).
        if (ctx.challengeId() != null && (m.matches(".*\\b(hint|stuck|clue|help me)\\b.*")
                || hasAny(m, "হিন্ট", "ইঙ্গিত", "আটকে"))) {
            return hint(userId, ctx.challengeId());
        }
        // 3. Errors: from the context or pasted in the message.
        String errorText = ctx.error() != null && !ctx.error().isBlank() ? ctx.error() : message;
        Optional<ErrorKnowledge.Entry> err = ErrorKnowledge.match(errorText);
        if (err.isPresent() && (ctx.error() != null || m.matches(".*(error|exception|fail|traceback|crash|broken|why does|not work|doesn't work).*")
                || hasAny(m, "এরর", "ক্র্যাশ", "কাজ করছে না", "কাজ করে না"))) {
            return explainError(err.get(), ctx);
        }
        // 4. Code review.
        if ((m.contains("review") || m.contains("রিভিউ") || "CODE_REVIEWER".equals(mode)) && ctx.code() != null && !ctx.code().isBlank()) {
            return review(ctx);
        }
        // 5. What next / plan.
        if (m.matches(".*\\b(next|plan|roadmap|what should i (learn|do|study))\\b.*")
                || hasAny(m, "এরপর কী", "এরপর কি", "কী শিখব", "কি শিখব", "প্ল্যান", "রোডম্যাপ")) {
            return whatNext(userId, profile);
        }
        // 6. Another exercise.
        if (m.matches(".*\\b(another|more|practi[cs]e|exercise|challenge)\\b.*")
                || hasAny(m, "অনুশীলন", "প্র্যাকটিস", "এক্সারসাইজ", "চ্যালেঞ্জ", "আরেকটি", "আরেকটা")) {
            return practice(userId, ctx, profile);
        }
        // 7. Explain a concept from the curriculum. Titles are matched in English (learners name concepts in
        // English even when they write Bangla); the lessons are then answered in the language of the request.
        CurriculumSnapshot english = curriculum.get(Lang.DEFAULT);
        List<Lesson> found = english == snap ? search(snap, message)
                : search(english, message).stream().map(l -> snap.lesson(l.id()).orElse(l)).toList();
        if (!found.isEmpty()) {
            return explain(found, mode);
        }
        return fallback(mode, ctx);
    }

    /** Bangla trigger words: plain substring match (regex word boundaries do not work for Bangla letters). */
    private static boolean hasAny(String text, String... words) {
        for (String w : words) {
            if (text.contains(w)) {
                return true;
            }
        }
        return false;
    }

    // ---------------------------------------------------------------------------------------------- intents

    private String hint(Long userId, String challengeId) {
        try {
            ChallengeService.HintResult h = challenges.revealHint(userId, challengeId);
            return Lang.pick("**Hint " + (h.index() + 1) + "** - " + h.hint() + "\n\n"
                    + (h.remaining() > 0 ? "_" + h.remaining() + " more hint(s) available. Try this one first._"
                    : "_That was the last hint. Explain your plan to me in one sentence before you write the code._")
                    + "\n\nBefore you change any code: what do you expect your program to print for the first public "
                    + "test, line by line?",
                    "**হিন্ট " + (h.index() + 1) + "** - " + h.hint() + "\n\n"
                    + (h.remaining() > 0 ? "_আরও " + h.remaining() + "টি হিন্ট বাকি আছে। আগে এটি দিয়ে চেষ্টা করুন।_"
                    : "_এটিই ছিল শেষ হিন্ট। কোড লেখার আগে আপনার পরিকল্পনাটি আমাকে এক বাক্যে বুঝিয়ে বলুন।_")
                    + "\n\nকোডে কোনো পরিবর্তন করার আগে বলুন: প্রথম পাবলিক টেস্টের জন্য আপনার প্রোগ্রাম লাইন ধরে ধরে "
                    + "কী প্রিন্ট করবে বলে আপনি আশা করছেন?");
        } catch (RuntimeException e) {
            return Lang.pick("You have seen every hint for this challenge. Let's think together instead:\n\n"
                    + "1. Write the expected output of the smallest test by hand.\n"
                    + "2. Run your code with that input and compare line by line.\n"
                    + "3. The first line that differs points at the bug.\n\n"
                    + "If you have made at least " + ChallengeService.ATTEMPTS_BEFORE_SOLUTION
                    + " real attempts, the solution is unlocked on the challenge page - read it, then close it and "
                    + "re-write it from memory.",
                    "এই চ্যালেঞ্জের সব হিন্ট আপনি দেখে ফেলেছেন। তার বদলে চলুন একসঙ্গে ভাবি:\n\n"
                    + "1. সবচেয়ে ছোট টেস্টটির প্রত্যাশিত আউটপুট হাতে লিখুন।\n"
                    + "2. ওই ইনপুট দিয়ে আপনার কোড রান করুন এবং লাইন ধরে ধরে মিলিয়ে দেখুন।\n"
                    + "3. প্রথম যে লাইনটি মিলবে না, সেটিই বাগের দিকে ইঙ্গিত করে।\n\n"
                    + "আপনি যদি অন্তত " + ChallengeService.ATTEMPTS_BEFORE_SOLUTION
                    + " বার সত্যিকারের চেষ্টা করে থাকেন, তাহলে চ্যালেঞ্জ পেজে সমাধানটি আনলক হয়ে গেছে - সেটি পড়ুন, তারপর বন্ধ করে "
                    + "স্মৃতি থেকে আবার নিজে লিখুন।");
        }
    }

    private String explainError(ErrorKnowledge.Entry e, MentorContext ctx) {
        StringBuilder sb = new StringBuilder();
        sb.append("### ").append(e.name()).append("\n\n").append(e.meaning())
                .append(Lang.pick("\n\n**How to investigate:**\n\n", "\n\n**যেভাবে অনুসন্ধান করবেন:**\n\n"));
        for (int i = 0; i < e.investigate().size(); i++) {
            sb.append(i + 1).append(". ").append(e.investigate().get(i)).append('\n');
        }
        String line = failingLine(ctx.error() == null ? "" : ctx.error());
        if (line != null) {
            sb.append(Lang.pick("\nYour error points at **" + line + "** - start reading there.\n",
                    "\nআপনার এররটি **" + line.replace(" line ", "-এর লাইন ") + "**-এর দিকে ইঙ্গিত করছে - সেখান থেকেই পড়া শুরু করুন।\n"));
        }
        sb.append(Lang.pick("\n**Think about it:** ", "\n**ভেবে দেখুন:** ")).append(e.question()).append("\n\n")
                .append(Lang.pick("Form a hypothesis, change ONE thing, and run again. Tell me what you think the cause is and I "
                        + "will tell you whether your reasoning holds.",
                        "একটি অনুমান দাঁড় করান, শুধু একটি জিনিস বদলান, এবং আবার রান করুন। আপনার মতে কারণটি কী তা আমাকে বলুন, "
                        + "আমি বলে দেব আপনার যুক্তি ঠিক আছে কি না।"));
        return sb.toString();
    }

    static String failingLine(String error) {
        Matcher py = Pattern.compile("File \"([^\"]+)\", line (\\d+)").matcher(error);
        String last = null;
        while (py.find()) {
            if (!py.group(1).contains("python_sandbox") && !py.group(1).startsWith("<")) {
                last = py.group(1).replaceAll(".*[/\\\\]", "") + " line " + py.group(2);
            }
        }
        if (last != null) {
            return last;
        }
        Matcher java = Pattern.compile("at [\\w.$]+\\((\\w+\\.java):(\\d+)\\)").matcher(error);
        if (java.find()) {
            return java.group(1) + " line " + java.group(2);
        }
        Matcher javac = Pattern.compile("(\\w+\\.java):(\\d+): error").matcher(error);
        return javac.find() ? javac.group(1) + " line " + javac.group(2) : null;
    }

    private String review(MentorContext ctx) {
        List<CodeReviewHeuristics.Finding> f = CodeReviewHeuristics.review(ctx.code(), ctx.language());
        StringBuilder sb = new StringBuilder(Lang.pick("### Code review (automated checklist)\n\n",
                "### কোড রিভিউ (স্বয়ংক্রিয় চেকলিস্ট)\n\n"));
        if (f.isEmpty()) {
            sb.append(Lang.pick("I did not find any of the common problems I check for (naming, nesting, error handling, "
                    + "string comparison, SQL injection, mutable defaults...). Nice.\n\n",
                    "আমি যে সাধারণ সমস্যাগুলো খুঁজে দেখি (নামকরণ, নেস্টিং, এরর হ্যান্ডলিং, স্ট্রিং তুলনা, "
                    + "SQL injection, mutable ডিফল্ট...), তার কোনোটিই পাইনি। দারুণ।\n\n"));
        } else {
            for (CodeReviewHeuristics.Finding x : f) {
                sb.append("- **").append(x.area()).append(":** ").append(x.message()).append('\n');
            }
            sb.append('\n');
        }
        sb.append(Lang.pick("Questions a senior reviewer would ask you:\n\n"
                + "1. What happens with empty or invalid input?\n"
                + "2. Could a teammate understand each function from its name alone?\n"
                + "3. How would you test this - which cases prove it works?\n\n"
                + "_This offline review uses fixed rules. Configure Ollama or an AI API in Settings for a deeper, "
                + "design-level review._",
                "একজন সিনিয়র রিভিউয়ার আপনাকে যে প্রশ্নগুলো করতেন:\n\n"
                + "1. ইনপুট খালি বা অবৈধ হলে কী ঘটে?\n"
                + "2. একজন সহকর্মী কি শুধু নাম দেখেই প্রতিটি ফাংশনের কাজ বুঝতে পারবেন?\n"
                + "3. এটি আপনি কীভাবে টেস্ট করবেন - কোন কেসগুলো প্রমাণ করে যে এটি কাজ করে?\n\n"
                + "_এই অফলাইন রিভিউ নির্দিষ্ট কিছু নিয়ম ব্যবহার করে। আরও গভীর, ডিজাইন-পর্যায়ের রিভিউয়ের জন্য Settings থেকে "
                + "Ollama অথবা একটি AI API কনফিগার করুন।_"));
        return sb.toString();
    }

    private String whatNext(Long userId, UserProfile profile) {
        SkillService.Evidence ev = skills.evidence(userId);
        Optional<Lesson> next = skills.recommendedLesson(ev, profile);
        CurriculumSnapshot snap = curriculum.get();
        StringBuilder sb = new StringBuilder(Lang.pick("### Your next step\n\n", "### আপনার পরের ধাপ\n\n"));
        if (next.isPresent()) {
            Lesson l = next.get();
            String link = "**[" + l.title() + "](/learn/" + l.id() + ")**";
            String moduleTitle = snap.module(l.moduleId()).map(x -> x.title()).orElse("");
            sb.append(Lang.pick("Continue with " + link + " (" + moduleTitle + ", about " + l.minutes() + " min).\n\n",
                    "এরপর " + link + " লেসনটি চালিয়ে যান (" + moduleTitle + ", প্রায় " + l.minutes() + " মিনিট)।\n\n"));
        } else {
            sb.append(Lang.pick("You have completed every written lesson of your path. Build a project to prove it: [Projects](/projects).\n\n",
                    "আপনি আপনার পথের সব লিখিত লেসন শেষ করেছেন। সেটি প্রমাণ করতে একটি প্রজেক্ট বানান: [প্রজেক্ট](/projects)।\n\n"));
        }
        List<String> weak = ev.lessons().values().stream()
                .filter(p -> p.getQuizAttempts() > 0 && p.getQuizBestScore() < 80)
                .sorted(Comparator.comparingInt(p -> p.getQuizBestScore()))
                .limit(3).map(p -> snap.lesson(p.getLessonId()).map(Lesson::title).orElse(p.getLessonId())).toList();
        if (!weak.isEmpty()) {
            String topics = String.join(", ", weak);
            sb.append(Lang.pick("Topics to revise (quiz below 80%): " + topics + ".\n\n",
                    "যে টপিকগুলো রিভিশন দেওয়া দরকার (কুইজে ৮০%-এর কম): " + topics + "।\n\n"));
        }
        int minutes = profile == null ? 60 : profile.getDailyMinutes();
        sb.append(Lang.pick("A balanced " + minutes + "-minute session: "
                + Math.round(minutes * 0.25) + " min learn a concept, "
                + Math.round(minutes * 0.35) + " min write code, "
                + Math.round(minutes * 0.25) + " min solve a challenge, "
                + Math.round(minutes * 0.15) + " min review and debug.\n\n"
                + "See the full plan on the [Planner](/planner) page.",
                minutes + " মিনিটের একটি ভারসাম্যপূর্ণ সেশন: "
                + Math.round(minutes * 0.25) + " মিনিট একটি ধারণা শেখা, "
                + Math.round(minutes * 0.35) + " মিনিট কোড লেখা, "
                + Math.round(minutes * 0.25) + " মিনিট একটি চ্যালেঞ্জ সমাধান করা, "
                + Math.round(minutes * 0.15) + " মিনিট রিভিউ ও ডিবাগ করা।\n\n"
                + "পুরো পরিকল্পনাটি [প্ল্যানার](/planner) পেজে দেখুন।"));
        return sb.toString();
    }

    private String practice(Long userId, MentorContext ctx, UserProfile profile) {
        CurriculumSnapshot snap = curriculum.get();
        String module = ctx.lessonId() != null ? snap.lesson(ctx.lessonId()).map(Lesson::moduleId).orElse(null)
                : ctx.challengeId() != null ? snap.challenge(ctx.challengeId()).map(Challenge::moduleId).orElse(null) : null;
        SkillService.Evidence ev = skills.evidence(userId);
        List<Challenge> pool = module != null ? snap.challengesOfModule(module)
                : skills.recommendedLesson(ev, profile).map(l -> snap.challengesOfModule(l.moduleId())).orElse(List.of());
        List<Challenge> open = pool.stream().filter(c -> !ev.solved(c.id()) && !c.id().equals(ctx.challengeId())).toList();
        if (open.isEmpty()) {
            return Lang.pick("You have solved every challenge for this topic. Try the [Challenges](/challenges) page filtered by "
                    + "your track, or a [Debugging Lab](/debug-lab) mission.",
                    "এই টপিকের সব চ্যালেঞ্জ আপনি সমাধান করে ফেলেছেন। আপনার ট্র্যাক দিয়ে ফিল্টার করে [চ্যালেঞ্জ](/challenges) পেজটি "
                    + "দেখুন, অথবা [ডিবাগিং ল্যাব](/debug-lab)-এর একটি মিশন চেষ্টা করুন।");
        }
        StringBuilder sb = new StringBuilder(Lang.pick("Here is practice for this topic, easiest first:\n\n",
                "এই টপিকের জন্য অনুশীলন, সবচেয়ে সহজটি আগে:\n\n"));
        open.stream().limit(3).forEach(c -> sb.append("- [").append(c.title()).append("](/challenges/").append(c.id())
                .append(") - ").append(c.difficulty()).append(", ").append(c.type()).append(", ~").append(c.minutes())
                .append(Lang.pick(" min\n", " মিনিট\n")));
        sb.append(Lang.pick("\nSolve it without hints first. Hints reduce XP a little; honest attempts teach the most.",
                "\nআগে হিন্ট ছাড়াই সমাধান করার চেষ্টা করুন। হিন্ট নিলে XP একটু কমে; সৎভাবে নিজে চেষ্টা করলেই সবচেয়ে বেশি শেখা হয়।"));
        return sb.toString();
    }

    static List<Lesson> search(CurriculumSnapshot snap, String query) {
        if (query == null) {
            return List.of();
        }
        List<String> words = Arrays.stream(query.toLowerCase(Locale.ROOT).split("[^a-z0-9+#]+"))
                .filter(w -> w.length() > 1 && !STOP.contains(w)).toList();
        if (words.isEmpty()) {
            return List.of();
        }
        record Scored(Lesson l, int score) {
        }
        List<Scored> scored = new ArrayList<>();
        for (Lesson l : snap.lessons().values()) {
            String title = l.title().toLowerCase(Locale.ROOT);
            String obj = String.join(" ", l.objectives()).toLowerCase(Locale.ROOT);
            int s = 0;
            for (String w : words) {
                if (title.contains(w)) {
                    s += 5;
                }
                if (obj.contains(w)) {
                    s += 2;
                }
            }
            if (s >= 5) {
                scored.add(new Scored(l, s));
            }
        }
        return scored.stream().sorted(Comparator.comparingInt(Scored::score).reversed()
                        .thenComparing(x -> CurriculumSnapshot.difficultyRank(x.l().difficulty())))
                .limit(3).map(Scored::l).toList();
    }

    private String explain(List<Lesson> found, String mode) {
        Lesson best = found.getFirst();
        StringBuilder sb = new StringBuilder("### ").append(best.title()).append("\n\n");
        String simple = localSection(best, "The simple explanation");
        String analogy = localSection(best, "Real-world analogy");
        sb.append(shorten(simple, 900)).append("\n\n");
        if (!analogy.isBlank()) {
            sb.append(Lang.pick("**Analogy:** ", "**উপমা:** ")).append(shorten(analogy, 450)).append("\n\n");
        }
        sb.append(Lang.pick("Read the full lesson: ", "পুরো লেসনটি পড়ুন: "))
                .append("[").append(best.title()).append("](/learn/").append(best.id()).append(")");
        if (found.size() > 1) {
            sb.append(Lang.pick("\n\nRelated: ", "\n\nসম্পর্কিত: ")).append(found.subList(1, found.size()).stream()
                    .map(l -> "[" + l.title() + "](/learn/" + l.id() + ")").collect(Collectors.joining(", ")));
        }
        sb.append("\n\n").append("SOCRATIC_TUTOR".equals(mode)
                ? Lang.pick("**Your turn:** explain this idea back to me in your own words, with one example from daily life.",
                "**এবার আপনার পালা:** দৈনন্দিন জীবনের একটি উদাহরণ দিয়ে এই ধারণাটি নিজের ভাষায় আমাকে বুঝিয়ে বলুন।")
                : Lang.pick("**Check yourself:** can you explain it in two sentences to a friend? If not, re-read the walkthrough.",
                "**নিজেকে যাচাই করুন:** আপনি কি এটি দুই বাক্যে একজন বন্ধুকে বুঝিয়ে বলতে পারবেন? না পারলে ধাপে ধাপে বিশ্লেষণের অংশটি আবার পড়ুন।"));
        return sb.toString();
    }

    /**
     * A lesson section by its English heading. A translated lesson has translated headings, so the section is found
     * by its position: the same number of {@code ##} headings in, as in the English lesson.
     */
    private String localSection(Lesson lesson, String heading) {
        String direct = section(lesson.body(), heading);
        if (!direct.isBlank() || Lang.DEFAULT.equals(Lang.current())) {
            return direct;
        }
        List<String> englishHeadings = headings(curriculum.get(Lang.DEFAULT).lesson(lesson.id()).map(Lesson::body).orElse(""));
        List<String> localHeadings = headings(lesson.body());
        int at = englishHeadings.indexOf(heading);
        if (at < 0 || englishHeadings.size() != localHeadings.size()) {
            return "";
        }
        return section(lesson.body(), localHeadings.get(at));
    }

    /** The {@code ##} headings of a lesson body in order; lines inside code fences are not headings. */
    static List<String> headings(String body) {
        List<String> out = new ArrayList<>();
        boolean fenced = false;
        for (String line : (body == null ? "" : body).split("\n")) {
            String t = line.stripTrailing();
            if (t.stripLeading().startsWith("```")) {
                fenced = !fenced;
            } else if (!fenced && t.matches("##\\s+.*")) {
                out.add(t.replaceFirst("^##\\s+", "").strip());
            }
        }
        return out;
    }

    static String section(String body, String heading) {
        Matcher mm = Pattern.compile("^##\\s+" + Pattern.quote(heading) + "\\s*$(.*?)(?=^##\\s|\\z)",
                Pattern.MULTILINE | Pattern.DOTALL).matcher(body == null ? "" : body);
        return mm.find() ? mm.group(1).strip() : "";
    }

    private static String shorten(String s, int max) {
        if (s.length() <= max) {
            return s;
        }
        int cut = s.lastIndexOf("\n\n", max);
        if (cut < max / 2) {
            cut = s.lastIndexOf(". ", max);
        }
        String head = s.substring(0, Math.max(cut, max / 2)).strip();
        // never leave an unclosed code fence behind
        if ((head.split("```", -1).length - 1) % 2 == 1) {
            head = head.substring(0, head.lastIndexOf("```")).strip();
        }
        return head + " ...";
    }

    private String interview(Long userId, UserProfile profile, String message, MentorContext ctx, String previous) {
        CurriculumSnapshot snap = curriculum.get();
        StringBuilder sb = new StringBuilder();
        Matcher mk = QUESTION_MARKER.matcher(previous == null ? "" : previous);
        if (mk.find() && message != null && !message.isBlank() && !message.trim().equalsIgnoreCase("start")
                && !message.trim().equals("শুরু")) {
            Optional<InterviewQuestion> asked = snap.interview(mk.group(1)).flatMap(b -> b.questions().stream()
                    .filter(q -> q.id().equals(mk.group(2))).findFirst());
            if (asked.isPresent()) {
                // keyword scoring needs the English key points, whatever language the learner reads in
                List<String> english = curriculum.get("en").interview(mk.group(1)).stream()
                        .flatMap(b -> b.questions().stream()).filter(q -> q.id().equals(mk.group(2))).findFirst()
                        .map(InterviewQuestion::keyPoints).orElse(asked.get().keyPoints());
                KeyPointScorer.Result r = KeyPointScorer.score(english, message);
                // the learner reads the missed points in their own language when the translation lines up
                List<String> local = asked.get().keyPoints();
                List<String> missed = english.size() != local.size() ? r.missed()
                        : r.missed().stream().map(k -> local.get(english.indexOf(k))).toList();
                sb.append(Lang.pick("**Feedback:** you covered " + r.coverage() + "% of the key points.\n\n",
                        "**ফিডব্যাক:** আপনি মূল পয়েন্টগুলোর " + r.coverage() + "% কভার করেছেন।\n\n"));
                if (!missed.isEmpty()) {
                    String points = String.join("; ", missed);
                    sb.append(Lang.pick("Points an interviewer would still expect: " + points + ".\n\n",
                            "যে পয়েন্টগুলো একজন ইন্টারভিউয়ার এরপরও আশা করতেন: " + points + "।\n\n"));
                }
                sb.append(Lang.pick("**Model answer:**\n\n", "**আদর্শ উত্তর:**\n\n")).append(asked.get().answer()).append("\n\n---\n\n");
            }
        }
        String bankId = ctx.interviewBank() != null ? ctx.interviewBank()
                : snap.track(profile == null ? "fundamentals" : profile.getCareerTrack()).map(t -> t.interview()).orElse("fundamentals");
        InterviewBank bank = snap.interview(bankId == null ? "fundamentals" : bankId)
                .or(() -> snap.interview("fundamentals")).orElse(null);
        if (bank == null || bank.questions().isEmpty()) {
            return sb + Lang.pick("No interview questions are available for this track yet.",
                    "এই ট্র্যাকের জন্য এখনো কোনো ইন্টারভিউ প্রশ্ন নেই।");
        }
        InterviewQuestion q = bank.questions().get(new Random(userId * 31L + System.nanoTime()).nextInt(bank.questions().size()));
        sb.append(Lang.pick("**Interview question** (", "**ইন্টারভিউ প্রশ্ন** (")).append(q.type()).append(", ").append(q.difficulty()).append("):\n\n> ")
                .append(q.question()).append(Lang.pick("\n\nAnswer in your own words, as you would speak in a real interview.",
                        "\n\nসত্যিকারের ইন্টারভিউতে যেভাবে বলতেন, সেভাবে নিজের ভাষায় উত্তর দিন।"))
                .append("\n\n<!-- interview:").append(bank.id()).append(':').append(q.id()).append(" -->");
        return sb.toString();
    }

    private String fallback(String mode, MentorContext ctx) {
        if ("bn".equals(Lang.current())) {
            return """
                    আমি আপনার **অফলাইন মেন্টর**। আমি কোনো AI মডেল ব্যবহার করি না, তাই এই প্ল্যাটফর্মের নিজস্ব লেসন, \
                    হিন্ট ও এরর গাইড থেকেই উত্তর দিই। আমি যা পারি:

                    - **একটি ধারণা ব্যাখ্যা করা**: "explain recursion", "what is dependency injection"
                    - **এরর নিয়ে সাহায্য করা**: এরর মেসেজটি পেস্ট করুন, অথবা ব্যর্থ হওয়া কোনো রান থেকে আমাকে খুলুন
                    - আপনি যে চ্যালেঞ্জটি সমাধান করছেন তার **হিন্ট দেওয়া**: "give me a hint"
                    - **আপনার কোড রিভিউ করা**: এডিটর থেকে আমাকে খুলে বলুন "review my code"
                    - **আপনার শেখার পরিকল্পনা করা**: "what should I learn next?"
                    - **আরও অনুশীলন**: "give me another exercise"
                    - **মক ইন্টারভিউ**: মোড বদলে *Interviewer* করুন

                    ধারণাটির নাম ব্যবহার করে আবার লিখে দেখুন, অথবা এররের হুবহু লেখাটি পেস্ট করুন।"""
                    + (ctx.challengeId() != null ? "\n\nআপনি একটি চ্যালেঞ্জ নিয়ে কাজ করছেন - আটকে গেলে যেকোনো সময় একটি **হিন্ট** চেয়ে নিন।" : "");
        }
        return """
                I'm your **offline mentor**. I don't use an AI model, so I answer from this platform's own lessons, \
                hints and error guides. I can:

                - **Explain a concept**: "explain recursion", "what is dependency injection"
                - **Help with an error**: paste the error message or open me from a failed run
                - **Give a hint** on the challenge you are solving: "give me a hint"
                - **Review your code**: open me from the editor and say "review my code"
                - **Plan your learning**: "what should I learn next?"
                - **More practice**: "give me another exercise"
                - **Mock interview**: switch the mode to *Interviewer*

                Try rephrasing with the name of the concept or paste the exact error text."""
                + (ctx.challengeId() != null ? "\n\nYou are working on a challenge - ask for a **hint** whenever you are stuck." : "");
    }
}
