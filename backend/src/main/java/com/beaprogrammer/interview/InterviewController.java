package com.beaprogrammer.interview;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.InterviewBank;
import com.beaprogrammer.curriculum.model.Curriculum.InterviewQuestion;
import com.beaprogrammer.gamification.GamificationService;
import com.beaprogrammer.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Interview preparation: question banks per career, self-practice with key-point feedback and model answers.
 * Passing practice questions is not a guarantee of employment - the UI says so.
 */
@RestController
@RequestMapping("/api/interview")
public class InterviewController {

    private final CurriculumService curriculum;
    private final InterviewAttemptRepository attempts;
    private final GamificationService gamification;
    private final Clock clock;

    public InterviewController(CurriculumService curriculum, InterviewAttemptRepository attempts,
                               GamificationService gamification, Clock clock) {
        this.curriculum = curriculum;
        this.attempts = attempts;
        this.gamification = gamification;
        this.clock = clock;
    }

    public record BankSummary(String id, String title, String trackId, int questions, Map<String, Long> byType,
                              int answered) {
    }

    @GetMapping("/banks")
    public List<BankSummary> banks() {
        Long uid = CurrentUser.id();
        return curriculum.get().interviews().values().stream()
                .sorted(Comparator.comparing(b -> curriculum.get().track(b.trackId()).map(t -> t.order()).orElse(99)))
                .map(b -> new BankSummary(b.id(), b.title(), b.trackId(), b.questions().size(),
                        b.questions().stream().collect(Collectors.groupingBy(InterviewQuestion::type, Collectors.counting())),
                        (int) attempts.findByUserIdAndBankIdOrderByCreatedAtDesc(uid, b.id()).stream()
                                .map(InterviewAttempt::getQuestionId).distinct().count()))
                .toList();
    }

    /** Questions WITHOUT model answers or key points - those come back after the learner answers. */
    public record QuestionView(String id, String type, String difficulty, String question, String challenge,
                               boolean answered, Integer lastCoverage) {
    }

    @GetMapping("/banks/{id}")
    public Map<String, Object> bank(@PathVariable String id) {
        InterviewBank b = bankOr404(id);
        Map<String, InterviewAttempt> last = attempts.findByUserIdAndBankIdOrderByCreatedAtDesc(CurrentUser.id(), id).stream()
                .collect(Collectors.toMap(InterviewAttempt::getQuestionId, a -> a, (a, x) -> a));
        List<QuestionView> qs = b.questions().stream().map(q -> new QuestionView(q.id(), q.type(), q.difficulty(),
                q.question(), q.challenge(), last.containsKey(q.id()),
                last.containsKey(q.id()) ? last.get(q.id()).getKeypointCoverage() : null)).toList();
        return Map.of("id", b.id(), "title", b.title(), "trackId", b.trackId(), "questions", qs);
    }

    public record AnswerRequest(@NotBlank @Size(max = 20000) String answer, @Min(1) @Max(5) Integer selfScore) {
    }

    public record AnswerResult(int coverage, List<String> covered, List<String> missed, String modelAnswer,
                               String challenge, int xp) {
    }

    @PostMapping("/banks/{bankId}/questions/{questionId}/answer")
    @Transactional
    public AnswerResult answer(@PathVariable String bankId, @PathVariable String questionId,
                               @Valid @RequestBody AnswerRequest req) {
        Long uid = CurrentUser.id();
        InterviewQuestion q = bankOr404(bankId).questions().stream().filter(x -> x.id().equals(questionId)).findFirst()
                .orElseThrow(() -> ApiException.notFound("Question"));
        // scoring matches English keywords, so it always uses the English key points; the learner is shown the
        // same points in their own language
        List<String> english = curriculum.get(Lang.DEFAULT).interview(bankId).stream().flatMap(b -> b.questions().stream())
                .filter(x -> x.id().equals(questionId)).findFirst().map(InterviewQuestion::keyPoints).orElse(q.keyPoints());
        KeyPointScorer.Result scored = KeyPointScorer.score(english, req.answer());
        boolean aligned = english.size() == q.keyPoints().size();
        KeyPointScorer.Result r = !aligned ? scored : new KeyPointScorer.Result(scored.coverage(),
                scored.hit().stream().map(k -> q.keyPoints().get(english.indexOf(k))).toList(),
                scored.missed().stream().map(k -> q.keyPoints().get(english.indexOf(k))).toList());
        InterviewAttempt a = new InterviewAttempt();
        a.setUserId(uid);
        a.setBankId(bankId);
        a.setQuestionId(questionId);
        a.setAnswer(req.answer());
        a.setKeypointCoverage(r.coverage());
        a.setSelfScore(req.selfScore());
        a.setCreatedAt(clock.instant());
        attempts.saveAndFlush(a);
        int xp = 0;
        if (req.answer().strip().split("\\s+").length >= 15) {   // a real attempt, not a one-word click-through
            xp = gamification.reward(uid, "INTERVIEW", bankId + ":" + questionId,
                    gamification.xpRule("interviewAnswer", 5), Lang.pick("Interview practice", "ইন্টারভিউ অনুশীলন")).xp();
        }
        return new AnswerResult(r.coverage(), r.hit(), r.missed(), q.answer(), q.challenge(), xp);
    }

    private InterviewBank bankOr404(String id) {
        return curriculum.get().interview(id).orElseThrow(() -> ApiException.notFound("Interview bank"));
    }
}
