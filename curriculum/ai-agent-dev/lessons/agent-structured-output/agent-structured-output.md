---
id: agent-structured-output
title: Instructions and Structured Output
module: agent-structured-output
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [agent-llm-api]
objectives:
  - Write a system prompt with a role, a goal, rules with reasons, and an output format.
  - Describe the reply you need as a schema and validate it in code.
  - Send useful validation errors back to the model and stop after a fixed number of attempts.
  - Explain which problems schema enforcement by the API solves, and which it does not.
challenges: [agent-structured-output-ch-retry-loop, agent-structured-output-ch-predict-checks]
projects: [agent-research-assistant]
quiz:
  - type: choice
    question: Which rule is the most useful one in a system prompt?
    options:
      - "Be extremely careful and never make mistakes."
      - "IMPORTANT!!! Follow every rule at all times and never make a mistake, because mistakes are very expensive for the company!!!"
      - "Set priority 5 only when the customer cannot use the product at all, because priority 5 wakes the engineer on duty."
      - "You are the best support expert in the world."
    answer: 2
    explanation: It names a situation that can be checked, says what to do, and gives the reason. The reason helps the model with cases that the rule does not mention.
  - type: output
    question: What does this print?
    code: |
      import json
      reply = '{"category": "billing", "priority": "3"}'
      data = json.loads(reply)
      print(type(data["priority"]).__name__, data["priority"] == 3)
    answer: |
      str False
    explanation: The JSON is valid, but the value is a string. Code that compares it with a number gets False without any error, which is why types must be checked.
  - type: choice
    question: Validation fails. What should the next message to the model contain?
    options:
      - "The same request again, without any change"
      - "Only the word invalid"
      - "The complete Python traceback of your validator, with all file names"
      - "Which field is wrong, what was found and what is allowed"
    answer: 3
    explanation: The model can only correct what it can see. A precise error is usually repaired in one more attempt.
  - type: choice
    question: Your provider enforces your JSON Schema. Which check do you still need?
    options:
      - "That the order number in the reply really exists"
      - "None, the output is guaranteed to be right"
      - "That the reply has the fields the schema requires, on every successful reply"
      - "That the brackets are closed"
    answer: 0
    explanation: A schema controls the shape of the reply. It cannot know whether a value is true. You also still check the stop reason, because a reply can be cut off or refused.
  - type: output
    question: The gate looks for the first opening and the last closing brace. What does this print?
    code: |
      text = 'Sure! {"priority": 4} Anything else?'
      start, end = text.find("{"), text.rfind("}")
      print(text[start:end + 1])
    answer: |
      {"priority": 4}
    explanation: find gives the position of the first {, rfind the position of the last }. The slice needs end + 1 to include the closing brace, so the polite text on both sides is dropped.
  - type: choice
    question: A ticket mentions no order number. Which schema design makes an invented number least likely?
    options:
      - "Make order_id a required string and write nothing about missing values"
      - "Allow null for order_id and say in the instructions when to use it"
      - "Remove the meaning check, so that no error is shown"
      - "Ask the model to be very careful with numbers"
    answer: 1
    explanation: If the model must fill a string field, it will put something there. An allowed way to say "there is none" removes the pressure to guess.
exercise:
  prompt: >
    Complete `errors_in(data)`. It must return a list of messages. Add `priority must be a whole number from 1 to 5` when `priority` is missing, is not an `int`, is a `bool`, or is outside the range.
    Leave the category check as it is.
  language: python
  starter: |
    def errors_in(data):
        errors = []
        if data.get("category") not in ("billing", "bug", "other"):
            errors.append("category must be one of billing, bug, other")
        # TODO: check priority
        return errors

    for reply in ({"category": "bug", "priority": 2}, {"category": "bug", "priority": True}, {"category": "sales", "priority": 9}, {"category": "other"}):
        print(errors_in(reply) or "ok")
  expectedOutput: |
    ok
    ['priority must be a whole number from 1 to 5']
    ['category must be one of billing, bug, other', 'priority must be a whole number from 1 to 5']
    ['priority must be a whole number from 1 to 5']
  hint: "True is an instance of int in Python, so test isinstance(p, bool) separately. Compare the range last."
  solution: |
    def errors_in(data):
        errors = []
        if data.get("category") not in ("billing", "bug", "other"):
            errors.append("category must be one of billing, bug, other")
        p = data.get("priority")
        if not isinstance(p, int) or isinstance(p, bool) or not 1 <= p <= 5:
            errors.append("priority must be a whole number from 1 to 5")
        return errors

    for reply in ({"category": "bug", "priority": 2}, {"category": "bug", "priority": True}, {"category": "sales", "priority": 9}, {"category": "other"}):
        print(errors_in(reply) or "ok")
---

## Why it matters

A person can read "This looks like a billing problem, quite urgent". Your program cannot. It needs
`{"category": "billing", "priority": 4}`, every time, with exactly these names. An agent makes this harder, because the
output of one step is the input of the next. One reply with an unexpected shape at step three can spoil steps four to
ten.

Two skills make replies dependable: instructions that leave little room for guessing, and code that never trusts a
reply before checking it.

## The simple explanation

**Instructions.** The system prompt is the briefing you would give to a capable new colleague who knows nothing about
your company. A useful order is:

1. **Role and goal** - what this program is for and who reads the result.
2. **Facts** the model cannot know: your categories, your limits, what "urgent" means here.
3. **Rules with reasons.** "Do X, because Y" works better than "ALWAYS X", since the reason also covers cases you did
   not think of.
4. **Output format** - the exact fields and allowed values.
5. **Examples** - two or three, including one difficult case.

Say what to do when the information is missing. If you do not, the model has to fill the field with something, and it
will.

**Structure.** Describe the reply as a *schema*, and pass every reply through the same gate:

```text
   prompt + schema
         |
         v
   +-> [ model ] --reply--> [ stop reason ok? ] --no--> handle: cut off / refused
   |                              | yes
   |                              v
   |                        [ parse JSON ] --error--+
   |                              |                 |
   |                              v                 |
   |                        [ shape: fields, types ]+
   |                              |                 |
   |                              v                 |
   |                        [ meaning: does it exist? ]
   |                              |                 |
   |                              v                 v
   |                          use it        attempts left?
   |                                          | yes      | no
   +------- "priority must be 1 to 5" --------+          v
                                                    give up, tell a person
```

There are three layers of checks. *Parsing* asks whether it is JSON. *Shape* asks whether the fields and types are
right. *Meaning* asks whether the values are true in your system, for example whether this order number exists.

## Real-world analogy

Think of a paper form at a public office. A blank sheet that says "write down your problem" brings back a different
letter from every visitor. A form with boxes, a list of choices and an example at the top brings back answers a clerk
can process.

The clerk still checks the form at the counter. If a box is wrong, she does not say "invalid" and close the window. She
points at the box and says "the date must be in the future". The visitor corrects one box. After the third wrong
attempt, she calls a colleague.

## Code example

This program contains the whole gate, with a scripted model that needs three attempts.

```python
import json

CATEGORIES = ["billing", "bug", "other"]

def check(text):
    """Return (data, errors). Exactly one of them is useful."""
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end < start:
        return None, ["reply must contain one JSON object"]
    try:
        data = json.loads(text[start:end + 1])
    except json.JSONDecodeError as e:
        return None, [f"invalid JSON: {e.msg}"]
    errors = []
    if data.get("category") not in CATEGORIES:
        errors.append(f"category is {data.get('category')!r}, allowed: {', '.join(CATEGORIES)}")
    priority = data.get("priority")
    if type(priority) is not int or not 1 <= priority <= 5:
        errors.append(f"priority is {priority!r}, it must be a whole number from 1 to 5")
    return (None, errors) if errors else (data, [])

class ScriptedModel:
    def __init__(self, replies):
        self.replies = iter(replies)
    def ask(self, messages):
        return next(self.replies)

def classify(model, ticket, max_attempts=3):
    messages = [{"role": "user", "content": f"Classify this ticket:\n{ticket}"}]
    for attempt in range(1, max_attempts + 1):
        reply = model.ask(messages)
        data, errors = check(reply)
        if data is not None:
            print(f"attempt {attempt}: accepted")
            return data
        print(f"attempt {attempt}: {'; '.join(errors)}")
        messages.append({"role": "assistant", "content": reply})
        messages.append({"role": "user", "content": "Fix these problems and send only the JSON: " + "; ".join(errors)})
    return {"category": "other", "priority": None, "needs_human": True}

ticket = "I was charged twice this month!"
good = ScriptedModel(["Sure! It is a billing ticket.",
                      '{"category": "payments", "priority": "high"}',
                      'Here you go: {"category": "billing", "priority": 4}'])
print(classify(good, ticket))
print(classify(ScriptedModel(["no", "no", "no"]), ticket))
```

Many providers can also **enforce a schema** while the model writes. With the Anthropic SDK the schema goes into
`output_config`:

```python norun
import anthropic, json

client = anthropic.Anthropic()
schema = {
    "type": "object",
    "properties": {
        "category": {"type": "string", "enum": ["billing", "bug", "other"]},
        "priority": {"type": "integer", "enum": [1, 2, 3, 4, 5]},
    },
    "required": ["category", "priority"],
    "additionalProperties": False,
}
response = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=16000,
    system="You sort support tickets. Priority 5 means the customer cannot work at all, because 5 wakes an engineer.",
    messages=[{"role": "user", "content": "I was charged twice this month!"}],
    output_config={"format": {"type": "json_schema", "schema": schema}},
)
if response.stop_reason != "end_turn":
    raise RuntimeError(f"no usable output: {response.stop_reason}")
text = next(b.text for b in reversed(response.content) if b.type == "text")
print(json.loads(text))
```

Other providers and Ollama offer similar options under other names. Use the option when it exists, and keep your own
gate behind it.

## Step-by-step walkthrough

1. `check` looks for the first `{` and the last `}`. This accepts polite text around the JSON, but it does not repair
   broken JSON.
2. It collects **all** errors before it returns. One message with two problems saves a round trip compared with two
   messages.
3. Each error says what was found and what is allowed. `type(priority) is not int` also rejects `True`, which Python
   would otherwise accept as the number 1.
4. `classify` adds the wrong reply and the error list to the messages. Without them the model would not know what it had
   sent.
5. The loop has a limit. After it, the function returns an honest result that asks for a person. It does not invent a
   category.
6. In the enforced version, shape errors should become rare. The check of the stop reason stays, because a reply can
   still be cut off or refused, and in rare cases the API reports that the output did not match the schema.

## Another worked example

This time the reply is a **list** of objects: the action items from a meeting note. Each item needs its own checks, and
one check is about meaning, because an owner must be a real member of the team or `null` when nobody was named.

```python
import json

TEAM = {"rina", "tanvir"}

def check_items(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return ["reply is not valid JSON"]
    items = data.get("items")
    if not isinstance(items, list):
        return ["items must be a list"]
    errors = []
    for i, item in enumerate(items):
        if not item.get("task"):
            errors.append(f"items[{i}].task is missing")
        owner = item.get("owner")
        if owner is not None and owner not in TEAM:
            errors.append(f"items[{i}].owner {owner!r} is not in the team, use null if unknown")
    return errors

replies = [
    '{"items": [{"task": "fix login", "owner": "karim"}, {"owner": "rina"}]}',
    '{"items": [{"task": "fix login", "owner": null}, {"task": "write tests", "owner": "rina"}]}',
    '{"items": []}',
]
for reply in replies:
    print(check_items(reply) or "ok")
```

What is new here:

* The error message carries the **path**, such as `items[0].owner`, so the model knows which item to repair.
* `null` is a legal value. It is how the model says "nobody was named" without inventing a person.
* An empty list is accepted. A meeting with no action items is a valid result, not a failure.
* The first reply prints two errors (the unknown owner `karim` and the missing task in `items[1]`); the other two
  print `ok`.

## Common mistakes

* **Repairing broken JSON with clever replacements.** You may turn a wrong answer into a valid one. Ask again instead.
* **Retrying without the error text.** The second reply then has the same chance of being wrong as the first.
* **Endless retries.** Two or three attempts are enough. More failures mean that the prompt or the schema is unclear.
* **No way to say "unknown".** Add a value such as `other`, or allow `null`, or the model must guess.
* **Giving the examples different field names from the schema.** The model has to choose between them.
* **Logging only the final failure.** Keep each rejected reply. They show you which instruction needs work.

## Try it yourself

Three short drills.

1. **Feel the types.** Call `check('{"category": "bug", "priority": 2.0}')` from the first example. *Expected:* one
   error that says priority is `2.0` and must be a whole number.
2. **Add a rule.** In `check_items`, reject a task longer than 40 characters. Test it with a 50-character task.
   *Expected:* one error that names `items[0].task`.
3. **Trace the retries.** Run `classify` with a `ScriptedModel` whose first reply is `'{"category": "bug"}'` and whose
   second is `'{"category": "bug", "priority": 2}'`. *Expected:* one error about priority being `None`, then
   `attempt 2: accepted`.

Before you improve a prompt, read the rejected replies; they usually tell you which sentence was unclear.

## Mini assignment

Add a field `order_id` to the schema of the example. It must be a string of digits, or `null` when the ticket mentions no
order. Then add a meaning check: the id must exist in a small dictionary of orders. Write a scripted model that first
invents an order id and then corrects it to `null` after your error message. Which layer caught the mistake?

## Summary

* Write the system prompt as a briefing: goal, facts, rules with reasons, format, examples.
* Check every reply in three layers: parsing, shape and meaning.
* Return precise errors to the model, limit the attempts, and have an honest result for the case that all of them fail.
* Schema enforcement by the API removes most shape errors. It does not make the values true.
