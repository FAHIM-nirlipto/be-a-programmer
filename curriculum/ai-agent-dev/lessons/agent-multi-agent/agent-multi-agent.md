---
id: agent-multi-agent
title: "Multi-Agent Systems: Orchestrators, Workers and Hand-offs"
module: agent-multi-agent
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [agent-workflows]
objectives:
  - Describe an orchestrator with workers, and explain why each worker has its own context.
  - Write a task brief that a worker can complete without asking questions.
  - Check worker results in code before they are combined.
  - Decide when a single agent is the better design.
challenges: [agent-multi-agent-ch-schedule-waves, agent-multi-agent-ch-read-handoff]
quiz:
  - type: choice
    question: What does a new worker agent know when it starts?
    options:
      - "Only what is in its instructions, its tools and the brief it receives"
      - "Everything the orchestrator has seen so far, including the user's messages"
      - "Everything the other workers have found"
      - "The user's full conversation history"
    answer: 0
    explanation: Each worker has a separate context. Anything you leave out of the brief does not exist for the worker.
  - type: choice
    question: Which task is the best fit for several workers in parallel?
    options:
      - "Renaming one function in a small file"
      - "Writing a story where each chapter depends on what happened in the one before"
      - "Comparing the return policies of eight suppliers, one document each"
      - "Answering a question that one search can solve"
    answer: 2
    explanation: The eight documents are independent and each needs a lot of reading. The other tasks are small or strongly connected.
  - type: output
    question: What does this print?
    code: |
      results = {"a": "ok", "b": None, "c": "ok"}
      done = [k for k, v in results.items() if v]
      print(f"{len(done)}/{len(results)}", "missing:", [k for k in results if k not in done])
    answer: "2/3 missing: ['b']"
    explanation: The result of b is None, which counts as false. A good orchestrator reports the gap instead of hiding it.
  - type: choice
    question: Two workers both edit the same configuration file at the same time. What is the best fix?
    options:
      - "Ask both workers politely to be careful"
      - "Use a larger model for both workers, so that they notice each other's changes"
      - "Give the file one owner, or run the two tasks one after the other"
      - "Let the last write win"
    answer: 2
    explanation: Shared writes need one owner or a fixed order. A prompt cannot remove a race condition.
  - type: output
    question: What does this print?
    code: |
      NEXT = {"triage": "billing", "billing": "triage"}
      owner, hops = "triage", 0
      while hops < 3:
          owner = NEXT[owner]
          hops += 1
      print(owner, hops)
    answer: "billing 3"
    explanation: The owner changes billing, triage, billing. The hop limit stops the loop after the third change.
  - type: choice
    question: When is a hand-off a better choice than a worker?
    options:
      - "When a specialist should take over and talk to the user from now on"
      - "When eight documents must be read at the same time and the results combined"
      - "When one agent must stay responsible for writing the final answer"
      - "When you want the second agent to know nothing about the conversation"
    answer: 0
    explanation: A hand-off moves the conversation to the new agent. A worker returns a result to an agent that stays in charge.
exercise:
  prompt: >
    The orchestrator joins the workers' results, but one worker returned nothing. Print a line `missing: pricing` (all
    missing topics, joined with a comma and a space) after the report, so that the gap is visible.
  language: python
  starter: |
    results = {"features": "12 features found", "pricing": None, "support": "email only"}

    for topic, text in results.items():
        if text:
            print(f"{topic}: {text}")
    # TODO: report the topics that have no result
  expectedOutput: |
    features: 12 features found
    support: email only
    missing: pricing
  hint: Build a list of topics whose text is falsy, then join it with ", ".
  solution: |
    results = {"features": "12 features found", "pricing": None, "support": "email only"}

    for topic, text in results.items():
        if text:
            print(f"{topic}: {text}")
    missing = [topic for topic, text in results.items() if not text]
    if missing:
        print("missing: " + ", ".join(missing))
---

## Why it matters

Some jobs are too big for one context. Reading forty documents fills the window with text that is useful for one minute
and noise after that. One answer is to split the work between several agents, each with a clean context and a small goal.

But several agents are also a distributed system. They can repeat work, disagree, lose information in a hand-off and
multiply your costs. Many teams build a multi-agent system and then find that one agent with better tools was enough.
This lesson teaches the pattern **and** the reasons to avoid it.

## The simple explanation

The most useful design is an **orchestrator with workers**:

```text
                     user goal
                         |
                         v
                 [ ORCHESTRATOR ]
                 plan, brief, check, combine
                  |       |       |
        brief A   |       |       |   brief C
                  v       v       v
              [worker] [worker] [worker]     each has its own context,
              reads 20  reads 15 reads 30    tools and step limit
              pages     pages    pages
                  |       |       |
                  +--- short, structured results ---+
                                                    v
                                   check -> combine -> final answer
```

The orchestrator splits the goal, sends each part to a worker, checks what returns and writes the final answer. A worker
is an ordinary agent loop. For the orchestrator, a worker looks like a slow tool: a brief goes in, a result comes out.

Two ideas explain why this can help:

* **Context isolation.** A worker reads thirty pages and returns five lines. The orchestrator pays attention only to the
  five lines.
* **Parallel work.** Independent parts can run at the same time.

A second design is the **hand-off**. One agent passes the whole conversation to another and leaves, like a receptionist
who transfers your call. The new agent now talks to the user. Use a hand-off when a different specialist should take
over, and workers when one agent must stay responsible for the final answer.

### A brief is a contract

A worker cannot see your conversation. A brief should contain:

1. the **goal**, in one or two sentences;
2. the **inputs**: ids, file names, links and facts already known;
3. the **limits**: what is out of scope, which tools are allowed, how many steps;
4. the **output format**, so that code can check it;
5. what to do **if it cannot finish**: say so, and say what is missing.

## Real-world analogy

A newspaper editor sends three reporters to three towns. She does not send "write about the flood". She sends "visit the
hospital in Sylhet, count the open beds, name your source, 100 words by five o'clock". When the reports arrive she checks
the sources before printing. If one reporter does not answer, the article says so. And for a two-line weather note, she
sends nobody and writes it herself.

## Code example

A small orchestrator with scripted workers. It checks every result in code, retries once with feedback, and reports
gaps.

```python
from concurrent.futures import ThreadPoolExecutor

# Scripted workers: (supplier, attempt) -> reply. A real worker runs its own agent loop.
SCRIPT = {
    ("Acme", 1):  {"supplier": "Acme", "return_days": 30, "source": "acme-terms.pdf"},
    ("Birch", 1): {"supplier": "Birch", "return_days": 14, "source": ""},
    ("Birch", 2): {"supplier": "Birch", "return_days": 14, "source": "birch-faq.html"},
    ("Cedar", 1): {"supplier": "Cedar", "error": "document not found"},
    ("Cedar", 2): {"supplier": "Cedar", "error": "document not found"},
}

def run_worker(brief, attempt):
    return SCRIPT[(brief["supplier"], attempt)]

def make_brief(supplier):
    return {
        "goal": f"Find how many days a customer has to return goods to {supplier}.",
        "supplier": supplier,
        "limits": "Read only this supplier's documents. At most 6 steps.",
        "output": "supplier, return_days (integer), source (file name)",
        "feedback": None,
    }

def check(result):
    """Plain code, not another model, decides whether a result is usable."""
    if "error" in result:
        return result["error"]
    if not isinstance(result.get("return_days"), int):
        return "return_days must be an integer"
    if not result.get("source"):
        return "source is missing"
    return None

def delegate(supplier, max_attempts=2):
    brief = make_brief(supplier)
    for attempt in range(1, max_attempts + 1):
        result = run_worker(brief, attempt)
        problem = check(result)
        if problem is None:
            return {"supplier": supplier, "ok": True, "attempts": attempt, "result": result}
        brief["feedback"] = problem              # the next attempt knows what was wrong
    return {"supplier": supplier, "ok": False, "attempts": max_attempts, "problem": problem}

def orchestrate(suppliers):
    with ThreadPoolExecutor(max_workers=3) as pool:
        reports = list(pool.map(delegate, suppliers))
    good = [r for r in reports if r["ok"]]
    for r in good:
        print(f"{r['supplier']}: {r['result']['return_days']} days "
              f"[{r['result']['source']}] attempts={r['attempts']}")
    for r in reports:
        if not r["ok"]:
            print(f"{r['supplier']}: NO ANSWER ({r['problem']})")
    print(f"coverage: {len(good)} of {len(suppliers)} suppliers")

orchestrate(["Acme", "Birch", "Cedar"])
```

## Step-by-step walkthrough

1. `make_brief` writes the five parts of the contract. Notice that the supplier name is data in its own field, not only a
   word hidden in a sentence.
2. `run_worker` stands in for a full agent loop. In production it would have its own system prompt, tools and step limit.
3. `check` is ordinary code. Birch's first reply has no source, so it is rejected even though the number looks right.
4. `delegate` tries again **with the reason**. A retry without feedback often repeats the same mistake.
5. Cedar's document does not exist. After two attempts the worker is reported as failed. The orchestrator does not guess.
6. The last line gives the **coverage**. "2 of 3 suppliers" is an honest result; a table with an invented third row is
   not.

## Another worked example

A shop has a triage agent that talks to every customer first. Money questions go to a billing agent, which takes over the
whole conversation. This is a **hand-off**, and code makes sure that two agents cannot pass a customer back and forth
forever.

```python
# Scripted agents. Each one returns ("reply", text) or ("handoff", agent name).
def triage(history):
    text = history[-1]
    if "charged" in text or "parcel" in text:
        return "handoff", "billing"
    return "reply", "We are open from 9 to 6."

def billing(history):
    if "parcel" in history[-1]:
        return "handoff", "triage"             # not a money question
    return "reply", f"I can see your {len(history)} message(s). I will check the charge."

AGENTS = {"triage": triage, "billing": billing}

def talk(messages, max_handoffs=2):
    owner, history = "triage", []
    for message in messages:
        history.append(message)
        handoffs = 0
        while True:
            kind, value = AGENTS[owner](history)
            if kind == "reply":
                print(f"{owner}: {value}")
                break
            handoffs += 1
            if handoffs > max_handoffs or value not in AGENTS:
                print("system: a person will help you")
                break
            print(f"  ({owner} -> {value})")
            owner = value

talk(["When are you open?", "I was charged twice", "Also, where is my parcel?"])
```

What is new here:

* The new owner receives the **whole history**, so billing sees 2 messages and the customer does not repeat anything.
  A worker would get only a brief.
* `owner` stays `billing` after the hand-off. The next message goes there first.
* The third message makes the two agents pass the customer to each other. The limit of 2 hand-offs ends this.
* The output is `triage: We are open from 9 to 6.`, `  (triage -> billing)`,
  `billing: I can see your 2 message(s). I will check the charge.`, `  (billing -> triage)`, `  (triage -> billing)` and
  `system: a person will help you`.

## One agent or many?

| Question | One agent | Several agents |
|---|---|---|
| Do the parts depend on each other? | yes, strongly | mostly independent |
| Does the reading fit in one context? | yes | no |
| Is there one shared thing to edit? | yes | each part has its own area |
| Is low cost or low delay important? | yes | extra calls are acceptable |

Measure before you decide. Run the single agent and the multi-agent version on the same task set, and compare success
rate, tokens and time. You will build that measurement in the evaluation module.

## Common mistakes

* **A vague brief.** "Research the suppliers" makes three workers do the same search. Give each a separate area.
* **Agents named after job titles.** A "manager", an "analyst" and a "writer" that pass text around add delay but no
  skill. Split by *context* and *tools*, not by role play.
* **Passing full transcripts back.** This removes the benefit of isolation. Return a short structured result and a link to
  the details.
* **Trusting a confident report.** A worker can say "all tests pass" without running them. Check the evidence.
* **No global limit.** Three workers with 20 steps each, which may start their own workers, can use far more than you
  planned. Set one budget for the whole tree and do not allow unlimited nesting.
* **Shared writes.** Two agents that edit the same record need one owner.

## Try it yourself

Use the two programs above.

1. Add a fourth supplier `"Dune"` to `SCRIPT` with a correct first reply of 7 days, and call `orchestrate` with all four.
   *Expected:* `coverage: 3 of 4 suppliers`.
2. Change `check` so that `return_days` under 15 is also rejected with `too short, check again`. *Expected:* Birch now
   shows `NO ANSWER`, because its second reply is still 14.
3. In `talk`, make `billing` answer parcel questions itself with `"I will ask the courier."` *Expected:* the third
   message produces one `billing:` line and no hand-off.

Write down who owns the conversation or the final answer before you change anything.

## Mini assignment

Add a shared step budget to the example. Each attempt costs 5 steps and the whole run may use 20. When the budget is
empty, `delegate` must return `ok: False` with the problem `budget empty`. Run it without threads first, so that the
order is predictable. Then write down which supplier loses and why. Is that the supplier you would choose to lose?

## Summary

* An orchestrator plans, briefs, checks and combines; workers do focused work in their own context.
* A worker knows only its brief, so write goal, inputs, limits, output format and what to do on failure.
* Check results with code, retry with feedback and report missing parts.
* Use a hand-off when another specialist should take over the conversation.
* Prefer one agent until a measurement shows that several are better.
