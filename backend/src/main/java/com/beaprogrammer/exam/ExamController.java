package com.beaprogrammer.exam;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.exam.ExamService.AttemptSummary;
import com.beaprogrammer.exam.ExamService.ExamResult;
import com.beaprogrammer.exam.ExamService.ExamView;
import com.beaprogrammer.security.CurrentUser;
import com.beaprogrammer.security.RateLimitGuard;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private final ExamService exams;
    private final RateLimitGuard guard;
    private final AppProperties props;

    public ExamController(ExamService exams, RateLimitGuard guard, AppProperties props) {
        this.exams = exams;
        this.guard = guard;
        this.props = props;
    }

    @GetMapping
    public List<AttemptSummary> history() {
        return exams.history(CurrentUser.id());
    }

    /** stageId is optional: without it the exam covers the whole track. */
    public record StartRequest(@NotBlank String trackId, String stageId) {
    }

    @PostMapping
    public ExamView start(@Valid @RequestBody StartRequest req) {
        return exams.start(CurrentUser.id(), req.trackId(), req.stageId());
    }

    @GetMapping("/{id}")
    public ExamView view(@PathVariable Long id) {
        return exams.view(CurrentUser.id(), id);
    }

    public record SubmitRequest(@Size(max = 100) Map<String, Object> answers,
                                @Size(max = 10) Map<String, @Size(max = 200_000) String> code) {
    }

    @PostMapping("/{id}/submit")
    public ExamResult submit(@PathVariable Long id, @Valid @RequestBody SubmitRequest req) {
        Long uid = CurrentUser.id();
        guard.check("run", String.valueOf(uid), props.getRateLimit().getRunsPerMinute());
        return exams.submit(uid, id, req.answers(), req.code());
    }
}
