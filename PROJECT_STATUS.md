# Project Status - Be A Programmer

_Last updated: 2026-12-24._

## Summary

A working first release. A learner can register, onboard, follow a roadmap, read lessons, run real code, pass
server-graded quizzes and exercises, solve challenges (including debugging missions and SQL), work on projects, use
the AI mentor offline, plan their study, practise interviews and export a portfolio. Everything below was
**verified on this machine** (Windows 11, JDK 21, Node 24, Python 3.14), unless marked otherwise.

## Start / stop

| How | Command |
|---|---|
| Double-click (this PC) | `BeAProgrammer-On.cmd` / `BeAProgrammer-Off.cmd` (uses `F:\local-dev`, project key `beaprogrammer`) |
| Any Windows PC | `setup.bat` once, then `start.bat` |
| Linux / macOS | `./setup.sh` once, then `./start.sh` |
| Docker | `docker compose up --build` (written, **not run here**: no Docker on this PC) |

Backend http://localhost:8095 (Swagger `/swagger-ui.html`) · Frontend http://localhost:5178 · demo `learner / learner12345`,
`admin / admin12345` · Local database: H2 file `backend/data/beaprogrammer.mv.db` (no database server needed).

## Verified

| Area | Evidence |
|---|---|
| Curriculum | **15 tracks, 422 lessons, 720 challenges, 63 projects, 387 interview questions**; Bangla: everything (`python scripts/validate_translations.py --require-all` passes). `python scripts/validate_curriculum.py --run` → **0 errors, 0 warnings**: every exercise solution, challenge solution (against every test, and every starter fails at least one), predict-output answer and runnable example was executed. |
| Coverage | All 391 modules in all 15 tracks have lessons and challenges; no module is *Planned*. Per-track numbers: `docs/CURRICULUM_COVERAGE.md`. Project Management, Product Management and Business Analysis were added on 2026-12-24, together with 24 new modules in the older tracks. ML/AI library code (scikit-learn, PyTorch, TensorFlow, Hugging Face, MLflow) is `norun` because the sandbox runs stdlib Python only; their exercises and challenges model the ideas in plain Python. |
| Backend tests | `mvn test`: **43/43 pass**. Covers the curriculum loader on the real content (0 issues), auth, the full learner journey, sandbox security per language, competency rules, achievement rules, the mentor including an Ollama adapter against a fake server. |
| Frontend tests | `npm test`: **65 tests pass**. `npx tsc -b` is clean and `vite build` succeeds. |
| Browser E2E | Playwright `e2e/journey.spec.ts`: register → onboard as Java developer → real Java run → 100% quiz → exercise → achievement → hidden-test challenge → portfolio (**passes**). `e2e/smoke.spec.ts`: the main pages, no errors, no horizontal scroll on desktop **and** mobile (**passes**). |
| Starter projects | Spring Boot API 36 tests, Django API 42, Java console 26, ML 20, React portal 35, local RAG 19, coding examples. All pass. Both backends follow `starter-projects/API_CONTRACT.md` (incl. the JWT `roles` claim). |
| Launchers | `BeAProgrammer-Off.cmd` frees 8095/5178. `BeAProgrammer-On.cmd` starts both, checks health and opens the browser. |

## Not verified / known limitations

- **Read aloud (2026-12-24):** uses the voices of the browser. Real Bangla and English voices were tried in Microsoft Edge
  on Windows (Bangla voices are online and need 1-5 seconds to start). Browsers without a Bangla voice show a message.
  Voice typing was tested with a fake recogniser only, not with a real microphone.

- **Docker:** the Docker runner, `docker-compose.yml` and the Dockerfiles are untested (no Docker here).
- **AI models:** Ollama and OpenAI-compatible providers are tested with a fake HTTP server only. No real model
  answered during development. The offline mentor is fully tested.
- **Local sandbox limits:**
  - Java's file/network policy needs a JDK 21-23 runner (it was removed in JDK 24).
  - Python audit hooks and Node's permission model are defence in depth, not a boundary.
  - Use Docker mode for shared hosting (`docs/CODE_EXECUTION_SECURITY.md`).
- **AI Agent and Blockchain tracks (2026-12-23):** agents are taught with scripted models and contracts with Python
  models, because the sandbox has no network and no Solidity compiler. Complete Solidity contracts in the lessons were
  compiled once with solc 0.8.39; TSX and Anthropic SDK snippets were checked against docs but not run. The three
  projects per track are briefs without starter code.
- **Facts to re-check:** Bangladesh's Cyber Security Act 2026 (more amendments are being discussed), Ethereum gas numbers after the Glamsterdam upgrade (planned for January 2027), the MCP
  revision (lesson describes 2026-07-28), and the Bangladesh Bank circular in `chain-careers-law` (valid one year from
  2026-10-29).
- **Bangla:** everything is translated: interface, server messages, tracks, lessons, challenges, projects, interview banks and library resources. The translations were written by AI and have **not had a human review**. While editing a lesson, run `python scripts/bn_check.py <lesson-id>`.
- **Framework snippets:** blocks marked `norun` (Spring, Kafka, Next.js, Playwright, PyTorch, TRL, Solidity and others) are not executed by the validator. The main scikit-learn, pandas and Matplotlib examples of the ML track were run once with the real libraries on 2026-12-24.
- **Reminders:** only fire while a browser tab is open (there is no push server, by design).
- **Leftover test accounts:** test accounts created during the page checks remain in the local database. Delete
  `backend/data/` for a clean start.
- **Git:** pushed to https://github.com/FAHIM-nirlipto/be-a-programmer (public, branch `main`).

## Next steps (suggested)

1. Have a human review the 26 modules written on 2026-12-03 (Full Stack, QA, ML, AI). The two facts flagged earlier
   were checked on 2026-12-23 and are correct: Keras 3 `EarlyStopping` restores the best weights in `on_train_end`
   even when training was not stopped early (keras `src/callbacks/early_stopping.py`, master), and transformers v5
   keeps PyTorch as the only core backend (TensorFlow/Flax support dropped; huggingface.co/blog/transformers-v5).
2. Have a Bangla reader review the translations, starting with Programming Foundations and the three new tracks.
3. Run Docker mode and the compose file on a machine with Docker; run with a real Ollama model.
4. ~~Add C/C++/Go/PHP runner adapters~~ Done 2026-12-23 (`execution-engine/README.md`): Docker mode for all four; local
   PHP with guards; local C/C++/Go only with `RUNNER_ALLOW_NATIVE=true`. Not yet run against real compilers or images
   (none on this PC) - try them where Docker or the toolchains exist.
