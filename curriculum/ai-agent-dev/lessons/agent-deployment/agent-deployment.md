---
id: agent-deployment
title: "Shipping an Agent: Durable Runs, Versions and Rollouts"
module: agent-deployment
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [agent-reliability-cost]
objectives:
  - Explain why long agent runs belong in a queue with workers and not inside a web request.
  - Save each finished step, so that a crashed run can continue without repeating actions.
  - Release prompt, tools, model and limits together as one version that you can roll back.
  - Send a new version to a small group of users first, and stop it with clear rules.
  - Use a launch checklist before real users depend on the agent.
challenges: [agent-deployment-ch-resume-run, agent-deployment-ch-predict-rollout]
projects: [agent-support-desk]
quiz:
  - type: choice
    question: Why should a run of three minutes not happen inside one web request?
    options:
      - "Because Python cannot run for three minutes"
      - "Because the browser, a proxy or a deployment can end the connection, and the work is lost"
      - "Because models answer only short requests, so a longer run has to be split into many small prompts"
      - "Because queues make the model faster"
    answer: 1
    explanation: Accept the job, return a run id at once, and let a worker do the work. The user can follow the status.
  - type: choice
    question: A worker crashes after step 3 of 6. What must be stored so that another worker can continue safely?
    options:
      - "Only the final answer"
      - "The number of tokens used"
      - "Each finished step with its result, saved as soon as the step ends"
      - "The Python source code of the worker"
    answer: 2
    explanation: The new worker rebuilds the history from saved steps and continues at step 4, without repeating actions 1 to 3.
  - type: output
    question: What does this print?
    code: |
      users = [7, 42, 105, 230, 399]
      percent = 10
      print([u for u in users if u % 100 < percent])
    answer: "[7, 105]"
    explanation: The remainders are 7, 42, 5, 30 and 99. Only 7 and 5 are below 10. The same user always gets the same answer.
  - type: choice
    question: What belongs to one agent version?
    options:
      - "Prompt, tool definitions, model id and limits, all together"
      - "Only the Git commit of the web page"
      - "Only the prompt, because tools, model and limits rarely change"
    answer: 0
    explanation: Behaviour depends on all of them. If you change them separately, you cannot say which combination a bad run used.
  - type: output
    question: What does this print?
    code: |
      runs = {}
      runs.setdefault("run-1", "v5")
      runs.setdefault("run-1", "v4")
      runs.setdefault("run-2", "v4")
      print(runs["run-1"], runs["run-2"])
    answer: "v5 v4"
    explanation: setdefault stores a value only when the key is missing, so run-1 keeps the version it started with.
  - type: choice
    question: Why choose rollout users with a hash of the user id and not with a random number on each request?
    options:
      - "A hash makes the model answer faster"
      - "One user stays on one version, so the experience is consistent and the two groups can be compared"
      - "Random numbers cannot produce a percentage"
      - "A hash hides the user from the traces"
    answer: 1
    explanation: A new random choice on every request would mix both versions for one person and make bad results hard to explain.
exercise:
  prompt: >
    The program lost its worker after two steps. Use `saved` to skip finished steps. Print `skip <step>` for a saved step
    and `run <step>` for the others.
  language: python
  starter: |
    PLAN = ["read_ticket", "find_order", "draft_reply", "send_reply"]
    saved = {"read_ticket": "late parcel", "find_order": "order 17"}

    for step in PLAN:
        print("run", step)        # TODO: do not repeat finished steps
  expectedOutput: |
    skip read_ticket
    skip find_order
    run draft_reply
    run send_reply
  hint: Test whether the step name is a key in saved before you print.
  solution: |
    PLAN = ["read_ticket", "find_order", "draft_reply", "send_reply"]
    saved = {"read_ticket": "late parcel", "find_order": "order 17"}

    for step in PLAN:
        if step in saved:
            print("skip", step)
        else:
            print("run", step)
---

## Why it matters

On your laptop, the agent runs once, you watch it, and if it fails you start again. In production nobody watches. Servers
restart, two hundred users arrive together, a person approves an action the next morning, and a small change to the
prompt affects everybody at the same time.

This last module turns your agent into a service. Most of it is normal software engineering with one new fact: a **run**
is long, costs money and has side effects, so losing it or repeating it matters.

## The simple explanation

```text
  user --> [ API ] -- run id at once --> user can follow the status
              |
              v
          [ QUEUE ] --> [ WORKER ] --> model API
                             |    \--> tools (behind the gate)
                             v
                     [ RUN STORE ]   step 1 done, step 2 done, waiting for approval ...
                             |
          crash or restart?  +--> another worker reads the steps and continues
```

Four ideas:

1. **Queue and workers.** The web request only creates a run and returns its id. Workers take runs from the queue. The
   number of workers limits how much happens at the same time, which also protects your rate limit and your budget.
2. **Durable runs.** After each step, write the result to a database. The run is a list of events, and the state can be
   rebuilt by reading them from the beginning. A pause for human approval is then easy: the run simply waits in the
   store.
3. **One version for everything.** Behaviour comes from the prompt **and** the tools **and** the model **and** the limits.
   Give the whole package one version name, and write that name on every run.
4. **Slow rollout.** Give the new version to a few users first, compare the numbers, then increase or go back.

## Real-world analogy

A long train journey has many drivers. At each station the driver writes in the log book: arrived 10:40, two doors
checked, next stop Bogura. If the driver becomes ill, the next one reads the book and continues from the last station.
Nobody drives back to the start. And when the railway has a new timetable, it is tried on one line first, while the old
timetable stays in the drawer, ready to return.

## Code example

A durable run that uses SQLite. The worker crashes on purpose, after the refund happened but before the step was saved. A
second worker continues.

```python
import json
import sqlite3

VERSION = {"name": "support-v4", "prompt": "prompts/v4.md", "model": "model-a", "max_steps": 8}

PLAN = [("get_order", {"id": 17}), ("refund", {"id": 17, "amount": 50}), ("send_reply", {"text": "Done"})]

db = sqlite3.connect(":memory:")          # a real service uses a database server or a file
db.execute("CREATE TABLE runs (id TEXT PRIMARY KEY, version TEXT, status TEXT)")
db.execute("CREATE TABLE steps (run_id TEXT, no INTEGER, call TEXT, result TEXT, PRIMARY KEY (run_id, no))")

class Tools:
    """Scripted services that remember keys, so a repeated call has no second effect."""
    def __init__(self):
        self.seen, self.effects = {}, []

    def execute(self, name, args, key):
        if key not in self.seen:
            self.effects.append(name)
            self.seen[key] = f"{name} ok"
        return self.seen[key]

class Crash(Exception):
    pass

def decide(history):
    """Scripted model: the next call depends only on the saved history."""
    return PLAN[len(history)] if len(history) < len(PLAN) else None

def work(run_id, tools, worker, crash_after=None):
    rows = db.execute("SELECT call, result FROM steps WHERE run_id = ? ORDER BY no", (run_id,))
    history = rows.fetchall()
    print(f"{worker}: found {len(history)} saved steps")
    while (call := decide(history)) is not None:
        if len(history) >= VERSION["max_steps"]:
            db.execute("UPDATE runs SET status = 'step limit' WHERE id = ?", (run_id,))
            db.commit()
            return
        no, (name, args) = len(history) + 1, call
        result = tools.execute(name, args, key=f"{run_id}:{no}")
        if crash_after == no:
            raise Crash                                  # the action happened, the save did not
        db.execute("INSERT INTO steps VALUES (?, ?, ?, ?)", (run_id, no, json.dumps(call), result))
        db.commit()
        history.append((json.dumps(call), result))
        print(f"{worker}: step {no} {result}")
    db.execute("UPDATE runs SET status = 'finished' WHERE id = ?", (run_id,))
    db.commit()

tools = Tools()
db.execute("INSERT INTO runs VALUES ('run-81', ?, 'running')", (VERSION["name"],))
db.commit()
try:
    work("run-81", tools, "worker A", crash_after=2)
except Crash:
    print("worker A: crashed")
work("run-81", tools, "worker B")
print(db.execute("SELECT * FROM runs").fetchone())
print("real effects:", tools.effects)
```

## Step-by-step walkthrough

1. `VERSION` holds the complete recipe. The run stores its name, so months later you can still say which prompt and model
   created a bad answer.
2. `work` always starts by reading the saved steps. A new run and a continued run use the same code.
3. Worker A saves step 1. In step 2 the refund happens, and then the worker dies **before** the save. This is the worst
   moment, and in a large system it will happen.
4. Worker B finds one saved step, so it executes step 2 again. The key `run-81:2` is the same, so the service returns the
   old result, and no second refund happens. Durable steps and idempotency keys need each other.
5. `real effects` shows each action exactly once, and the run has the status `finished`.

With a real model, the second worker may decide something different for step 2. So save the model's **decision** before
you execute it, and on restart execute the saved decision instead of asking again.

### Rolling out a new version

```text
 evaluation passes -> 5% of users -> compare -> 25% -> compare -> 100%
                          |             |
                          +--- worse? --+--> back to the old version (one setting, no deployment)
```

Choose users with a stable rule, such as a hash of the user id, so that one person does not jump between versions. Let
running jobs finish on the version they started with. Decide the stop rules before you start: for example, error rate
more than 2 points higher, cost per success up by 30%, or one forbidden action.

### Launch checklist

* The evaluation set passes, including the injection tests, and critical tasks pass in every trial.
* Every tool has a risk level, and the gate is in code.
* Every run has limits for steps, tokens, time and money, plus a daily limit for the whole service.
* Traces are stored with a version and a run id, and private data is masked.
* An **off switch** stops new runs and all actions, without a deployment. You have tested it.
* The user knows that they are talking to an AI, and can reach a person.
* Someone owns the alerts, reads a sample of runs every week, and turns failures into tests.

## Another worked example

A new version goes to 10% of users. The choice must be stable: the same user gets the same version on every request and
on every server. A run that is already working keeps the version it started with.

```python
import hashlib

def bucket(user_id):
    digest = hashlib.sha256(f"support-rollout:{user_id}".encode()).hexdigest()
    return int(digest, 16) % 100                     # 0 to 99, the same on every server

def version_for(user_id, percent):
    return "v5" if bucket(user_id) < percent else "v4"

runs = {}

def start_run(run_id, user_id, percent):
    runs.setdefault(run_id, version_for(user_id, percent))   # decided once, then stored
    return runs[run_id]

users = range(1, 1001)
for percent in (0, 10, 25):
    new = sum(version_for(u, percent) == "v5" for u in users)
    print(f"{percent:3}% -> {new} of 1000 users on v5")

at_10 = {u for u in users if version_for(u, 10) == "v5"}
at_25 = {u for u in users if version_for(u, 25) == "v5"}
print("early users stay on v5:", at_10 <= at_25)

user = min(at_10)
print(start_run("run-1", user, percent=10))
print(start_run("run-1", user, percent=0), "<- old run keeps its version")
print(start_run("run-2", user, percent=0), "<- new run after rollback")
```

What is new here:

* `sha256` gives the same number everywhere. Python's `hash()` of a string changes between processes, so do not use it
  here.
* Raising the percentage only **adds** users. Nobody moves back to the old version by accident.
* A rollback is one number, `percent=0`. New runs use `v4` at once, and `run-1` keeps `v5`. If `v5` does something
  forbidden, use the off switch for running runs too.
* The output is `  0% -> 0 of 1000 users on v5`, ` 10% -> 101 of 1000 users on v5`, ` 25% -> 274 of 1000 users on v5`,
  `early users stay on v5: True`, `v5`, `v5 <- old run keeps its version` and `v4 <- new run after rollback`.

## Common mistakes

* **State only in memory.** A normal deployment restarts the process and deletes all active runs.
* **Editing the prompt directly in production.** There is no review, no evaluation and no way back. Treat prompts as code.
* **Changing the model and the prompt together without a test.** If the result is worse, you do not know why.
* **Two workers on one run.** Take a run with a lock or a lease that ends after some time, so that a dead worker does not
  hold it forever.
* **Rollback without the data.** A new version may write new event types. Check that the old version can read them.

## Try it yourself

Use the two programs above.

1. In the durable run, set `crash_after=1`. *Expected:* worker B finds `0` saved steps, and `real effects` still lists
   each action once.
2. In the same program, set `max_steps` to `2`. *Expected:* the run has the status `step limit`, and `send_reply` is not
   in `real effects`.
3. In the rollout program, print the share for `100` percent. *Expected:* `1000 of 1000 users on v5`.

For drills 1 and 2, say what is in the run store before the second worker starts.

## Mini assignment

Change the example so that the decision is saved in its own table before the tool runs. Then make `decide` return a
different amount for step 2 when it is called a second time, and show that worker B still uses the first decision.
Finally, write the off switch: one row in a `settings` table that `work` reads before every step.

## Summary

* Put runs in a queue, return a run id, and let a limited number of workers do the work.
* Save every decision and every result, and continue from the store after a crash.
* Version the prompt, tools, model and limits as one package, and write the version on each run.
* Roll out in stages, with stop rules that you chose in advance and a fast way back.
* Launch with a checklist, an off switch and a person who owns the result.
