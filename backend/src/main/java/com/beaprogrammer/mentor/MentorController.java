package com.beaprogrammer.mentor;

import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.planner.PlannerService;
import com.beaprogrammer.security.CurrentUser;
import com.beaprogrammer.security.RateLimitGuard;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mentor")
public class MentorController {

    private final MentorService mentor;
    private final PlannerService planner;
    private final RateLimitGuard guard;
    private final AppProperties props;

    public MentorController(MentorService mentor, PlannerService planner, RateLimitGuard guard, AppProperties props) {
        this.mentor = mentor;
        this.planner = planner;
        this.guard = guard;
        this.props = props;
    }

    @GetMapping("/status")
    public MentorService.Status status() {
        return mentor.status();
    }

    @PostMapping("/chat")
    public MentorService.ChatResponse chat(@RequestBody MentorService.ChatRequest req) {
        Long uid = CurrentUser.id();
        guard.check("mentor", String.valueOf(uid), props.getRateLimit().getMentorPerMinute());
        return mentor.chat(uid, req);
    }

    @GetMapping("/conversations")
    public List<AiConversation> conversations() {
        return mentor.conversations(CurrentUser.id());
    }

    @GetMapping("/conversations/{id}")
    public Map<String, Object> conversation(@PathVariable Long id) {
        return mentor.conversation(CurrentUser.id(), id);
    }

    @DeleteMapping("/conversations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        mentor.delete(CurrentUser.id(), id);
    }

    /** The personal learning plan: computed from real progress (works offline). */
    @GetMapping("/plan")
    public PlannerService.Plan plan() {
        return planner.plan(CurrentUser.id());
    }
}
