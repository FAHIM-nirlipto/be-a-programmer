---
id: ai-agent-cheatsheet
title: AI Agent Cheat Sheet
category: cheatsheet
tracks: [ai-agent-dev, ai-engineering]
languages: [python]
summary: The agent loop, stop reasons, tool design, context, memory, citations and MCP on one page - with the checks to make before you trust a run.
---

# AI Agent Cheat Sheet

The API names follow the Anthropic Messages API, and the MCP part follows revision 2026-07-28. Other providers use the same ideas with
other names. Check the official docs before you build.

## 1. Which design?

| Who chooses the next step? | Design | Use it when |
|---|---|---|
| nobody, there is one step | single call | classify, summarise, extract |
| your code | workflow | the steps are known in advance |
| the model | agent | the next step depends on the last result |

Build an agent only if the steps are open, the result is worth it, and mistakes can be noticed **and** repaired.

## 2. The loop

```python norun
messages = [{"role": "user", "content": question}]
for turn in range(MAX_TURNS):
    response = client.messages.create(model="claude-opus-5-6", max_tokens=16000,
                                      system=system, tools=tools, messages=messages)
    messages.append({"role": "assistant", "content": response.content})   # unchanged
    if response.stop_reason != "tool_use":
        return outcome_for(response.stop_reason), response
    messages.append({"role": "user", "content": [run_tool(b) for b in response.content if b.type == "tool_use"]})
return "turn_limit", None
```

* One result for **each** call, all in **one** user message, matched by `tool_use_id`.
* A failed tool gives a result with `is_error: true`. It does not end the run.
* Run calls in parallel only if they are independent and only read.
* Limit turns, tool calls, time and money. Give every way of ending a name.

## 3. Stop reasons

| stop reason | do this |
|---|---|
| `end_turn` | use the reply |
| `tool_use` | run the tools, send the results |
| `max_tokens` | treat it as cut off; do not run its tool calls |
| `model_context_window_exceeded` | treat it as cut off; compact, then try again |
| `pause_turn` | a tool on the provider's side needs more time; send the reply back to continue |
| `refusal` | tell the user or change the approach; do not repeat the same request |

HTTP errors (429, 500, 529) are different: there is no reply. Wait longer after each failure, and check what your SDK already retries.

## 4. Tool design

| Part | Rule |
|---|---|
| name | verb and object, with a prefix for each system: `shop_search_orders` |
| description | what it does, when to use it, when not, what it leaves out, side effects |
| parameters | `enum` instead of free text, clear names, an example, few required fields |
| result | only what the next step needs, limited, with "showing 3 of 57" |
| error | wrong value + allowed values + what to try next |
| safety | check rights inside the tool; take the user id from the login, never from the model |

## 5. Structured output

1. Check the stop reason. 2. Parse. 3. Check the shape. 4. Check the meaning (does this id exist?).

On an error, send the reply and a precise error list back. Stop after two or three attempts with an honest result. Give the model a way to
say "unknown". In Python, `True` is an `int`, so exclude `bool` when you check numbers.

## 6. Context

```text
tools -> system -> pinned facts -> summary -> recent turns -> newest result
stable, can be cached ------------------------> changes in every turn
```

1. Keep it out: shorten results at the source, and say what was cut.
2. Store it outside: a file and a preview.
3. Compact old turns into a summary. Keep ids, limits and decisions as pinned facts.
4. Drop whole turns. Never separate a call from its result.

## 7. Memory

| Place | Lives for | Example |
|---|---|---|
| run state | one run | plan, step counter |
| session | one conversation | message list |
| long-term notes | until changed or deleted | "prefers Bangla" |

Store a note only if it stays true, is useful, comes from someone who may decide it, and is safe. Keep owner, source and date. Update by key.
Never store secrets. Separate users in code, not in the prompt.

## 8. Retrieval

* `search` is cheap and gives ids and snippets. `read` gives the full text of one section.
* No hits: fewer words or a synonym. Too many hits: add a word.
* Stop when each part has a source, when nothing new appears, or when the budget is used up.
* Check in code: was the source opened, and is the quote in its text? Remove the rest.
* "Not found, I searched for ..." is a good answer.

## 9. MCP in short

| Kind | Chosen by | Methods |
|---|---|---|
| tool | the model | `tools/list`, `tools/call` |
| resource | the application | `resources/list`, `resources/read` |
| prompt | the user | `prompts/list`, `prompts/get` |

* JSON-RPC 2.0 over stdio or Streamable HTTP. A message without an `id` gets no reply.
* Every request carries `io.modelcontextprotocol/protocolVersion` and `io.modelcontextprotocol/clientCapabilities` in `params._meta`. Revisions up to
  2025-11-25 start with an `initialize` handshake instead.
* `error` (for example `-32601`, `-32602`, `-32022`) means that the request is wrong. `result` with `isError: true` means that the tool had a
  problem and the model can react.
* stdio servers write logs to standard error only.
* Test with `npx @modelcontextprotocol/inspector`.

## 10. Before you trust it

- [ ] Every run ends with a named outcome, also at a limit.
- [ ] There are tests with a scripted model for each outcome and each failing tool.
- [ ] Texts from tools, documents and memory are treated as data, not as orders.
- [ ] Risky actions wait for a person, and repeating them is harmless.
- [ ] You have read ten complete runs, not only ten answers.
- [ ] A fixed set of tasks tells you whether the last change made it better.
