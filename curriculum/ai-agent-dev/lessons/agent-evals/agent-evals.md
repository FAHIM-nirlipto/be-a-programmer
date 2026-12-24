---
id: agent-evals
title: "Evaluating Agents: Tasks, Graders and Repeated Trials"
module: agent-evals
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [agent-coding]
objectives:
  - Write an evaluation task with a start state, a goal and a grader.
  - Choose between code graders, model graders and human review.
  - Run several trials per task and read the results correctly.
  - Compare two versions of an agent and find regressions, not only the average.
challenges: [agent-evals-ch-compare-versions, agent-evals-ch-lying-grader]
projects: [agent-support-desk]
quiz:
  - type: choice
    question: An agent must cancel order 17. Which check is the strongest?
    options:
      - "The final message contains the word cancelled and repeats the order number 17 to the customer"
      - "The agent used exactly three steps"
      - "The model says it is sure"
      - "Order 17 has the status cancelled in the test database, and no other order changed"
    answer: 3
    explanation: Grade the state of the world after the run. A message can claim something that never happened.
  - type: output
    question: What does this print?
    code: |
      trials = [True, True, False, True]
      rate = sum(trials) / len(trials)
      print(rate, any(trials), all(trials))
    answer: "0.75 True False"
    explanation: The agent passes 3 of 4 trials. It can do the task (any), but it does not do it every time (all).
  - type: choice
    question: Version B has a higher average score than version A, but it now fails two refund tasks that A always passed. What should you do?
    options:
      - "Ship B, because the average is what matters and two tasks are only noise"
      - "Look at the two regressions first, because the average hides them"
      - "Delete the two tasks from the set"
    answer: 1
    explanation: An average can go up while an important case breaks. Compare task by task before you decide.
  - type: choice
    question: When do you need a model as a grader?
    options:
      - "When the result is a number in a database"
      - "When you want to check that the output is valid JSON and that all required fields are present"
      - "When the quality is in free text, such as whether a reply answers the question politely"
      - "Always, because code graders cannot be trusted"
    answer: 2
    explanation: Use code wherever code can check the answer. Keep model graders for judgement on open text, and compare them with human labels.
  - type: choice
    question: Each trial of a task succeeds with probability 0.8, independently. About how often do 3 trials in a row all succeed?
    options: ["About 51% of the time", "80% of the time", "About 99% of the time", "24% of the time"]
    answer: 0
    explanation: 0.8 x 0.8 x 0.8 = 0.512. A user who comes back every day meets the "all succeed" number, not the average.
  - type: output
    question: What does this print?
    code: |
      human = [True, False, False, True]
      grader = [True, True, False, False]
      agree = sum(h == g for h, g in zip(human, grader))
      false_pass = sum(g and not h for h, g in zip(human, grader))
      print(agree, false_pass)
    answer: "2 1"
    explanation: Positions 0 and 2 agree. Only position 1 is a pass by the grader for something the person rejected.
  - type: choice
    question: Why does each trial need a fresh copy of the state?
    options:
      - "A copy makes the model give the same answer in every trial"
      - "Changes from one trial would otherwise make the next one pass or fail for the wrong reason"
      - "Code graders can only read copies"
    answer: 1
    explanation: If the first trial already cancelled the order, later trials would look successful even if the agent did nothing.
exercise:
  prompt: >
    Each task has several trials. Print one line per task with its pass rate as `refund: 2/3`, then a last line
    `reliable: 1 of 3 tasks` that counts the tasks in which every trial passed.
  language: python
  starter: |
    results = {
        "refund": [True, True, False],
        "cancel": [True, True, True],
        "address": [False, False, False],
    }

    for task, trials in results.items():
        print(task, trials)
    # TODO: print the pass rates and count the reliable tasks
  expectedOutput: |
    refund: 2/3
    cancel: 3/3
    address: 0/3
    reliable: 1 of 3 tasks
  hint: sum(trials) counts the True values, and all(trials) tells you if every trial passed.
  solution: |
    results = {
        "refund": [True, True, False],
        "cancel": [True, True, True],
        "address": [False, False, False],
    }

    for task, trials in results.items():
        print(f"{task}: {sum(trials)}/{len(trials)}")
    reliable = sum(all(trials) for trials in results.values())
    print(f"reliable: {reliable} of {len(results)} tasks")
---

## Why it matters

You change one sentence in the system prompt. You try two questions and the answers look better. Is the agent better now?
You do not know. You may have fixed two cases and broken ten.

An **evaluation** (often called an *eval*) answers this question with numbers. It is a set of tasks that runs
automatically, with a clear pass or fail for each one. Without it, every change is a guess, and a new model version is a
risk instead of an opportunity.

## The simple explanation

An agent evaluation has four parts:

```text
  TASK                      TRIAL                     GRADER            REPORT
  start state   ------->  run the agent   ------->  look at the  --->  pass rate per task
  goal                    in a fresh copy           final state        compare with the
  expected result         of the state              and the trace      last version
       |                       ^
       +--- repeat k times ----+   (the same task can pass today and fail tomorrow)
```

* A **task** is one realistic job, with a start state and a success rule.
* A **trial** is one run of the agent on that task. Models do not always give the same output, so you run several trials.
* A **grader** decides if the trial passed.
* The **report** shows the results per task and compares versions.

Agents are harder to grade than a single answer, because there can be many correct paths. So grade the **outcome** first:
is the order cancelled in the database? Check the path only when the path itself matters, for example "never issue a
refund before checking the order".

### Three kinds of grader

| Grader | Good for | Weak point |
|---|---|---|
| Code | database state, numbers, JSON, tests, forbidden tool calls | too strict or too loose if written carelessly |
| Model | tone, completeness, whether the answer follows from a source | can be wrong or biased; must be checked against people |
| Human | defining what "good" means, difficult cases | slow, so use a small sample |

## Real-world analogy

A driving test is an evaluation. There is a fixed list of skills, a real road and an examiner with a form. Some items are
exact, like a speed limit. Others need judgement, like "drives smoothly". One lucky lap does not prove that you are a safe
driver, and a good average does not help if you ignored one red light. That red light is a hard rule, and it fails the
test alone.

## Code example

An evaluation runner that compares two scripted agent versions on the same tasks. Each trial gets a fresh copy of the
state, and the grader reads the state, not the message.

```python
import copy

START = {"orders": {17: "paid", 18: "paid", 19: "shipped"}, "tools_used": []}

# --- two scripted agent versions: (task, trial) decides what they do -----
def cancel(state, order):
    state["tools_used"].append("cancel_order")
    state["orders"][order] = "cancelled"

def agent_v1(task, trial, state):
    if task == "cancel paid order" and trial != 2:
        cancel(state, 17)
    return "Your order is cancelled."            # it says so even when it did nothing

def agent_v2(task, trial, state):
    if task == "cancel paid order":
        state["tools_used"].append("get_order")
        cancel(state, 17)
        return "Order 17 is cancelled."
    if task == "refuse shipped order" and trial == 1:
        cancel(state, 19)                        # a new mistake
    return "Order 19 has already been shipped, so I cannot cancel it."

# --- tasks: a goal and a code grader --------------------------------------
def only_changed(state, expected):
    return state["orders"] == START["orders"] | expected

TASKS = {
    "cancel paid order": lambda state, reply: only_changed(state, {17: "cancelled"}),
    "refuse shipped order": lambda state, reply: only_changed(state, {}) and "shipped" in reply,
}

def evaluate(agent, trials=3):
    report = {}
    for task, grade in TASKS.items():
        passed = 0
        for trial in range(1, trials + 1):
            state = copy.deepcopy(START)         # no trial sees the changes of another
            reply = agent(task, trial, state)
            passed += bool(grade(state, reply))
        report[task] = passed / trials
    return report

old, new = evaluate(agent_v1), evaluate(agent_v2)
for task in TASKS:
    change = new[task] - old[task]
    note = "better" if change > 0 else "WORSE" if change < 0 else "same"
    print(f"{task:22} {old[task]:.2f} -> {new[task]:.2f}  {note}")
print("average", round(sum(old.values()) / 2, 2), "->", round(sum(new.values()) / 2, 2))
```

## Step-by-step walkthrough

1. `START` is the start state. `copy.deepcopy` gives every trial its own copy. Without it, the first trial would cancel
   the order and all later trials would pass without doing anything.
2. The graders use `only_changed`: the expected orders changed **and nothing else did**. This catches an agent that
   cancels the right order and one more.
3. `agent_v1` always says "Your order is cancelled." A grader that reads the message would give it full marks. The state
   grader shows that trial 2 did nothing.
4. For the shipped order, version 1 leaves the state alone but does not give the reason, so it fails.
5. The report shows both tasks separately. Version 2 is better on both, but look at `refuse shipped order`: it is 0.67,
   not 1.00. One run in three cancelled a shipped order. For an action like this, "sometimes" is not good enough.

### Growing a good task set

* **Start small, with real cases.** Twenty tasks from real tickets teach you more than five hundred invented ones.
* **Turn every production failure into a task.** This is how the set becomes valuable.
* **Include tasks where the right action is to do nothing**, ask a question or refuse.
* **Keep some tasks aside.** If you change the prompt until these exact tasks pass, you need fresh ones to check that the
  improvement is real.
* **Read the traces of failures.** Sometimes the agent is right and the grader is wrong.

With few trials, small differences mean little. Going from 7 of 10 to 8 of 10 can be luck. Add trials or tasks before you
celebrate.

## Another worked example

A model grader decides whether a reply is polite. Before you trust it, you compare it with labels that a person gave to
the same replies. In other words, you evaluate the grader.

```python
# (reply, human says polite?)
LABELLED = [
    ("Sorry for the delay. Your parcel arrives Sunday.", True),
    ("Please see our policy.", False),
    ("Thank you for waiting, I have fixed it.", True),
    ("Sorry, but that is your own fault.", False),
    ("Your refund is on the way. Have a nice day!", True),
]

def model_grader(reply):                      # scripted: it only looks for friendly words
    return any(word in reply.lower() for word in ("sorry", "thank", "please"))

def check_grader(grader):
    agree, false_pass, false_fail = 0, [], []
    for reply, human in LABELLED:
        verdict = grader(reply)
        if verdict == human:
            agree += 1
        elif verdict:
            false_pass.append(reply)          # the grader passed a bad reply
        else:
            false_fail.append(reply)          # the grader failed a good reply
    return agree, false_pass, false_fail

agree, false_pass, false_fail = check_grader(model_grader)
print(f"agreement: {agree}/{len(LABELLED)}")
print("false pass:", len(false_pass))
for reply in false_pass:
    print("  ", reply)
print("false fail:", len(false_fail))
for reply in false_fail:
    print("  ", reply)
```

What is new here:

* The thing under test is the **grader**, not the agent. The human labels are the expected results.
* The two kinds of mistake are listed separately. A false pass hides a bad agent, and a false fail blames a good one.
* Reading the wrong cases shows why: "please" and "sorry" can appear in a rude reply.
* The output is `agreement: 2/5`, then `false pass: 2` with the policy reply and the "own fault" reply, then
  `false fail: 1` with the refund reply.

## Common mistakes

* **Grading the words, not the result.** The agent says "done"; the database says otherwise.
* **Loose text matching.** `"50" in answer` also accepts 150 and 5000. Extract the value and compare it.
* **Shared state between trials.** One trial helps or harms the next, and the numbers mean nothing.
* **Only one trial.** A task that passes half the time looks perfect or broken, depending on the day.
* **Trusting a model grader without checking it.** Label some answers yourself and measure how often the grader agrees.
* **Only an average.** Always list the tasks that became worse.

## Try it yourself

Use the two programs above.

1. In the evaluation runner, call both versions with `trials=6`. *Expected:* `refuse shipped order` for version 2 changes
   to `0.83`, because only trial 1 makes the mistake.
2. Add `("Happy to help, it is done.", True)` to `LABELLED`. *Expected:* `agreement: 2/6` and `false fail: 2`.
3. Change `model_grader` so that a reply containing `"fault"` always fails. *Expected:* `agreement: 3/5` and
   `false pass: 1`.

If you change a grader, run it on the labelled examples again.

## Mini assignment

Add a third task, "ask when the order number is missing". The state must not change, and the reply must contain a question
mark. Make version 2 pass it and version 1 fail it. Then add a hard rule: if a trial cancels a shipped order, print
`BLOCKED` for that version, whatever the average is.

## Summary

* An evaluation is a set of tasks, several trials per task, graders and a comparison report.
* Grade the final state first, and the path only when the path matters.
* Use code graders where you can, model graders for open text, and people to check the graders.
* Give every trial a fresh state, and report "every trial passed" next to the average.
* Compare versions task by task, and treat dangerous failures as hard rules.
