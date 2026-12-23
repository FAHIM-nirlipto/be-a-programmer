---
id: agent-architecture-patterns
title: Agent Architecture Patterns
category: architecture
tracks: [ai-agent-dev, ai-engineering]
languages: [python]
summary: A decision guide for LLM systems - single call, chain, router, parallel, evaluator loop, agent and orchestrator with workers - plus the production layers (gate, run store, traces, evaluations) that every agent needs.
---
# Agent Architecture Patterns

Use this page when you design or review a system that calls a language model. It answers two questions: **which shape
does this problem need**, and **which layers must exist around the model** before real users depend on it.

## 1. Choose the simplest shape that works

```text
 Can one good prompt do it?  -- yes --> SINGLE CALL
        | no
 Can you write down the steps?  -- yes --> WORKFLOW  (chain, route, parallel, evaluator loop)
        | no, they depend on what is found
 Does all the reading fit in one context?  -- yes --> ONE AGENT with a few good tools
        | no, and the parts are independent
        +--> ORCHESTRATOR with WORKERS
```

Move down only when a measurement shows that the simpler shape is not good enough. Each step down costs more, takes
longer and is harder to test.

## 2. The patterns at a glance

| Pattern | Who chooses the path | Good for | Main risk | First guard to add |
|---|---|---|---|---|
| Single call | code | classify, extract, rewrite | invalid output | schema check and one retry |
| Chain | code | fixed steps, such as outline then text | an early mistake spreads | gate between steps |
| Router | code, using a model label | mixed inputs | wrong or unknown label | fixed list of labels, default path |
| Parallel | code | independent checks, voting | partial failure | rule for missing results |
| Evaluator loop | code | output with clear quality rules | never satisfied | round limit, keep the best |
| Agent | model | open tasks, investigation, coding | wandering, side effects | limits, gate, trace |
| Orchestrator and workers | model | wide research, large reviews | cost, lost information | brief template, shared budget |

Patterns combine well. A common production design is a **router** in front, cheap **chains** for the frequent cases, and
one **agent** for the rest.

## 3. Reference architecture of a production agent

```text
          users / other systems
                   |
                [ API ]  authentication, run id at once
                   |
                [ QUEUE ]
                   |
    +--------------v---------------------------------------------+
    | WORKER                                                     |
    |   context builder --> MODEL INTERFACE --> provider or local|
    |        ^                    |                              |
    |        |              tool call (untrusted)                |
    |        |                    v                              |
    |        |     [ GATE ] validate, identity, policy, limits   |
    |        |        | auto       | ask            | never       |
    |        |        v            v                v            |
    |        +----- TOOLS     APPROVAL queue     error result    |
    +--------|------------|-----------------|--------------------+
             v            v                 v
        [ RUN STORE: runs, decisions, results, approvals ]
             |                    |
        [ TRACES ]         [ EVALUATIONS ] --> release decision
```

| Layer | Its job | Rule |
|---|---|---|
| Context builder | choose what the model sees | stable content first, changing content last |
| Model interface | hide the provider | a scripted model must fit here, for tests |
| Gate | allow, ask or refuse | plain code, no model, one path to every tool |
| Tools | do the work | small, typed, clear errors, idempotent actions |
| Run store | remember every step | save the decision before the action and the result after it |
| Traces | explain a run | masked, structured, joined by a run id |
| Evaluations | compare versions | same tasks, fresh state, several trials |

## 4. Interfaces that keep the design flexible

```python
from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True)
class ToolCall:
    name: str
    args: dict

@dataclass(frozen=True)
class Reply:
    text: str = ""
    call: ToolCall | None = None
    tokens: int = 0

class Model(Protocol):
    def next(self, history: list) -> Reply: ...

class ScriptedModel:
    """Fits the same interface as a real provider. Used in tests and offline work."""
    def __init__(self, replies):
        self.replies = list(replies)

    def next(self, history):
        return self.replies[len(history)]

def run(model: Model, tools: dict, max_steps: int = 5):
    history = []
    for _ in range(max_steps):
        reply = model.next(history)
        if reply.call is None:
            return reply.text, "finished", len(history)
        tool = tools.get(reply.call.name)          # the gate belongs here
        result = tool(**reply.call.args) if tool else f"unknown tool {reply.call.name}"
        history.append((reply.call, result))
    return "", "step limit", len(history)

model = ScriptedModel([
    Reply(call=ToolCall("get_order", {"id": 17})),
    Reply(text="Order 17 is packed."),
])
print(run(model, {"get_order": lambda id: "packed"}))
```

The loop does not know which provider it uses. This makes three things easy: offline tests, comparing models, and a
fallback when one provider has a problem.

## 5. Failure modes and the layer that stops them

| Failure | Stopped by |
|---|---|
| Loops without progress | step limit, detection of repeated calls |
| Invalid or invented arguments | validation in the gate, helpful error results |
| Hidden instruction in an email or web page | least privilege, identity from the session, fewer rights after outside content |
| Same payment twice after a timeout | idempotency key that is saved before the first attempt |
| Worker restarts in the middle of a run | run store, resume from saved steps |
| Person approved something else | approval bound to exact arguments, one use, expiry |
| New prompt is worse | evaluation comparison, staged rollout, rollback |
| Surprising bill | token and money limits per run and per day |
| Nobody knows why it happened | trace with version, decisions and results |

## 6. Design review questions

1. What happens if the model does the worst thing that its tools allow? Who stops it?
2. Which text in the context was written by a stranger?
3. Where does each id in a tool call come from: the session or the model?
4. If the process stops right after an action, what happens next?
5. Which number tells you that yesterday's change was an improvement?
6. How does somebody stop the agent at three in the morning?

If the team cannot answer one of these questions, that is the next piece of work.

## 7. Smells

| Smell | Better |
|---|---|
| Rules such as "never pay without asking" exist only in the prompt | a rule in the gate |
| Ten agents with job titles that send messages to each other | one agent, or workers with separate areas |
| Forty tools in one list | only the tools for this route |
| One general tool such as `run_sql(query)` with write access | narrow tools, read-only connection |
| Prompt edited directly in the production database | a versioned file, evaluation, rollout |
| Success measured by "no exception" | graders that check the final state |

## 8. Summary

* Start with one call, then a workflow, then one agent, then several agents.
* The model proposes and code decides: put one gate in front of all tools.
* Save decisions and results, so that runs can pause, resume and be explained.
* Release with evidence, and always have a fast way back and an off switch.
