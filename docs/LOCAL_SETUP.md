# Local Setup

Be A Programmer runs entirely on your computer. No paid service is needed.

## Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| JDK | **21** (LTS), e.g. Eclipse Temurin | the backend, and Java exercises |
| Maven | 3.9+ | building the backend |
| Node.js | 20+ (22/24 fine) | the web app, and JavaScript exercises |
| Python | 3.12+ (optional but recommended) | Python and SQL exercises |
| Docker | optional | `EXECUTION_MODE=docker` or `docker compose` |
| Ollama | optional | a free local AI model for the mentor |

Step-by-step install guides: [Windows](WINDOWS_SETUP.md), [Linux](LINUX_SETUP.md). macOS: use
`brew install --cask temurin@21` and `brew install maven node python@3.12`, then follow the Linux steps.

## One-command setup

| OS | Setup (once) | Start |
|---|---|---|
| Windows | `setup.bat` | `start.bat` |
| Linux / macOS | `./setup.sh` | `./start.sh` |

Setup checks your tools, builds the backend (`mvn -DskipTests package`), installs the frontend (`npm install`),
creates `.env` from `.env.example`, and validates the curriculum. Start launches the backend on **8095** and the
frontend on **5178**, waits until the backend is healthy, and opens http://localhost:5178.

## Manual setup (to see what happens)

```bash
# 1. backend
cd backend
mvn -DskipTests package
java -jar target/be-a-programmer-backend-1.0.0-SNAPSHOT.jar      # http://localhost:8095

# 2. frontend (second terminal)
cd frontend
npm install
npm run dev                                                      # http://localhost:5178
```

Demo accounts (created on the first start when the database is empty): `learner / learner12345`,
`admin / admin12345`. Turn them off with `SEED_DEMO_USERS=false`.

## Where things live

- **Data:** `backend/data/` (H2 database files). Delete the folder to start fresh.
- **Logs:** `backend/run.log` when started by the scripts.
- **Curriculum:** `curriculum/`. Edit a file, then use *Admin → Reload curriculum* (or restart).
- **Configuration:** `.env` in the repository root. Every option is documented in `.env.example`.

## Enabling the AI mentor (optional)

1. Install Ollama from https://ollama.com.
2. Run `ollama pull llama3.2`.
3. Add to `.env`: `OLLAMA_MODEL=llama3.2`.
4. Restart.

Settings → AI mentor shows whether the model is reachable. Details: [AI_MENTOR.md](AI_MENTOR.md).

## What works without Docker or Python

| Missing | Effect |
|---|---|
| Docker | none. Code runs in local sandboxed processes (fine on your own computer). |
| Python | Python and SQL **run** buttons show "runtime not available, install Python 3". Lessons, quizzes, Java/JavaScript and everything else still work. |
| Node.js | the frontend cannot run (Node is required for the web app). |
| Internet | everything works offline after setup (fonts and the Monaco editor are bundled). |
