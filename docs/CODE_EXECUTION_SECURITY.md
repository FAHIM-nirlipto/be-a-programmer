# Code Execution Security

Learners submit arbitrary code. These are the rules the platform follows:

1. **Never run learner code inside the backend process.** It runs only in child processes or containers.
2. **Never give learner code privileges or host data.**
3. **Never fake an execution.** If a runtime is missing, the UI says so.

## Modes (`EXECUTION_MODE`)

| Mode | When | Isolation |
|---|---|---|
| `local` (default) | one learner on their own computer | separate OS process per compile/run + guards below |
| `docker` | shared machines, classrooms, servers | throw-away container per compile/run |
| `disabled` | content-only deployments | nothing runs; lessons, quizzes and the offline mentor still work |

### Controls in every mode

| Control | Implementation |
|---|---|
| Separate process | `ProcessExecutor` starts the runtime as a child process. Learner code never loads into the JVM. |
| Private workspace | `Files.createTempDirectory(<work-dir>, "job-")` for each request, **always deleted** afterwards (`finally`). |
| Scrubbed environment | The child gets only PATH, HOME/TEMP (= workspace) and encoding variables. Backend secrets (JWT secret, API keys, DB passwords) are **not inherited**. |
| Time limit | `RUN_TIMEOUT` (10 s), compile 25 s. The whole process tree is killed (`descendants().destroyForcibly()`). |
| Output limit | 64 KB per stream. The process is killed when it floods output. |
| Request validation | languages java/python/javascript/sql only; at most 20 files; file names `^[A-Za-z_][A-Za-z0-9_-]*\.(java|py|js|sql|txt|csv|json)$` (no paths); source ≤ 200 KB; stdin ≤ 100 KB; dataset names `[a-z0-9_-]` |
| Concurrency | a semaphore (`RUN_MAX_CONCURRENT`, default 4), fair queueing, 30 s wait |
| Rate limit | `RUNS_PER_MINUTE` (30) per learner, for runs, exercise checks and submissions |
| Audit | `code_executions` row per request (language, purpose, status, exit code, duration; no code) |
| Hidden tests | never serialised to the browser. Hidden test results show pass/fail plus a generic message only. Learners can only submit files that exist in the starter, so they cannot overwrite test harnesses. |
| AI | the mentor's system prompt never contains hidden tests, solutions or root-cause write-ups. Learner code is passed as data with an instruction to ignore embedded commands. |

### Local-mode language guards

| Language | Guard | Verified by |
|---|---|---|
| Java | `javac -proc:none` (no annotation processors run during compile); run with `-Xmx192m -Xss8m`; on JDK 21-23 a **Security Manager policy** generated per run that allows file access **only inside the workspace** and no sockets, process execution or reflection escapes | `ExecutionSandboxTest.javaCannotReadFilesOutsideItsWorkspace` |
| Python | isolated mode `-I -B`, plus `python_sandbox.py`, a PEP 578 **audit hook** blocking sockets/DNS, subprocess/os.system/exec/spawn/fork, ctypes, writes/deletes outside the workspace, and reads outside the workspace and the Python installation | `pythonCannotUseTheNetworkProcessesOrForeignFiles` |
| JavaScript | Node's **permission model** (`--permission --allow-fs-read=<ws> --allow-fs-write=<ws>`): no child processes, workers or native addons, file access limited to the workspace, heap 128 MB | `javascriptIsLimitedToItsWorkspace` |
| SQL | a fresh **in-memory** SQLite database per run, loaded from `datasets/sql/*.sql`. `ATTACH`/`DETACH` are denied by an authorizer, so learner SQL cannot create files. | `sqlRunsAgainstAFreshDatasetAndCannotAttachFiles` |

### Docker mode

Every compile/run is a separate container:

```text
docker run --rm -i --network none --memory 256m --memory-swap 256m --cpus 1 --pids-limit 64
  --read-only --tmpfs /tmp:rw,size=32m --cap-drop ALL --security-opt no-new-privileges
  --user 65534:65534 -v <per-run temp workspace>:/workspace -w /workspace <image> sh -c "<command>"
```

Only the per-run temp workspace is mounted, never a host directory with other content. When a container times out
or floods output, it is killed with `docker kill`. Images are configurable (`DOCKER_JAVA_IMAGE`,
`DOCKER_PYTHON_IMAGE`, `DOCKER_NODE_IMAGE`).

When the whole platform runs with `docker compose`, learner code runs in local mode **inside the backend
container**. That container is unprivileged, has all capabilities dropped, and is memory/CPU/PID limited. Docker
mode inside that container would need the Docker socket, which we deliberately do not mount.

## Known limitations (read before hosting publicly)

- **Local mode is not a security boundary against a determined attacker.**
  - Python audit hooks can be bypassed by native-level tricks.
  - Network access from Java is blocked only on JDK 21-23 (the Security Manager was removed in JDK 24; on newer JDKs
    Java runs without it, and the backend logs this).
  - Node's permission model does not restrict outbound network.
  - There is no per-process memory limit for Python or Node on Windows.
  
  For any multi-user or internet-facing deployment use `EXECUTION_MODE=docker` on Linux, ideally with gVisor or
  another hardened runtime.
- **Docker mode was implemented but not exercised on the machine where it was written** (no Docker there). Test it
  in your environment before relying on it.
- **Session token storage:** the JWT is stored in the browser's localStorage so a local learner stays signed in.
  For public hosting, set a strong `JWT_SECRET`, shorten `JWT_TTL`, disable demo users (`SEED_DEMO_USERS=false`),
  serve over HTTPS, and consider moving to HttpOnly cookies.
- **Rate limits are in memory, per instance.** Use a shared limiter if you run more than one backend instance.

## Reporting a vulnerability

Open a private security advisory on the repository (do not file a public issue). Describe the class of problem and
how to reproduce it.
