package com.beaprogrammer.planner;

import com.beaprogrammer.security.CurrentUser;
import jakarta.validation.constraints.Size;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/planner")
public class PlannerController {

    private final PlannerService planner;

    public PlannerController(PlannerService planner) {
        this.planner = planner;
    }

    @GetMapping("/plan")
    public PlannerService.Plan plan() {
        return planner.plan(CurrentUser.id());
    }

    @PostMapping("/generate")
    public List<ScheduledItem> generate(@RequestParam(defaultValue = "14") int days) {
        return planner.generate(CurrentUser.id(), Math.max(1, Math.min(days, 28)));
    }

    @GetMapping("/items")
    public List<ScheduledItem> items(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                     @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return planner.items(CurrentUser.id(), from, to);
    }

    public record DoneRequest(boolean done) {
    }

    @PatchMapping("/items/{id}")
    public ScheduledItem done(@PathVariable Long id, @RequestBody DoneRequest req) {
        return planner.setDone(CurrentUser.id(), id, req.done());
    }

    @PostMapping("/reschedule-missed")
    public Map<String, Integer> reschedule() {
        return Map.of("moved", planner.rescheduleMissed(CurrentUser.id()));
    }

    public record SessionRequest(int minutes, @Size(max = 300) String note) {
    }

    @PostMapping("/sessions")
    @ResponseStatus(HttpStatus.CREATED)
    public LearningSession log(@RequestBody SessionRequest req) {
        return planner.logSession(CurrentUser.id(), req.minutes(), req.note());
    }

    @GetMapping("/sessions")
    public List<LearningSession> sessions() {
        return planner.recentSessions(CurrentUser.id());
    }
}
