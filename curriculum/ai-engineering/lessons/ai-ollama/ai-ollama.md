---
id: ai-ollama
title: "Ollama: Run Language Models on Your Own Machine"
module: ai-ollama
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ai-llms]
objectives:
  - Install Ollama, pull a model and chat with it from the terminal.
  - Call the local HTTP API at localhost:11434 - /api/generate, /api/chat and /api/embed.
  - Handle streaming responses (one JSON object per line) and read the timing fields.
  - Choose a model size that fits your RAM and explain quantisation in one sentence.
challenges: [ai-ollama-ch-parse-stream]
projects: [ai-local-rag, ai-chat-assistant, ai-coding-assistant]
quiz:
  - type: choice
    question: Which command downloads a model without starting a chat?
    options: ["ollama run llama3.2", "ollama pull llama3.2", "ollama serve llama3.2", "ollama get llama3.2"]
    answer: 1
    explanation: "`ollama pull` downloads; `ollama run` downloads if needed and then opens an interactive chat."
  - type: choice
    question: On which address does the Ollama server listen by default?
    options: ["http://localhost:8080", "http://localhost:11434", "http://localhost:5000", "https://api.ollama.com"]
    answer: 1
    explanation: The local API listens on port 11434. Nothing leaves your machine unless you expose that port.
  - type: output
    question: What does this print?
    code: |
      import json
      stream = ['{"response": "Hel", "done": false}', '{"response": "lo", "done": false}', '{"response": "", "done": true}']
      print("".join(json.loads(line)["response"] for line in stream))
    answer: "Hello"
    explanation: With streaming, each line is a JSON object holding the next piece of text. Joining them gives the full answer.
  - type: choice
    question: Your laptop has 8 GB of RAM. Which model is the most realistic starting point?
    options:
      - "A 70-billion-parameter model"
      - "A small (about 1-4 billion parameter) quantised model"
      - "Any model - RAM does not matter"
      - "Only models with 'large' in the name"
    answer: 1
    explanation: A 4-bit quantised model needs very roughly 0.5-0.7 GB per billion parameters plus overhead; small models fit 8 GB comfortably.
  - type: choice
    question: What does "quantisation" (for example a q4 model) mean?
    options:
      - "The model was trained on fewer documents"
      - "The weights are stored with fewer bits, making the model smaller and faster at a small cost in quality"
      - "The model only answers numeric questions"
      - "The model runs in the cloud"
    answer: 1
    explanation: Quantised weights (4-8 bits instead of 16) cut memory use drastically, which is what makes local models practical.
  - type: output
    question: What does this print?
    code: |
      messages = [{"role": "system", "content": "s"}]
      for q in ("a", "b"):
          messages.append({"role": "user", "content": q})
          messages.append({"role": "assistant", "content": q.upper()})
      print(len(messages), messages[-1]["content"])
    answer: "5 B"
    explanation: Each turn adds a user message and an assistant message to the one system message.
  - type: choice
    question: Your second question to /api/chat is "Give an example", but the model does not know an example of what. Why?
    options:
      - "Ollama forgets the model after one request"
      - "Your program did not send the earlier messages again"
      - "The port changed"
      - "Streaming was turned on"
    answer: 1
    explanation: The API does not remember conversations. The client must keep the history and send it with every request.
exercise:
  prompt: >
    Ollama's final streamed object includes `eval_count` (generated tokens) and `eval_duration` (nanoseconds).
    Complete `tokens_per_second(final)` and print the speed rounded to 1 decimal place.
  language: python
  starter: |
    import json

    final_line = '{"model": "llama3.2", "done": true, "eval_count": 120, "eval_duration": 4000000000}'

    def tokens_per_second(final):
        # TODO: tokens divided by seconds (1 second = 1_000_000_000 ns)
        return 0.0

    print(round(tokens_per_second(json.loads(final_line)), 1))
  expectedOutput: "30.0"
  hint: "seconds = final['eval_duration'] / 1_000_000_000; return final['eval_count'] / seconds."
  solution: |
    import json

    final_line = '{"model": "llama3.2", "done": true, "eval_count": 120, "eval_duration": 4000000000}'

    def tokens_per_second(final):
        seconds = final["eval_duration"] / 1_000_000_000
        return final["eval_count"] / seconds

    print(round(tokens_per_second(json.loads(final_line)), 1))
---

## Why it matters

Paid AI APIs are convenient, but they cost money per token, need an internet connection, and send your data to
someone else's servers - a deal-breaker for many companies, schools and hospitals. **Ollama** runs open-weight
language and embedding models locally with one command and exposes them through a simple HTTP API. For this
academy that means every AI project can be built for free and offline. For your career it means you can prototype
quickly, keep sensitive data on the machine, and understand the real performance trade-offs of model size.

## The simple explanation

Ollama is two things: a **command-line tool** to download and manage models, and a **local server** that answers
HTTP requests on port **11434**.

Install it from the official website (Windows and macOS installers; on Linux a one-line install script). Then:

```bash norun
ollama pull llama3.2            # download a small chat model (a few GB)
ollama pull nomic-embed-text    # download an embedding model for RAG
ollama list                     # show downloaded models and their sizes
ollama run llama3.2             # interactive chat in the terminal (type /bye to quit)
ollama ps                       # which models are loaded in memory right now
ollama rm llama3.2              # delete a model to free disk space
```

The desktop app starts the server automatically; on Linux or in a terminal you can run `ollama serve`.

The three API endpoints you will use most:

| Endpoint | Purpose | Key fields |
|---|---|---|
| `POST /api/generate` | single prompt in, text out | `model`, `prompt`, `stream`, `options` |
| `POST /api/chat` | message list in, next message out; supports `tools` | `model`, `messages`, `stream`, `tools` |
| `POST /api/embed` | text in, embedding vector(s) out | `model`, `input` |

By default responses **stream**: the server sends one JSON object per line as tokens are generated, and the last
object has `"done": true` plus timing statistics. Set `"stream": false` to receive a single JSON object instead.
Generation settings go in `options`, for example `{"temperature": 0, "num_ctx": 4096}`.

Model size matters. A model's parameter count (1B, 3B, 8B, 70B) roughly sets its quality and its memory needs.
Ollama's default downloads are **quantised** (commonly 4-bit), so an 8B model needs very roughly 5 GB of RAM or GPU
memory. A GPU speeds things up a lot, but small models run acceptably on a modern CPU.

## Real-world analogy

Using a cloud AI API is like ordering food delivery: convenient, but you pay each time and the restaurant sees your
address. Ollama is like having a kitchen at home: you buy the ingredients once (download the model), cook as often as
you like for free, and nobody outside knows what you eat. A bigger kitchen (more RAM, a GPU) lets you cook fancier
dishes (bigger models) faster.

## Code example

The client below uses only the standard library. It needs a running Ollama server, so it is marked `norun` - run it
on your own machine after `ollama pull llama3.2`.

```python norun
import json
import urllib.request

OLLAMA = "http://localhost:11434"

def post(path, body):
    req = urllib.request.Request(OLLAMA + path, data=json.dumps(body).encode("utf-8"),
                                 headers={"Content-Type": "application/json"})
    return urllib.request.urlopen(req, timeout=120)

# 1) one-shot generation, no streaming
with post("/api/generate", {"model": "llama3.2", "prompt": "Name three rivers in Bangladesh.",
                            "stream": False, "options": {"temperature": 0}}) as resp:
    data = json.loads(resp.read())
    print(data["response"])

# 2) chat with streaming: read one JSON object per line
messages = [{"role": "system", "content": "You are a concise tutor."},
            {"role": "user", "content": "What is an embedding? One sentence."}]
with post("/api/chat", {"model": "llama3.2", "messages": messages}) as resp:
    for line in resp:
        chunk = json.loads(line)
        print(chunk["message"]["content"], end="", flush=True)
        if chunk.get("done"):
            print(f"\n[{chunk['eval_count']} tokens]")

# 3) embeddings for RAG
with post("/api/embed", {"model": "nomic-embed-text", "input": ["annual leave policy"]}) as resp:
    vector = json.loads(resp.read())["embeddings"][0]
    print(len(vector), "dimensions")
```

The same API can be called from the terminal with curl:

```bash norun
curl http://localhost:11434/api/generate -d '{"model": "llama3.2", "prompt": "Hello", "stream": false}'
```

And here is a runnable piece you can try right now - parsing a recorded stream, exactly as the client does:

```python
import json

recorded = [
    '{"model":"llama3.2","message":{"role":"assistant","content":"Dhaka "},"done":false}',
    '{"model":"llama3.2","message":{"role":"assistant","content":"is the capital."},"done":false}',
    '{"model":"llama3.2","message":{"role":"assistant","content":""},"done":true,'
    '"eval_count":6,"eval_duration":300000000,"total_duration":900000000}',
]
text = ""
for line in recorded:
    chunk = json.loads(line)
    text += chunk["message"]["content"]
    if chunk["done"]:
        speed = chunk["eval_count"] / (chunk["eval_duration"] / 1e9)
        print(text)
        print(f"{chunk['eval_count']} tokens at {speed:.1f} tokens/s, total {chunk['total_duration'] / 1e9:.1f}s")
```

## Step-by-step walkthrough

1. `post` builds an HTTP POST with a JSON body using only `urllib` - no extra packages to install.
2. With `"stream": False`, `/api/generate` returns one JSON object whose `response` field holds the full text.
   `temperature: 0` makes repeated runs give the same answer, which is what you want for tests.
3. `/api/chat` takes the familiar `messages` list. Streaming is the default, so the response body is read line by
   line; each line is a complete JSON object with the next piece of the assistant message.
4. The final object has `done: true` and statistics: `eval_count` (generated tokens) and durations in
   **nanoseconds**. Dividing gives tokens per second - your key performance number.
5. `/api/embed` returns a list of vectors under `embeddings`, one per input string - the input to your vector store.
6. The runnable example replays a recorded stream so you can practise the parsing logic without a server.

## Another worked example

A real chat needs memory, and `/api/chat` does not keep any. Your program stores the messages and sends the whole
list every time. The server is faked here, so you can run it without Ollama.

```python
import json

history = [{"role": "system", "content": "You are a concise tutor."}]

def fake_ollama(body):
    # stands in for POST /api/chat with "stream": false
    turns = sum(1 for m in body["messages"] if m["role"] == "user")
    text = f"answer {turns}, after reading {len(body['messages'])} messages"
    return json.dumps({"message": {"role": "assistant", "content": text}, "done": True,
                       "prompt_eval_count": 20 * len(body["messages"]), "eval_count": 8})

def ask(question):
    history.append({"role": "user", "content": question})
    body = {"model": "llama3.2", "messages": history, "stream": False,
            "options": {"temperature": 0, "num_ctx": 4096}}
    data = json.loads(fake_ollama(body))
    history.append(data["message"])                 # remember the reply for the next turn
    used = data["prompt_eval_count"] + data["eval_count"]
    print(f"{data['message']['content']} | {used} of {body['options']['num_ctx']} tokens")

ask("What is a token?")
ask("Give an example.")
ask("And in Bangla?")
print(len(history), "messages stored")
```

What is new here:

* `history` begins with the system message and grows by two entries per turn: your question and the reply.
* The request body is what you would send to `/api/chat`, with `stream` off and `num_ctx` in `options`.
* `prompt_eval_count` (input tokens) plus `eval_count` (output tokens) shows how full the context is: `48`, then
  `88`, then `128` of `4096`. The numbers here are made up by the fake server; a real one counts tokens and may
  report fewer input tokens when it reuses a cached prompt.
* After three questions the program prints `7 messages stored`. In a long chat you must trim or summarise before
  the context fills.

## Common mistakes

* **"Connection refused" on port 11434.** The server is not running - start the Ollama app or `ollama serve`.
* **Model not found.** Pull it first (`ollama pull <name>`) and use the exact name shown by `ollama list`,
  including the tag such as `:3b` if you pulled one.
* **Treating a streamed body as one JSON document.** `json.loads` on the whole body fails - parse line by line, or
  set `"stream": false`.
* **Choosing a model too large for your RAM.** It will swap to disk and crawl, or fail to load. Start small and
  measure tokens per second.
* **Exposing port 11434 to the network.** The API has no authentication. Keep it bound to localhost or put an
  authenticated proxy in front.
* **Forgetting the context size.** Long RAG prompts can exceed the default context; set `num_ctx` in `options`
  (larger contexts need more memory).

## Try it yourself

Three short drills on the chat memory.

1. **One more turn.** Ask a fourth question.
   *Expected:* `answer 4, after reading 8 messages | 168 of 4096 tokens`.
2. **New chat.** Write `reset()` that keeps only the system message, call it, then ask again.
   *Expected:* `answer 1, after reading 2 messages`.
3. **Trim.** Keep the full `history`, but send only the system message plus the last 3 messages.
   *Expected:* the third question prints `answer 2, after reading 4 messages | 88 of 4096 tokens`.

Once these work, point the same code at a real server and compare the token counts.

## Mini assignment

Install Ollama and pull a small chat model and `nomic-embed-text`. Run the `norun` client on your machine. Then
measure: ask the same question with `temperature` 0 three times and with 1.0 three times and compare the answers;
record tokens per second for two different model sizes. Write a short table with model, size on disk (from
`ollama list`), RAM in use (from `ollama ps`) and tokens per second.

## Summary

* `ollama pull` downloads models, `ollama run` chats, `ollama list/ps/rm` manage them.
* The local API at `http://localhost:11434` offers `/api/generate`, `/api/chat` (with tools) and `/api/embed`.
* Responses stream as one JSON object per line; the final object carries token counts and nanosecond timings.
* Quantised small models run on ordinary laptops; pick the size your RAM can hold.
* Keep the API on localhost - it has no authentication.
