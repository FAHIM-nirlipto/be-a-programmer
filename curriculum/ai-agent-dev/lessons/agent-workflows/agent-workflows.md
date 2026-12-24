---
id: agent-workflows
title: "Workflow Patterns: Chain, Route, Parallel, Evaluate"
module: agent-workflows
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [agent-mcp]
objectives:
  - Explain the difference between a workflow and an agent, and say who chooses the next step in each.
  - Build a prompt chain with a gate that stops bad output early.
  - Route a request to a specialised path, with a safe default for unknown labels.
  - Run independent model calls in parallel and combine the results in a fixed order.
  - Write an evaluator loop that always ends and returns the best attempt.
challenges: [agent-workflows-ch-ticket-router, agent-workflows-ch-evaluator-loop]
projects: [agent-support-desk]
quiz:
  - type: choice
    question: In a workflow, who decides which step runs next?
    options:
      - "The model, after reading the result of each tool call"
      - "The user, by confirming every step"
      - "Your code, along paths that you wrote in advance"
      - "The API provider"
    answer: 2
    explanation: A workflow follows predefined code paths. The model fills in the work inside a step, but it does not choose the path freely.
  - type: choice
    question: A router asks a model for a label and the model replies "Billing question!" instead of "billing". What should the code do?
    options:
      - "Use the reply directly as a dictionary key"
      - "Normalise and check it against the known labels, then use a default route if it does not match"
      - "Run every route, join the answers, and let the customer choose the one that looks right to them"
    answer: 1
    explanation: A label from a model is untrusted input. Check it against a fixed list and have a default path, often a person or a general handler.
  - type: output
    question: What does this print?
    code: |
      scores = [6, 8, 7]
      best = 0
      for i, s in enumerate(scores):
          if s > scores[best]:
              best = i
          if s >= 9:
              break
      print(i, best)
    answer: "2 1"
    explanation: No score reaches 9, so the loop runs to the last index (2). The best attempt is the second one, at index 1.
  - type: choice
    question: Three checks take 2, 5 and 3 seconds and do not depend on each other. About how long do they take when they run in parallel?
    options: ["10 seconds", "5 seconds", "3.3 seconds", "2 seconds"]
    answer: 1
    explanation: Parallel work takes about as long as its slowest part. The cost is unchanged, because you still pay for all three calls.
  - type: output
    question: What does this print?
    code: |
      votes = ["spam", None, "ok"]
      for label in ("spam", "ok"):
          if votes.count(label) >= 2:
              print(label)
              break
      else:
          print("ask a person")
    answer: "ask a person"
    explanation: No label has 2 votes, so the loop ends without break and the else part runs.
  - type: choice
    question: A chain has an outline step and then a writing step. Why put a code check between them?
    options:
      - "It makes the writing model faster"
      - "It lets the two steps run at the same time, because the check connects them"
      - "A bad outline stops the chain before you pay for writing from it"
      - "It turns the workflow into an agent"
    answer: 2
    explanation: A gate is cheap code that catches bad output early, so later steps do not build on it.
exercise:
  prompt: >
    The chain below writes a summary from an outline even when the outline is bad. Add a gate: if the outline has fewer
    than 3 points, print `gate failed: 2 points` (with the real count) and do not call `write_summary`.
  language: python
  starter: |
    def make_outline(topic):
        return ["what it is", "why it matters"]     # scripted model reply

    def write_summary(points):
        return "Summary covering " + ", ".join(points)

    points = make_outline("vector search")
    # TODO: check the outline before the next step
    print(write_summary(points))
  expectedOutput: "gate failed: 2 points"
  hint: Compare len(points) with 3 before the call, and put the call in the else branch.
  solution: |
    def make_outline(topic):
        return ["what it is", "why it matters"]     # scripted model reply

    def write_summary(points):
        return "Summary covering " + ", ".join(points)

    points = make_outline("vector search")
    if len(points) < 3:
        print(f"gate failed: {len(points)} points")
    else:
        print(write_summary(points))
---

## Why it matters

You can now build an agent loop. The next skill is knowing when **not** to use it. An agent chooses its own path, so
two runs of the same task can take different steps, cost different amounts and fail in different places. Many business
tasks do not need that freedom. The steps are known: read the ticket, classify it, draft a reply, check the reply.

For those tasks a **workflow** is easier to test, easier to explain and usually cheaper. The AI Engineer track lesson
on agents introduced this choice. Here you learn the four patterns that cover most real workflows, and how to combine
them.

## The simple explanation

In a workflow, your code owns the path and the model does the language work inside each step. In an agent, the model
owns the path.

```text
 CHAIN       input -> [step 1] -> gate -> [step 2] -> output
                                   |
                                   +--> stop, with a reason

 ROUTE       input -> [classify] --+--> billing path
                                   +--> technical path
                                   +--> default path

 PARALLEL    input --+--> [check A] --+
                     +--> [check B] --+--> combine -> output
                     +--> [check C] --+

 EVALUATE    input -> [draft] -> [score] -- good enough --> output
                         ^          |
                         +-feedback-+      (at most N rounds)
```

* **Prompt chaining** splits a job into steps. Each step gets the output of the one before. A **gate** is ordinary code
  between two steps that checks the result and stops the chain if it is bad.
* **Routing** classifies the input, then sends it to a path made for that kind of input. Each path can have its own
  prompt, tools and model.
* **Parallelisation** runs calls at the same time. In *sectioning*, each call does a different part of the job. In
  *voting*, several calls do the same job and you compare the answers.
* **Evaluator loop** has one call write and another call judge. The feedback goes into the next attempt.

A fifth pattern, *orchestrator and workers*, lets a model decide how to split the job. It is the bridge to multi-agent
systems, which is the next module.

## Real-world analogy

Think of a restaurant kitchen. Each dish moves through stations in order: that is a chain, and the cook who sends back a
cold plate is the gate. The host who sends you to the family area or the bar is a router. Three cooks preparing rice,
fish and salad at the same time work in parallel. The head chef who tastes the sauce and says "more salt" is an
evaluator, and she does not taste the same sauce forty times, because the guests are waiting.

## Code example

One support-ticket workflow that uses all four patterns. The functions named `model_...` are scripted; in a real system
each one is a model call.

```python
from concurrent.futures import ThreadPoolExecutor

# --- scripted model calls -------------------------------------------------
def model_classify(ticket):
    if "refund" in ticket or "charged" in ticket:
        return " Billing "
    return "something else"

def model_draft(ticket, feedback):
    if feedback is None:
        return "We will look at it."
    return "Sorry about the double charge. We will check it and reply in 1 working day."

def model_check_tone(text):
    return "ok" if "sorry" in text.lower() else "add an apology"

def model_check_deadline(text):
    return "ok" if "day" in text else "say when we will reply"

# --- the workflow: plain code owns the path -------------------------------
ROUTES = {"billing": "billing queue", "technical": "technical queue"}

def route(ticket):
    label = model_classify(ticket).strip().lower()
    return ROUTES.get(label, "general queue")

def evaluate(text):
    checks = [model_check_tone, model_check_deadline]
    with ThreadPoolExecutor(max_workers=2) as pool:
        replies = list(pool.map(lambda check: check(text), checks))   # keeps input order
    return [r for r in replies if r != "ok"]

def write_reply(ticket, max_rounds=3):
    best, best_problems, feedback = None, None, None
    for round_no in range(1, max_rounds + 1):
        draft = model_draft(ticket, feedback)
        problems = evaluate(draft)
        print(f"  round {round_no}: {len(problems)} problem(s) {problems}")
        if best is None or len(problems) < len(best_problems):
            best, best_problems = draft, problems
        if not problems:
            return best, "accepted"
        feedback = problems
    return best, "round limit"

def handle(ticket):
    if len(ticket.strip()) < 10:                                      # gate
        return "stopped: ticket is too short to understand"
    queue = route(ticket)
    reply, reason = write_reply(ticket)
    return f"{queue} | {reason} | {reply}"

for ticket in ["help", "I was charged twice for one order"]:
    print("ticket:", ticket)
    print(" ", handle(ticket))
```

## Step-by-step walkthrough

1. `handle` is the whole path. You can read it from top to bottom and know every step that can happen.
2. The first `if` is a **gate**. The ticket "help" stops there, before any model call is paid for.
3. `route` cleans the label with `strip().lower()` and looks it up in `ROUTES`. An unknown label goes to
   `general queue`. The model can choose only between paths that you wrote.
4. `evaluate` runs two independent checks in parallel. `pool.map` returns results in the order of the inputs, not in
   the order they finish, so the feedback is the same every time.
5. `write_reply` is the **evaluator loop**. The first draft has two problems, and they become the feedback. The second
   draft has none, so the loop returns `accepted`.
6. The loop has a round limit and remembers the best attempt. If no draft is perfect, you still return the best one,
   with an honest reason.

### Choosing a pattern

| If this is true | Start with |
|---|---|
| One good prompt already gives good results | one model call |
| The steps are always the same | chain, with gates |
| Inputs fall into clear groups that need different handling | route |
| Parts do not depend on each other, or you want several opinions | parallel |
| You can say clearly what "good" means, and feedback helps | evaluator loop |
| You cannot list the steps before you start | agent |

Read the table from the top and stop at the first line that fits. More structure means more calls, more delay and more
places to fail, so each added step must earn its place in a measurement.

## Another worked example

A shop wants to hide spam reviews. One model answer is too easy to get wrong, so three calls judge the same review and
code counts the votes. This is the *voting* form of parallelisation, and one of the calls can fail.

```python
from concurrent.futures import ThreadPoolExecutor

# Scripted voters. A real system sends the same question to a model three times.
def voter_a(review):
    return "spam" if "http" in review else "ok"

def voter_b(review):
    return "spam" if "free" in review.lower() else "ok"

def voter_c(review):
    if len(review) > 45:
        raise TimeoutError("no reply")
    return "spam" if "!!!" in review else "ok"

def safe_vote(voter, review):
    try:
        return voter(review)
    except TimeoutError:
        return None                               # a missing vote, not an "ok"

def moderate(review, needed=2):
    voters = [voter_a, voter_b, voter_c]
    with ThreadPoolExecutor(max_workers=3) as pool:
        votes = list(pool.map(lambda v: safe_vote(v, review), voters))
    for label in ("spam", "ok"):
        if votes.count(label) >= needed:
            return label, votes
    return "ask a person", votes

for review in ["Good rice cooker, works well.",
               "FREE phone!!! click http://win.example",
               "Free delivery was nice, the box arrived on time."]:
    print(moderate(review))
```

What is new here:

* All three calls do the **same** job. In the first example, each parallel check did a different job.
* A failed call becomes `None`. It is not counted as `ok`, so a timeout can never approve a review.
* Code decides with a fixed rule: at least 2 equal votes. If no label has them, a person decides.
* The output is `('ok', ['ok', 'ok', 'ok'])`, then `('spam', ['spam', 'spam', 'spam'])`, then
  `('ask a person', ['ok', 'spam', None])`.

## Common mistakes

* **Starting with an autonomous agent.** If you can draw the steps on paper, write them in code first.
* **Trusting the router's label.** `ROUTES[label]` raises `KeyError` on the first surprising reply. Use a default.
* **An evaluator with no rule.** "Is this good?" gives random scores. Ask about specific points, and use plain code for
  anything code can check, such as length or a missing order number.
* **Returning the last draft instead of the best.** A later attempt can be worse. Keep the best one so far.
* **Running dependent steps in parallel.** If step B needs the result of step A, they are a chain.
* **Forgetting partial failure.** When one of three parallel calls fails, decide in advance: retry it, continue without
  it, or stop.

## Try it yourself

Change the two examples above and check each result.

1. In `handle`, call it with the ticket `"The app shows an error on login"`. *Expected:* the result starts with
   `general queue | accepted`.
2. In `moderate`, pass `needed=3` for all three reviews. *Expected:* the first two results keep their labels, and the
   third is still `ask a person`.
3. Add a second gate to `handle`: a ticket longer than 500 characters returns `stopped: ticket is too long` before any
   model call. Test it with `"refund " * 100`. *Expected:* that message, and no `round` lines.

Before you run a change, say which path you expect the input to take.

## Mini assignment

Add a `technical` path to the example. Extend `model_classify` so that a ticket containing "error" returns `technical`.
Then add a third parallel check that uses only plain code: the reply must be shorter than 200 characters. Finally, make
`model_draft` always return the first text, and confirm that the workflow stops after three rounds with the reason
`round limit`.

## Summary

* In a workflow your code chooses the path; in an agent the model does.
* Chain for fixed steps, route for different kinds of input, parallel for independent work, evaluate for quality.
* Put cheap code gates between steps so that bad output stops early.
* Treat router labels as untrusted input and always have a default path.
* Every loop needs a limit, a stop reason and the best result so far.
