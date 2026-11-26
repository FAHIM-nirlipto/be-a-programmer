package com.beaprogrammer.mentor;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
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
        if (ctx.challengeId() != null && m.matches(".*\\b(hint|stuck|clue|help me)\\b.*")) {
            return hint(userId, ctx.challengeId());
        }
        // 3. Errors: from the context or pasted in the message.
        String errorText = ctx.error() != null && !ctx.error().isBlank() ? ctx.error() : message;
        Optional<ErrorKnowledge.Entry> err = ErrorKnowledge.match(errorText);
        if (err.isPresent() && (ctx.error() != null || m.matches(".*(error|exception|fail|traceback|crash|broken|why does|not work|doesn't work).*"))) {
            return explainError(err.get(), ctx);
        }
        // 4. Code review.
        if ((m.contains("review") || "CODE_REVIEWER".equals(mode)) && ctx.code() != null && !ctx.code().isBlank()) {
            return review(ctx);
        }
        // 5. What next / plan.
        if (m.matches(".*\\b(next|plan|roadmap|what should i (learn|do|study))\\b.*")) {
            return whatNext(userId, profile);
        }
        // 6. Another exercise.
        if (m.matches(".*\\b(another|more|practi[cs]e|exercise|challenge)\\b.*")) {
            return practice(userId, ctx, profile);
        }
        // 7. Explain a concept from the curriculum.
        List<Lesson> found = search(snap, message);
        if (!found.isEmpty()) {
            return explain(found, mode);
        }
        return fallback(mode, ctx);
    }

    // ---------------------------------------------------------------------------------------------- intents

    private String hint(Long userId, String challengeId) {
        try {
            ChallengeService.HintResult h = challenges.revealHint(userId, challengeId);
            return "**Hint " + (h.index() + 1) + "** - " + h.hint() + "\n\n"
                    + (h.remaining() > 0 ? "_" + h.remaining() + " more hint(s) available. Try this one first._"
                    : "_That was the last hint. Explain your plan to me in one sentence before you write the code._")
                    + "\n\nBefore you change any code: what do you expect your program to print for the first public "
                    + "test, line by line?";
        } catch (RuntimeException e) {
            return "You have seen every hint for this challenge. Let's think together instead:\n\n"
                    + "1. Write the expected output of the smallest test by hand.\n"
                    + "2. Run your code with that input and compare line by line.\n"
                    + "3. The first line that differs points at the bug.\n\n"
                    + "If you have made at least " + ChallengeService.ATTEMPTS_BEFORE_SOLUTION
                    + " real attempts, the solution is unlocked on the challenge page - read it, then close it and "
                    + "re-write it from memory.";
        }
    }

    private String explainError(ErrorKnowledge.Entry e, MentorContext ctx) {
        StringBuilder sb = new StringBuilder();
        sb.append("### ").append(e.name()).append("\n\n").append(e.meaning()).append("\n\n**How to investigate:**\n\n");
        for (int i = 0; i < e.investigate().size(); i++) {
            sb.append(i + 1).append(". ").append(e.investigate().get(i)).append('\n');
        }
        String line = failingLine(ctx.error() == null ? "" : ctx.error());
        if (line != null) {
            sb.append("\nYour error points at **").append(line).append("** - start reading there.\n");
        }
        sb.append("\n**Think about it:** ").append(e.question()).append("\n\n")
                .append("Form a hypothesis, change ONE thing, and run again. Tell me what you think the cause is and I "
                        + "will tell you whether your reasoning holds.");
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
        StringBuilder sb = new StringBuilder("### Code review (automated checklist)\n\n");
        if (f.isEmpty()) {
            sb.append("I did not find any of the common problems I check for (naming, nesting, error handling, "
                    + "string comparison, SQL injection, mutable defaults...). Nice.\n\n");
        } else {
            for (CodeReviewHeuristics.Finding x : f) {
                sb.append("- **").append(x.area()).append(":** ").append(x.message()).append('\n');
            }
            sb.append('\n');
        }
        sb.append("Questions a senior reviewer would ask you:\n\n")
                .append("1. What happens with empty or invalid input?\n")
                .append("2. Could a teammate understand each function from its name alone?\n")
                .append("3. How would you test this - which cases prove it works?\n\n")
                .append("_This offline review uses fixed rules. Configure Ollama or an AI API in Settings for a deeper, "
                        + "design-level review._");
        return sb.toString();
    }

    private String whatNext(Long userId, UserProfile profile) {
        SkillService.Evidence ev = skills.evidence(userId);
        Optional<Lesson> next = skills.recommendedLesson(ev, profile);
        CurriculumSnapshot snap = curriculum.get();
        StringBuilder sb = new StringBuilder("### Your next step\n\n");
        if (next.isPresent()) {
            Lesson l = next.get();
            sb.append("Continue with **[").append(l.title()).append("](/learn/").append(l.id()).append(")** (")
                    .append(snap.module(l.moduleId()).map(x -> x.title()).orElse("")).append(", about ")
                    .append(l.minutes()).append(" min).\n\n");
        } else {
            sb.append("You have completed every written lesson of your path. Build a project to prove it: [Projects](/projects).\n\n");
        }
        List<String> weak = ev.lessons().values().stream()
                .filter(p -> p.getQuizAttempts() > 0 && p.getQuizBestScore() < 80)
                .sorted(Comparator.comparingInt(p -> p.getQuizBestScore()))
                .limit(3).map(p -> snap.lesson(p.getLessonId()).map(Lesson::title).orElse(p.getLessonId())).toList();
        if (!weak.isEmpty()) {
            sb.append("Topics to revise (quiz below 80%): ").append(String.join(", ", weak)).append(".\n\n");
        }
        int minutes = profile == null ? 60 : profile.getDailyMinutes();
        sb.append("A balanced ").append(minutes).append("-minute session: ")
                .append(Math.round(minutes * 0.25)).append(" min learn a concept, ")
                .append(Math.round(minutes * 0.35)).append(" min write code, ")
                .append(Math.round(minutes * 0.25)).append(" min solve a challenge, ")
                .append(Math.round(minutes * 0.15)).append(" min review and debug.\n\n")
                .append("See the full plan on the [Planner](/planner) page.");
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
            return "You have solved every challenge for this topic. Try the [Challenges](/challenges) page filtered by "
                    + "your track, or a [Debugging Lab](/debug-lab) mission.";
        }
        StringBuilder sb = new StringBuilder("Here is practice for this topic, easiest first:\n\n");
        open.stream().limit(3).forEach(c -> sb.append("- [").append(c.title()).append("](/challenges/").append(c.id())
                .append(") - ").append(c.difficulty()).append(", ").append(c.type()).append(", ~").append(c.minutes())
                .append(" min\n"));
        sb.append("\nSolve it without hints first. Hints reduce XP a little; honest attempts teach the most.");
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
        String simple = section(best.body(), "The simple explanation");
        String analogy = section(best.body(), "Real-world analogy");
        sb.append(shorten(simple, 900)).append("\n\n");
        if (!analogy.isBlank()) {
            sb.append("**Analogy:** ").append(shorten(analogy, 450)).append("\n\n");
        }
        sb.append("Read the full lesson: [").append(best.title()).append("](/learn/").append(best.id()).append(")");
        if (found.size() > 1) {
            sb.append("\n\nRelated: ").append(found.subList(1, found.size()).stream()
                    .map(l -> "[" + l.title() + "](/learn/" + l.id() + ")").collect(Collectors.joining(", ")));
        }
        sb.append("\n\n").append("SOCRATIC_TUTOR".equals(mode)
                ? "**Your turn:** explain this idea back to me in your own words, with one example from daily life."
                : "**Check yourself:** can you explain it in two sentences to a friend? If not, re-read the walkthrough.");
        return sb.toString();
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
        if (mk.find() && message != null && !message.isBlank() && !message.trim().equalsIgnoreCase("start")) {
            Optional<InterviewQuestion> asked = snap.interview(mk.group(1)).flatMap(b -> b.questions().stream()
                    .filter(q -> q.id().equals(mk.group(2))).findFirst());
            if (asked.isPresent()) {
                KeyPointScorer.Result r = KeyPointScorer.score(asked.get().keyPoints(), message);
                sb.append("**Feedback:** you covered ").append(r.coverage()).append("% of the key points.\n\n");
                if (!r.missed().isEmpty()) {
                    sb.append("Points an interviewer would still expect: ").append(String.join("; ", r.missed())).append(".\n\n");
                }
                sb.append("**Model answer:**\n\n").append(asked.get().answer()).append("\n\n---\n\n");
            }
        }
        String bankId = ctx.interviewBank() != null ? ctx.interviewBank()
                : snap.track(profile == null ? "fundamentals" : profile.getCareerTrack()).map(t -> t.interview()).orElse("fundamentals");
        InterviewBank bank = snap.interview(bankId == null ? "fundamentals" : bankId)
                .or(() -> snap.interview("fundamentals")).orElse(null);
        if (bank == null || bank.questions().isEmpty()) {
            return sb + "No interview questions are available for this track yet.";
        }
        InterviewQuestion q = bank.questions().get(new Random(userId * 31L + System.nanoTime()).nextInt(bank.questions().size()));
        sb.append("**Interview question** (").append(q.type()).append(", ").append(q.difficulty()).append("):\n\n> ")
                .append(q.question()).append("\n\nAnswer in your own words, as you would speak in a real interview.")
                .append("\n\n<!-- interview:").append(bank.id()).append(':').append(q.id()).append(" -->");
        return sb.toString();
    }

    private String fallback(String mode, MentorContext ctx) {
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
