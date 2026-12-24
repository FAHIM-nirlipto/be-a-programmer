---
id: fs-backend-fundamentals-production
title: "Validation, Error Handling, Logging and Configuration"
module: fs-backend-fundamentals
order: 2
difficulty: intermediate
minutes: 45
language: python
prerequisites: [fs-backend-fundamentals]
objectives:
  - Validate every request body on the server and report field-level errors with a 400.
  - Map exceptions to status codes in one central error handler with a consistent JSON shape.
  - Write useful logs with levels and a request id, and keep secrets and personal data out of them.
  - Read configuration from environment variables with safe defaults and fail fast when a required value is missing.
challenges: [fs-backend-fundamentals-ch-validate-signup, fs-backend-fundamentals-ch-env-strings]
quiz:
  - type: choice
    question: The React form already checks that the email field is not empty. Why must the backend validate it again?
    options:
      - "It does not need to - double validation is wasted work"
      - "Anyone can send a request with curl or a script and skip the form entirely"
      - "Because React validation only works in Chrome"
      - "Because databases cannot store empty strings"
    answer: 1
    explanation: Frontend validation is for user experience; backend validation is for correctness and security. The API is reachable without your UI.
  - type: choice
    question: An unexpected NullPointerException / TypeError happens deep inside a service. What should the client receive?
    options:
      - "A 200 with the stack trace in the body so the frontend developer can debug"
      - "A 500 with a generic message, while the full stack trace goes to the server log"
      - "A 400 Bad Request"
      - "No response at all"
    answer: 1
    explanation: Stack traces reveal internals to attackers and mean nothing to users. Log the details with a request id; return a generic 500 that includes the same id so support can find the log line.
  - type: output
    question: What does this print?
    code: |
      import os
      os.environ["MAX_UPLOAD_MB"] = "10"
      limit = os.environ.get("MAX_UPLOAD_MB", 5)
      print(limit * 2)
    answer: "1010"
    explanation: Environment variables are always strings. "10" * 2 repeats the string. Convert with int() when you read configuration.
  - type: choice
    question: Which of these is safe to write into an application log?
    options:
      - "The user's password from a failed login attempt"
      - "The full Authorization header"
      - "The request id, the route, the status code and how long it took"
      - "The customer's full card number"
    answer: 2
    explanation: Logs are read by many people and kept for a long time. Never log secrets, tokens or full payment data; log what helps you trace a request.
  - type: choice
    question: Where should a database password for production be stored?
    options:
      - "Hard-coded in the source code"
      - "In a committed config file in the Git repository"
      - "In an environment variable or a secret manager, injected when the app starts"
      - "In the frontend .env file"
    answer: 2
    explanation: Code is shared and versioned forever; secrets must be injected at runtime. Anything in a frontend bundle is public.
  - type: output
    question: What does this print?
    code: |
      SECRET_KEYS = {"password", "token"}
      data = {"email": "rina@example.org", "password": "abc123"}
      safe = {k: ("***" if k in SECRET_KEYS else v) for k, v in data.items()}
      print(safe["password"], data["password"])
    answer: "*** abc123"
    explanation: The comprehension builds a new dictionary with the secret hidden. The original data is not changed, so the program can still use it while logging only the safe copy.
  - type: choice
    question: A required environment variable is missing on the production server. What should the application do?
    options:
      - "Start anyway and fail on the first request that needs it"
      - "Refuse to start and print which variable is missing"
      - "Use the developer's local value"
      - "Generate a random value"
    answer: 1
    explanation: Failing at startup is noticed immediately by whoever deploys. A server that starts half-configured fails later, in front of users.
exercise:
  prompt: >
    Complete `load_config(env)`. Read `PORT` as an int (default 8000), `DEBUG` as True only for "true", "1" or "yes"
    in any letter case (default False), and `DATABASE_URL` as a required string - raise
    `ValueError("DATABASE_URL is required")` when it is missing or blank.
  language: python
  starter: |
    def load_config(env):
        # TODO: convert types, apply defaults, fail fast on missing DATABASE_URL
        return {"port": env.get("PORT"), "debug": bool(env.get("DEBUG")), "db": env.get("DATABASE_URL")}


    print(load_config({"PORT": "9000", "DEBUG": "false", "DATABASE_URL": "postgres://db/app"}))
    print(load_config({"DATABASE_URL": "sqlite:///dev.db", "DEBUG": "Yes"}))
    try:
        load_config({"PORT": "8080"})
    except ValueError as e:
        print("config error:", e)
  expectedOutput: |
    {'port': 9000, 'debug': False, 'db': 'postgres://db/app'}
    {'port': 8000, 'debug': True, 'db': 'sqlite:///dev.db'}
    config error: DATABASE_URL is required
  hint: bool("false") is True because the string is not empty. Compare env.get("DEBUG", "").lower() against a set of accepted words, and use int(env.get("PORT", "8000")).
  solution: |
    def load_config(env):
        db = env.get("DATABASE_URL", "").strip()
        if not db:
            raise ValueError("DATABASE_URL is required")
        return {
            "port": int(env.get("PORT", "8000")),
            "debug": env.get("DEBUG", "").strip().lower() in {"true", "1", "yes"},
            "db": db,
        }


    print(load_config({"PORT": "9000", "DEBUG": "false", "DATABASE_URL": "postgres://db/app"}))
    print(load_config({"DATABASE_URL": "sqlite:///dev.db", "DEBUG": "Yes"}))
    try:
        load_config({"PORT": "8080"})
    except ValueError as e:
        print("config error:", e)
---

## Why it matters

The layered server from the previous lesson works when everybody behaves. Production is not like that. Users paste
emoji into number fields, scripts send half-empty JSON, the database restarts at the worst moment, and someone
deploys with the wrong password. Four habits separate a hobby server from one a company can run: **validate**
input, **handle errors** in one place, **log** what happened, and read **configuration** from the environment.
Interviewers ask about all four because they are where real outages come from.

## The simple explanation

**Validation** means checking the shape and content of input *before* doing any work: required fields present,
types correct, values in range. When something is wrong, reply `400 Bad Request` with an error per field so the
form can show the message next to the right input. Validation sits at the edge (controller or a DTO/serializer);
deeper business rules ("email already registered" gives `409`) live in the service.

**Error handling** means every failure becomes a predictable response. The service throws meaningful exceptions
(`NotFoundError`, `ConflictError`); **one central handler** maps them to status codes and one JSON shape:

```text
{ "status": 404, "error": "Not Found", "message": "task 7 not found", "requestId": "r-1f3a" }
```

Unknown exceptions become `500` with a generic message. Spring Boot does this with `@RestControllerAdvice`; Django
REST Framework with a custom `EXCEPTION_HANDLER`; Express with an error middleware.

**Logging** is the server's diary. Each line has a **level** - `DEBUG` (details for developers), `INFO` (normal
events such as "order 42 created"), `WARNING` (odd but handled), `ERROR` (a request failed) - plus context such as a
**request id**, so you can follow one request across many lines. Logs go to standard output; the platform collects
them.

**Configuration** - ports, database URLs, API keys, feature flags - changes between your laptop, the test server and
production, but the code must not. So the code reads **environment variables**, converts them to the right type,
applies safe defaults for harmless settings, and **fails fast** at startup when a required one is missing.

## Real-world analogy

A hospital reception desk works the same way. The receptionist checks your form before you see a doctor:
"date of birth missing", "phone number has letters" (validation, 400). If the doctor you asked for does not work
there, you get a clear answer rather than a shrug (a mapped error, 404). Every visit is written in the register
with a ticket number (a log line with a request id), but nobody writes your card PIN there. And the same hospital
software runs in every branch; only the branch name and address come from a settings sheet (environment variables).

## Code example

A small Python request pipeline showing all four ideas. It runs with the standard library only.

```python
import json
import logging
import os
import sys

# Configuration: from the environment, converted, with safe defaults.
os.environ.setdefault("APP_LOG_LEVEL", "INFO")
MAX_TITLE = int(os.environ.get("MAX_TITLE_LENGTH", "40"))
logging.basicConfig(stream=sys.stdout, level=os.environ["APP_LOG_LEVEL"],
                    format="%(levelname)s %(message)s")
log = logging.getLogger("tasks")


class NotFoundError(Exception):
    pass


TASKS = {1: {"id": 1, "title": "Buy milk"}}


def validate_task(body):
    errors = {}
    if not isinstance(body, dict):
        return {"body": "must be a JSON object"}
    title = body.get("title")
    if not isinstance(title, str) or not title.strip():
        errors["title"] = "is required"
    elif len(title.strip()) > MAX_TITLE:
        errors["title"] = f"must be at most {MAX_TITLE} characters"
    priority = body.get("priority", 3)
    if isinstance(priority, bool) or not isinstance(priority, int) or not 1 <= priority <= 5:
        errors["priority"] = "must be a whole number from 1 to 5"
    return errors


def get_task(task_id):
    if task_id not in TASKS:
        raise NotFoundError(f"task {task_id} not found")
    return TASKS[task_id]


def handle(request_id, method, raw_body=None, task_id=None):
    try:
        if method == "GET":
            return 200, get_task(task_id)
        body = json.loads(raw_body)
        errors = validate_task(body)
        if errors:
            log.info("%s validation failed fields=%s", request_id, sorted(errors))
            return 400, {"status": 400, "message": "Validation failed", "fieldErrors": errors}
        task = {"id": max(TASKS) + 1, "title": body["title"].strip()}
        TASKS[task["id"]] = task
        log.info("%s task created id=%s", request_id, task["id"])
        return 201, task
    except NotFoundError as e:
        log.warning("%s %s", request_id, e)
        return 404, {"status": 404, "message": str(e), "requestId": request_id}
    except Exception:
        log.exception("%s unexpected error", request_id)  # full traceback goes to the log only
        return 500, {"status": 500, "message": "Internal server error", "requestId": request_id}


print(handle("r-01", "POST", '{"title": "  Call Ayesha  ", "priority": 2}'))
print(handle("r-02", "POST", '{"title": "", "priority": "high"}'))
print(handle("r-03", "GET", task_id=99))
print(handle("r-04", "POST", "{not json"))
```

## Step-by-step walkthrough

1. Configuration is read once at startup. `MAX_TITLE_LENGTH` is optional, so it has a default; it is converted with
   `int()` because environment values are always strings.
2. `logging.basicConfig` sends logs to standard output with the level in front. Changing `APP_LOG_LEVEL` to
   `WARNING` on a busy server hides the `INFO` lines without touching code.
3. `validate_task` collects **all** field errors instead of stopping at the first, so the user can fix the whole
   form in one go. Note the `bool` check: in Python `True` is an `int`, and you do not want `"priority": true` to
   pass as 1.
4. Request `r-01` is valid: the title is trimmed and a 201 is returned.
5. `r-02` fails validation on two fields and gets a 400 with `fieldErrors`. Only the field *names* are logged, not
   the user's input.
6. `r-03` raises `NotFoundError` in the "service" function; the handler maps it to 404.
7. `r-04` sends broken JSON. `json.loads` raises an exception the code did not plan for, so the last-resort branch
   logs the full traceback (`log.exception`) and returns a generic 500 with the request id. A good follow-up fix is to
   catch `json.JSONDecodeError` and return 400 - malformed input is the client's fault, not the server's.

## Another worked example

The first example mapped errors inside one `handle` function. This one builds two reusable tools that real services
have: a **family of exceptions** that carry their own status code, and a **redaction** step so that secrets never
reach the log.

```python
SECRET_KEYS = {"password", "token", "authorization", "card_number"}


class ApiError(Exception):
    status = 500


class BadRequest(ApiError):
    status = 400


class Conflict(ApiError):
    status = 409


def redact(data):
    return {k: ("***" if k.lower() in SECRET_KEYS else v) for k, v in data.items()}


EMAILS = {"rina@example.org"}


def register(body):
    missing = [f for f in ("email", "password") if not body.get(f)]
    if missing:
        raise BadRequest("missing: " + ", ".join(missing))
    if body["email"] in EMAILS:
        raise Conflict("email already registered")
    EMAILS.add(body["email"])
    return 201


def run(body):
    print("LOG request", redact(body))
    try:
        return register(body), "created"
    except ApiError as e:
        return e.status, str(e)


print(run({"email": "karim@example.org", "password": "s3cret"}))
print(run({"email": "rina@example.org", "password": "x"}))
print(run({"email": "mitu@example.org"}))
```

What is new here:

* Each exception class knows its status, so **one** `except ApiError` handles all of them. A new error type needs
  only a new small class.
* `redact` builds a safe copy for the log. The first request is logged as
  `LOG request {'email': 'karim@example.org', 'password': '***'}` and returns `(201, 'created')`.
* The second returns `(409, 'email already registered')` and the third `(400, 'missing: password')`, each after its
  own `LOG request` line.
* Email addresses are personal data too. In a real system you would usually log a user id instead.

## Common mistakes

* **Validating only in the frontend.** Any HTTP client can skip your form.
* **Returning stack traces to the client.** They leak file paths, library versions and SQL. Log them instead.
* **Catching everything and returning 200.** Swallowed errors become silent data loss. Map them, log them.
* **`print()` debugging left in production** instead of leveled logs, or logs without a request id that cannot be
  correlated.
* **Logging secrets or personal data** - passwords, tokens, full card numbers, national ID numbers.
* **Forgetting that env values are strings.** `bool("false")` is `True` in Python and `"false"` is truthy in
  JavaScript. Parse explicitly.
* **Secrets in Git.** Commit a `.env.example` with placeholder values and keep the real `.env` in `.gitignore`.

## Try it yourself

Three short drills. Build on the code examples.

1. **All missing settings.** Write `check(env, names)` that returns every missing or blank name, not just the first.
   *Expected:* `['DATABASE_URL', 'SECRET_KEY']` for an empty dictionary and those two names.
2. **A new error type.** Add `Forbidden` with status 403 and raise it when the email ends with `@blocked.test`.
   *Expected:* the status `403` without any change to the `except` block.
3. **Better JSON errors.** In the first example, catch `json.JSONDecodeError` before the general `except`.
   *Expected:* request `r-04` now returns `400` instead of `500`.

After each change, read the log output as if you were on call at 2 a.m.: does it say what happened and to which
request?

## Mini assignment

Take the task API from the code example and add three things: a `PUT` that validates the same fields, a
`ConflictError` raised when a title already exists (mapped to 409), and a `REQUIRE_AUTH` flag read from the
environment that defaults to on. Write down, for each of the four sample requests, which log lines you expect -
then run it and compare.

## Summary

* Validate every request on the server; answer 400 with field-level errors.
* Throw meaningful exceptions in services and map them in **one** handler to a consistent JSON error shape; unknown
  errors become 500 without leaking internals.
* Log with levels and a request id; never log secrets or personal data.
* Read configuration from environment variables, convert types, default the harmless values and fail fast on missing
  required ones.
