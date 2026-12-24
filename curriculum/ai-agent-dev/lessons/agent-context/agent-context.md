---
id: agent-context
title: Context Engineering
module: agent-context
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [agent-loop]
objectives:
  - List what fills the context of an agent and measure the share of each part.
  - Keep a conversation inside a token budget without breaking pairs of tool calls and results.
  - Replace old steps with a short summary and keep the facts that must survive.
  - Order the context so that a prompt cache can reuse it.
challenges: [agent-context-ch-fit-turns, agent-context-ch-orphan-result]
projects: [agent-research-assistant]
quiz:
  - type: choice
    question: An agent has a very large context window. Why should you still keep its context small?
    options:
      - "Large windows can only be used once"
      - "Irrelevant text costs money and time in each turn, and it can hide the facts that matter"
      - "The API refuses requests that use more than half of the window, so large contexts fail at random"
      - "Small contexts make the model write longer answers"
    answer: 1
    explanation: The window is a limit, not a goal. Every token is sent again in each turn, and important facts are easier to use when they are not buried.
  - type: output
    question: What does this print?
    code: |
      sizes = {"system": 400, "tools": 1100, "tool results": 7000, "chat": 1500}
      total = sum(sizes.values())
      biggest = max(sizes, key=sizes.get)
      print(total, biggest, f"{sizes[biggest] / total:.0%}")
    answer: |
      10000 tool results 70%
    explanation: Tool results are often the largest part of an agent's context. Measure first, then shorten the part that is really large.
  - type: choice
    question: You delete the oldest messages one by one until the rest fits. What can go wrong in an agent?
    options:
      - "Nothing, old messages are never needed"
      - "The model forgets which language the user wrote in, and the API then rejects the shorter request"
      - "The system prompt becomes shorter"
      - "A tool result can stay while its tool call is deleted, and the request becomes invalid"
    answer: 3
    explanation: A call and its result belong together. Remove or keep them as one unit, or use whole turns as the unit.
  - type: choice
    question: Where should the current time stand if you want to use a prompt cache well?
    options:
      - "Near the end, after everything that stays the same"
      - "In the first line of the system prompt, where the model sees it first"
      - "Between the tool definitions"
      - "Its place makes no difference"
    answer: 0
    explanation: A prompt cache reuses the unchanged beginning of a request. A value that changes in the first line makes everything after it new.
  - type: output
    question: An agent keeps only a preview of a long result. What does this print?
    code: |
      log = [f"line {n}" for n in range(1, 101)]
      preview = log[:2]
      print(f"{len(log)} lines, showing {len(preview)}: {preview}")
    answer: |
      100 lines, showing 2: ['line 1', 'line 2']
    explanation: The model sees two lines and also learns that there are 100. It can then ask for another part, so nothing is lost and little space is used.
  - type: choice
    question: The user said at the start "never restart the production server". Which place keeps this rule safest during a long run?
    options:
      - "In the oldest message, because the model read it first"
      - "In the pinned facts that your code writes into every request"
      - "In the summary that the model writes during compaction"
      - "Nowhere special; the model will remember an important rule"
    answer: 1
    explanation: Old messages are compacted or dropped, and a summary may leave a detail out. A pinned fact is kept by your own code and is written again every time.
exercise:
  prompt: >
    Long tool results fill the context. Write `shorten(text, limit)`. If the text has at most `limit` characters, return it unchanged.
    Otherwise return the first `limit` characters, followed by ` [cut: <n> characters left out]`.
  language: python
  starter: |
    def shorten(text, limit):
        return text[:limit]

    print(shorten("all good", 20))
    print(shorten("0123456789", 10))
    print(shorten("ERROR line 1, line 2, line 3", 12))
  expectedOutput: |
    all good
    0123456789
    ERROR line 1 [cut: 16 characters left out]
  hint: "Compare len(text) with limit first. The number of characters left out is len(text) - limit."
  solution: |
    def shorten(text, limit):
        if len(text) <= limit:
            return text
        return f"{text[:limit]} [cut: {len(text) - limit} characters left out]"

    print(shorten("all good", 20))
    print(shorten("0123456789", 10))
    print(shorten("ERROR line 1, line 2, line 3", 12))
---

## Why it matters

A chat with a person grows by a few sentences per turn. An agent grows by whole files. After fifteen steps its context
may hold three log files, a database schema and twenty search results, and somewhere in the middle is the sentence that
matters: "Do not touch the payments table."

Because the model knows only what is in the request, choosing the content of the request *is* choosing what the model
knows. This work is called **context engineering**. The AI Engineer track showed how to fit a chat into a window. An
agent adds tool results, long runs and facts that must never be lost.

## The simple explanation

For every turn, ask: **what does the model need in order to make the next decision well?** Then find out what is in the
context instead.

```text
 one request of a running agent
 +---------------------------+
 | tool definitions          |  stable        \
 | system prompt             |  stable         > the same in every turn: a cache can reuse it
 | facts that must survive   |  almost stable /
 +---------------------------+
 | summary of old steps      |  replaces many messages
 +---------------------------+
 | recent turns, complete    |  call + result, call + result
 | newest result             |  often the largest single item
 +---------------------------+
 | room for the reply        |  do not forget this part
 +---------------------------+
```

You have four tools for keeping it in shape. Use them in this order:

1. **Do not let it in.** Shorten tool results at the source: limits, filters, only the needed fields. This is the
   cheapest and safest measure.
2. **Store it outside.** Save the full log in a file, and give the model a short preview and the file name. It can read
   a part of the file later. This is called *just-in-time* loading.
3. **Compact.** Replace older turns with a summary: the goal, decisions, open problems, important names and numbers.
4. **Drop.** Remove old turns that nobody needs. Drop whole turns, never half of a call and result pair.

A **turn** here means everything from one user request up to the next one, with all the tool calls between them. It is a
safe unit to cut, because it contains complete pairs.

**Pinned facts** are the things that no summary may lose: the user's goal, limits such as "read only", ids, decisions.
Keep them in your own data structure and write them into the context yourself. Do not hope that a summary will mention
them.

### The prompt cache changes the rules a little

Many providers can cache the beginning of a request, so that repeated text is cheaper and faster to process. The cache
works only while the beginning stays **exactly** the same. So put stable content first and changing content last, and do not
rewrite old messages in every turn. It is better to let the context grow for a while and then compact it once, clearly.

There is a second reason for not editing old messages. Some models return thinking blocks that are tied to the
conversation before them. With Claude Opus 5.6, for example, a request that sends such blocks back after the earlier
messages were changed is rejected by default. After a compaction, start a **new** message list from the summary, or use the
compaction feature of your provider.

## Real-world analogy

A surgeon has a small table beside her. The hospital owns thousands of instruments, but on the table are only the ones
for this operation. A nurse removes what is no longer needed and brings the next item just in time.

One sheet of paper on the wall never moves: the name of the patient, the side of the body, the allergies. That is the
pinned part. Nobody says "the table is full, let us remove the allergy note, it is the oldest thing here".

## Code example

This context manager works in units of turns, keeps pinned facts and compacts when a limit is reached. It estimates size
by counting words. A real program would ask the provider's token counter.

```python
def size(item):
    return len(item["text"].split())

class Context:
    def __init__(self, system, limit, keep_turns=1):
        self.system, self.limit, self.keep_turns = system, limit, keep_turns
        self.pinned, self.summary, self.turns = [], "", []

    def start_turn(self, text):
        self.turns.append([{"kind": "user", "text": text}])

    def add(self, kind, text, max_words=12):
        words = text.split()
        if kind == "result" and len(words) > max_words:          # measure 1: shorten at the source
            text = " ".join(words[:max_words]) + f" [cut {len(words) - max_words} words]"
        self.turns[-1].append({"kind": kind, "text": text})

    def total(self):
        fixed = [self.system, self.summary, *self.pinned]
        return sum(len(t.split()) for t in fixed) + sum(size(m) for turn in self.turns for m in turn)

    def compact(self, summarise):
        """Replace old turns by a summary, but only when the limit is passed."""
        if self.total() <= self.limit or len(self.turns) <= self.keep_turns:
            return False
        old, self.turns = self.turns[:-self.keep_turns], self.turns[-self.keep_turns:]
        self.summary = summarise(self.summary, old)
        return True

    def build(self):
        lines = [f"system : {self.system}"] + [f"pinned : {p}" for p in self.pinned]
        if self.summary:
            lines.append(f"summary: {self.summary}")
        return "\n".join(lines + [f"{m['kind']:7}: {m['text']}" for turn in self.turns for m in turn])

def fake_summary(previous, old_turns):              # a model call in a real agent
    asked = "; ".join(turn[0]["text"] for turn in old_turns)
    last = old_turns[-1][-1]["text"]
    return " ".join(filter(None, [previous, f"Done: {asked}. Last answer: {last}"]))

ctx = Context("You are a careful database helper.", limit=60)
ctx.pinned.append("Never change the payments table.")
work = [("Which tables are large?", "SELECT sizes", "orders 90GB payments 40GB " + "small_table 1MB " * 20, "orders is the largest."),
        ("Why is orders large?", "SELECT columns", "column raw_json holds 70GB of old requests", "raw_json fills most of it."),
        ("Propose a fix.", "SELECT oldest", "oldest row is from 2019", "Move old raw_json values to an archive.")]
for question, call, result, answer in work:
    ctx.start_turn(question)
    ctx.add("call", call)
    ctx.add("result", result)
    ctx.add("answer", answer)
    before = ctx.total()
    print(f"{question:25} {before:3} words", "-> compacted to " + str(ctx.total()) if ctx.compact(fake_summary) else "")
print()
print(ctx.build())
```

With the Anthropic API you can measure the real size before you send a request:

```python norun
count = client.messages.count_tokens(model="claude-opus-5-6", system=system, tools=tools, messages=messages)
if count.input_tokens > 100_000:        # your own limit, far below the maximum of the model
    messages = compact(messages)
```

## Step-by-step walkthrough

1. The first result has 44 words. `add` keeps twelve and says how many it cut. The model can ask again if it needs more.
2. `total` counts everything that would be sent, also the system prompt and the pinned facts.
3. `compact` does nothing while the total is below the limit. This keeps the beginning stable for a cache.
4. When the limit is passed, all turns except the newest one go to the summary function. The newest turn stays complete,
   with its call and result.
5. The rule about the payments table is not part of any turn. It is printed again in every context, no matter how many
   compactions happen.
6. `build` puts the parts in a fixed order, from the most stable to the most recent.

## Another worked example

Compaction shortens history after the fact. **Just-in-time loading** keeps a big result out of the context from the
start: the full text is stored in your program, the model gets a short handle with a preview, and a second tool reads
only the part it asks for.

```python
STORE = {}

def save_result(text, preview_lines=2):
    name = f"result-{len(STORE) + 1}"
    STORE[name] = text.splitlines()
    head = "\n".join(STORE[name][:preview_lines])
    return f"{name}: {len(STORE[name])} lines. Preview:\n{head}\n(use read_part or find to see more)"

def read_part(name, start, count=3):
    if name not in STORE:
        return f"Error: unknown result {name}. Known: {', '.join(STORE) or 'none'}."
    return "\n".join(STORE[name][start - 1:start - 1 + count])

def find(name, word):
    hits = [f"{n}: {line}" for n, line in enumerate(STORE[name], 1) if word in line]
    return "\n".join(hits[:5]) or f"no line contains {word!r}"

log = "\n".join("ERROR disk full" if n == 137 else f"INFO request {n} ok" for n in range(1, 201))
context = save_result(log)
print(context)
print(find("result-1", "ERROR"))
print(read_part("result-1", 136))
print(len(log), "characters stored,", len(context), "sent")
```

What is new here:

* The model receives a **name** it can use later, the total size and two sample lines, instead of 200 lines.
* `find` answers the real question directly. Line `137` is the only line with `ERROR`.
* `read_part` shows the neighbours of that line: request 136, the error, and request 138.
* Nothing is lost. Compare the last line of the output: 3887 characters are stored, but only 101 are sent.

## Common mistakes

* **Cutting without telling.** If text was removed, say so. Otherwise the model treats the rest as complete.
* **Summaries of summaries.** Details fade each time. Keep exact values such as ids, paths and numbers in the pinned part.
* **Compacting too late.** The summary itself needs room, and so does the next reply. Start well before the window is
  full.
* **Putting everything in "to be safe".** Ten documents of which one is relevant are worse than that one document.
* **A clock or a random id at the top of the system prompt.** It makes the prompt cache useless in every turn.
* **Using one provider's token counts for another model.** Tokenizers differ, so count with the model you use.

## Try it yourself

Three short drills.

1. **Turn off the cut.** In the first example, change the default `max_words=12` to `max_words=100` and run it again.
   *Expected:* no `[cut ...]` note anywhere; the lines show `65 words`, then `83 words -> compacted to 40`, then
   `57 words`, so the compaction now happens one question earlier.
2. **Search for nothing.** In the second example, call `find("result-1", "WARN")`. *Expected:* `no line contains 'WARN'`.
3. **Read past the end.** Call `read_part("result-1", 199, 5)`. *Expected:* only the two lines for requests 199 and 200,
   with no error.

Whenever a run gets expensive, print what each part of the context weighs before you change anything.

## Mini assignment

Add a method `shares()` to `Context` that returns the share of the total, in percent, for system, pinned, summary and
turns. Print it after each question. Then lower the limit to 40 and set `keep_turns=2`. Does the context still fit? Write
one sentence about what a real agent should do when even the newest turns are larger than the limit.

## Summary

* The context is everything the model knows in this turn. Build it for the next decision.
* First keep unneeded text out, then store it outside, then compact, and only then drop whole turns.
* Keep goals, limits and exact values in a pinned part that you control.
* Never separate a tool call from its result.
* Put stable content first, and compact rarely and clearly instead of editing old messages all the time.
