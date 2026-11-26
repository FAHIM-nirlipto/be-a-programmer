# Architecture

Be A Programmer is a **modular monolith**: one Spring Boot API, one React single-page app, and content in
version-controlled files. There are no microservices. The only things outside the API process are the short-lived
processes or containers that run learner code.

```text
 Browser (React SPA, port 5178)
   │  /api/*  (JSON, Bearer JWT)            dev: Vite proxy · docker: nginx proxy
   ▼
 ┌──────────────────────────── Spring Boot API (port 8095) ────────────────────────────┐
 │  security     JWT filter, rate limits, CORS, JSON 401/403                            │
 │  user         register/login, profile & onboarding, demo seeder                      │
 │  curriculum   CurriculumLoader → immutable CurriculumSnapshot (reloadable)  ◄────────┼── curriculum/*.md|*.yaml
 │  learning     LessonService (quiz grading, exercises), ChallengeService (hints,      │
 │               hypotheses, grading, guarded solutions, weekly challenge)              │
 │  execution    ExecutionService → CodeRunner (LocalProcessRunner | DockerRunner)      │
 │               Grader (tests, static checks, SQL result-set comparison)              │
 │  progress     SkillService (competency per module), DashboardService (missions)      │
 │  gamification XP ledger, levels, streaks, achievements (rules from gamification.yaml)│
 │  project      project briefs + self-assessed milestone progress                      │
 │  mentor       MentorService → OllamaProvider | OpenAiCompatibleProvider              │
 │               └─ fallback: RuleBasedMentor (ErrorKnowledge, CodeReviewHeuristics)    │
 │  planner      estimates, schedules, study sessions                                   │
 │  interview · library (resources, search, bookmarks) · portfolio · admin              │
 └────────────┬─────────────────────────────────────┬──────────────────────────────────┘
              │ JPA / Flyway                         │ child process / container per run
              ▼                                      ▼
   H2 file DB (default) or PostgreSQL      javac+java · python (audit-hook sandbox) ·
   learner progress ONLY                   node --permission · sqlite (sql_runner.py)
```

## Key decisions

| Decision | Why |
|---|---|
| **Content in files, progress in the database** | Lessons are reviewed in pull requests, diffed and versioned like code. The database never duplicates content; rows reference content by string id (`lesson_id`, `challenge_id`). |
| **Immutable snapshot + atomic swap** | `CurriculumService.reload()` builds a new `CurriculumSnapshot` and swaps it in, so readers never see a half-loaded curriculum. Broken files are reported as issues instead of crashing the app. |
| **H2 file DB by default** | Zero setup for beginners (no database server). The migrations are portable SQL, also valid on PostgreSQL (`postgres` profile). SQLite would need a community Hibernate dialect; H2 is pure Java and embedded. |
| **Learner code never in the API JVM** | Every compile and run is a separate OS process (local) or container (docker), with time and output limits and language guards. See CODE_EXECUTION_SECURITY.md. |
| **Grading on the server** | Quiz answers, hidden tests and solutions stay on the server. The browser receives "view" DTOs only. |
| **Idempotent rewards** | `xp_events` has a unique key on (user, sourceType, sourceId), so no outcome can pay twice. |
| **Competency from evidence** | `SkillService.competency(...)` is a pure function of quiz scores and challenge results, unit-tested and explained in the UI. |
| **Provider abstraction for AI** | `AiProvider` adapters plus an always-available rule-based mentor, so AI improves learning but is never required for it. |
| **Stateless JWT** | Simple for a local app, and no server sessions. Tokens live 7 days by default (`JWT_TTL`). |

## Request flow: submitting a challenge

1. `POST /api/challenges/{id}/submit` → `LearningController` applies the per-user rate limit.
2. `ChallengeService.submit` loads the challenge from the snapshot. Learners may only send files that exist in the
   starter, so they cannot replace the tests.
3. `Grader.runTests` → `ExecutionService.execute` validates the request, takes a concurrency slot, creates a private
   temp workspace, and runs `LocalProcessRunner` (compile once, run once per test stdin). The workspace is always
   deleted afterwards.
4. Outputs are normalised and compared. Static `mustContain` / `mustNotContain` checks are applied. Hidden test
   data is stripped from the report.
5. Progress, a submission row and an execution audit row are saved. On a first solve: XP (reduced for hints or a
   revealed solution), any newly earned achievements, the streak day, and the planner item ticked.
6. The UI shows the report and celebrates the reward.

## Frontend

React 18 + TypeScript + Vite + Tailwind v4. Pages are lazy-loaded (`src/App.tsx`).

- **Server state:** TanStack Query.
- **UI state:** Zustand stores for auth, preferences (theme, language, mentor drawer) and the mentor context
  (what the learner is looking at).
- **Editor:** Monaco, bundled locally (no CDN), so it works offline.
- **Markdown:** rendered with react-markdown. Raw HTML is disabled, so content and AI answers cannot inject
  scripts. Fenced `java/python/javascript/sql` blocks get a **Run** button that executes them for real.

## Extending

- **New lesson, challenge or project:** add a file, run `python scripts/validate_curriculum.py --run`, then reload
  (Admin page or restart). See CURRICULUM_ARCHITECTURE.md.
- **New track:** add `curriculum/<id>/track.yaml`. It appears automatically in Roadmaps, Coverage and onboarding.
- **New language runner:** see `execution-engine/README.md`.
- **New AI provider:** implement `AiProvider` and choose it in `MentorService.activeModel()`.
