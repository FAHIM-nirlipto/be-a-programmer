# API Documentation

Base URL (local): `http://localhost:8095`. Interactive docs: **http://localhost:8095/swagger-ui.html**
(OpenAPI JSON at `/v3/api-docs`).

All bodies are JSON. Authenticated endpoints need `Authorization: Bearer <accessToken>`.

Errors always look like:

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "Some fields are invalid.", "fields": { "email": "is already registered" } } }
```

Codes: `VALIDATION_FAILED`/`BAD_REQUEST` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404),
`CONFLICT` (409), `RATE_LIMITED` (429), `INTERNAL_ERROR` (500).

## Public (no token)

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/register` | `{username, email, password, displayName?}` → `201 {accessToken, tokenType, expiresIn, user}` |
| POST | `/api/auth/login` | `{username (or email), password}` → `{accessToken, tokenType, expiresIn, user}` |
| GET | `/api/tracks` | Career tracks with coverage numbers (and `progressPercent` when a token is sent) |
| GET | `/api/curriculum/coverage` | Computed content coverage per track/module (`COMPLETE`, `LESSONS_ONLY`, `PLANNED`) |
| GET | `/api/system/status` | Counts of tracks, lessons, challenges, projects |
| GET | `/actuator/health` | Health check |

`user` = `{id, username, email, displayName, role}` (role `LEARNER` or `ADMIN`).

## Profile and onboarding

| Method | Path | Description |
|---|---|---|
| GET | `/api/me` | `{user, profile}` |
| PUT | `/api/me/profile` | Partial update: `experienceLevel` (NONE/BEGINNER/SOME/PROFESSIONAL), `careerTrack`, `extraTracks[]`, `dailyMinutes` (10-600), `studyDaysPerWeek` (1-7), `targetMonths` (1-60), `language` (en/bn), `hasLocalEnv`, `theme` (system/light/dark), `reminderTime` ("HH:mm" or ""), `mentorMode`, `displayName`, `onboarded` |
| POST | `/api/me/password` | `{currentPassword, newPassword}` (min. 8 characters) → 204. Rate-limited; tokens already issued stay valid until they expire |

## Roadmaps and lessons

| Method | Path | Description |
|---|---|---|
| GET | `/api/tracks/{id}` | `{summary, outcomes, readiness, portfolio, interview, skills (stages → skills with competency), projects, nextLessonId}` |
| GET | `/api/skills?track=` | Skill trees (default: fundamentals + career + extra tracks) |
| GET | `/api/lessons/{id}?lang=en\|bn` | Lesson view: body (Markdown), objectives, quiz **without answers**, exercise **without solution**, related challenges, next/previous, progress |
| POST | `/api/lessons/{id}/quiz` | `{answers: {"0": 1, "1": "3"}}` (choice → option index, output → text) → score, per-question correctness + explanations, reward |
| POST | `/api/lessons/{id}/exercise` | `{code}` → runs it for real and compares with the expected output → `{report, progress, lessonCompleted, reward, solutionAvailable}` |
| GET | `/api/lessons/{id}/exercise/solution` | Only after passing or 3 attempts (else 403) |

A lesson is **completed** when the quiz score is ≥ 70 % **and** its exercise (if any) passed.

## Challenges and Debugging Lab

| Method | Path | Description |
|---|---|---|
| GET | `/api/challenges?track=&type=&difficulty=&module=&q=` | List with the learner's status. `type=debugging` = find-bug + debugging-mission |
| GET | `/api/challenges/weekly` | `{week, challenge}` - the shared weekly challenge (bonus XP) |
| GET | `/api/challenges/{id}` | Public view: instructions, starter files, revealed hints, **public** tests only, hidden test count, hypotheses (no correctness flags), progress. `explanation`/`rootCause` only once solved or solution revealed |
| POST | `/api/challenges/{id}/hint` | Reveals the next hint `{index, hint, remaining}` |
| POST | `/api/challenges/{id}/hypothesis` | `{index}` → `{correct, why, firstTry}` (debugging missions) |
| POST | `/api/challenges/{id}/submit` | `{code}` or `{files:[{name,content}]}` (runnable/sql), `{answerText}` (predict-output), `{answerIndex}` (multiple-choice / code-reading) → `{passed, score, message, report|sql, progress, reward, explanation?, rootCause?}` |
| POST | `/api/challenges/{id}/solution` | Unlocked after all hints + 2 attempts (or solving). Reduces XP if revealed before solving |

`report` = `{available, passed, score, passedCount, total, compileOutput, tests:[{name, hidden, passed, input?, expected?, actual?, error, status, durationMs}], checks, engine, message}`.
For hidden tests `input`, `expected` and `actual` are always `null`.

## Code execution (Playground)

| Method | Path | Description |
|---|---|---|
| GET | `/api/run/runtimes` | `{mode, runtimes:{java|python|javascript|sql:{available, version, detail}}, limits}` |
| POST | `/api/run` | `{language, code | files[], stdin?, dataset?}` → `{status, stdout, stderr, exitCode, durationMs, truncated, compileOutput, engine, verified}` |
| GET/POST | `/api/run/snippets` | Saved snippets `{title, language, code, stdin}` |
| PUT/DELETE | `/api/run/snippets/{id}` | Update / delete own snippet |

`status`: `OK`, `COMPILE_ERROR`, `RUNTIME_ERROR`, `TIMEOUT`, `OUTPUT_LIMIT`, `REJECTED`, `UNAVAILABLE`.
SQL `dataset`: `school`, `shop`, `hr` (`datasets/sql/`). Rate limit: 30 runs/minute/learner (configurable).

## Dashboard, progress, gamification

| Method | Path | Description |
|---|---|---|
| GET | `/api/dashboard` | Welcome data, stats (XP, level, streaks, achievements), recommended + continue lesson, 3 daily missions, daily progress, weekly challenge, recent challenges, projects, skill summary, counters, today's schedule, `nextAction` + `nextActionLink` |
| GET | `/api/gamification` | Stats, level table, XP rules, recent XP events |

## Projects

| Method | Path | Description |
|---|---|---|
| GET | `/api/projects?track=` | Project list with status and milestone counts |
| GET | `/api/projects/{id}` | Full brief + implementations (`availableLocally`) + milestone checklists |
| POST | `/api/projects/{id}/start` | `{implementation?}` |
| PUT | `/api/projects/{id}` | `{repoUrl}` |
| PUT | `/api/projects/{id}/milestones/{milestoneId}` | `{checked:[indexes], notes}` → milestone completes when every acceptance item is ticked (self-assessed) |
| GET | `/api/projects/{id}/readme` | README template download (Markdown) |

## AI Mentor

| Method | Path | Description |
|---|---|---|
| GET | `/api/mentor/status` | Active provider (`ollama`, `openai`, `rule-based`), provider list with configured/reachable, modes |
| POST | `/api/mentor/chat` | `{conversationId?, mode?, message, context?:{lessonId, challengeId, language, code, error, lastRunOutput, interviewBank}}` → `{conversationId, reply (Markdown), provider, aiGenerated, notice?}` |
| GET | `/api/mentor/conversations` | Recent conversations |
| GET/DELETE | `/api/mentor/conversations/{id}` | Messages of / delete a conversation |
| GET | `/api/mentor/plan` | Personal learning plan (same as `/api/planner/plan`) |

Modes: `BEGINNER_TEACHER`, `SENIOR_DEVELOPER`, `DEBUGGING_MENTOR`, `CODE_REVIEWER`, `INTERVIEWER`,
`PROJECT_SUPERVISOR`, `ARCHITECTURE_MENTOR`, `SOCRATIC_TUTOR`. Rate limit 20/min.

## Planner

| Method | Path | Description |
|---|---|---|
| GET | `/api/planner/plan` | Estimate (hours, weeks, months, verdict REALISTIC/TIGHT/UNREALISTIC), daily template, weak topics, next lessons, advice |
| POST | `/api/planner/generate?days=14` | (Re)build upcoming schedule from the roadmap |
| GET | `/api/planner/items?from=YYYY-MM-DD&to=YYYY-MM-DD` | Scheduled items |
| PATCH | `/api/planner/items/{id}` | `{done}` |
| POST | `/api/planner/reschedule-missed` | Moves missed items forward `{moved}` |
| POST/GET | `/api/planner/sessions` | Log study time `{minutes, note}` / last 30 days |

## Interview preparation

| Method | Path | Description |
|---|---|---|
| GET | `/api/interview/banks` | Banks with question counts by type and answered count |
| GET | `/api/interview/banks/{id}` | Questions (no model answers) |
| POST | `/api/interview/banks/{bankId}/questions/{qid}/answer` | `{answer, selfScore?}` → key-point coverage, covered/missed points, model answer, linked challenge, XP |

## Practical exams

| Method | Path | Description |
|---|---|---|
| GET | `/api/exams` | All attempts of the learner, newest first |
| POST | `/api/exams` | `{trackId, stageId?}` → starts an exam, or returns the running one for the same scope. Without `stageId`: final exam |
| GET | `/api/exams/{id}` | Questions, coding tasks (no answers, no hidden test data) and `secondsLeft` |
| POST | `/api/exams/{id}/submit` | `{answers: {"lessonId:index": value}, code: {challengeId: source}}` → scores, explanations, lessons to revise, XP (once per exam) |

Pass: total ≥ 70% and coding part ≥ 50%. An exam handed in after the time limit (30 s grace) is scored but not passed.

## Library, search, bookmarks, portfolio

| Method | Path | Description |
|---|---|---|
| GET | `/api/resources?q=&track=&language=&category=` | Resource list |
| GET | `/api/resources/{id}` | Resource with Markdown body |
| GET | `/api/resources/{id}/download` | Markdown download |
| GET | `/api/search?q=` | Lessons, challenges, resources and projects |
| GET/POST | `/api/bookmarks` | `{itemType: LESSON|RESOURCE|CHALLENGE|PROJECT, itemId}` |
| DELETE | `/api/bookmarks/{type}/{itemId}` | Remove |
| GET | `/api/portfolio` | Portfolio (skills with evidence, projects, stats) |
| GET | `/api/portfolio/export` | Markdown progress report / portfolio |

## Admin (role ADMIN)

| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/curriculum` | Load issues + coverage |
| POST | `/api/admin/curriculum/reload` | Re-read curriculum/ from disk |
| POST | `/api/admin/runtimes/detect` | Re-detect installed runtimes |
| GET | `/api/admin/stats` | Users, executions in 24 h, runtimes, mentor status |
