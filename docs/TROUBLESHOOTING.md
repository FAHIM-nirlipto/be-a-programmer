# Troubleshooting

## Setup and start

| Symptom | Fix |
|---|---|
| `java` / `mvn` / `node` "is not recognized" | The tool is not on PATH. Reinstall with *Add to PATH*, or close and reopen the terminal. On Windows, portable installs in `%USERPROFILE%\tools` are detected by `scripts\env.ps1`. |
| `Java 21+ required` | `java -version` shows an older JDK first on PATH. Set `JAVA_HOME` to the JDK 21 folder and put `%JAVA_HOME%\bin` first. |
| Maven `Could not transfer artifact` / connection reset | Network hiccup. Run setup again; Maven resumes. Behind a proxy, configure `~/.m2/settings.xml`. |
| `Port 8095 (or 5178) already in use` | Another copy is running, or another app is using the port. Windows: `Get-NetTCPConnection -LocalPort 8095` then `Stop-Process -Id <OwningProcess>`. Linux: `lsof -i :8095`. Or change `PORT` (backend) or `server.port` in `frontend/vite.config.ts`. |
| The backend takes 1-2 minutes to start | Normal on slower or busy machines (class scanning and Flyway on the first run). `start` waits for `/actuator/health`. |
| Backend exits with `Script V1__schema.sql failed` | The database files are from an incompatible older build. Stop the app and delete `backend/data/` (this resets local progress). |
| Blank page or "Can't reach the Be A Programmer server" | The backend is not running, or crashed. Check `backend/run.log`. |
| Login says 401 after updating | Your saved session is from an old secret. Sign out, or clear the site data in the browser. |

## Code execution

| Symptom | Fix |
|---|---|
| "Runtime not available" for Python/SQL | Install Python 3.12+ and restart the backend (Admin → *Re-detect runtimes* also works). Windows: disable the Microsoft Store python alias. |
| "Runtime not available" for Java | The backend runs on a JRE without `javac`. Use a JDK, or set `RUNNER_JAVA_HOME`. |
| `Time limit of 10 s exceeded` | An infinite loop, or the program waits for input you did not provide (fill in the **Input** box). |
| `Blocked by the learning sandbox` | Your program tried to use the network, start a process, or touch files outside its folder. Exercises do not need that. |
| `AccessControlException` in Java | Same sandbox, in Java. Read/write files only in the current folder (e.g. `Path.of("notes.txt")`). |
| Java warnings about the Security Manager | Hidden automatically on JDK 21-23. On JDK 24+ the guard is unavailable (see CODE_EXECUTION_SECURITY.md). |
| Docker mode: every run fails | Is Docker running? Are the images pulled? Does `docker run --rm hello-world` work for the user running the backend? |

## AI mentor

| Symptom | Fix |
|---|---|
| Always "Offline mentor" | No model is configured. Set `OLLAMA_MODEL` (with Ollama running) or `OPENAI_API_KEY` in `.env` and restart. Settings → AI mentor shows the status. |
| "The AI model is not reachable right now" | Ollama is not running (`ollama serve`), or the model is not pulled (`ollama pull llama3.2`). |
| Slow answers | Local models on a CPU are slow. Try a smaller model (`llama3.2:1b`, `qwen2.5:1.5b`) or a GPU. |

## Content

| Symptom | Fix |
|---|---|
| A new lesson does not appear | Run `python scripts/validate_curriculum.py` to see the error, then Admin → *Reload curriculum*. |
| A module shows "Planned" | It has no lessons yet; see [CONTRIBUTING.md](CONTRIBUTING.md) to write one. |
