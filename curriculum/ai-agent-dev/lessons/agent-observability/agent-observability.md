---
id: agent-observability
title: Tracing and Debugging Agents
module: agent-observability
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [agent-evals]
objectives:
  - Explain traces, spans and attributes, and draw the span tree of one agent run.
  - Record model calls and tool calls as structured events instead of loose print lines.
  - Find the first step where a run went wrong, not only the last error.
  - Decide what must be masked before a trace is stored.
challenges: [agent-observability-ch-first-wrong-step, agent-observability-ch-predict-spans]
quiz:
  - type: choice
    question: What is a span?
    options:
      - "The maximum number of tokens in one request"
      - "A copy of the whole conversation, saved at the end of a run so that you can read it again later"
      - "One timed piece of work inside a trace, such as a tool call, with a start, an end and attributes"
      - "An error message from the API"
    answer: 2
    explanation: Spans form a tree. The trace is the whole tree for one run.
  - type: choice
    question: A run gives a wrong refund in step 6. Step 2 returned an empty customer record and nobody noticed. Where should you fix it?
    options:
      - "Step 2, where the data first became wrong, and add a check for empty records"
      - "Step 6, because that is where the wrong refund was sent and where the customer noticed it"
      - "The final message, so that it sounds less certain"
    answer: 0
    explanation: Later steps worked with bad input. Search for the first step whose output was not what it should be.
  - type: output
    question: What does this print?
    code: |
      spans = [("agent", None, 900), ("model", "agent", 300), ("tool", "agent", 450)]
      children = sum(ms for name, parent, ms in spans if parent == "agent")
      print(900 - children)
    answer: "150"
    explanation: The agent span took 900 ms and its children 750 ms. The other 150 ms are spent in your own code between the calls.
  - type: choice
    question: Which value should never be written to a trace as it is?
    options:
      - "The name of the tool"
      - "The number of input tokens"
      - "The stop reason"
      - "The Authorization header of a tool request"
    answer: 3
    explanation: Traces are read by many people and kept for a long time. Mask secrets and personal data before you store them.
  - type: output
    question: What does this print?
    code: |
      calls = ["a", "b", "a", "a"]
      seen, again = set(), 0
      for call in calls:
          again += call in seen
          seen.add(call)
      print(again, len(seen))
    answer: "2 2"
    explanation: The third and fourth calls were seen before, so again is 2. The set holds only the two different values.
  - type: choice
    question: The error rate doubled after a release. What helps you most to find out why?
    options:
      - "Reading some failed traces of the new version and finding the first unreasonable step"
      - "Looking at the error rate chart for a longer time"
      - "Deleting the old traces so that only new data remains"
      - "Printing only the final answer of each run"
    answer: 0
    explanation: The metric says that something is wrong. The traces show what the model saw and did, so they show why.
exercise:
  prompt: >
    Print one JSON object per event, with the keys sorted, and replace the value of every key in `SECRET` with `***`.
  language: python
  starter: |
    import json

    SECRET = {"api_key", "email"}
    events = [
        {"step": 1, "tool": "find_user", "email": "rima@example.com"},
        {"step": 2, "tool": "get_order", "order": 17, "api_key": "demo-not-real"},
    ]

    for event in events:
        print(event)     # TODO: mask the secret values, then print sorted JSON
  expectedOutput: |
    {"email": "***", "step": 1, "tool": "find_user"}
    {"api_key": "***", "order": 17, "step": 2, "tool": "get_order"}
  hint: Build a new dictionary with a comprehension, then use json.dumps with sort_keys=True.
  solution: |
    import json

    SECRET = {"api_key", "email"}
    events = [
        {"step": 1, "tool": "find_user", "email": "rima@example.com"},
        {"step": 2, "tool": "get_order", "order": 17, "api_key": "demo-not-real"},
    ]

    for event in events:
        safe = {key: "***" if key in SECRET else value for key, value in event.items()}
        print(json.dumps(safe, sort_keys=True))
---

## Why it matters

A normal bug usually gives you a stack trace and a line number. An agent can fail without any error at all. Every call
returns 200, no exception is raised, and the customer still gets the wrong answer. The bug is in a *decision*: the model
chose the wrong tool, or it received a strange result and believed it.

You cannot step through a model with a debugger. What you can do is record what it saw and what it did, so that you can
read the run like a story. That record is called a **trace**.

## The simple explanation

A **trace** describes one run. It is a tree of **spans**. Each span is one piece of work with a name, a start, an end, a
status and some **attributes** (facts about the work).

```text
 trace 7f3a   "Where is my order 17?"                      stop: finished
 |
 agent run  ........................................ 2100 ms
 |-- model call   in=850 out=40  -> tool get_order    700 ms
 |-- tool get_order {"id": 17}                        120 ms   ok
 |-- model call   in=960 out=35  -> tool track        650 ms
 |-- tool track {"code": null}                         30 ms   ok   <-- strange input!
 +-- model call   in=1010 out=60 -> final answer      600 ms
```

Read this trace from the top. Nothing is red. But `track` was called with `null`: the order had no tracking code, and
the agent asked for tracking information anyway. That line is the bug, and no error message would have shown it.

For every **model call**, record the model id, the prompt version, input and output tokens, the stop reason and the
request id. For every **tool call**, record the name, the arguments, a short form of the result, the status and the time.
For the **run**, record the user goal, the total steps, the cost and the final stop reason.

Three words are often mixed up. *Logs* are single events. *Metrics* are numbers over time, such as error rate. *Traces*
connect the events of one run. A metric tells you **that** something is wrong, and a trace tells you **why**.

## Real-world analogy

When you collect a parcel that arrived late, the tracking page shows every stop: accepted, sorted, on the truck, at the
wrong city, returned. Without that list you know only "it is late", and every office says it did its work correctly.
With the list you see the moment the parcel took the wrong road. The last office is not guilty. A trace is a tracking
page for a decision.

## Code example

A small tracer that uses only the standard library. The context manager records the span even when the work fails. The
clock is a counter, so the output is the same each time.

```python
import itertools
import json
from contextlib import contextmanager

class Tracer:
    def __init__(self, clock):
        self.clock, self.spans, self.stack = clock, [], []

    @contextmanager
    def span(self, name, **attributes):
        record = {"id": len(self.spans) + 1, "parent": self.stack[-1] if self.stack else None,
                  "name": name, "status": "ok", "attributes": attributes, "start": self.clock()}
        self.spans.append(record)
        self.stack.append(record["id"])
        try:
            yield record["attributes"]           # the caller can add more facts
        except Exception as problem:
            record["status"] = f"error: {problem}"
            raise
        finally:                                 # runs on success and on failure
            record["end"] = self.clock()
            self.stack.pop()

ticks = itertools.count(0, 10)
tracer = Tracer(clock=lambda: next(ticks))

ORDERS = {17: {"status": "packed", "tracking": None}}

def get_order(id):
    return ORDERS[id]

def track(code):
    if code is None:
        raise ValueError("code is empty")
    return "in transit"

TOOLS = {"get_order": get_order, "track": track}
SCRIPT = [("get_order", {"id": 17}), ("track", {"code": None}), ("final", {})]

with tracer.span("agent run", goal="Where is order 17?") as run:
    for tool, args in SCRIPT:
        with tracer.span("model call", prompt_version="v3") as facts:
            facts["decision"] = tool             # known only after the call
        if tool == "final":
            run["stop_reason"] = "finished"
            break
        try:
            with tracer.span(f"tool {tool}", args=args) as facts:
                facts["result"] = str(TOOLS[tool](**args))[:60]
        except (ValueError, KeyError):
            pass                                 # a real loop sends the error to the model

def show(parent=None, depth=0):
    for s in tracer.spans:
        if s["parent"] == parent:
            print("  " * depth + f"{s['name']} [{s['end'] - s['start']}ms] {s['status']}"
                  f" {json.dumps(s['attributes'])}")
            show(s["id"], depth + 1)

show()
```

## Step-by-step walkthrough

1. `span` is a context manager. The code before `yield` runs at the start of the work, and `finally` runs at the end,
   **also after an exception**. A span without an end is a common reason for broken traces.
2. `stack` holds the open spans. The span at the top is the parent of the next one, and this builds the tree.
3. `yield record["attributes"]` lets the caller add facts that are known only later, such as the decision or token
   counts.
4. The result is cut to 60 characters. Traces should show enough to understand a step, not copy whole documents.
5. The output shows `tool track` with an error and the argument `{"code": null}`. Now look one step up: `get_order`
   returned `tracking: None`. The tool result was correct; the agent did not handle an order that has no code yet.
6. The run still ends with `finished`. If you count only failed runs, you never find this one.

### Reading a bad run

1. Read the goal and the final answer. What exactly is wrong?
2. Walk from the top. For each step ask: *given what the model could see here, was this a reasonable action?*
3. Stop at the **first** "no". Then ask why: was the information missing, was a tool description unclear, or was the tool
   result misleading?
4. Turn the run into an evaluation task, so that the same bug cannot return without being noticed.

### A shared vocabulary

OpenTelemetry is a common open standard for traces, and it has conventions for generative AI. They define names such as
`gen_ai.operation.name`, `gen_ai.agent.name` and `gen_ai.tool.name`. When this lesson was written (December 2026) these
conventions still had the status *Development*, so names can change. Keep your span code in one small module, so that you
can rename a field in one place.

## Another worked example

One trace explains one run. With many saved runs you can compare prompt versions and find a pattern that nobody sees in a
single run, such as an agent that repeats the same tool call.

```python
# Saved runs, made short: (run id, prompt version, tool calls, final status)
RUNS = [
    ("r1", "v3", [("get_order", 17), ("track", "BD9")], "finished"),
    ("r2", "v3", [("get_order", 18), ("track", "BD4")], "finished"),
    ("r3", "v4", [("get_order", 17), ("get_order", 17), ("get_order", 17)], "turn_limit"),
    ("r4", "v4", [("get_order", 19), ("track", "BD7")], "finished"),
    ("r5", "v4", [("search", "refund"), ("search", "refund")], "finished"),
]

def repeated(calls):
    seen, again = set(), 0
    for call in calls:
        again += call in seen
        seen.add(call)
    return again

report = {}
for run_id, version, calls, status in RUNS:
    row = report.setdefault(version, {"runs": 0, "calls": 0, "not_finished": 0, "loops": []})
    row["runs"] += 1
    row["calls"] += len(calls)
    row["not_finished"] += status != "finished"
    if repeated(calls):
        row["loops"].append(run_id)

for version, row in sorted(report.items()):
    print(f"{version}: {row['runs']} runs, {row['calls'] / row['runs']:.1f} calls per run, "
          f"{row['not_finished']} not finished, repeated calls in {row['loops']}")
```

What is new here:

* This is a **metric** built from traces: numbers for many runs, grouped by one field. It works only because every run
  recorded its prompt version.
* A call counts as repeated when the tool **and** the argument are the same as before.
* Run `r5` finished, so the status looks good, but it paid twice for the same search.
* The output is `v3: 2 runs, 2.0 calls per run, 0 not finished, repeated calls in []` and
  `v4: 3 runs, 2.3 calls per run, 1 not finished, repeated calls in ['r3', 'r5']`.

## Common mistakes

* **Logging only the final answer.** You know that it failed, but not where.
* **Free text instead of fields.** `print("calling tool now...")` cannot be searched or counted. Write JSON with the same
  keys every time.
* **No id that joins the events.** Two users at the same time mix their lines. Put a run id on every event.
* **Secrets and personal data in traces.** Mask them *before* writing. Deleting them later is hard, because copies exist.
* **Fixing the step that crashed.** The crash is often only the place where an earlier mistake became visible.
* **Keeping everything forever.** Choose a storage time. Keep all failed runs and a sample of the successful ones.

## Try it yourself

Use the two programs above.

1. In the tracer's `SCRIPT`, call `track` with `{"code": "BD9"}` instead of `None`. *Expected:* `tool track` has the status `ok` and the result
   `in transit`.
2. In the report, add a run `("r6", "v3", [("track", "BD9"), ("track", "BD9")], "finished")`. *Expected:* the `v3` line
   shows `3 runs` and `repeated calls in ['r6']`.
3. Print the run ids that are not finished, one per line, under each version line. *Expected:* only `r3`, under `v4`.

When a number looks strange, open one of the runs behind it and read the trace.

## Mini assignment

Extend the example. Add `input_tokens` and `output_tokens` to each model call and invent the numbers. Then write a
function `summary()` that prints the number of model calls, tool calls and tool errors, the total tokens and the slowest
span. Finally add a rule: if a tool argument is `None`, print `suspicious: <tool>` even when the status is ok.

## Summary

* A trace is the tree of spans for one run; each span has a time, a status and attributes.
* Agents can fail without an error, so record decisions, arguments and results, not only exceptions.
* Read from the top and find the first unreasonable step.
* Use structured fields and a run id, and mask secrets before you store anything.
* Every bad trace should become an evaluation task.
