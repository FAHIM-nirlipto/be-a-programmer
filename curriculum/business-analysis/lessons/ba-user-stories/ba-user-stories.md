---
id: ba-user-stories
title: "User Stories and Acceptance Criteria"
module: ba-user-stories
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ba-requirements]
objectives:
  - "Write a user story with a real role, a goal and a reason, and check it with INVEST."
  - "Split a big story into thin slices that are useful on their own."
  - "Write acceptance criteria as Given-When-Then scenarios with concrete values."
  - "Find edge cases systematically: boundaries, empty, twice, too late, not allowed, broken."
challenges: [ba-user-stories-ch-renew-book, ba-user-stories-ch-boundary-report]
quiz:
  - type: choice
    question: "Which user story says most about the need?"
    options:
      - "As a user, I want a button, so that I can click it."
      - "As the system, I want a table for receipts, so that data is stored."
      - "As a shopkeeper, I want to see today's received payments in one list, so that I can close my cash box in the evening."
      - "As a developer, I want to use a new framework, so that the code is modern."
    answer: 2
    explanation: "It has a real person, a goal and a reason that helps the team to choose a solution. The others describe a screen part, a design decision or a technical wish."
  - type: choice
    question: "What does the N in INVEST stand for, and what does it mean?"
    options:
      - "Negotiable: the details are worked out in conversation, the card is not a contract"
      - "Necessary: only stories with top priority may be written"
      - "Numbered: every story has a unique number"
      - "New: a story describes only functions that did not exist before"
    answer: 0
    explanation: "Bill Wake's INVEST stands for Independent, Negotiable, Valuable, Estimable, Small and Testable. Negotiable means that team and customer shape the details together."
  - type: choice
    question: "A story is too big for one sprint. Which split gives users something after the first part?"
    options:
      - "First the database, then the server, then the screen"
      - "First the design, then the development, then the testing"
      - "First the left half of the page, then the right half"
      - "First sending to a saved contact, then sending to a new number, then scheduled sending"
    answer: 3
    explanation: "Each slice goes through all layers and can be used on its own. Splitting by technical layer or by phase gives nothing useful until the last part is finished."
  - type: output
    question: "The criterion says \"orders of 1,000 taka or more ship free\". What does this print?"
    code: |
      for total in (999, 1000, 1001):
          print(total, "free" if total > 1000 else "pays")
    answer: |
      999 pays
      1000 pays
      1001 free
    explanation: "The code uses > instead of >=, so exactly 1000 pays although it should ship free. A scenario with the boundary value itself catches this mistake; one with 5,000 does not."
  - type: choice
    question: "What belongs in the Then part of a scenario?"
    options:
      - "The steps the user performs"
      - "The situation before anything happens"
      - "A result somebody can observe, with concrete values"
      - "The name of the function that the developer should write"
    answer: 2
    explanation: "Given is the starting situation, When is the action, Then is the visible outcome. Function names are design and do not belong there."
  - type: choice
    question: "How do acceptance criteria differ from the Definition of Done?"
    options:
      - "They are two names for the same list"
      - "Acceptance criteria belong to one story; the Definition of Done applies to every increment"
      - "Acceptance criteria are written after the release"
      - "The Definition of Done is written by the customer for each story"
    answer: 1
    explanation: "\"The fee is shown before confirming\" belongs to one story. \"Tested, reviewed and documented\" is a quality level for all work, which the Scrum Guide calls the Definition of Done."
  - type: output
    question: "What does this print?"
    code: |
      balance = 1000
      amount = 1000
      fee = 15
      if amount > balance:
          print("not enough money")
      elif amount + fee > balance:
          print("not enough for the fee")
      else:
          print("ok")
    answer: "not enough for the fee"
    explanation: "The amount alone fits exactly, but amount plus fee is 1015. This edge case, balance equal to the amount, is missing in many wallet stories."
exercise:
  prompt: |
    The acceptance criterion says: *"The smallest amount for a cash-out is 50 taka."* A scenario with exactly 50 taka fails. Repair
    the function so that the program prints `50 accepted`.
  language: python
  starter: |
    def check_amount(amount):
        if amount > 50:
            return "accepted"
        return "too small"

    print(50, check_amount(50))
  expectedOutput: "50 accepted"
  hint: "\"The smallest amount is 50\" means that 50 itself is allowed. Which comparison includes the boundary?"
  solution: |
    def check_amount(amount):
        if amount >= 50:
            return "accepted"
        return "too small"

    print(50, check_amount(50))
---

## Why it matters

The backlog of Meghna Wallet (a fictional mobile wallet) contains the line "Cash out". The team estimates three days. After two weeks
they are still working, because each day brings a new question: What is the smallest amount? Who pays the fee? What if the connection
breaks after the agent has handed over the money? Nobody hid these questions. Nobody asked them before the work began.

A user story is a small format that forces a talk at the right moment. Acceptance criteria write down what the talk decided. Together they
prevent the two most expensive sentences in a project: "I thought that was obvious" and "That is not what I meant".

## The simple explanation

A **user story** describes one thing a person wants to achieve. A common template is:

> **As a** *role*, **I want** *goal*, **so that** *reason*.

The template is only a helper. What counts is the talk behind it. People often describe a story with three words: **card** (the short text),
**conversation** (questions and answers with the team) and **confirmation** (the acceptance criteria).

Check each story with **INVEST**, a list published by Bill Wake:

| Letter | Ask | Warning sign |
|---|---|---|
| **I**ndependent | Can we build it without waiting for another story? | "Only works together with story 14" |
| **N**egotiable | Is there room to discuss the details? | A finished screen drawing instead of a goal |
| **V**aluable | Who is better off afterwards? | "As a developer I want a table" |
| **E**stimable | Does the team know enough to estimate? | "It depends..." |
| **S**mall | Does it fit easily into one iteration? | The word "manage" |
| **T**estable | How will we see that it works? | No concrete example |

**Acceptance criteria** are the conditions a result must meet to be accepted. You can write them as a simple list of rules, or as scenarios:

* **Given** - the situation before
* **When** - one action
* **Then** - the result that somebody can observe

A rule tells the general truth, and a scenario proves it with real values. Good stories have both. Do not confuse acceptance criteria with the
**Definition of Done**: criteria belong to one story, while the Definition of Done describes the quality that all finished work must have.

## Real-world analogy

You ask your brother to buy fish at the market. "Buy fish" is the card. Before he leaves, you talk: for whom, which curry, how much money? That is
the conversation. Then you agree: "Rui, about two kilos, clear eyes, cut into pieces, at most 900 taka. If there is no fresh rui, call me." That is
the confirmation.

Look at the last sentence. It handles the case in which the plan fails. Without it, he comes home with a fish you do not want, or with nothing, and
he did nothing wrong.

## Visual explanation

```text
          CARD                     CONVERSATION                 CONFIRMATION
  +---------------------+   "Smallest amount?"          Rule: 50 to 25,000 taka
  | As a customer       |   "Who pays the fee?"         Rule: customer pays the fee
  | I want to cash out  |-> "What if the balance   ->   Scenario: exactly 50
  | at an agent,        |    is too small?"             Scenario: 49
  | so that I have cash |   "What if I press twice?"    Scenario: balance = amount
  +---------------------+                               Scenario: pressed twice

  Edge cases to walk through every time:
  BOUNDARY   smallest, largest, one below, one above      TWICE       same action again
  EMPTY      nothing entered, no results, zero            TOO LATE    expired, closed, cancelled
  NOT ALLOWED  wrong role, blocked account                BROKEN      no network, no answer
```

## Code example

This is the finished story:

```text
WAL-31  Cash out at an agent
As a wallet customer without a bank nearby
I want to cash out at an agent
so that I can pay where only cash is accepted.

Rules
R1  One cash-out is 50 to 25,000 taka, both included.
R2  The fee is 15 taka for every started 1,000 taka. The customer pays it on top.
R3  The balance must cover amount and fee.

Scenario: the balance covers the amount but not the fee
  Given a balance of 1,000 taka
  When  the customer cashes out 1,000 taka
  Then  the cash-out is refused with "Not enough for the fee"
  And   the balance is still 1,000 taka
```

Scenarios with values are almost a program. Here they are run against a tiny model of the rules, before anybody builds the real app:

```python
def cash_out(balance, amount):
    if amount < 50 or amount > 25000:
        return "amount not allowed", balance
    fee = -(-amount // 1000) * 15        # every started 1,000 counts
    if amount > balance:
        return "not enough money", balance
    if amount + fee > balance:
        return "not enough for the fee", balance
    return "paid", balance - amount - fee

scenarios = [
    ("normal case", 5000, 2000, "paid", 2970),
    ("smallest amount", 500, 50, "paid", 435),
    ("one below the smallest", 500, 49, "amount not allowed", 500),
    ("just over 1,000 costs two fees", 5000, 1001, "paid", 3969),
    ("balance equals amount", 1000, 1000, "not enough for the fee", 1000),
]

for title, balance, amount, message, rest in scenarios:
    result = cash_out(balance, amount)
    print("ok  " if result == (message, rest) else "FAIL", title, result)
```

## Step-by-step walkthrough

1. The **role** is concrete. "A customer without a bank nearby" tells the team that small amounts and weak networks matter; "a user" tells them
   nothing.
2. The **so that** opens alternatives. If shops accepted the wallet directly, fewer people would need cash. The story does not solve that, but it
   invites the thought.
3. The function `cash_out` contains the three rules. `-(-amount // 1000)` divides and rounds **up**, so 1,001 counts as two started thousands. You
   can read past the trick; the scenario beside it shows what it means.
4. Each scenario is one line: title, balance (Given), amount (When), expected message and new balance (Then).
5. The program prints `ok` five times. Now change R2 to "15 taka per full 1,000" in your head: which scenarios would fail? If you can answer that,
   the criteria are precise.

Writing down "just over 1,000" raised a question for the product owner: does the customer accept 30 taka for 1,001? It is better to hear the answer now
than from an angry customer.

## Another worked example

"As a customer I want to send money, so that my family can pay the rent" is far too big: saved contacts, new numbers, limits, wrong numbers, receipts,
monthly payments. Here is how Rumana splits it.

```text
EPIC   Send money

Slice                                                  Split by           Useful alone?
1  Send to a saved contact, amount up to 5,000 taka    simplest path      yes: covers the family case
2  Send to a new number, show the owner's name first   another data case  yes: avoids wrong numbers
3  Send up to 25,000 taka with a second PIN            business rule      yes: covers the rent
4  Download a receipt                                  extra step         yes: proof for the landlord
5  Repeat the payment every month                      extra workflow     yes: comfort

Not chosen:  "1 database  2 server  3 screen"          technical layer    no: nothing works before 3
```

What is new here:

* **Every slice goes through all layers.** After slice 1, a real person can send real money, and the team learns from it.
* **Rules are good places to cut.** The limit of 5,000 taka in slice 1 keeps the risk small and postpones the second PIN.
* **The order can now be discussed.** The hotline records say that wrong numbers hurt most, so slice 2 comes directly after slice 1. With one big story
  there would have been nothing to order.
* **A slice may be dropped.** Perhaps nobody asks for slice 5 any more. You saved the money because it was a separate card.

A split is good when you could stop after any slice without being ashamed.

## Common mistakes

* **"As a user I want..." everywhere.** Name the role that has the need. Different roles have different edge cases.
* **A solution in the goal.** "I want a dropdown" is not a goal. "I want to choose my district quickly" is.
* **Repeating the goal as the reason.** "I want to log in so that I am logged in." Then you do not know the reason yet. Ask.
* **Only the sunny scenario.** If all scenarios end well, you have not finished. Walk through the six edge-case words.
* **Several Whens in one scenario.** When-Then-When-Then tests many things, and a failure does not tell you which one. Split it.
* **Scenarios without values.** "Given a customer with enough money" hides the boundary. Write 1,015 or 1,014.
* **Using the card as a contract.** Throwing finished stories over the wall removes the best part, the conversation. Write criteria together with a
  developer and a tester.

## Try it yourself

1. **Check with INVEST.** "As an admin I want to manage users." Which letters fail? *Expected:* at least S (manage hides create, change, block, delete),
   E and T, because nobody knows what is included.
2. **Write the boundary scenarios.** Rule: "A parent can change the form until 5 days before the lottery." The lottery is on 20 December. *Expected:* two
   scenarios, one on 15 December (allowed) and one on 16 December (refused), and a question about the time of day.
3. **Add a scenario to the program.** Balance 26,000 taka, cash-out of 25,000 taka. Calculate the expected result by hand first. *Expected:* the fee is
   375 taka, so the line shows `('paid', 625)`.

When you are stuck, tell the story aloud to somebody and stop at every "normally". Behind it sits a scenario.

## Mini assignment

Choose one feature of an app you use, for example "cancel a food order" or "extend a library book". Write one story with a real role and a reason, three to five
rules, and at least six Given-When-Then scenarios: one normal, two at a boundary, one "twice", one "too late" and one "broken". Then split a bigger version of the
same feature into four slices and put them in order, with one sentence of reasoning per slice.

Give the story to a friend who has never seen the feature. If your friend can tell you for each scenario what appears on the screen, you are done.

## Summary

* A user story is card, conversation and confirmation: who, what, why, then a talk, then criteria.
* INVEST helps you to find stories that depend on others, bring no value, or are too big or too vague.
* Split by path, data, rule or extra step, never by technical layer. Each slice should be useful alone.
* Rules state the general truth; Given-When-Then scenarios with concrete values prove it.
* Boundary, empty, twice, too late, not allowed and broken lead you to most missing cases.
* Next you will handle many rules at the same time: **business rules and decision tables**.
