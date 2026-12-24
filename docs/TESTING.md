# Testing

| Layer | Command | What it proves |
|---|---|---|
| Curriculum | `python scripts/validate_curriculum.py --run` | Every file is valid. Every exercise solution produces its expected output. Every challenge solution passes all its tests and every starter fails at least one. Predict-output answers equal the real output. Runnable examples run. Use `--only <module-id>` while writing and `--jobs N` to set how many programs run at once (default 4). |
| Backend | `cd backend; mvn test` | Unit tests plus integration tests against the real curriculum and real runtimes (see below) |
| Frontend | `cd frontend; npm test` | Component and page tests (Vitest + Testing Library) |
| Type check | `cd frontend; npx tsc -b` | Strict TypeScript across the app |
| Starter projects | `mvn test` / `python manage.py test` / `pytest` / `npm test` in each project | The runnable projects learners download really work |

## Backend suites (`backend/src/test/java`)

| Test | Covers |
|---|---|
| `CurriculumLoaderTest` | The repository curriculum loads with **zero issues**; front matter, quiz answers and translations parse; broken files are reported, not fatal |
| `AuthIntegrationTest` | register/login, validation errors, duplicate users, 401 without or with an invalid token, 403 on admin endpoints, public catalogue, onboarding validation |
| `LearnerJourneyIntegrationTest` | The end-to-end scenario: register → onboarding (Java Developer) → roadmap → dashboard next action → open lesson (no answers leaked) → run code for real → failed quiz → passed quiz → wrong exercise (real failing output) → solved exercise → lesson completed + achievements → challenge with hidden tests not leaked → progressive hint → locked solution → partial credit → solved → no double XP → predict-output → skills → project milestone → offline mentor → portfolio disclaimer. Plus offline error explanation. |
| `ExecutionSandboxTest` | Python/Java/JavaScript/SQL really run; compile and runtime errors; **network, process and outside-file access blocked** per language; SQL ATTACH denied and datasets reset per run; timeouts and output floods stopped; invalid requests rejected (bad language, path traversal, bad dataset) |
| `CompetencyRulesTest` | Mastery is earned by assessments, never by opening lessons |
| `AchievementRulesTest` | Achievement rules (types, modules, tracks, streaks) |
| `MentorUnitTest` | Error knowledge, failing-line extraction, code-review heuristics, key-point scoring, the **Ollama adapter against a fake HTTP server**, clean failure when it is unreachable, OpenAI adapter disabled without a key |

Runtime-dependent tests are **skipped** (not failed) when a runtime is missing, for example on a machine without
Python.

## Frontend tests

Page tests mock the network (`fetch` or `@/lib/api`). Monaco is replaced with a `<textarea>` in tests because it
does not run in jsdom.

Browser tests: `npx playwright test`. `journey` and `smoke` need the real backend on port 8095; `reader` fakes the API and
the speech engine, so it runs without a backend and on machines without voices.

## Manual end-to-end checklist (Python/Django learner)

1. Register, then onboard as "Python Django Developer" with experience NONE. The dashboard recommends Foundations
   Stage 0 first.
2. Open a Foundations lesson, run a Python example, pass the quiz and the exercise. Check for the *First Program*
   achievement.
3. Solve a Python challenge, then a Django code-reading challenge, then the Django debugging mission (pick a
   hypothesis first).
4. Start the *Django Student Management* project. Run `starter-projects/python-django/student-management` locally
   (see its README) and tick milestone 1.
5. Ask the mentor "what should I learn next?" with no AI configured. It answers as the offline mentor.
