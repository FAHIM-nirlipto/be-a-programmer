package com.beaprogrammer.learning;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.learning.ChallengeService.ChallengeSummary;
import com.beaprogrammer.learning.ChallengeService.ChallengeView;
import com.beaprogrammer.learning.ChallengeService.HintResult;
import com.beaprogrammer.learning.ChallengeService.HypothesisResult;
import com.beaprogrammer.learning.ChallengeService.SolutionView;
import com.beaprogrammer.learning.ChallengeService.SubmitRequest;
import com.beaprogrammer.learning.ChallengeService.SubmitResult;
import com.beaprogrammer.learning.LessonService.ExerciseResult;
import com.beaprogrammer.learning.LessonService.LessonView;
import com.beaprogrammer.learning.LessonService.QuizResult;
import com.beaprogrammer.security.CurrentUser;
import com.beaprogrammer.security.RateLimitGuard;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class LearningController {

    private final LessonService lessons;
    private final ChallengeService challenges;
    private final RateLimitGuard guard;
    private final AppProperties props;

    public LearningController(LessonService lessons, ChallengeService challenges, RateLimitGuard guard,
                              AppProperties props) {
        this.lessons = lessons;
        this.challenges = challenges;
        this.guard = guard;
        this.props = props;
    }

    // -------------------------------------------------------------------------------------------- lessons

    @GetMapping("/api/lessons/{id}")
    public LessonView lesson(@PathVariable String id, @RequestParam(required = false) String lang) {
        return lessons.view(CurrentUser.id(), id, lang);
    }

    public record QuizRequest(Map<String, Object> answers) {
    }

    @PostMapping("/api/lessons/{id}/quiz")
    public QuizResult quiz(@PathVariable String id, @RequestBody QuizRequest req) {
        return lessons.submitQuiz(CurrentUser.id(), id, req.answers());
    }

    public record CodeRequest(@Size(max = 200_000) String code) {
    }

    @PostMapping("/api/lessons/{id}/exercise")
    public ExerciseResult exercise(@PathVariable String id, @RequestBody CodeRequest req) {
        Long uid = CurrentUser.id();
        guard.check("run", String.valueOf(uid), props.getRateLimit().getRunsPerMinute());
        return lessons.checkExercise(uid, id, req.code());
    }

    @GetMapping("/api/lessons/{id}/exercise/solution")
    public Map<String, String> exerciseSolution(@PathVariable String id) {
        return Map.of("solution", lessons.exerciseSolution(CurrentUser.id(), id));
    }

    // -------------------------------------------------------------------------------------------- challenges

    @GetMapping("/api/challenges")
    public List<ChallengeSummary> challenges(@RequestParam(required = false) String track,
                                             @RequestParam(required = false) String type,
                                             @RequestParam(required = false) String difficulty,
                                             @RequestParam(required = false) String module,
                                             @RequestParam(required = false) String q) {
        return challenges.list(CurrentUser.id(), track, type, difficulty, module, q);
    }

    @GetMapping("/api/challenges/weekly")
    public Map<String, Object> weekly() {
        return challenges.weeklyChallenge()
                .<Map<String, Object>>map(c -> Map.of("week", challenges.weekKey(), "challenge",
                        challenges.view(CurrentUser.id(), c.id())))
                .orElse(Map.of("week", challenges.weekKey()));
    }

    @GetMapping("/api/challenges/{id}")
    public ChallengeView challenge(@PathVariable String id) {
        return challenges.view(CurrentUser.id(), id);
    }

    @PostMapping("/api/challenges/{id}/hint")
    public HintResult hint(@PathVariable String id) {
        return challenges.revealHint(CurrentUser.id(), id);
    }

    public record HypothesisRequest(int index) {
    }

    @PostMapping("/api/challenges/{id}/hypothesis")
    public HypothesisResult hypothesis(@PathVariable String id, @RequestBody HypothesisRequest req) {
        return challenges.checkHypothesis(CurrentUser.id(), id, req.index());
    }

    @PostMapping("/api/challenges/{id}/submit")
    public SubmitResult submit(@PathVariable String id, @RequestBody SubmitRequest req) {
        Long uid = CurrentUser.id();
        guard.check("run", String.valueOf(uid), props.getRateLimit().getRunsPerMinute());
        return challenges.submit(uid, id, req);
    }

    @PostMapping("/api/challenges/{id}/solution")
    public SolutionView solution(@PathVariable String id) {
        return challenges.revealSolution(CurrentUser.id(), id);
    }
}
