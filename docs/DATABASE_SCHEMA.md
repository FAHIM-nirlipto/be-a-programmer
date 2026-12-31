# Database Schema

Migrations (Flyway): `V1__schema.sql` and `V2__exams.sql` in `backend/src/main/resources/db/migration/`. They are portable SQL for H2 2.x in
PostgreSQL mode (the default embedded database in `backend/data/`) and for PostgreSQL 14+.

**Design rule:** curriculum content is NOT stored in the database. It lives in `curriculum/` as version-controlled
files. The tables store only what learners do, and reference content by its string id (`lesson_id`,
`challenge_id`, `project_id`, `bank_id`...). This avoids duplication, and a content edit never needs a data
migration.

```text
users 1─1 user_profiles
  │
  ├─< lesson_progress        (user, lesson_id)  UNIQUE
  ├─< challenge_progress     (user, challenge_id) UNIQUE
  ├─< code_submissions       graded attempts (code kept for the learner's history)
  ├─< code_executions        audit of every run (no code)
  ├─< saved_snippets         playground "Save"
  ├─< xp_events              (user, source_type, source_id) UNIQUE → rewards are idempotent
  ├─< user_achievements      (user, achievement_id) UNIQUE
  ├─< activity_days          (user, on_date) PK → streaks, counts learning OUTCOMES only
  ├─< learning_sessions      logged study time
  ├─< scheduled_items        planner
  ├─< project_progress       (user, project_id) UNIQUE
  ├─< milestone_progress     (user, project_id, milestone_id) UNIQUE, self-assessed checklist
  ├─< ai_conversations 1─< ai_messages
  ├─< exam_attempts          timed exams: question references, deadline and scores (V2)
  ├─< bookmarks              (user, item_type, item_id) UNIQUE
  └─< interview_attempts
```

| Table | Purpose | Notable constraints |
|---|---|---|
| `users` | accounts. BCrypt (cost 12) password hash, role `LEARNER`/`ADMIN` | unique username, unique email, role check |
| `user_profiles` | onboarding answers: experience, career track, extra tracks, daily minutes, days/week, target months, language en/bn, theme, reminder time, default mentor mode | range checks on minutes (10-600), days (1-7), months (1-60) |
| `lesson_progress` | `STARTED` on first open (never rewarded), `COMPLETED` when quiz ≥ 70% **and** exercise passed; best score and attempt count | status and score checks |
| `challenge_progress` | attempts, hints revealed, best score, solved, solution revealed, first-try hypothesis result | unique per user and challenge |
| `code_submissions` | kind `CHALLENGE`/`EXERCISE`, language, code, pass/score/test counts | kind check, index (user, item, time) |
| `code_executions` | language, purpose, status, exit code, duration: an audit trail without source code | index (user, time) |
| `xp_events` | the XP ledger; total XP = `SUM(xp)` | **unique (user, source_type, source_id)** |
| `activity_days` | days with at least one learning outcome; streaks are computed from these rows | PK (user, on_date) |
| `scheduled_items` | planner items per day (`LESSON`, `CHALLENGE`, `PROJECT`, `REVIEW`) | type check |
| `milestone_progress` | comma-separated ticked acceptance indexes plus notes; complete when all are ticked | unique triple |
| `ai_conversations`, `ai_messages` | mentor history. `provider` records who answered (`rule-based`, `ollama:model`...) | role check, cascade delete |
| `interview_attempts` | answer, key-point coverage %, optional 1-5 self score | range checks |

**Conventions**

- Identity `BIGINT` keys.
- Every user-owned table has `ON DELETE CASCADE` to `users`.
- Timestamps are stored in UTC (`hibernate.jdbc.time_zone=UTC`).
- Every query is scoped by the authenticated user id (user data isolation). Owners are checked before updates and
  deletes (`snippets`, `conversations`, `scheduled_items`).

**Switching to PostgreSQL:** set `SPRING_PROFILES_ACTIVE=postgres` and `DB_URL`, `DB_USERNAME` and `DB_PASSWORD`.
Flyway creates the schema on first start.
