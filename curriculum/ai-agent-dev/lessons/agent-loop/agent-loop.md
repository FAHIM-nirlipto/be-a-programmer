---
id: agent-loop
title: The Agent Loop
module: agent-loop
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [agent-tools]
objectives:
  - Write the loop with real message bookkeeping - assistant blocks, tool results and matching ids.
  - Run several tool calls from one reply and return exactly one result for each.
  - Turn tool failures into observations instead of crashes.
  - Return an honest outcome for every way in which a run can end.
challenges: [agent-loop-ch-run-the-loop, agent-loop-ch-lost-results]
projects: [agent-research-assistant]
quiz:
  - type: choice
    question: One reply contains three tool calls, and the second one fails. What do you send back?
    options:
      - "Two results, for the calls that worked"
      - "Nothing; start the turn again"
      - "Three results in one message, the second one marked as an error"
      - "Three separate user messages, one for each result, in the order of the calls"
    answer: 2
    explanation: Every call needs an answer with its id, also a failed one. With the Anthropic API all of them belong in the next user message. A missing result makes the request invalid.
  - type: output
    question: Results come back in the order in which the tools finish. What does this print?
    code: |
      calls = [{"id": "a", "tool": "slow"}, {"id": "b", "tool": "fast"}]
      finished = {"b": "sunny", "a": "42"}
      results = [(c["id"], finished[c["id"]]) for c in calls]
      print(results)
    answer: |
      [('a', '42'), ('b', 'sunny')]
    explanation: The results are matched by id, so the finishing order does not matter. Building the list from the calls also guarantees that no call is forgotten.
  - type: choice
    question: Which two tool calls from the same reply should not run at the same time?
    options:
      - "Reading two different files"
      - "Writing a file and running the tests that use this file"
      - "Searching the web and reading the clock"
      - "Asking for the weather in two cities"
    answer: 1
    explanation: The test run depends on the finished write. Calls that only read are safe together. Calls with side effects or a needed order should run one after the other.
  - type: choice
    question: The run ends because the turn limit was reached. What should the function return?
    options:
      - "An outcome that says the limit was reached, with the work done so far"
      - "The last text of the model, presented as if it were the finished final answer"
      - "An empty string"
      - "Nothing; it should raise the limit and go on"
    answer: 0
    explanation: The caller must be able to tell a finished answer from an unfinished one. The partial work is still useful for a person or for a second run.
  - type: output
    question: The limit on tool calls is checked before the tools run. What does this print?
    code: |
      used, limit = 0, 3
      for blocks in [2, 2, 1]:
          if used + blocks > limit:
              print("tool_limit", used)
              break
          used += blocks
      else:
          print("finished", used)
    answer: |
      tool_limit 2
    explanation: The first reply uses 2 calls. The second would make 4, which is over 3, so none of its calls runs. The else part of the loop is skipped because of break.
  - type: choice
    question: A run stopped with `turn_limit`, and you saved its messages. What makes it safe to continue from them?
    options:
      - "The model keeps the run open on the server until you come back"
      - "You can delete the last tool results, because the model remembers them"
      - "Every tool call in the saved messages already has its result, so the next request is complete"
      - "Nothing; a stopped run can only be started again from the beginning"
    answer: 2
    explanation: The messages are the whole state of the run. If each call has its result, you can send the list again and the model goes on from there, without repeating tools.
exercise:
  prompt: >
    `run_calls` stops at the first tool that raises an exception, so the later calls get no result. Change it so that every call gets one
    result with its id. A failed call gets the content `ValueError: <message>` (the name of the exception type) and `"is_error": True`.
  language: python
  starter: |
    def half(n):
        if n % 2:
            raise ValueError(f"{n} is odd")
        return n // 2

    def run_calls(calls):
        results = []
        for call in calls:
            results.append({"id": call["id"], "content": str(half(call["n"])), "is_error": False})
        return results

    try:
        for r in run_calls([{"id": "a", "n": 8}, {"id": "b", "n": 5}, {"id": "c", "n": 2}]):
            print(r["id"], r["content"], r["is_error"])
    except ValueError as e:
        print("the agent crashed:", e)
  expectedOutput: |
    a 4 False
    b ValueError: 5 is odd True
    c 1 False
  hint: "Put try and except inside the for loop, around the tool only. Use type(e).__name__ for the name of the exception."
  solution: |
    def half(n):
        if n % 2:
            raise ValueError(f"{n} is odd")
        return n // 2

    def run_calls(calls):
        results = []
        for call in calls:
            try:
                results.append({"id": call["id"], "content": str(half(call["n"])), "is_error": False})
            except Exception as e:
                results.append({"id": call["id"], "content": f"{type(e).__name__}: {e}", "is_error": True})
        return results

    try:
        for r in run_calls([{"id": "a", "n": 8}, {"id": "b", "n": 5}, {"id": "c", "n": 2}]):
            print(r["id"], r["content"], r["is_error"])
    except ValueError as e:
        print("the agent crashed:", e)
---

## Why it matters

The agent loop is short. You can write it in thirty lines, and you will be tempted to think that it is finished after
the first successful demo. The problems come later. The model asks for four tools at once and your code runs only the
first. One tool raises an exception and the whole run is lost. The program prints an answer, and nobody can see that the
model was interrupted.

The *AI Agents* lesson of the AI Engineer track introduced the loop, the step limit and the check for repeated actions.
Here we build the version that survives real replies. The later modules on tracing, approval and cost all attach to this
loop.

## The simple explanation

One **turn** is one model call and everything your code does because of it:

1. **Decide.** Send the messages and tools. The model replies with blocks and a stop reason.
2. **Act.** If it asks for tools, run each requested call.
3. **Observe.** Add two messages: the assistant's reply **unchanged**, and one user message with a result for **every**
   call.
4. Repeat, until the model finishes or one of your limits stops the run.

```text
 messages
 +-----------------------------------------------------------+
 | user       "Is it warmer in Dhaka or in Sylhet?"          |
 | assistant  tool_use id=a weather(Dhaka)                   |  one reply,
 |            tool_use id=b weather(Sylhet)                  |  two calls
 | user       tool_result for a: "31"                        |  one message,
 |            tool_result for b: "ERROR: station offline"    |  two results
 | assistant  tool_use id=c weather(Sylhet, source=backup)   |  the model reacts
 | user       tool_result for c: "24"                        |
 | assistant  "Dhaka is warmer: 31 against 24 degrees."      |  end_turn
 +-----------------------------------------------------------+
```

The **ids** hold everything together. A result says which call it answers, so the calls may finish in any order.

**Parallel calls** save time when they are independent. Two weather requests can run together. "Write the file" and "run
the tests" cannot. The API does not decide this for you. Your code does, because only your code knows which tools have
side effects.

**A failure is an observation.** If a tool raises an exception, catch it and return the message as an error result. In
the diagram the model reads "station offline" and tries another source. A crash would have ended the run one step before
the solution.

**Every run ends for a reason.** Give each reason a name and return it with the answer:

| outcome | the caller should |
|---|---|
| `finished` | use the answer |
| `turn_limit`, `tool_limit` | show the partial work, perhaps continue with permission |
| `cut_off` | raise the output limit and try again |
| `refused` | tell the user; do not repeat the same request |

## Real-world analogy

A doctor orders a blood test, an X-ray and a call to the family doctor. The nurse starts all three at the same time,
because none of them needs the others. Each form has the patient's number, so it does not matter that the X-ray comes
back first.

The laboratory is closed today. The nurse does not go home, and she does not leave the form empty. She writes "laboratory
closed, opens tomorrow at 8" and hands over all three forms together. The doctor can then decide what to do. A missing
form would be the worst case, because the doctor would wait for it.

## Code example

```python
from concurrent.futures import ThreadPoolExecutor

def weather(city, source="main"):
    if city == "Sylhet" and source == "main":
        raise ConnectionError("station offline, try source='backup'")
    return {"Dhaka": "31", "Sylhet": "24"}[city]

TOOLS = {"weather": weather}
READ_ONLY = {"weather"}                      # only these may run at the same time

def call(name, id, **args):
    return {"type": "tool_use", "id": id, "name": name, "input": args}

SCRIPT = [                                   # the scripted model: one reply for each turn
    ("tool_use", [call("weather", "a", city="Dhaka"), call("weather", "b", city="Sylhet")]),
    ("tool_use", [call("weather", "c", city="Sylhet", source="backup")]),
    ("end_turn", [{"type": "text", "text": "Dhaka is warmer: 31 against 24 degrees."}]),
]

def run_one(block):
    try:
        if block["name"] not in TOOLS:
            raise LookupError(f"unknown tool {block['name']}, available: {', '.join(TOOLS)}")
        content, failed = TOOLS[block["name"]](**block["input"]), False
    except Exception as e:                   # a failure becomes an observation
        content, failed = f"{type(e).__name__}: {e}", True
    return {"type": "tool_result", "tool_use_id": block["id"], "content": content, "is_error": failed}

def run_all(blocks):
    if all(b["name"] in READ_ONLY for b in blocks):
        with ThreadPoolExecutor(max_workers=4) as pool:
            return list(pool.map(run_one, blocks))      # map keeps the order of the calls
    return [run_one(b) for b in blocks]

def run_agent(question, script, max_turns=5, max_tool_calls=10):
    messages, used = [{"role": "user", "content": question}], 0
    for turn in range(max_turns):
        stop_reason, content = script[turn]                       # a real model call goes here
        messages.append({"role": "assistant", "content": content})
        if stop_reason != "tool_use":
            text = "".join(b["text"] for b in content if b["type"] == "text")
            outcome = {"end_turn": "finished", "max_tokens": "cut_off", "refusal": "refused"}.get(stop_reason, stop_reason)
            return outcome, text, messages
        blocks = [b for b in content if b["type"] == "tool_use"]
        if used + len(blocks) > max_tool_calls:
            return "tool_limit", "", messages
        used += len(blocks)
        results = run_all(blocks)
        for r in results:
            print(f"turn {turn + 1}: {r['tool_use_id']} -> {r['content']}")
        messages.append({"role": "user", "content": results})     # all results in one message
    return "turn_limit", "", messages

for limits in ({}, {"max_turns": 2}):
    outcome, text, messages = run_agent("Is it warmer in Dhaka or in Sylhet?", SCRIPT, **limits)
    print("outcome:", outcome, "|", text or "(no answer)", "|", len(messages), "messages\n")
```

With the Anthropic SDK, the line with the script becomes a real call, and the rest stays almost the same:

```python norun
response = client.messages.create(model="claude-opus-5-6", max_tokens=16000, tools=tools, messages=messages)
messages.append({"role": "assistant", "content": response.content})      # unchanged, with every block
if response.stop_reason == "tool_use":
    results = [
        {"type": "tool_result", "tool_use_id": b.id, "content": execute(b.name, b.input)}
        for b in response.content if b.type == "tool_use"
    ]
    messages.append({"role": "user", "content": results})
```

The SDK also has a *tool runner* that writes this loop for you. Other providers use other names, for example a separate
`tool` role for results, but the steps are the same.

## Step-by-step walkthrough

1. The first reply contains two calls. Both tools only read, so `run_all` runs them in threads. `pool.map` returns the
   results in the order of the calls.
2. Sylhet fails. `run_one` catches the exception, and the text contains a hint about the backup source.
3. Both results go into **one** user message. The assistant message with the calls stands directly before it.
4. In turn 2 the model uses the hint. This was possible only because the error reached it.
5. In turn 3 the stop reason is `end_turn`, and the loop returns `finished` with the text.
6. The second run has a limit of two turns. It returns `turn_limit` and the messages, not a guess. You could save these
   messages and continue later.
7. The limit on tool calls is checked **before** the tools run. A single reply can ask for many calls, so a limit on
   turns alone is not enough.

## Another worked example

Turns are not the only thing you can run out of. Here the limit is a **token budget**, and a stopped run is **continued**
later from its saved state instead of being started again. The scripted replies carry their own token counts.

```python
REPLIES = [(400, "search"), (700, "read"), (900, "read"), (300, "done")]

def run(state, budget):
    while state["turn"] < len(REPLIES):
        cost, action = REPLIES[state["turn"]]
        if state["spent"] >= budget:            # checked BEFORE the next model call
            return "budget_limit"
        state["spent"] += cost
        state["turn"] += 1
        if action == "done":
            return "finished"
        state["log"].append(f"{action}#{state['turn']}")
    return "turn_limit"

state = {"turn": 0, "spent": 0, "log": []}
outcome = run(state, budget=1500)
print(outcome, state["spent"], state["log"])

outcome = run(state, budget=3000)               # a person allowed more
print(outcome, state["spent"], state["log"])
```

What is new here:

* Everything the run needs is in `state`. That is why it can stop and continue without repeating a tool.
* The budget is checked before a call. The last call may still carry you past it, so a budget is a soft ceiling unless
  you also limit the size of each reply.
* `budget_limit` is a separate outcome, so the caller knows that asking for more budget, not a new prompt, is the fix.
* The output is `budget_limit 2000 ['search#1', 'read#2', 'read#3']`, then
  `finished 2300 ['search#1', 'read#2', 'read#3']`.

## Common mistakes

* **Handling only the first tool call.** Go through all blocks of the reply.
* **Rebuilding the assistant message from its text.** The tool calls and other blocks get lost, and the next request
  does not fit together. Append the content as you received it.
* **Running tools when the stop reason is not `tool_use`.** If the reply was cut off, the last call may be incomplete.
* **Catching exceptions around the whole loop.** Then one broken tool ends the run. Catch them around each tool.
* **Showing raw tracebacks to the model.** They are long, and they can contain paths or secrets. Send the type and a
  helpful sentence, and keep the traceback in your log.
* **Waiting forever.** Give each network tool a timeout of its own.

## Try it yourself

Three short drills with the first example.

1. **A tool that does not exist.** Change the city call in the second reply to use the name `wether`. Look at the line
   for turn 2. *Expected:* a `LookupError` that lists `weather` as available, and the first run still ends `finished`.
2. **Tighten the tools.** Run `run_agent` with `max_tool_calls=2`. *Expected:* `outcome: tool_limit`, and only the two
   calls of turn 1 have printed results.
3. **Handle a cut-off reply.** Add a script whose first reply has the stop reason `max_tokens` and one text block, and
   run it. *Expected:* `outcome: cut_off` with 2 messages.

When a run behaves strangely, print the messages list; the loop bug is usually visible as a call without a result.

## Mini assignment

Add a tool `save_note(text)` to the example that adds the text to a list. Do not put it into `READ_ONLY`. Write a script in
which the model asks for `weather` and `save_note` in the same reply, and check that they run one after the other. Then
write a script whose first reply asks for eleven tools. Which outcome do you get, and has any tool run?

## Summary

* One turn is one model call plus the results of every tool it asked for.
* Keep the assistant's blocks unchanged and answer each call by id, all in one message.
* Run calls in parallel only when they are independent and only read.
* Return failures to the model as error results. Limit both turns and tool calls.
* Name every way a run can end, and never present an unfinished run as an answer.
