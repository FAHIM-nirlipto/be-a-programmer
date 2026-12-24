---
id: agent-intro
title: What Is an AI Agent?
module: agent-intro
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: []
objectives:
  - Tell a chatbot, a workflow and an agent apart by asking who decides the next step.
  - Explain what you gain and what you lose when the model controls the steps.
  - Choose the simplest design that solves a problem.
  - Name four conditions a task should meet before you build an agent for it.
challenges: [agent-intro-ch-choose-design, agent-intro-ch-spot-the-agent]
projects: [agent-research-assistant]
quiz:
  - type: choice
    question: Which question separates a workflow from an agent most clearly?
    options:
      - "How large is the model?"
      - "Does the program call any tools or outside services?"
      - "Who chooses the next step - your code or the model?"
      - "Is there a chat window?"
    answer: 2
    explanation: Both designs can use tools and big models. In a workflow your code fixes the order of steps. In an agent the model chooses the next step after it sees the last result.
  - type: choice
    question: A program translates a product description into three languages, always in the same way, then saves the three files. What fits best?
    options:
      - "A workflow with three model calls and one save step"
      - "An agent with translate, save and search tools, because several files are involved"
      - "Plain code without a model"
      - "A chatbot that asks the user what to do next"
    answer: 0
    explanation: The steps are known before the program starts. Only the translation needs a language model, so your code can control everything else.
  - type: output
    question: The next question depends on the last answer. What does this small program print?
    code: |
      facts = {"order 17": "courier RedBox", "courier RedBox": "delayed one day"}
      topic, steps = "order 17", 0
      while topic in facts:
          topic = facts[topic]
          steps += 1
      print(steps, topic)
    answer: |
      2 delayed one day
    explanation: Each lookup result becomes the next lookup. The number of steps comes from the data, not from the code, and that is the situation where agents are useful.
  - type: choice
    question: Your agent works, but a fixed workflow gives the same quality on your test tasks. What should you ship?
    options:
      - "The agent, because it can handle tasks you have not thought of"
      - "Both, chosen at random for each user"
      - "The agent, with a larger model"
      - "The workflow"
    answer: 3
    explanation: With equal quality, the simpler design wins. It costs less to run, its behaviour is easier to predict, and it is easier to test.
  - type: output
    question: The code limits how many steps the scripted agent may take. What does this program print?
    code: |
      plan = ["search", "read", "read", "finish"]
      max_steps = 3
      result = "stopped"
      for action in plan[:max_steps]:
          if action == "finish":
              result = "done"
              break
          print(action)
      print(result)
    answer: |
      search
      read
      read
      stopped
    explanation: The finish action is the fourth one, but only three steps are allowed. The loop ends because of the limit, and the result stays "stopped".
  - type: choice
    question: A support tool lets the model decide which help article to read, but refunds are made only by fixed code after a person approves. How would you describe this design?
    options:
      - "Not an agent at all, because one step is fixed"
      - "A chatbot, because a person is involved"
      - "Freedom only where it is needed, with the dangerous step kept under control"
      - "An unsafe design, because the model must control every step or none"
    answer: 2
    explanation: Autonomy is not all or nothing. The model can choose in the harmless part, while code and a person control the step that is hard to repair.
exercise:
  prompt: >
    `next_action` is a scripted model that chooses a step from the last observation. The program runs only one step, so it stops too early.
    Turn the single step into a loop that ends when the model returns `("finish", answer)`, and then print `answer: ...`.
  language: python
  starter: |
    def next_action(observation):
        script = {
            "start": ("find_order", "17"),
            "order 17 is with RedBox": ("ask_courier", "RedBox"),
            "RedBox: arrives Friday": ("finish", "Your order arrives on Friday."),
        }
        return script[observation]

    def run_tool(name, value):
        if name == "find_order":
            return f"order {value} is with RedBox"
        return f"{value}: arrives Friday"

    observation = "start"
    name, value = next_action(observation)
    print("step:", name, value)
    observation = run_tool(name, value)
  expectedOutput: |
    step: find_order 17
    step: ask_courier RedBox
    answer: Your order arrives on Friday.
  hint: "Put the last three lines inside a loop. Check for the name finish before you run a tool, print the answer and leave the loop."
  solution: |
    def next_action(observation):
        script = {
            "start": ("find_order", "17"),
            "order 17 is with RedBox": ("ask_courier", "RedBox"),
            "RedBox: arrives Friday": ("finish", "Your order arrives on Friday."),
        }
        return script[observation]

    def run_tool(name, value):
        if name == "find_order":
            return f"order {value} is with RedBox"
        return f"{value}: arrives Friday"

    observation = "start"
    for _ in range(10):
        name, value = next_action(observation)
        if name == "finish":
            print("answer:", value)
            break
        print("step:", name, value)
        observation = run_tool(name, value)
---

## Why it matters

The word "agent" is used for almost everything: a chat window, a script with one model call, a robot that writes
code all night. If a team does not agree on the meaning, it builds the wrong thing. The usual mistake is to build an
agent where thirty lines of ordinary code would do the job better.

This lesson gives you a definition you can use in a design meeting, and a way to choose. The later lessons in this
track teach how to build each part. This one is about deciding *whether* to build it.

## The simple explanation

Ask one question about any program that uses a language model: **who chooses the next step?**

* **Single call or chatbot.** The program sends text and shows the reply. There is no next step inside the program.
  In a chat, the *person* chooses what happens next.
* **Workflow.** Your *code* chooses. There may be ten model calls, but the order, the branches and the end are written
  in the program.
* **Agent.** The *model* chooses. Your code offers a set of tools, runs the one the model asks for, and shows the
  result to the model, which then chooses again. It ends when the model says it is done or when one of your limits
  stops it.

```text
 CHATBOT                WORKFLOW                      AGENT

 user -> model -> user  input                         goal
                          |                             |
                        [model: extract]              [model: choose] <------+
                          |                             |        |           |
                        [code: validate]              done     tool call     |
                          |                             |        |           |
                        [model: write reply]          answer   [code: run] --+
                          |                                    result goes back
                        output

 the person decides     your code decides             the model decides
```

An agent is therefore a trade. You **gain** flexibility: the program can handle a case where you could not write the
steps in advance. You **pay** with more model calls, more waiting time, and behaviour that can differ between runs.
You also take on a new job, which is to limit what can go wrong.

The designs mix well. A workflow may contain one step that is a small agent. An agent may have a tool that starts a
workflow. Most reliable products are mostly workflow, with freedom only in the places that need it.

### Four checks before you build an agent

1. **The steps are open.** You cannot draw the flowchart, because the second step depends on what the first one finds.
2. **The result is worth it.** A task that takes a person an hour can justify many model calls. Sorting an email into a
   folder cannot.
3. **Mistakes can be noticed.** A test, a check or a reviewer can say that the result is wrong.
4. **Mistakes can be repaired.** A bad draft can be deleted. A wrong bank transfer may be gone.

If one answer is "no", use a simpler design or put a person in front of the dangerous step.

## Real-world analogy

Think of three ways to get dinner.

A **recipe** is a workflow. Every step is written down, and a new cook gets nearly the same dish every time. A **waiter
who answers questions** is a chatbot. He tells you about the menu, and you decide.

A **cook with an open kitchen** is an agent. You say "something warm, no nuts, for four people". The cook opens the
fridge, sees what is there, tastes, and adjusts. That is wonderful when nobody knows what is in the fridge. It is a
waste when you only want toast, and you still need rules: this budget, no nuts, and ask before you use the good knife.

## Code example

Here is one support question solved by a workflow and by an agent. The model is a scripted function, so the program
runs offline and gives the same result every time.

```python
ORDERS = {"17": {"status": "with courier", "courier": "RedBox"}, "18": {"status": "delivered"}}
COURIERS = {"RedBox": "delayed, arrives Friday"}

# --- Workflow: the code fixes the steps -------------------------------------
def workflow(order_id):
    order = ORDERS[order_id]                      # step 1, always
    return f"Order {order_id} is {order['status']}."   # step 2, always

# --- Agent: the (scripted) model chooses the next step from what it has seen --
def model(seen):
    if "order" not in seen:
        return ("get_order", None)
    courier = seen["order"].get("courier")
    if courier and "courier" not in seen:
        return ("ask_courier", courier)           # only needed for some orders
    extra = f" The courier says: {seen['courier']}." if "courier" in seen else ""
    return ("finish", f"It is {seen['order']['status']}.{extra}")

def agent(order_id, max_steps=5):
    seen = {}
    for step in range(1, max_steps + 1):
        action, value = model(seen)
        if action == "finish":
            return value, step
        if action == "get_order":
            seen["order"] = ORDERS[order_id]
        elif action == "ask_courier":
            seen["courier"] = COURIERS[value]
    return "stopped: too many steps", max_steps

for order_id in ("17", "18"):
    print("workflow:", workflow(order_id))
    answer, calls = agent(order_id)
    print(f"agent   : {answer} ({calls} model calls)")
```

## Step-by-step walkthrough

1. `workflow` has two steps for every order. It is short, and you can test it with one assertion. For order 17 its
   answer is true but not very helpful, because nobody wrote a step that asks the courier.
2. `model` receives `seen`, which holds everything found so far, and returns the next action. A real model would read
   the same information as text.
3. `agent` does not know the order of the steps. It runs whatever the model asks for, stores the result in `seen` and
   asks again.
4. For order 17 the model calls one more tool, because the order has a courier. For order 18 it finishes earlier. The
   path depends on the data.
5. `max_steps` is there from the first version. The model chooses the steps, but your code keeps the right to stop.

Now look at the cost. The workflow needed no model at all here. The agent needed two or three calls. And if every order
had a courier, you could add one `if` to the workflow and get the same answer without an agent. That is the most common
result of an honest comparison.

## Another worked example

A team wants help with incoming emails. Before anyone builds anything, they describe each task with the four checks and
let a small program suggest the design. Writing the rule down this way also shows that the decision needs no model.

```python
tasks = [
    {"name": "file an email", "open": False, "worth": False, "noticeable": True, "repairable": True},
    {"name": "find why a build fails", "open": True, "worth": True, "noticeable": True, "repairable": True},
    {"name": "send refunds", "open": True, "worth": True, "noticeable": False, "repairable": False},
]

def suggest(task):
    if not task["open"]:
        return "workflow or plain code"
    failed = [c for c in ("worth", "noticeable", "repairable") if not task[c]]
    if not failed:
        return "agent"
    if "worth" in failed:
        return "simpler design"
    return "agent with a person before the risky step (weak: " + ", ".join(failed) + ")"

for task in tasks:
    print(f"{task['name']}: {suggest(task)}")
```

What is new here:

* The checks are not equal. If the steps are not open, the other three do not matter, so the function returns early.
* A task that fails "noticeable" or "repairable" is not simply rejected. It gets a person in front of the dangerous step.
* The function reports *which* check failed, so the team knows what to improve.
* The output is `file an email: workflow or plain code`, then `find why a build fails: agent`, then
  `send refunds: agent with a person before the risky step (weak: noticeable, repairable)`.

## Common mistakes

* **Calling every model feature an agent.** The label hides the real question, which is who controls the steps.
* **Starting with the agent.** Build the single call or the workflow first. It gives you a baseline, and often it is
  enough.
* **Using an agent to avoid understanding the task.** If you cannot say what a good result looks like, an agent will
  not discover it for you. You will not notice when it fails.
* **Thinking that autonomy is all or nothing.** You can let the model choose which document to read, and keep payment
  steps in fixed code.
* **Forgetting the user's waiting time.** Several model calls one after another are slow. A workflow can often run its
  calls at the same time.

## Try it yourself

Three short drills. Do them in order.

1. **Who chooses?** Label each as chatbot, workflow or agent: (a) a page where you paste text and get a summary,
   (b) a nightly job that classifies tickets and then emails a report, (c) a tool that reads a failing test and decides
   which files to open next. *Expected:* (a) single call or chatbot, (b) workflow, (c) agent.
2. **Change the data.** In the first code example, add order `"19"` with status `"packed"` and no courier, and include
   it in the last loop. *Expected:* the agent answers `It is packed.` in 2 model calls.
3. **Remove the need for the agent.** Add one `if` to `workflow` so that it asks the courier when the order has one.
   *Expected:* for order 17 the workflow now says that the order is with the courier and also that it is delayed and
   arrives Friday.

When a design discussion gets stuck, draw the flowchart on paper; the place where you cannot draw it tells you the most.

## Mini assignment

Choose three tasks from your own work or studies. For each one, write a single line for every one of the four checks:
open steps, worth it, noticeable mistakes, repairable mistakes. Then choose a design: plain code, single call, workflow
or agent. For the task that is closest to being an agent, draw the workflow version anyway and mark the exact place
where the drawing stops working. That place is the only part that needs an agent.

## Summary

* The useful question is who chooses the next step: the person, your code, or the model.
* Agents handle work whose steps cannot be written in advance. They cost more calls, more time and some
  predictability.
* Before you build one, check that the steps are open, the result is worth it, and mistakes can be noticed and repaired.
* Start with the simplest design and keep freedom only where it is needed. The *AI Agents* lesson of the AI Engineer
  track shows the basic loop; the rest of this track turns that loop into a dependable product.
