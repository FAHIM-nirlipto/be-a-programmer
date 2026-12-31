# Be A Programmer

**From Zero to Professional Developer.** *Learn. Code. Break. Build. Become.*

Be A Programmer is a local, offline-first developer academy. You clone it, start it, and it teaches you to program,
from "what is a program?" to production-style Spring Boot and Django services. It includes the curriculum, a real
code runner, challenges, a debugging lab, projects, an AI mentor that works without any paid API, and honest
progress tracking.

It is also a real software project you can read, run and improve. The platform itself is a Spring Boot + React
application, so you can study it as an example.

## What you get

| | |
|---|---|
| **18 career roadmaps** | Programming Foundations, Java + Spring Boot, Python, Django, Machine Learning, AI Engineering, Full Stack, Database/DBA, QA Automation, Cyber Security, AI Agent Development, Blockchain Development, Project Management, Product Management, Business Analysis, Computer Fundamentals, Computer Networking, Electronic Circuits. The content is data-driven, from files in `curriculum/`. |
| **Real lessons** | Each lesson has a simple explanation, a real-world analogy, a diagram, runnable code, a walkthrough, common mistakes, an exercise, a quiz and a mini assignment. Everything is available in English and Bangla (switch with the EN/বাংলা button). |
| **Read aloud** | Listen to lessons, guides, challenges and mentor answers in English or Bangla, with the current sentence highlighted, click-to-read, speed and voice choice, and an option to continue with the next lesson. It uses the voices of the browser: Microsoft Edge has Bangla voices (online), Chrome on a computer usually has none. You can also change text size and spacing, hide the menus (focus mode), select text to hear it or ask the mentor about it, and type with your voice. |
| **Live labs** | Interactive simulators that run entirely in the browser: step through an AI agent and switch its guards on and off, edit a real SHA-256 blockchain and see what repairing it costs, move the critical path of a project, rank features with RICE, practise Git with a live commit graph (including merge conflicts), split a network into subnets, light an LED without burning it, or step through a tiny CPU. |
| **Code playground** | A Monaco editor that runs **Java, Python, JavaScript and SQL for real**, with stdin, saved snippets, and SQL against bundled datasets. Each run happens in a separate sandboxed process (or a container), never inside the server. |
| **Challenges** | Eleven types: predict the output, find the bug, complete the code, multiple choice, write the code, refactor, build a feature, debugging mission, SQL, code reading, put steps in order. Hidden tests stay on the server, hints are progressive, and you get partial credit. |
| **Practical exams** | Timed exams per stage or for a whole path: quiz questions plus coding tasks that are really executed. The result shows which lessons to read again, and passed exams appear in the portfolio. They are self-tests, not certificates. |
| **Debugging Lab** | Broken programs with real error output. You form a hypothesis before you touch the code, and learn to investigate rather than guess. |
| **Projects** | Projects from beginner to professional level, with milestones and acceptance criteria. There are runnable starter projects in Java/Spring Boot, Python/Django, ML, React and local RAG. |
| **AI mentor** | Eight teaching modes. It can use a local **Ollama** model or any OpenAI-compatible API, and always falls back to an offline rule-based mentor, so AI is an enhancement, not a requirement. |
| **Honest progress** | Skills are measured by assessments, not by opening pages. You also get XP, levels, streaks, achievements, daily missions, a realistic planner, interview prep and a portfolio export. |

## Quick start

**Step-by-step for Windows, macOS and Linux (install, start, stop, update): [docs/RUN_GUIDE.md](docs/RUN_GUIDE.md).**

You need **JDK 21**, **Maven 3.9+**, **Node.js 20+**, and optionally **Python 3.12+** for Python and SQL exercises.
Install guides: [Windows](docs/WINDOWS_SETUP.md) · [Linux](docs/LINUX_SETUP.md) · [macOS / general](docs/LOCAL_SETUP.md).

**Windows:** double-click `setup.bat` once, then `start.bat`. (On the original development PC,
`BeAProgrammer-On.cmd` / `BeAProgrammer-Off.cmd` start and stop it in the background.)

**Linux / macOS:**

```bash
chmod +x setup.sh start.sh
./setup.sh
./start.sh
```

Open **http://localhost:5178**. Create an account, or use the demo accounts `learner / learner12345` and
`admin / admin12345`. The API docs are at http://localhost:8095/swagger-ui.html.

With Docker: `docker compose up --build` (see [DOCKER_SETUP](docs/DOCKER_SETUP.md)).

No paid API key is needed. Everything in the core learning experience works offline.

## Repository layout

```text
be-a-programmer/
├── backend/            Spring Boot 3.5 API (Java 21): auth, curriculum engine, grading, execution, mentor, progress
├── frontend/           React 18 + TypeScript + Vite + Tailwind web app
├── execution-engine/   sandbox bootstrap + SQL runner used by the code runner
├── curriculum/         ALL educational content: tracks, lessons (.md), challenges, projects, interview banks, resources
├── datasets/           sample SQL databases and ML CSV files (original, CC0)
├── starter-projects/   complete runnable projects (Spring Boot, Django, ML, React, RAG, Java console)
├── coding-examples/    small focused examples (JUnit, JDBC, Spring Data JPA + Security, pytest, sqlite, SQL, NumPy/pandas notebooks)
├── docker/             Dockerfiles and nginx config
├── scripts/            setup/start helpers, curriculum validator, docs generator
└── docs/               architecture, security model, learning paths, setup guides
```

## Documentation

- Product: [PRODUCT_VISION](docs/PRODUCT_VISION.md) · [PROJECT_STATUS](PROJECT_STATUS.md) · [CURRICULUM_COVERAGE](docs/CURRICULUM_COVERAGE.md)
- Learning paths: [Java](docs/JAVA_LEARNING_PATH.md) · [Spring Boot](docs/SPRING_BOOT_LEARNING_PATH.md) · [Python](docs/PYTHON_LEARNING_PATH.md) · [Django](docs/DJANGO_LEARNING_PATH.md) · [Machine Learning](docs/ML_LEARNING_PATH.md)
- Engineering: [ARCHITECTURE](docs/ARCHITECTURE.md) · [CURRICULUM_ARCHITECTURE](docs/CURRICULUM_ARCHITECTURE.md) · [DATABASE_SCHEMA](docs/DATABASE_SCHEMA.md) · [API_DOCUMENTATION](docs/API_DOCUMENTATION.md) · [CODE_EXECUTION_SECURITY](docs/CODE_EXECUTION_SECURITY.md) · [AI_MENTOR](docs/AI_MENTOR.md) · [TESTING](docs/TESTING.md)
- Setup: [LOCAL_SETUP](docs/LOCAL_SETUP.md) · [WINDOWS_SETUP](docs/WINDOWS_SETUP.md) · [LINUX_SETUP](docs/LINUX_SETUP.md) · [DOCKER_SETUP](docs/DOCKER_SETUP.md) · [TROUBLESHOOTING](docs/TROUBLESHOOTING.md)
- Contributing: [CONTRIBUTING](docs/CONTRIBUTING.md) · [CONTENT_AUTHORING_BRIEF](docs/CONTENT_AUTHORING_BRIEF.md)

## Honest limitations

- Some advanced modules are **Planned**: they are on the roadmap but not written yet. The app and
  [CURRICULUM_COVERAGE](docs/CURRICULUM_COVERAGE.md) show exactly which ones.
- Local-mode sandboxing protects a learner on their own computer. For a shared or public server, use Docker mode
  (see [CODE_EXECUTION_SECURITY](docs/CODE_EXECUTION_SECURITY.md)).
- Achievements and levels are platform learning records, **not accredited qualifications**. Interview practice
  does not guarantee a job.

## License

The code is MIT-licensed. The educational content in `curriculum/` and the datasets are original works released
under CC BY 4.0 and CC0 respectively. Third-party libraries keep their own licenses (see `backend/pom.xml` and
`frontend/package.json`).
