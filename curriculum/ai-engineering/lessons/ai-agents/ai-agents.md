---
id: ai-agents
title: "AI Agents: The Loop, the Limits and the Logs"
module: ai-agents
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [ai-tool-calling]
objectives:
  - Describe an agent as a loop of model decision, tool action and observation.
  - Implement an agent loop with a hard step limit and a clear stop reason.
  - Add guardrails - budgets, repeated-action detection, human confirmation for risky tools.
  - Decide when you need an agent and when a fixed workflow is better.
challenges: [ai-agents-ch-step-limit-bug]
projects: [ai-tool-agent, ai-coding-assistant]
quiz:
  - type: choice
    question: What makes a program an "agent" rather than a single tool call?
    options:
      - "It uses a bigger model"
      - "The model repeatedly chooses the next action based on previous observations until it decides it is done"
      - "It runs in the cloud"
      - "It has a name and a personality"
    answer: 1
    explanation: An agent loops - think, act, observe - and the model decides when the goal is reached.
  - type: choice
    question: Why must every agent loop have a maximum number of steps?
    options:
      - "Models refuse to run more than 10 steps"
      - "Without it, a confused model can loop forever, burning money and possibly repeating side effects"
      - "It makes answers more creative"
      - "Python loops require a limit"
    answer: 1
    explanation: A step (and token/time/cost) budget guarantees the loop terminates, and the stop reason tells you why.
  - type: output
    question: How many times does this print "step"?
    code: |
      max_steps = 3
      step = 0
      while step < max_steps:
          step += 1
          print("step", step)
    answer: |
      step 1
      step 2
      step 3
    explanation: The condition step < 3 allows exactly three iterations. Writing <= would allow a fourth, a classic off-by-one.
  - type: choice
    question: Your task is always the same four steps - extract invoice fields, validate, save, email a receipt. What should you build?
    options:
      - "A fully autonomous agent with all tools available"
      - "A fixed workflow in code that calls the model only where language understanding is needed"
      - "A multi-agent system"
      - "Nothing - this cannot be automated"
    answer: 1
    explanation: When the steps are known in advance, a deterministic workflow is cheaper, faster, easier to test and safer.
  - type: output
    question: What does this print?
    code: |
      spent, limit, step = 0, 10, 0
      for cost in [3, 4, 5, 1]:
          if spent + cost > limit:
              break
          spent += cost
          step += 1
      print(step, spent)
    answer: "2 7"
    explanation: The third action would bring the total to 12, so the loop stops before running it.
  - type: choice
    question: Why does each step of a long agent run usually cost more than the step before it?
    options:
      - "Providers raise the price during the day"
      - "The model is called with a history that keeps growing, so there are more input tokens each time"
      - "Tools become slower with use"
      - "The temperature increases automatically"
    answer: 1
    explanation: Every action and observation is re-sent on the next call. A step limit alone does not show this growth; a budget does.
exercise:
  prompt: >
    The scripted "model" below never says FINAL. Add a step limit so the loop stops after `MAX_STEPS` actions and
    prints `stopped: step limit 3 reached`. Each action line must still be printed.
  language: python
  starter: |
    MAX_STEPS = 3

    def fake_model(step):
        return f"search page {step}"   # a confused model that never finishes

    step = 0
    while True:
        step += 1
        action = fake_model(step)
        if action.startswith("FINAL"):
            print(action)
            break
        print(f"step {step}: {action}")
        if step == 5:
            break   # TODO: replace this emergency brake with a real MAX_STEPS limit and a stop message
  expectedOutput: |
    step 1: search page 1
    step 2: search page 2
    step 3: search page 3
    stopped: step limit 3 reached
  hint: "Loop with `while step < MAX_STEPS:` and use the loop's else branch (or a flag) to print the stop message."
  solution: |
    MAX_STEPS = 3

    def fake_model(step):
        return f"search page {step}"

    step = 0
    finished = False
    while step < MAX_STEPS:
        step += 1
        action = fake_model(step)
        if action.startswith("FINAL"):
            print(action)
            finished = True
            break
        print(f"step {step}: {action}")
    if not finished:
        print(f"stopped: step limit {MAX_STEPS} reached")
---

## Why it matters

Some tasks cannot be scripted in advance: "find why last night's import failed and draft a fix", "research these
three suppliers and compare their prices". The number and order of steps depend on what you discover along the
way. An **AI agent** lets the model decide the next step after seeing the result of the previous one. That is
powerful - and dangerous. An agent with no limits can loop forever, spend a month's budget in an hour or repeat a
destructive action. Engineering an agent is mostly engineering its *limits*.

## The simple explanation

An agent is a loop around tool calling:

```text
         +-------------------------------------------------+
         v                                                 |
   [ model: decide next action ] --FINAL--> answer, stop    |
         | tool call                                       |
         v                                                 |
   [ your code: validate + run tool ]                       |
         |                                                 |
         v                                                 |
   [ observation appended to history ] --------------------+
         ^
   guards checked every iteration: steps, tokens, time, cost, repeated actions
```

Each iteration the model sees the goal and the full history of actions and observations, then either requests
another tool call or returns a final answer. This pattern is often called **ReAct** (reason + act).

The guards you always add:

* **Step limit** - a hard maximum number of iterations. When it is reached, stop and report *why* you stopped.
* **Budget limits** - tokens, money and wall-clock time.
* **Repetition detection** - the same tool with the same arguments three times in a row means the agent is stuck.
* **Human-in-the-loop** - risky tools (send email, pay, delete) require explicit user confirmation.
* **Least privilege** - give the agent only the tools this task needs, with the narrowest permissions.

And the property you always want: a **trace**. Log every model decision, tool call, argument, result and the final
stop reason. Without traces, a failed agent run is a mystery.

## Real-world analogy

An agent is like a new intern given a goal ("book a meeting room for Thursday with a projector") and access to a
few systems. A good manager gives the intern clear tools, a time box ("spend at most 30 minutes"), a rule ("ask me
before paying for anything") and asks for notes on what they tried. A bad manager says "do whatever it takes" and
discovers on Friday that the intern booked six rooms and a projector rental.

## Code example

A complete agent loop with a scripted model (so it runs offline and deterministically), a step limit, repetition
detection and a trace.

```python
import json

def calculator(expression):
    allowed = set("0123456789+-*/(). ")
    if not set(expression) <= allowed or "**" in expression:   # "**" could freeze the program
        return {"error": "only arithmetic is allowed"}
    return {"value": eval(expression, {"__builtins__": {}})}   # safe only because of the whitelist above

def lookup_price(item):
    prices = {"notebook": 45, "pen": 12}
    return {"price": prices[item]} if item in prices else {"error": f"unknown item {item}"}

TOOLS = {"calculator": calculator, "lookup_price": lookup_price}

# A scripted "model": in a real agent this is a call to the LLM with the goal + history.
SCRIPT = [
    {"tool": "lookup_price", "args": {"item": "notebook"}},
    {"tool": "lookup_price", "args": {"item": "pen"}},
    {"tool": "calculator", "args": {"expression": "3*45 + 2*12"}},
    {"final": "3 notebooks and 2 pens cost 159 taka."},
]

def model_decide(history):
    return SCRIPT[len([h for h in history if h["type"] == "action"])]

def run_agent(goal, max_steps=5):
    history = [{"type": "goal", "text": goal}]
    last_action, repeats = None, 0
    for step in range(1, max_steps + 1):
        decision = model_decide(history)
        if "final" in decision:
            return decision["final"], "finished", history
        key = json.dumps(decision, sort_keys=True)
        repeats = repeats + 1 if key == last_action else 1
        last_action = key
        if repeats >= 3:
            return None, "stuck: same action 3 times", history
        tool = TOOLS.get(decision["tool"])
        result = tool(**decision["args"]) if tool else {"error": "unknown tool"}
        history.append({"type": "action", "step": step, "call": decision, "result": result})
        print(f"step {step}: {decision['tool']}({decision['args']}) -> {result}")
    return None, f"step limit {max_steps} reached", history

answer, reason, trace = run_agent("What do 3 notebooks and 2 pens cost?")
print("answer:", answer)
print("stop reason:", reason)
print("trace length:", len(trace))
```

## Step-by-step walkthrough

1. Two tools are registered. `calculator` whitelists characters and refuses `**` (a huge power such as `9**9**9`
   would freeze the program) before evaluating - never pass model text to `eval` without such a strict check (or,
   better, use a proper expression parser).
2. `model_decide` stands in for the LLM. In production it would send the goal, tool schemas and history, and parse
   the tool call from the reply.
3. `run_agent` loops at most `max_steps` times - the `for ... range` makes the limit impossible to forget.
4. A final answer ends the loop with reason `finished`.
5. Each decision is serialised; if the identical action repeats three times in a row the agent is declared stuck.
6. The tool runs, and the result is appended to `history` - the next decision can see it. Errors are observations
   too, giving the model a chance to recover.
7. The function always returns a stop reason. Try `max_steps=2` and see the agent stop honestly instead of
   pretending it finished.

## Another worked example

A step limit says nothing about money. This agent keeps searching without success, and each call costs more because
the history grows. A **budget guard** checks the price before the step runs. The price is hypothetical.

```python
import json

PRICE_PER_1K = 0.002          # hypothetical dollars per 1000 tokens
MAX_COST = 0.02

def fake_model(history):
    # each call re-reads the whole history, so it gets more expensive every step
    tokens = 800 + 1500 * len(history)
    return {"tool": "search", "args": {"page": len(history) + 1}}, tokens

def search(page):
    return f"page {page}: nothing useful"

def run_agent(max_steps=10):
    history, spent = [], 0.0
    for step in range(1, max_steps + 1):
        decision, tokens = fake_model(history)
        cost = tokens / 1000 * PRICE_PER_1K
        if spent + cost > MAX_COST:
            return f"budget limit before step {step}", spent, history
        spent += cost
        observation = search(**decision["args"])
        history.append({"call": decision, "observation": observation})
        print(f"step {step}: tokens={tokens} spent=${spent:.4f}")
    return f"step limit {max_steps} reached", spent, history

reason, spent, history = run_agent()
print("stop reason:", reason)
print(f"total ${spent:.4f} after {len(history)} actions")
```

What is new here:

* The guard is `spent + cost > MAX_COST`, checked **before** the money is spent, so the budget is never exceeded.
* Real APIs report tokens after a call, so in production you estimate the next call from the size of the history.
* The three steps cost more and more: 800, 2300 and 3800 tokens. The output ends with
  `budget limit before step 4` and `total $0.0138 after 3 actions`.
* The step limit of 10 is still there as a second safety net. An agent should have several independent limits.

## Common mistakes

* **`while True` without a limit.** It works in the demo and loops forever in production when the model gets
  confused.
* **Off-by-one limits.** `while step <= max_steps` with `step` starting at 0 runs one extra step. Test the limit.
* **No stop reason.** "The agent returned nothing" is undebuggable; "step limit 5 reached after repeated
  search calls" is actionable.
* **Too many tools and too much autonomy.** Every extra tool is another way to fail. Start with a fixed workflow and
  add agentic freedom only where it is needed.
* **Irreversible actions without confirmation.** Draft the email; let the human press Send.
* **Unbounded history.** Long runs overflow the context window; summarise older observations.

## Try it yourself

Three short drills on the budget guard.

1. **A bigger budget.** Set `MAX_COST = 0.1`.
   *Expected:* `budget limit before step 9`, after 8 actions.
2. **The other limit.** Set `MAX_COST = 1`.
   *Expected:* `step limit 10 reached`, after 10 actions.
3. **Trim the history.** Keep `MAX_COST = 0.1`, but count only the last 2 history items in the token formula.
   *Expected:* `step limit 10 reached`, because the cost per step stops growing.

Read the trace after every run; it tells you which guard fired and why.

## Mini assignment

Change `SCRIPT` so the model asks for `lookup_price` of `"pencil"` (unknown) three times in a row. Confirm the agent
stops with the "stuck" reason. Then add a `max_tool_errors` guard: stop with reason `too many tool errors` after two
error results. Finally, add a `confirm` set of risky tool names and make the loop return
`needs confirmation: <tool>` instead of running them.

## Summary

* An agent is a loop: the model decides, your code acts, the observation feeds the next decision.
* Hard limits (steps, tokens, time, cost) and repetition detection guarantee termination.
* Always return a stop reason and keep a full trace of decisions and results.
* Gate risky tools behind human confirmation and grant the fewest tools possible.
* Prefer a fixed workflow when the steps are known; use agents for genuinely open-ended tasks.
