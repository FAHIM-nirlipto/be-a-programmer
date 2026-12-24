---
id: ai-llms
title: "Large Language Models: Tokens, Context and Temperature"
module: ai-llms
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ai-embeddings]
objectives:
  - Explain next-token prediction and what a token is.
  - Reason about the context window and why long chats get truncated or expensive.
  - Use temperature and top-p deliberately, and know when to set temperature to 0.
  - Explain why LLMs hallucinate and list practical ways to reduce it.
challenges: [ai-llms-ch-fit-context-window, ai-llms-ch-predict-temperature]
projects: [ai-chat-assistant]
quiz:
  - type: choice
    question: What does a large language model fundamentally do at each step?
    options:
      - "Looks up the answer in a database of facts"
      - "Predicts a probability for every possible next token and picks one"
      - "Runs a web search"
      - "Translates the prompt into SQL"
    answer: 1
    explanation: Generation is repeated next-token prediction. Everything else - chat, code, tools - is built on that loop.
  - type: choice
    question: A model has an 8,192-token context window. What does that limit include?
    options:
      - "Only the user's latest message"
      - "Only the model's answer"
      - "The system prompt, the conversation history, any retrieved documents AND the generated answer together"
      - "The number of words in the training data"
    answer: 2
    explanation: Everything the model reads and writes in one call must fit in the context window.
  - type: output
    question: What does this print?
    code: |
      logits = [2.0, 1.0]
      for t in (1.0, 0.5):
          scaled = [x / t for x in logits]
          print(scaled)
    answer: |
      [2.0, 1.0]
      [4.0, 2.0]
    explanation: Dividing logits by a temperature below 1 stretches the gaps, so the top token becomes even more likely after softmax.
  - type: choice
    question: You are extracting invoice numbers into JSON. Which temperature is the best starting point?
    options: ["0 (or very low)", "0.9", "1.5", "2.0"]
    answer: 0
    explanation: Extraction needs consistency, not creativity. Low temperature makes the most likely tokens dominate.
  - type: choice
    question: Which is the most effective way to reduce hallucinated facts about your company's policies?
    options:
      - "Ask the model to be more confident"
      - "Raise the temperature"
      - "Provide the relevant policy text in the prompt (RAG) and instruct the model to answer only from it"
      - "Use a longer system prompt with the word IMPORTANT"
    answer: 2
    explanation: Grounding the answer in supplied documents, plus permission to say "I don't know", reduces invented facts.
  - type: output
    question: What does this print?
    code: |
      history = [250, 250, 250, 250, 250]
      print(sum(history), sum(history[-2:]))
    answer: "1250 500"
    explanation: The slice history[-2:] keeps only the last two turns, so far fewer tokens are re-sent with the next request.
  - type: choice
    question: A chat app re-sends the full history on every turn. How does the total input cost grow as the chat gets longer?
    options:
      - "It stays the same for every turn"
      - "Much faster than the number of turns, because every new turn pays again for all earlier ones"
      - "It goes down, because the model remembers old turns"
      - "Only the output cost grows"
    answer: 1
    explanation: The model has no memory between calls, so turn 40 pays for turns 1 to 39 again.
exercise:
  prompt: >
    Complete `softmax_t(logits, t)` so it returns softmax probabilities after dividing every logit by the temperature
    `t`. The program prints the probability of the top token at temperature 1.0 and 0.5, rounded to 3 decimals.
  language: python
  starter: |
    import math

    def softmax_t(logits, t):
        # TODO: divide by t, exponentiate, normalise so they sum to 1
        return [0.0 for _ in logits]

    logits = [2.0, 1.0, 0.1]
    print(round(softmax_t(logits, 1.0)[0], 3))
    print(round(softmax_t(logits, 0.5)[0], 3))
  expectedOutput: |
    0.659
    0.864
  hint: "exps = [math.exp(x / t) for x in logits]; return [e / sum(exps) for e in exps]."
  solution: |
    import math

    def softmax_t(logits, t):
        scaled = [x / t for x in logits]
        top = max(scaled)
        exps = [math.exp(x - top) for x in scaled]
        total = sum(exps)
        return [e / total for e in exps]

    logits = [2.0, 1.0, 0.1]
    print(round(softmax_t(logits, 1.0)[0], 3))
    print(round(softmax_t(logits, 0.5)[0], 3))
---

## Why it matters

As an AI engineer you will rarely train a large language model (LLM), but you will call one thousands of times a
day. Every design decision - how much history to send, how to make answers repeatable, why a bill suddenly
doubled, why the model confidently invented a refund policy - comes down to four ideas: **tokens**, the
**context window**, **sampling temperature** and **hallucination**. Engineers who understand them build cheaper,
more reliable products; engineers who do not blame "the AI" for problems they caused.

## The simple explanation

An LLM is a huge neural network (a *transformer*) trained on a vast amount of text to do one job: **given the
text so far, predict the next token**. To write a paragraph it predicts one token, appends it, and repeats.

**Tokens** are the units the model reads and writes. They are pieces of words produced by a *tokenizer*:
`"unbelievable"` might become `un` + `believ` + `able`. A rough English rule is about 4 characters or 0.75 words
per token; Bangla, code and rare words usually need more tokens per word. Pricing, speed and limits are all
measured in tokens.

The **context window** is the maximum number of tokens the model can handle in one call - *input plus output*.
The model has no memory between calls: a "chat" works because your application re-sends the conversation
history each time. When the history grows past the window, something must be dropped or summarised.

```text
 context window (e.g. 8192 tokens)
 +----------------+------------------------------+-------------------+---------------+
 | system prompt  | conversation history         | retrieved docs    | ANSWER (room  |
 | ~300           | grows every turn             | ~2000             | you reserve)  |
 +----------------+------------------------------+-------------------+---------------+
```

At each step the model outputs a score (a *logit*) for every token in its vocabulary; **softmax** turns these into
probabilities. **Temperature** divides the logits before softmax: below 1 makes the favourite token dominate
(focused, repeatable), above 1 flattens the distribution (varied, riskier). Temperature 0 means "always take the
most likely token" (greedy). **Top-p** (nucleus sampling) keeps only the smallest set of tokens whose
probabilities add up to `p` and samples from those.

**Hallucination** is when the model produces fluent text that is false: an invented citation, a wrong API
parameter, a policy that does not exist. It happens because the model is trained to produce *plausible* text, not
*verified* text; when it lacks the facts it still predicts something that looks right.

## Real-world analogy

An LLM is like a very well-read friend playing a game of "finish my sentence" with a goldfish memory. They have read
millions of books, so their continuations sound excellent. But they only remember what is written on the
whiteboard in front of them (the context window), and the whiteboard has limited space. If you ask about something
not on the whiteboard and not well covered in their reading, they will still confidently finish the sentence -
that is a hallucination. Temperature is how adventurous they feel: at 0 they always say the most obvious ending.

## Code example

```python
import math
import random

def rough_tokens(text):
    # crude estimate: about 4 characters per token for English
    return max(1, round(len(text) / 4))

def softmax(logits, temperature):
    if temperature == 0:                       # greedy: all probability on the best token
        best = logits.index(max(logits))
        return [1.0 if i == best else 0.0 for i in range(len(logits))]
    scaled = [x / temperature for x in logits]
    top = max(scaled)
    exps = [math.exp(x - top) for x in scaled]  # subtract max for numerical stability
    total = sum(exps)
    return [e / total for e in exps]

prompt = "The capital of Bangladesh is"
print("estimated tokens:", rough_tokens(prompt))

vocab = [" Dhaka", " Chattogram", " beautiful", " banana"]
logits = [6.0, 3.5, 3.0, -1.0]
for t in (0, 0.5, 1.0, 1.5):
    probs = softmax(logits, t)
    print(f"T={t}: " + ", ".join(f"{w.strip()}={p:.2f}" for w, p in zip(vocab, probs)))

random.seed(7)
probs = softmax(logits, 1.5)
samples = random.choices(vocab, weights=probs, k=10)
print("10 samples at T=1.5:", [s.strip() for s in samples])
```

## Step-by-step walkthrough

1. `rough_tokens` is a budget estimate only. Real code uses the model's own tokenizer, because counts differ
   between models.
2. `softmax` converts logits into probabilities that sum to 1. Subtracting the maximum first avoids overflow in
   `math.exp` - production code does the same.
3. With `T=0` the function returns a one-hot distribution: the answer is always " Dhaka".
4. At `T=0.5` " Dhaka" is even more dominant than at `T=1.0`; at `T=1.5` the alternatives gain probability.
5. `random.choices` samples ten tokens at `T=1.5`. With seed `7` all ten happen to be " Dhaka", yet the table shows
   that a wrong continuation has about a 25 % chance on each draw - change the seed or raise `k` and you will see
   some. That is why creative writing uses higher temperatures and factual tasks use low ones.
6. Note that even at `T=0` the model is only as right as its highest-scoring token. Low temperature makes answers
   *consistent*, not *true*.

## Another worked example

Your product manager asks why long chats are so expensive. This program counts the tokens of a chat that re-sends
its history, and compares it with keeping only the last 4 turns. The prices are hypothetical.

```python
PRICE_IN, PRICE_OUT = 1.00, 4.00        # hypothetical dollars per million tokens
SYSTEM, PER_QUESTION, PER_ANSWER = 300, 50, 200

def chat_cost(turns, keep=None):
    total_in = total_out = 0
    history = []                        # tokens of each finished turn
    for _ in range(turns):
        kept = history if keep is None else history[-keep:]
        total_in += SYSTEM + sum(kept) + PER_QUESTION
        total_out += PER_ANSWER
        history.append(PER_QUESTION + PER_ANSWER)
    cost = (total_in * PRICE_IN + total_out * PRICE_OUT) / 1_000_000
    return total_in, total_out, cost

for turns in (5, 20, 40):
    for label, keep in (("full history", None), ("last 4 turns", 4)):
        tin, tout, cost = chat_cost(turns, keep)
        print(f"{turns:>2} turns, {label}: in={tin} out={tout} cost=${cost:.4f}")
```

What is new here:

* Input tokens are paid **again on every turn**: the system prompt, the kept history and the new question.
* At 5 turns both strategies cost the same (`in=4250`, `$0.0083`), because nothing has been trimmed yet.
* At 40 turns the full history costs `in=209000` and `$0.2410`, while the last-4-turns version costs `in=51500`
  and `$0.0835`. Eight times more turns cost about 29 times more with the full history.
* Output tokens are identical in both cases. Trimming only saves input, and the price is that the model no longer
  sees the older turns, so real apps add a running summary.

## Common mistakes

* **Counting words instead of tokens.** Limits and prices are in tokens. Always leave room for the answer: if you
  fill 8,000 of 8,192 tokens with input, the reply will be cut off.
* **Sending the entire chat history forever.** Costs grow with every turn and old messages eventually overflow the
  window. Keep the system prompt, the most recent turns and a running summary.
* **Believing temperature 0 removes hallucinations.** It removes randomness, not ignorance. Grounding (RAG),
  permission to answer "I don't know", citations and validation reduce hallucinations.
* **Trusting the model with arithmetic, dates or exact lookups.** Use tools (a calculator, a database query) and
  let the model call them.
* **Assuming the model knows recent events.** Models have a training cut-off date. Anything newer must be supplied
  in the prompt.

## Try it yourself

Three short drills. Run each one and check the result.

1. **Estimate.** Print `rough_tokens("a" * 100)` and `rough_tokens("")`.
   *Expected:* `25` and `1`.
2. **A tie.** Print `softmax([2.0, 2.0], 0.5)`.
   *Expected:* `[0.5, 0.5]`; temperature cannot break a tie.
3. **A very short memory.** In the cost example, run `chat_cost(20, keep=1)` and print the first two values.
   *Expected:* `11750` input tokens and `4000` output tokens.

Before you run a drill, write down your guess; the surprise is where you learn.

## Mini assignment

Write a function `trim_history(messages, budget)` where `messages` is a list of strings (oldest first). Using
`rough_tokens`, keep the **newest** messages whose total stays within `budget` and return them in their original
order. Test it with five messages and budgets of 5, 20 and 1000 tokens. Then write three sentences on what your
chat assistant would lose with each budget and how a running summary could help.

## Summary

* An LLM generates text by repeatedly predicting the next token; tokens are word pieces.
* The context window bounds input plus output; your application must manage history explicitly.
* Temperature reshapes the probability distribution: low for extraction and code, higher for brainstorming.
* Hallucinations come from predicting plausible text without facts; reduce them with grounding, tools,
  citations and evaluation.
* Next: steering the model with well-structured **prompts**.
