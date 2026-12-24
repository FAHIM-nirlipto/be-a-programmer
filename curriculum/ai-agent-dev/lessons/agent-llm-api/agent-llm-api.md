---
id: agent-llm-api
title: Talking to a Model API
module: agent-llm-api
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [agent-intro]
objectives:
  - Build a request from a system prompt, a list of messages and an output limit.
  - Explain why the model remembers nothing and who must keep the conversation.
  - Read a reply as a list of content blocks and check the stop reason before using it.
  - Assemble a streamed reply from its events.
challenges: [agent-llm-api-ch-assemble-stream, agent-llm-api-ch-forgetful-bot]
projects: [agent-research-assistant]
quiz:
  - type: choice
    question: A user tells your bot her name. In the next request you send only her newest message. What happens?
    options:
      - "The API finds the earlier message by her API key and adds it to the request"
      - "The model cannot know her name, because it is not in this request"
      - "The API returns an error about a missing conversation"
      - "The model remembers the name for about five minutes"
    answer: 1
    explanation: A model call is stateless. The model sees only what is inside the current request, so your program must send the earlier messages again.
  - type: output
    question: What does this print?
    code: |
      messages = [{"role": "user", "content": "Hi"}]
      for reply in ["Hello!", "Fine."]:
          messages.append({"role": "assistant", "content": reply})
          messages.append({"role": "user", "content": "And you?"})
      print(len(messages), messages[-1]["role"], messages[1]["content"])
    answer: |
      5 user Hello!
    explanation: The list starts with one message and grows by two in each round. It ends with a user message, so it is ready to be sent.
  - type: choice
    question: A reply arrives with the stop reason `max_tokens`. What does it tell you?
    options:
      - "The question was too long, so the model read only the first part of it"
      - "Your account has no credit left"
      - "The text was cut off at your output limit and may be incomplete"
      - "The model finished exactly on time"
    answer: 2
    explanation: The request itself succeeded with HTTP 200, but the model was stopped by the limit you set. JSON or a tool call inside such a reply can be broken.
  - type: choice
    question: Why does the cost of a long chat grow faster than the number of turns?
    options:
      - "Every request sends the whole history again as input tokens"
      - "The model becomes slower and is billed by the second"
      - "Streaming adds a fee for every event"
      - "Assistant messages cost more after ten turns"
    answer: 0
    explanation: Turn 20 carries the text of the 19 turns before it. Trimming, compaction and prompt caching exist because of this.
  - type: output
    question: A program waits longer after each failed call. What does it print?
    code: |
      delay, total = 1, 0
      for status in [429, 429, 200]:
          if status == 200:
              break
          total += delay
          delay *= 2
      print(total, delay)
    answer: |
      3 4
    explanation: The first failure adds 1 second and doubles the delay to 2. The second adds 2 and doubles it to 4. The third status is 200, so the loop ends.
  - type: choice
    question: Your program receives a reply with HTTP 200 and the stop reason `refusal`. What is the sensible next step?
    options:
      - "Send exactly the same request again until it works"
      - "Treat it like a 500 error and retry with a longer wait"
      - "Show the partial text as if it were a complete answer"
      - "Do not repeat the same request; tell the user or change the approach"
    answer: 3
    explanation: A refusal is a successful response in which the model declined. Sending the identical request again is not a fix.
exercise:
  prompt: >
    `reply_text` takes `content[0]["text"]`. That crashes when the first block is not text, and it loses text when there are several text blocks.
    Fix it so that it joins the text of all blocks of type `text`, in order, and ignores the other blocks.
  language: python
  starter: |
    def reply_text(content):
        return content[0]["text"]

    print(reply_text([{"type": "text", "text": "Hello"}]))
    # Uncomment after your fix:
    # print(reply_text([{"type": "thinking", "thinking": ""}, {"type": "text", "text": "Dhaka "}, {"type": "text", "text": "is warm."}]))
    # print(repr(reply_text([{"type": "tool_use", "id": "t1", "name": "get_time", "input": {}}])))
  expectedOutput: |
    Hello
    Dhaka is warm.
    ''
  hint: "Use a generator with a condition inside str.join: one part for each block whose type is text."
  solution: |
    def reply_text(content):
        return "".join(block["text"] for block in content if block["type"] == "text")

    print(reply_text([{"type": "text", "text": "Hello"}]))
    print(reply_text([{"type": "thinking", "thinking": ""}, {"type": "text", "text": "Dhaka "}, {"type": "text", "text": "is warm."}]))
    print(repr(reply_text([{"type": "tool_use", "id": "t1", "name": "get_time", "input": {}}])))
---

## Why it matters

Every agent, however complex, is a program that sends an HTTP request to a model and reads the reply. Frameworks hide
this request. That is comfortable until something goes wrong: the bot forgets a fact, an answer stops in the middle of
a sentence, or the bill is five times higher than you expected. All three have simple causes, and you can see them as
soon as you know what is in the request and in the reply.

## The simple explanation

A request has four important parts:

* the **model** id, which says which model should answer;
* the **system prompt**, which holds your instructions as the developer;
* the **messages**, a list in which each item has a role (`user` or `assistant`) and content;
* an **output limit**, often called `max_tokens`.

The model reads all of it, writes a reply, and then **forgets everything**. The next request starts from zero. A chat
seems to have a memory only because your program sends the whole list again each time.

```text
 request 1:  system + [user: "I am Rina"]
 reply 1  :  "Hello Rina!"

 request 2:  system + [user: "I am Rina", assistant: "Hello Rina!", user: "Who am I?"]
 reply 2  :  "You are Rina."
                      ^
                      the model reads this again; it does not remember it

 your program:   messages = messages + reply + next user message
```

Text is counted in **tokens**, which are pieces of words. You pay for the tokens you send (input) and for the tokens the
model writes (output). The two together must fit in the model's **context window**. How many tokens a text has depends on
the model, so measure it with your provider's counter instead of guessing.

A reply is more than a string. It is a **list of content blocks**: text, a tool call, sometimes a block with the model's
thinking. It also has a **stop reason**, which says why the model stopped writing. These are the values you meet most
often in the Anthropic Messages API:

| stop reason | meaning | what your code does |
|---|---|---|
| `end_turn` | the model finished | use the reply |
| `tool_use` | it wants you to run a tool | run it and send the result |
| `max_tokens` | your output limit was reached | treat the reply as incomplete |
| `refusal` | the model declined | do not repeat the same request; tell the user or change the approach |

A stop reason is not an HTTP error. Errors such as 429 (too many requests) or 500 mean that there is no reply at all. A
stop reason comes with a successful response that you still have to check.

## Real-world analogy

Imagine a very good adviser who loses all memory at the end of every phone call. You keep a notebook. Before each new
question you read the whole notebook aloud, then you ask, and then you write down the answer.

If you forget to write an answer down, the adviser cannot refer to it next time. If the notebook becomes long, most of
each call is spent reading. And if the line breaks in the middle of a sentence, you should not act on the half you
heard.

## Code example

`FakeModel` below behaves like a real API in the ways that matter: it is stateless, it returns blocks and a stop reason,
and it counts usage. For simplicity it counts words instead of tokens.

```python
class FakeModel:
    """Stateless, like the real thing: it knows only what is in the request."""
    def create(self, system, messages, max_tokens):
        name = None
        for m in messages:
            if m["role"] == "user" and m["content"].startswith("I am "):
                name = m["content"][5:]
        last = messages[-1]["content"]
        if last.startswith("I am "):
            text = f"Hello {name}!"
        elif last == "Who am I?":
            text = f"You are {name}." if name else "I do not know your name."
        else:
            text = "Here is a long answer that needs more room than you allowed."
        words = text.split()
        cut = len(words) > max_tokens
        size = len(system.split()) + sum(len(m["content"].split()) for m in messages)
        return {
            "content": [{"type": "text", "text": " ".join(words[:max_tokens])}],
            "stop_reason": "max_tokens" if cut else "end_turn",
            "usage": {"input": size, "output": min(len(words), max_tokens)},
        }

class Chat:
    def __init__(self, model, system):
        self.model, self.system, self.messages = model, system, []

    def send(self, text, max_tokens=8):
        self.messages.append({"role": "user", "content": text})
        reply = self.model.create(self.system, self.messages, max_tokens)
        answer = "".join(b["text"] for b in reply["content"] if b["type"] == "text")
        self.messages.append({"role": "assistant", "content": answer})
        note = "" if reply["stop_reason"] == "end_turn" else f"  [{reply['stop_reason']}]"
        print(f"{answer}{note}   input={reply['usage']['input']}")

model = FakeModel()
chat = Chat(model, "You are brief and polite.")
chat.send("I am Rina")
chat.send("Who am I?")
chat.send("Explain tokens")

print("--- a new request without the history ---")
Chat(model, "You are brief and polite.").send("Who am I?")
```

The same call against a real API looks like this. It uses the Anthropic Python SDK, and it needs a network connection
and credentials:

```python norun
import anthropic

client = anthropic.Anthropic()          # reads its credentials from the environment

messages = [{"role": "user", "content": "I am Rina. What is a token?"}]
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    system="You are brief and polite.",
    messages=messages,
)
if response.stop_reason == "end_turn":
    print("".join(b.text for b in response.content if b.type == "text"))
print(response.usage.input_tokens, response.usage.output_tokens)

messages.append({"role": "assistant", "content": response.content})   # keep every block, not only the text
```

Other providers, and local servers such as Ollama, have the same shape: a model name, a list of messages with roles, a
limit, and a reason for stopping. The field names differ, so put the call behind one function of your own.

## Step-by-step walkthrough

1. `Chat` owns the memory. `FakeModel` has no attribute in which it could store anything.
2. `send` adds the user's message, sends **all** messages, and adds the answer. If you leave out the second `append`, the
   model never sees what it said before.
3. The input number grows with every turn, although the user types very little.
4. The third answer is longer than eight words. The stop reason says `max_tokens`, so the program marks the answer as
   cut instead of showing half a sentence as if it were complete.
5. The last call starts a new list, and the name is gone. Nothing was deleted. It was simply not sent.
6. In the SDK version, `response.content` is stored as it is. Later you will send tool calls back, and the API expects
   the original blocks.

## Another worked example

Real calls fail now and then. This program wraps a flaky model in one function of your own that does two separate jobs:
it retries *errors*, where there is no reply at all, and it inspects the *stop reason*, where there is a reply that may
not be usable. The waiting is only recorded, not slept, so the program runs instantly.

```python
class RateLimit(Exception):
    pass

def make_model(outcomes):
    """A scripted API: each call takes the next outcome."""
    remaining = list(outcomes)
    def create():
        outcome = remaining.pop(0)
        if outcome == "429":
            raise RateLimit()
        return {"stop_reason": outcome, "text": "Dhaka is warm."}
    return create

def ask(create, attempts=3):
    wait = 1
    for attempt in range(1, attempts + 1):
        try:
            reply = create()
        except RateLimit:
            print(f"attempt {attempt}: rate limited, wait {wait}s")
            wait *= 2
            continue
        if reply["stop_reason"] == "end_turn":
            return reply["text"]
        return f"unusable reply: {reply['stop_reason']}"
    return "gave up"

print(ask(make_model(["429", "429", "end_turn"])))
print(ask(make_model(["max_tokens"])))
print(ask(make_model(["429", "429", "429"])))
```

What is new here:

* An error and a stop reason are handled in different places. Only the error is retried.
* The wait doubles after each failure (1, 2, 4 seconds). This is called **exponential backoff**.
* The number of attempts is limited, so a broken service cannot keep your program looping for ever.
* The first call prints two "rate limited" lines and then `Dhaka is warm.`. The second prints
  `unusable reply: max_tokens`. The third prints three "rate limited" lines and then `gave up`.

## Streaming

A long answer can take many seconds. With **streaming** the server sends small events while the model writes, so the user
can read at once. In the Anthropic API the order is `message_start`; then for each block `content_block_start`, several
`content_block_delta` and `content_block_stop`; then `message_delta`, which carries the stop reason; and finally
`message_stop`. Tool arguments arrive as **pieces of JSON text**. They are not valid JSON until the block has ended. A
`ping` can arrive at any time, and new event types may be added later, so ignore the ones you do not know. The SDK can
do the assembling for you with `client.messages.stream(...)` and `get_final_message()`. The first challenge lets you
write it once yourself.

## Common mistakes

* **Reading `content[0].text` without a check.** The first block can be a tool call or a thinking block.
* **Ignoring the stop reason.** Cut-off JSON looks like a model that "sometimes returns bad JSON".
* **Putting user text into the system prompt.** Keep your instructions and other people's text in separate places.
* **Repeating a request in a tight loop after a 429.** Wait longer after each failure. The SDK already retries a few
  times by default, so check that before you write your own loop.
* **Writing the API key in the source code.** Read it from the environment and keep it out of Git.

## Try it yourself

Three short drills with the code from this lesson.

1. **See the memory.** After `chat.send("Who am I?")`, print `len(chat.messages)` and the role of the last item.
   *Expected:* `4 assistant`.
2. **Cut it shorter.** Send `"Explain tokens"` with `max_tokens=3` in a new `Chat`. *Expected:* the answer is
   `Here is a`, followed by `[max_tokens]`.
3. **Another stop reason.** Change `ask` in the second example so that it also treats `tool_use` separately and returns
   `run the tool`. Test it with `make_model(["429", "tool_use"])`. *Expected:* one "rate limited" line, then
   `run the tool`.

When a reply surprises you, print the whole request first; most surprises are already visible there.

## Mini assignment

Add a method `total_input()` to `Chat` that returns the sum of the input counts of all requests so far. Send ten short
messages and print the value after each one. Then change `send` so that it sends only the last four messages. Compare
the two series of numbers, and write down which question the bot can no longer answer.

## Summary

* A request contains a model id, a system prompt, messages and an output limit. The model knows nothing else.
* Your program keeps the conversation and sends it again each time, so long chats cost more per turn.
* A reply is a list of typed blocks. Look at the types, and check the stop reason before you trust the content.
* Streaming delivers the same reply in pieces. Parse tool arguments only after their block has ended.
