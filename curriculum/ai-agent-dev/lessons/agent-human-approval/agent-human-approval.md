---
id: agent-human-approval
title: "Human Approval and Autonomy: Who Presses the Button?"
module: agent-human-approval
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [agent-security]
objectives:
  - Give each action a risk level based on its effect, its size and whether it can be undone.
  - Build an approval gate that pauses a run and resumes it later.
  - Bind an approval to the exact action, so that a changed action needs a new one.
  - Increase an agent's autonomy step by step, using evidence.
challenges: [agent-human-approval-ch-policy-gate, agent-human-approval-ch-changed-after-yes]
projects: [agent-support-desk]
quiz:
  - type: choice
    question: Which action most needs human approval?
    options:
      - "Searching the help centre"
      - "Saving a draft reply that nobody has sent"
      - "Reading the status of an order"
      - "Sending a refund of 20,000 taka to a customer"
    answer: 3
    explanation: It has a large effect outside the system and is hard to undo. The other actions only read data or can be deleted.
  - type: choice
    question: A person approved "refund 100 to order 17". Then the agent calls the tool with 1000. What must happen?
    options:
      - "The refund runs, because a refund for order 17 was approved and the amount is only a detail"
      - "The gate refuses, because the approval covers only the exact arguments that the person saw"
      - "The gate changes the amount back to 100 and continues"
    answer: 1
    explanation: An approval belongs to one exact action. Store a fingerprint of the tool name and arguments, and compare it before running.
  - type: output
    question: What does this print?
    code: |
      def level(amount, undo):
          if undo and amount <= 500:
              return "auto"
          return "ask" if amount <= 5000 else "never"
      print(level(300, True), level(300, False), level(9000, True))
    answer: "auto ask never"
    explanation: A small amount that can be undone runs alone. The same amount without undo needs a person, and a very large amount is refused.
  - type: choice
    question: A reviewer gets 300 approval requests a day and accepts all of them within two seconds. What is the best conclusion?
    options:
      - "The gate has become a habit. Ask less often, but for actions that matter, and show clearer information."
      - "The agent has proved that it is reliable, so all approval gates can be removed today, including the ones for refunds."
      - "The reviewer needs a faster computer"
    answer: 0
    explanation: Too many requests teach people to click yes. Reserve approval for risky actions and make each request easy to judge.
  - type: output
    question: What does this print?
    code: |
      approved = {"abc": "nadia"}
      print(approved.pop("abc", None), approved.pop("abc", None))
    answer: "nadia None"
    explanation: The first pop removes the approval and returns the name. The second finds nothing, so one approval works only once.
  - type: choice
    question: Which action fits "act first, then notify with undo" best?
    options:
      - "Sending an email to all customers"
      - "Deleting a database backup"
      - "Adding a label to a support ticket"
      - "Paying a supplier 2 lakh taka"
    answer: 2
    explanation: A label is small and easy to remove. The other actions cause damage that cannot be taken back or is very large.
exercise:
  prompt: >
    Print `auto`, `ask` or `never` for each action. Rules - read actions are `auto`; actions in `NEVER` are `never`; every
    other action is `ask`, also an action that nobody has listed.
  language: python
  starter: |
    READ = {"get_order", "search_docs"}
    NEVER = {"delete_customer"}

    for action in ["get_order", "send_refund", "delete_customer", "new_unknown_tool"]:
        print(action, "auto")      # TODO: choose the right level
  expectedOutput: |
    get_order auto
    send_refund ask
    delete_customer never
    new_unknown_tool ask
  hint: Test the two sets with if and elif, and let the else branch handle everything unknown.
  solution: |
    READ = {"get_order", "search_docs"}
    NEVER = {"delete_customer"}

    for action in ["get_order", "send_refund", "delete_customer", "new_unknown_tool"]:
        if action in READ:
            level = "auto"
        elif action in NEVER:
            level = "never"
        else:
            level = "ask"
        print(action, level)
---

## Why it matters

"Should the agent work alone?" is the wrong question. It should work alone when it reads an order, and it should not work
alone when it returns a large sum of money. Autonomy is a decision for **each action**, not for the whole product.

Approval gates also change how a team feels about an agent. People accept a new assistant more easily when they can see
what it wants to do, say no, and undo a mistake. Trust then grows from evidence, not from a demo.

## The simple explanation

Before every tool call, your code asks three questions about the **effect**:

1. Does it change something, or only read?
2. Can it be undone? A draft can be deleted; a sent email cannot.
3. How big is the damage if it is wrong? Think of money, people and reputation.

The answers choose one of three levels:

```text
   tool call from the model
            |
            v
     [ POLICY (code) ]
       |       |        |
     auto     ask      never
       |       |        |
       |       v        +--> error result: "not allowed, offer to contact a person"
       |   save the request, PAUSE the run
       |       |
       |   person sees: what, why, exact values, effect
       |       |            |
       |    approve      reject (with a reason)
       |       |            |
       v       v            v
     run the tool     the reason goes back to the model as a result
            |
            v
        audit log: who, what, when, result
```

Three details make a gate real:

* **The gate is in the tool layer.** The model cannot skip it, because the only way to the tool goes through it. A
  sentence such as "always ask before paying" in the prompt is not a gate.
* **An approval covers one exact action.** If the amount or the receiver changes, the approval is not valid any more.
* **A pause is not a blocked thread.** A person may answer after two hours. Save the state, stop, and resume later.

## Real-world analogy

Think about a hospital. A nurse measures your temperature without asking anyone. For a strong medicine, she needs a
doctor's signature. The signature names the patient, the medicine and the dose. If someone writes 50 mg where the doctor
signed 5 mg, the signature is worth nothing. And some things are not done on the ward at all, whoever signs. New nurses
start with fewer rights and get more after months of good records.

## Code example

A gate with a policy, pause and resume, an exact fingerprint and an audit log.

```python
import hashlib
import json

READ_ONLY = {"get_order"}
REFUND_AUTO, REFUND_MAX = 200, 5000

def policy(name, args):
    """Return auto, ask or never. An unknown tool is never automatic."""
    if name in READ_ONLY:
        return "auto"
    if name == "refund":
        amount = args.get("amount")
        if not isinstance(amount, int) or isinstance(amount, bool) or not 0 < amount <= REFUND_MAX:
            return "never"
        return "auto" if amount <= REFUND_AUTO else "ask"
    return "ask"

def fingerprint(name, args):
    text = json.dumps([name, args], sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()[:12]

class Gate:
    def __init__(self, tools):
        self.tools, self.pending, self.approved, self.audit = tools, {}, {}, []

    def call(self, name, args):
        level = policy(name, args)
        key = fingerprint(name, args)
        if level == "never":
            return self._log(name, args, "refused", "policy")
        if level == "ask":
            person = self.approved.pop(key, None)            # pop: one approval, one use
            if person is None:
                self.pending[key] = {"tool": name, "args": args}
                return self._log(name, args, f"waiting for approval {key}", "policy")
        else:
            person = "policy"
        return self._log(name, args, self.tools[name](**args), person)

    def approve(self, key, person):
        self.pending.pop(key)                                # KeyError if it does not exist
        self.approved[key] = person

    def _log(self, name, args, result, who):
        self.audit.append(f"{name} {json.dumps(args)} by {who}: {result}")
        return result

gate = Gate({
    "get_order": lambda id: "paid",
    "refund": lambda id, amount: f"refunded {amount} for order {id}",
})

print(gate.call("get_order", {"id": 17}))
print(gate.call("refund", {"id": 17, "amount": 150}))
print(gate.call("refund", {"id": 17, "amount": 900}))

request = next(iter(gate.pending))                           # hours later, a person decides
gate.approve(request, person="nadia")
print("changed call :", gate.call("refund", {"id": 17, "amount": 4900}).split(" approval")[0])
print("exact call   :", gate.call("refund", {"id": 17, "amount": 900}))
print("second time  :", gate.call("refund", {"id": 17, "amount": 900}).split(" approval")[0])
print("too large    :", gate.call("refund", {"id": 17, "amount": 90000}))
print("--- audit")
print(*gate.audit, sep="\n")
```

## Step-by-step walkthrough

1. `policy` is a short function with no model in it. A security reviewer can read it in one minute. Notice the last line:
   a tool that nobody has classified gets `ask`, not `auto`.
2. The amount check accepts only whole numbers in a sensible range. A negative refund, or the text "900", is refused.
3. `fingerprint` turns the tool name and arguments into a short text. `sort_keys=True` makes sure that the same arguments
   in a different order give the same result.
4. The call for 900 does not run. It is stored in `pending`, and the loop can stop here with the reason `waiting for
   approval`.
5. After Nadia approves, the call with 4900 still waits, because its fingerprint is different. The call with 900 runs.
6. `pop` uses the approval. The same refund a second time needs a new decision.
7. The audit log shows every attempt, also the refused ones, with the name of the person.

### What the reviewer should see

Show the exact values that will be used, taken from the tool call and not from the model's description of it. Show why
the agent wants the action, what will happen, and whether it can be undone. "Approve action?" is not enough information
to say yes.

### Earning autonomy

```text
 level 0  suggest    the agent writes a proposal, a person does the work
 level 1  approve    the agent acts after a yes
 level 2  notify     the agent acts, a person is told and can undo it
 level 3  alone      the agent acts, people check samples
```

Move **one action type** up one level when the numbers support it, for example after 200 requests with fewer than 1% rejected
or corrected. Write the rule down in advance. Also decide what moves it down again: one serious mistake, or a new model
version that has not passed the evaluation.

## Another worked example

Not every action needs a yes before it runs. For small changes that can be reversed, the agent acts, tells a person and
keeps a way to **undo**. This is level 2 on the autonomy ladder above.

```python
tickets = {17: "open", 18: "open", 19: "closed"}
journal = []                                    # what was done, and how to reverse it
notices = []

def close_ticket(ticket_id):
    before = tickets[ticket_id]
    if before == "closed":
        return "nothing to do"
    tickets[ticket_id] = "closed"
    journal.append((len(journal) + 1, ticket_id, before))
    notices.append(f"action {len(journal)}: ticket {ticket_id} closed, undo possible")
    return "closed"

def undo(action_no, person):
    for no, ticket_id, before in journal:
        if no == action_no:
            if tickets[ticket_id] != "closed":
                return "cannot undo: the ticket has changed since"
            tickets[ticket_id] = before
            return f"reopened {ticket_id} by {person}"
    return "no such action"

for ticket_id in (17, 18, 19):
    print(ticket_id, close_ticket(ticket_id))
print(*notices, sep="\n")
print(undo(2, "nadia"))
print(undo(2, "nadia"))
print(tickets)
```

What is new here:

* There is no pause. The person is informed **after** the action and can reverse it.
* The journal stores the old value before the change, because without it there is nothing to go back to.
* `undo` checks the current state first. Undoing twice, or after someone else changed the ticket, is refused.
* The output is `17 closed`, `18 closed`, `19 nothing to do`, two notice lines for actions 1 and 2,
  `reopened 18 by nadia`, `cannot undo: the ticket has changed since` and `{17: 'closed', 18: 'open', 19: 'closed'}`.

## Common mistakes

* **Asking for everything.** People stop reading and click yes. A gate that nobody reads protects nothing.
* **Approving a tool instead of an action.** "The agent may use refund" is not the same as "refund 900 to order 17".
* **Approvals that never expire.** The order may have changed since yesterday. Set a time limit, and check the state
  again before you run the action.
* **Rejecting without a reason.** The model will often ask again in other words. Return the reason and count rejections.
* **No plan for undo.** Prefer actions that can be reversed: a draft, a scheduled send with a delay, or a soft delete.

## Try it yourself

Use the two programs above.

1. In the gate, set `REFUND_AUTO` to `1000`. *Expected:* the call for 900 returns `refunded 900 for order 17` at once,
   and `gate.pending` is empty at that moment. Delete the later approval lines, because no request is waiting.
2. After the three first calls, run the gate's `refund` with amount `-5`. *Expected:* `refused`, with a line `by policy`
   in the audit log.
3. In the undo program, record who undid each action in a new list and print it. *Expected:* one entry, for action 2 by
   `nadia`; the refused second attempt adds nothing.

Decide the level of an action before you write its tool.

## Mini assignment

Add an expiry to the gate. Use a counter as the clock: each `call` adds 1, and an approval is valid for only 3 calls after
`approve`. Then add `reject(key, reason)`, and return `rejected: <reason>` when the agent tries the same action again.
Test both rules, including the case where the approval is used exactly on the last allowed call.

## Summary

* Decide autonomy per action, using effect, size and undo.
* Put the gate in the tool layer, and treat unknown tools as risky.
* Bind an approval to exact arguments, use it once, and let it expire.
* Pause by saving state, show the reviewer real values, and log every decision.
* Raise autonomy one action at a time, with evidence and a way back.
