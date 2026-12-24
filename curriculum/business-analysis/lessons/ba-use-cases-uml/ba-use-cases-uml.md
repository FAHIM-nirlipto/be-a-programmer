---
id: ba-use-cases-uml
title: "Use Cases and UML"
module: ba-use-cases-uml
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ba-process-bpmn]
objectives:
  - "Write a use case with actor, preconditions, main scenario, extensions and guarantees."
  - "Choose the UML diagram that answers your question: use case, activity, sequence or state."
  - "Read a sequence diagram and find what happens when an answer does not arrive."
  - "Check a state model for dead ends and forbidden moves, and turn a use case into test scenarios."
challenges: [ba-use-cases-uml-ch-state-replay, ba-use-cases-uml-ch-lost-answer]
quiz:
  - type: choice
    question: "What is a use case?"
    options:
      - "A screen of the application with all of its buttons"
      - "The way a user reaches one goal with the system, including what happens when something goes wrong"
      - "A list of all functions that the system will have in the first release"
      - "An example customer with a name, an age and a photo"
    answer: 1
    explanation: "A use case is built around a goal of an actor. Screens can change while the use case stays the same."
  - type: choice
    question: "An application can be \"on hold\", \"offered\" or \"rejected\", and you want to know which moves are allowed. Which diagram helps most?"
    options:
      - "Use case diagram"
      - "Sequence diagram"
      - "State machine diagram"
      - "Activity diagram"
    answer: 2
    explanation: "A state machine diagram follows one thing through its life and shows which event leads from which state to which other state."
  - type: choice
    question: "In a use case diagram, \"Cash out\" has an «include» arrow to \"Confirm with PIN\". What does that say?"
    options:
      - "Every cash out also runs \"Confirm with PIN\""
      - "The customer may confirm with a PIN if she wants to"
      - "\"Confirm with PIN\" comes after \"Cash out\" has ended"
      - "\"Cash out\" is a special kind of \"Confirm with PIN\""
    answer: 0
    explanation: "Included behaviour is a required part of the base use case. Optional extra behaviour is shown with «extend», and that arrow points from the extra to the base."
  - type: output
    question: "What does this print?"
    code: |
      moves = {("DRAFT", "submit"): "SUBMITTED", ("SUBMITTED", "accept"): "OFFERED"}
      state = "DRAFT"
      for event in ["accept", "submit"]:
          state = moves.get((state, event), state)
      print(state)
    answer: "SUBMITTED"
    explanation: "In DRAFT the event accept is not allowed, so the state stays DRAFT. Then submit moves it to SUBMITTED. The order of events matters."
  - type: choice
    question: "Which line belongs into a main success scenario?"
    options:
      - "Customer clicks the green button at the bottom right"
      - "Wallet runs an UPDATE on the balance table"
      - "Customer confirms the payment with the PIN"
      - "Wallet should be fast and easy to use"
    answer: 2
    explanation: "A step says who does what, on the level of intent. Colours and tables are design, and \"fast\" is a quality requirement without a number."
  - type: output
    question: "Each extension of a use case gives at least one more scenario. What does this print?"
    code: |
      main = 1
      extensions = ["1a", "2a", "3a", "3b"]
      ends = [e for e in extensions if e in ("3b",)]
      print(main + len(extensions), len(ends))
    answer: "5 1"
    explanation: "One main scenario and four extensions give five scenarios, the minimum number of tests. Only one of them ends without success."
  - type: choice
    question: "What is the purpose of the minimal guarantee in a use case?"
    options:
      - "It says what is true at the end even if the actor does not reach the goal"
      - "It says how fast the system answers in the worst case"
      - "It lists the smallest set of features for the first release"
      - "It says what must be true before the use case can start"
    answer: 0
    explanation: "For example: money is never lost, and every attempt is recorded. What must be true before the start is the precondition."
exercise:
  prompt: |
    In the admission model an application that waits for a document can never leave the state `ON_HOLD`: a dead end. Add **one move**: when the event
    `document received` happens in `ON_HOLD`, the application goes back to `SUBMITTED`. The program should then print:

    ```text
    ask for document -> ON_HOLD
    document received -> SUBMITTED
    accept -> OFFERED
    pay fee -> ADMITTED
    ```
  language: python
  starter: |
    moves = {
        ("SUBMITTED", "ask for document"): "ON_HOLD",
        ("SUBMITTED", "accept"): "OFFERED",
        ("OFFERED", "pay fee"): "ADMITTED",
    }

    state = "SUBMITTED"
    for event in ["ask for document", "document received", "accept", "pay fee"]:
        state = moves.get((state, event), state)   # unknown move: stay where you are
        print(event, "->", state)
  expectedOutput: |
    ask for document -> ON_HOLD
    document received -> SUBMITTED
    accept -> OFFERED
    pay fee -> ADMITTED
  hint: "A line in moves reads: (from state, event): to state. Copy one line and change its three texts."
  solution: |
    moves = {
        ("SUBMITTED", "ask for document"): "ON_HOLD",
        ("ON_HOLD", "document received"): "SUBMITTED",
        ("SUBMITTED", "accept"): "OFFERED",
        ("OFFERED", "pay fee"): "ADMITTED",
    }

    state = "SUBMITTED"
    for event in ["ask for document", "document received", "accept", "pay fee"]:
        state = moves.get((state, event), state)   # unknown move: stay where you are
        print(event, "->", state)
---

## Why it matters

Meghna Wallet (a fictional mobile wallet) showed its new "Cash out" function to the managers. Enter the amount, type the PIN, done. Everybody clapped. In the first week of
the pilot the support team got these calls: "I typed a wrong agent number." "The agent has no cash, but my money is gone." "The screen said failed, so I tried again, and
now I have paid twice."

Nobody had made a mistake in the code. The requirement described only the day on which everything goes well. A **use case** forces you to ask at each step: "And what if not?" **UML** diagrams give
you four different cameras to look at the answer. Both cost an hour on paper. The same questions cost weeks when customers ask them.

## The simple explanation

A **use case** describes how an **actor** reaches a **goal** with the system. An actor is a role outside the system: a customer, a clerk, another system. The text has a few fixed parts:

* **Preconditions** - what must be true before the start.
* **Main success scenario** - three to nine numbered steps in which everything goes well. Each step says who does what.
* **Extensions** - what else can happen at a step. `3a` is the first alternative at step 3. Each one says where it continues or that it ends.
* **Guarantees** - what is true at the end. The *success guarantee* holds when the goal is reached, the *minimal guarantee* holds always.

**UML** (Unified Modeling Language) is a standard for diagrams of software systems, published by the OMG. It has many diagram types. An analyst mostly needs four, and each one answers a different question:

| Diagram | Question it answers | Good for |
|---|---|---|
| Use case diagram | Who wants what from the system? | Scope on one page |
| Activity diagram | In which order do the steps run, with which decisions? | The flow inside one use case; close to BPMN |
| Sequence diagram | Who sends what to whom, and when? | Several systems or people working together |
| State machine diagram | In which states can one thing be, and what moves it on? | Orders, applications, tickets |

Two arrows in the use case diagram are often confused. **«include»** points from the base to a part that **always** runs. **«extend»** points from an optional extra to the base; the base is complete without it.

A use case is not the opposite of a user story. The story is a small reminder for a conversation. The use case shows the whole path with all its exits, and often becomes several stories.

## Real-world analogy

Think of a theatre play. The poster shows who plays and which pieces are on: that is the use case diagram. The script tells one scene line by line, with a note for the actors if the lamp fails: the use case text. The director's notes say who
speaks to whom and who waits for an answer: the sequence diagram. The wardrobe list follows a single costume through the evening, from "clean" to "torn" to "repaired": the state diagram.

Nobody would play a premiere with only the poster. Many projects try.

## Visual explanation

The use case text. Read the extensions twice, they are the valuable part:

```text
UC-07  CASH OUT AT AN AGENT                      Primary actor: Customer     Supporting actor: Agent
Precondition        Customer is logged in and the account is active.
Main scenario       1  Customer enters the agent number and the amount.
                    2  Wallet shows the agent's name, the fee and the total.
                    3  Customer confirms with the PIN.
                    4  Wallet moves the amount to the agent and takes the fee.
                    5  Wallet sends a receipt to customer and agent.
                    6  Agent hands over the cash.
Extensions          1a Number belongs to no agent: Wallet says so. Back to 1.
                    2a Total is above the balance: Wallet shows the largest possible amount. Back to 1.
                    3a PIN is wrong: Wallet shows the remaining tries. Back to 3.
                    3b PIN is wrong for the third time: Wallet locks the account. Use case ends.
                    5a Receipt cannot be delivered: Wallet shows it in the history. Continue with 6.
Success guarantee   Customer has the cash, the balance is lower by amount + fee.
Minimal guarantee   Money is never lost between two accounts. Every attempt is recorded.
```

And one thing in this system, seen as a state machine. An admission application at the fictional Surma College:

```text
             submit                accept              pay fee
 (*)-->[DRAFT]------>[SUBMITTED]----------->[OFFERED]---------->[ADMITTED]--->(end)
          |            |   |   |
          |   withdraw |   |   | ask for document
          |            |   |   +------------------>[ON_HOLD]     ???
          v            |   | reject
     [WITHDRAWN]<------+   +------>[REJECTED]--->(end)
          |
          +-->(end)
```

## Code example

A state diagram is also a table: from which state, with which event, to which state. A short program can read this table and ask what you forgot. You do not need to know much Python for that. Read the lines in `moves` aloud.

```python
# (from state, event): to state
moves = {
    ("DRAFT", "submit"): "SUBMITTED",
    ("DRAFT", "withdraw"): "WITHDRAWN",
    ("SUBMITTED", "accept"): "OFFERED",
    ("SUBMITTED", "reject"): "REJECTED",
    ("SUBMITTED", "withdraw"): "WITHDRAWN",
    ("SUBMITTED", "ask for document"): "ON_HOLD",
    ("OFFERED", "pay fee"): "ADMITTED",
}
final = {"ADMITTED", "REJECTED", "WITHDRAWN"}

events = sorted({event for _, event in moves})
states = {state for state, _ in moves} | set(moves.values())

for state in sorted(states - final):
    missing = [event for event in events if (state, event) not in moves]
    if len(missing) == len(events):
        print(state, "is a dead end")
    else:
        print(state, "- what if:", ", ".join(missing))
```

## Step-by-step walkthrough

1. `moves` is the diagram. Every arrow is one line. If you can fill in this table with the admission office, you have understood the process.
2. `final` holds the states in which an application may stay forever. That is a decision of the business, so ask for it.
3. `events` and `states` are collected from the table. No arrow is forgotten, and a typing mistake such as `OFERED` shows up as a new state.
4. For each state that is not final, the program lists the events without an arrow. For `ON_HOLD` nothing leads out: `ON_HOLD is a dead end`. The family sends the document, and the system has no idea what to do.
5. The list for `OFFERED` contains `withdraw`. A family that gets a better offer cannot give the seat back. Is that intended?

Most of the missing combinations are simply impossible, for example paying the fee in `DRAFT`. Go through the list with the office in five minutes: *impossible*, *forbidden, show a message*, or *forgotten*.

One question the program cannot ask, because no event exists for it: what if the family **never** pays? As with the timer in BPMN, somebody has to name the event "7 days without payment" first. Then the seat goes to the next child.

## Another worked example

A use case is also a list of tests that nobody has written down yet. This program walks through UC-07 and prints one scenario for the main path and one for each extension.

```python
last_step = 6
# name, what happens, where it continues (None = use case ends)
extensions = [
    ("1a", "unknown agent number", 1),
    ("2a", "total above the balance", 1),
    ("3a", "wrong PIN", 3),
    ("3b", "third wrong PIN", None),
    ("5a", "receipt not delivered", 6),
]

print("S0:", *range(1, last_step + 1), "(all goes well)")
for number, (name, text, back) in enumerate(extensions, start=1):
    branch = int(name[0])                       # "3a" leaves the main path at step 3
    path = [*range(1, branch + 1), name]
    if back is None:
        path.append("END")
    else:
        path += range(back, last_step + 1)
    print(f"S{number}:", *path, f"({text})")
```

What is new here:

* **Six scenarios instead of one.** The demo for the managers showed only `S0`. The other five are where the support calls come from.
* **The path shows repeated steps.** `S1: 1 1a 1 2 3 4 5 6` goes through step 1 twice. Is the amount still filled in the second time? That is a good question for the designer.
* **Exits are visible.** `S4: 1 2 3 3b END` is the only path without success. Every such path needs a message, a way back for the customer and the minimal guarantee.
* **It is the minimum, not everything.** A customer can type a wrong number *and* a wrong PIN. Test combinations where they influence each other, not all of them.

## Common mistakes

* **Only the sunny day.** A use case without extensions is a sales brochure. Ask at each step: wrong input, no answer, not allowed, too late, twice?
* **Designing screens in the steps.** "Clicks the blue button" is outdated after the first design meeting. Write the intention: "confirms".
* **Use cases that are functions.** "Check PIN" is not a goal of the customer. Nobody goes home happy because a PIN was checked. Ask: "Can the actor stop after this and be satisfied?"
* **Splitting everything with «include».** A diagram with 30 small ovals hides the scope. Use include for parts that several use cases really share.
* **Drawing only the answers that arrive.** In a sequence diagram, cover each return arrow with your finger once. What does the sender do now?
* **Mixing up states and steps.** "Checking documents" is an activity. "Submitted" is a state in which the application waits, perhaps for days.
* **One diagram for everything.** Choose the question first, then the diagram. If a table or three sentences answer it, draw nothing.

## Try it yourself

1. **Choose the diagram.** (a) The courier's system and the shop's system talk to each other (b) which roles use the clinic software at all (c) a refund can be requested, approved, paid or refused.
   *Expected:* sequence diagram, use case diagram, state machine diagram.
2. **Repair the model.** In the code example add a line for the move from `ON_HOLD` with `withdraw` to `WITHDRAWN`. *Expected:* `ON_HOLD is a dead end` disappears, and instead the line
   `ON_HOLD - what if: accept, ask for document, pay fee, reject, submit` appears.
3. **Find the missing extension.** Look at step 6 of UC-07 and at the calls from the beginning of the lesson. *Expected:* an extension `6a`: the agent has no cash although the money has already moved. A strong answer
   also questions the order: should the agent confirm *before* step 4 that the cash is there?

In drill 3 the best solution is not one more error message but a different order of steps. This is the reason to write use cases before anything is built.

## Mini assignment

Choose a function you use yourself, such as borrowing a book, recharging a phone or booking a bus seat. Write one use case with a main scenario of five to eight steps, at least four extensions, a precondition and both guarantees.

Then choose the object that lives longest in it (the loan, the recharge, the seat) and write its states and moves as a table. Run the program from the code example with your table. Decide for each missing combination: impossible, forbidden or forgotten.
Finally give the use case to a friend, without explanation, and ask for one situation that it does not cover. You will usually get one within two minutes.

## Summary

* A use case tells how an actor reaches a goal, step by step, with extensions for everything that can go differently.
* Preconditions hold before, success guarantees after success, and minimal guarantees always.
* Use case, activity, sequence and state diagrams answer four different questions. Start with the question.
* «include» is a required part, «extend» an optional addition.
* A state model is a table that you can check for dead ends and missing moves. Extensions are your first test list.
* Next you will describe the things behind the steps, such as customers, orders and shipments: **data modelling for analysts**.
