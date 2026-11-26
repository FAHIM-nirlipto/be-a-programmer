package com.beaprogrammer.admin;

import com.beaprogrammer.curriculum.CurriculumController;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.execution.CodeExecutionRepository;
import com.beaprogrammer.execution.ExecutionService;
import com.beaprogrammer.execution.Toolchain;
import com.beaprogrammer.mentor.MentorService;
import com.beaprogrammer.user.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Curriculum management. Content is edited as files in curriculum/ (version controlled, reviewed in pull requests);
 * this page validates it, shows coverage and reloads it without restarting the server. ADMIN only.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final CurriculumService curriculum;
    private final CurriculumController coverage;
    private final UserRepository users;
    private final CodeExecutionRepository executions;
    private final ExecutionService execution;
    private final Toolchain toolchain;
    private final MentorService mentor;
    private final Clock clock;

    public AdminController(CurriculumService curriculum, CurriculumController coverage, UserRepository users,
                           CodeExecutionRepository executions, ExecutionService execution, Toolchain toolchain,
                           MentorService mentor, Clock clock) {
        this.curriculum = curriculum;
        this.coverage = coverage;
        this.users = users;
        this.executions = executions;
        this.execution = execution;
        this.toolchain = toolchain;
        this.mentor = mentor;
        this.clock = clock;
    }

    @GetMapping("/curriculum")
    public Map<String, Object> report() {
        CurriculumSnapshot snap = curriculum.get();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("contentRoot", curriculum.contentRoot().toString());
        m.put("issues", snap.issues());
        m.put("coverage", coverage.coverage());
        return m;
    }

    @PostMapping("/curriculum/reload")
    public Map<String, Object> reload() {
        curriculum.reload();
        return report();
    }

    @PostMapping("/runtimes/detect")
    public Object detect() {
        toolchain.detect();
        return execution.runtimes();
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("users", users.count());
        m.put("executionsLast24h", executions.countByCreatedAtAfter(clock.instant().minusSeconds(86_400)));
        m.put("executionMode", execution.mode());
        m.put("runtimes", execution.runtimes());
        m.put("mentor", mentor.status());
        return m;
    }
}
