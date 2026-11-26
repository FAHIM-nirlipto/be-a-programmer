# Execution engine

Learner code never runs inside the backend's JVM. The backend (`backend/src/main/java/com/beaprogrammer/execution/`)
hands each request to a **runner adapter**:

| Adapter | Class | Isolation |
|---|---|---|
| `local` (default) | `LocalProcessRunner` | one short-lived OS process per compile/run, private temp workspace, scrubbed environment, timeout, output cap, language guards (below) |
| `docker` | `DockerRunner` | one throw-away container per compile/run: `--network none`, `--read-only`, tmpfs, memory/CPU/PID limits, all capabilities dropped, `no-new-privileges`, unprivileged user, only the temp workspace mounted |
| `disabled` | - | nothing runs; the UI says so |

Files in this folder are used by both adapters:

* `runners/python_sandbox.py` - bootstrap for local-mode Python. Installs a PEP 578 audit hook that blocks network,
  process creation, `ctypes`, and file access outside the workspace (defence in depth, not a security boundary).
* `runners/sql_runner.py` - loads a dataset from `datasets/sql/` into an in-memory SQLite database, runs the learner's
  statements (ATTACH/DETACH denied), and prints a table, or JSON for grading.

Adding a language: implement it in both adapters (`switch (job.language())`), add detection to `Toolchain`, add the
name to `ExecutionService.LANGUAGES`, and add a Monaco language id in `frontend/src/components/code/CodeEditor.tsx`.
Full threat model and limitations: `docs/CODE_EXECUTION_SECURITY.md`.
