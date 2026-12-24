---
id: prod-prd-stories
title: "PRDs, Stories and MVPs"
module: prod-prd-stories
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [prod-roadmaps]
objectives:
  - Write a one-page PRD that explains the problem, the goal and what is not included.
  - Split a feature into small user stories with acceptance criteria that can be checked.
  - Cut a first version that works from beginning to end and teaches you something.
  - Find contradictions and missing cases before the team starts to build.
challenges: [prod-prd-stories-ch-story-check, prod-prd-stories-ch-read-the-prd]
quiz:
  - type: choice
    question: Which section of a PRD saves the most discussions in week three?
    options:
      - "The exact colours and font sizes of every screen"
      - "A list of what we will not do this time, with reasons"
      - "The history of the company and its values"
      - "A detailed plan of which engineer works on which day"
    answer: 1
    explanation: Non-goals are the cheapest sentences in the document. Without them, every reader silently adds a favourite feature and is surprised later that it is missing.
  - type: choice
    question: Which acceptance criterion can a tester check without asking you?
    options:
      - "The confirmation screen should be easy to understand"
      - "Sending money must be fast, also on older phones"
      - "The app handles wrong numbers in a sensible way, as people know it from other wallets"
      - "If the number has no account, the app shows \"No wallet for this number\" and no money moves"
    answer: 3
    explanation: It names a situation, a visible result and what must not happen. "Easy", "fast" and "sensible" mean something different to every reader.
  - type: output
    question: A team marks which steps of an order each release covers. What does this print?
    code: |
      steps = ["find", "order", "pay", "receive"]
      release_1 = ["find", "order", "receive"]
      missing = [step for step in steps if step not in release_1]
      print(missing)
    answer: "['pay']"
    explanation: Nobody can pay, so the release does not work from beginning to end. Paying in cash to the driver would be enough to close the gap.
  - type: choice
    question: What is a minimum viable product (MVP) meant to do?
    options:
      - "Give real users something small that shows whether our main assumption is true"
      - "Be released as quickly as possible, even if it does not solve the user's problem yet"
      - "Contain every planned feature in a simple form"
      - "Impress investors with a finished design"
    answer: 0
    explanation: The V stands for viable. It must do its small job properly, and it must answer a question. A small product that nobody can use teaches you nothing.
  - type: choice
    question: |
      A story says: "As a user, I want a database table for receivers, so that receivers are stored." What is the main problem?
    options:
      - "It is too short for a proper story"
      - "The word \"receiver\" is not explained"
      - "It describes a technical task, and nobody outside the team gets anything from it"
      - "It should use the words \"must\" and \"shall\", so that the requirement is binding for everyone"
    answer: 2
    explanation: Wrapping a task in "As a user, I want" does not make it a story. Ask what a person can do afterwards that was not possible before. The table is then a part of that story.
  - type: output
    question: What does this print?
    code: |
      stories = {"S1": 3, "S2": 0, "S3": 2}
      for name, criteria in stories.items():
          if criteria == 0:
              print(name, "is not ready")
    answer: "S2 is not ready"
    explanation: S2 has no acceptance criteria. Without them, the team and the PM will have different ideas of "done".
  - type: choice
    question: During the build, an engineer finds a case the PRD does not mention. What is the best reaction from the PM?
    options:
      - "Decide it together today, and write the answer into the PRD"
      - "Ask the engineer to do whatever is fastest"
      - "Stop the work until a complete new version of the PRD is approved"
      - "Say that the PRD is final and that the case is out of scope"
    answer: 0
    explanation: No document foresees everything. A PRD is alive while the team builds. A short decision in writing keeps design, testing and support on the same page.
exercise:
  prompt: >
    The program should list every goal of the PRD that **no** story supports. At the moment it lists the goals that are
    covered. Change the condition in the line that starts with `if`. The correct output is
    `no story yet: G3 support answers within one day`.
  language: python
  starter: |
    goals = {
        "G1": "fewer wrong transfers",
        "G2": "sending stays quick",
        "G3": "support answers within one day",
    }
    stories = [("S1", "G1"), ("S2", "G1"), ("S3", "G2")]

    covered = [goal for story, goal in stories]
    for goal, text in goals.items():
        if goal in covered:
            print("no story yet:", goal, text)
  expectedOutput: "no story yet: G3 support answers within one day"
  hint: The list covered contains the goals that already have a story. You want the others. One small word in front of "in" is missing.
  solution: |
    goals = {
        "G1": "fewer wrong transfers",
        "G2": "sending stays quick",
        "G3": "support answers within one day",
    }
    stories = [("S1", "G1"), ("S2", "G1"), ("S3", "G2")]

    covered = [goal for story, goal in stories]
    for goal, text in goals.items():
        if goal not in covered:
            print("no story yet:", goal, text)
---

## Why it matters

Between "we should fix this problem" and a working product there are dozens of small decisions. What happens if the number
does not exist? Who may see the name? Is it finished if it works on new phones only? If you do not write them down, they are
still made, by a tired engineer at 6 p.m. who had to guess.

The opposite is just as bad: a document of 40 pages that nobody reads and that describes every button. Then the team builds
what is written, even when it is wrong. The skill lies in the middle. Write the *least* that lets a team build the *right*
thing.

## The simple explanation

Three tools for three sizes:

| Tool | Answers | Size |
|---|---|---|
| **PRD** (product requirements document) | Why, for whom, how do we know, what not? | One or two pages for a feature |
| **User story** | What can one person do afterwards? | A few sentences, a few days of work |
| **MVP** (minimum viable product) | What is the smallest version that teaches us something? | A selection of stories |

A **PRD** is a decision on paper. It has a problem with evidence, a goal with a number, non-goals, the solution in a few
sentences, open questions and risks. It does not contain the code structure. That belongs to the engineers.

A **user story** often has this form: *As a* (role), *I want* (goal), *so that* (benefit). The sentence is only an
invitation to talk. The precise part is the **acceptance criteria**, often written as *Given* (situation), *When* (action),
*Then* (result).

Bill Wake's word **INVEST** is a good check for stories: Independent, Negotiable, Valuable, Estimable, Small, Testable.

The idea of the **MVP** became known through Eric Ries: a version that brings the most learning about customers for the least
effort. "Minimum" limits the work. "Viable" means that it really helps the first users. You may even do parts by hand
behind the curtain.

## Real-world analogy

You ask a tailor for a dress for your sister's wedding. A bad order is "something nice, blue". Another bad order is a letter
that explains how to hold the needle.

A good order says: it is for a wedding on 14 February (why, and until when). It must allow dancing (goal). No train and no
heavy stones (non-goals). Sleeves: we decide after the first fitting (open question). It is finished when you can raise your
arms and sit down without pulling (acceptance criteria).

And the tailor does not sew everything first. He pins the pieces together with cheap cloth, and you try it on. The fitting
costs an hour and saves the silk. That is the MVP.

## Visual explanation

```text
   ROADMAP THEME   "Money reaches the right person"
        |
        v
   PRD (1 page)    why . goal . non-goals . solution . open questions
        |
        +-----------------+------------------+-------------------+
        v                 v                  v                   v
   S1 show name     S2 warn: new       S3 last five        S5 take back
      first            number             receivers           a transfer
        |                 |                  |                   |
   acceptance        acceptance         acceptance          acceptance
   criteria          criteria           criteria            criteria
        |                 |                  |                   |
        +--------+--------+                  +----- later -------+
                 v
        MVP: S1 + S2 for 5% of the users  ---> did complaints fall?
```

And this is the **PRD** itself, filled in for Nouka Pay, our invented wallet:

```text
PRD  Money reaches the right person              Owner: Lamia    Status: agreed 6 May

PROBLEM     Last month 420 people told support that they had sent money to a wrong
            number. In 6 of 8 interviews people read the number aloud three times.
GOAL        G1  complaints about wrong numbers: 420 -> 150 a month
            G2  sending money still takes less than 25 seconds (median, today 21)
NON-GOALS   No automatic refunds: the receiver must agree, this needs a legal check.
            No change to payments in shops: they use a QR code and rarely go wrong.
SOLUTION    Before the PIN, the sender sees the first name and the first letter of the
            family name, for example "Rahima K.". A new number gets an extra warning.
RISKS       Strangers could collect names by trying numbers -> limit of 10 per hour.
OPEN        What do we show for shop accounts?          Tanim, until 9 May
```

## Code example

A PRD and its stories drift apart quickly. This small check compares them: does each story serve a goal, and could a tester
check it?

```python
goals = {
    "G1": "complaints 420 -> 150 a month",
    "G2": "sending takes less than 25 seconds",
}
stories = [
    # id, title, goal, number of acceptance criteria
    ("S1", "See the receiver's name before the PIN", "G1", 4),
    ("S2", "Get a warning for a new number", "G1", 2),
    ("S3", "Choose one of the last five receivers", "G2", 3),
    ("S4", "Give each contact a colour", None, 1),
    ("S5", "Take back a transfer within a minute", "G1", 0),
]

for story, title, goal, criteria in stories:
    problems = []
    if goal not in goals:
        problems.append("serves no goal")
    if criteria == 0:
        problems.append("nobody can test it")
    print(f"{story} {title}: {', '.join(problems) or 'ready'}")

for goal, text in goals.items():
    helpers = [story for story, _, g, _ in stories if g == goal]
    print(f"{goal} ({text}): {', '.join(helpers) or 'NO STORY'}")
```

It prints:

```text
S1 See the receiver's name before the PIN: ready
S2 Get a warning for a new number: ready
S3 Choose one of the last five receivers: ready
S4 Give each contact a colour: serves no goal
S5 Take back a transfer within a minute: nobody can test it
G1 (complaints 420 -> 150 a month): S1, S2, S5
G2 (sending takes less than 25 seconds): S3
```

## Step-by-step walkthrough

1. The goals come first, and each has a number. G2 is there to protect people: a name check that makes sending slow would
   annoy everybody.
2. "S4: colours" may be nice, but it serves no goal of *this* PRD. It leaves the plan, without a long debate about taste.
3. S5 has no criteria. When the team tried to write some, they noticed: what if the receiver has already spent the money?
   The story is not small at all, and it touches a non-goal. So it waits.
4. The last lines look from the other side. A goal without a story would be a promise nobody works on.
5. The program checks the form and not the quality. Whether the criteria for S1 are good is still a question for people.
   Here they are:

```text
S1  As a person sending money, I want to see whose number it is before I enter my PIN,
    so that I notice a typing mistake while nothing has happened yet.

    Given the number belongs to Rahima Khatun
    When  I enter the number and tap "Next"
    Then  I see "Rahima K." above the PIN field

    Given the number has no wallet
    When  I tap "Next"
    Then  I see "No wallet for this number", and the PIN field does not appear

    Given I have checked 10 different numbers within an hour
    When  I enter another one
    Then  I see "Please try again later" and no name

    Given the name cannot be loaded
    When  5 seconds have passed
    Then  I can go back or continue, and I am told that the name was not checked
```

The first case is the sunny day. The other three are where wallets lose the trust of their users.

## Another worked example

Now the MVP. Jhuri, our invented wholesale app, wants to deliver to small shops. Two people propose two different first
versions. The program checks whether a shopkeeper can go the whole way from finding goods to receiving them.

```python
steps = ["find goods", "order", "pay", "receive"]

plans = {
    "A: perfect search first": [
        ("find goods", "search with photos and filters", 15),
        ("find goods", "price comparison", 10),
        ("order", "order list", 5),
    ],
    "B: thin but complete": [
        ("find goods", "one list with 60 products", 3),
        ("order", "order list", 5),
        ("pay", "cash to the driver", 1),
        ("receive", "we phone the shop before we come", 0),
    ],
}

for name, stories in plans.items():
    covered = [step for step, _, _ in stories]
    missing = [step for step in steps if step not in covered]
    days = sum(cost for _, _, cost in stories)
    print(f"{name}: {days} days of work")
    if missing:
        print("   a shop cannot:", ", ".join(missing))
    else:
        print("   works from beginning to end")
```

```text
A: perfect search first: 30 days of work
   a shop cannot: pay, receive
B: thin but complete: 9 days of work
   works from beginning to end
```

What is new here:

* Plan A is one thick layer. After 30 days there is a beautiful search and not one delivered bag of rice.
* Plan B is a **thin slice** through all steps. It is ugly in places, but a real shop can use it next week.
* "We phone the shop" costs zero days of development. Doing something by hand first is allowed, and it teaches you what the
  software must do later.
* The question behind plan B is: *do shops order again when the driver comes in the morning?* If the answer is no, a better
  search would not have helped.

Other ways to cut a big story: one group of users first, the simple rule first and the exceptions later, one way to pay, or
reading before editing.

## Common mistakes

* **The solution in the problem field.** "The problem is that we have no name check" is a solution in disguise. Write what
  happens to people.
* **No non-goals.** Everyone nods in the meeting, and everyone means something else.
* **Only the sunny day.** Ask for each story: what if it is empty, wrong, slow, done twice or not allowed?
* **An MVP that is only minimum.** A wallet without a reliable balance is not an MVP. It is a broken wallet.
* **Throwing it over the wall.** Write the PRD *with* a designer and an engineer. They find the hard case in ten minutes.
* **Writing it once.** The open questions get answers. Put them in, with a date, or remove the document.
* **"As a user" everywhere.** Name the person: a mother who sends money to her son, a shop owner, a support colleague.

## Try it yourself

1. **Repair the story.** "As a user, I want a better history, so that it is better." *Expected:* something like "As a shop
   owner, I want to see today's incoming payments with their sum, so that I can close my cash book in the evening."
2. **Find the missing cases.** A story lets a patient cancel an appointment. Write three cases that are not the sunny day.
   *Expected:* for example too late (one hour before), already cancelled, and somebody else's appointment.
3. **Close the gap.** Add one story to plan A that lets the shop pay, for as few days as possible. What does the program
   print then? *Expected:* with "cash to the driver" for 1 day it prints 31 days and `a shop cannot: receive`.

If you cannot think of a bad case, ask the support team. They have been collecting them for years.

## Mini assignment

Take one theme from the "now" column of your roadmap and write:

* a PRD on one page with the six fields from above. Mark every number as "measured", "from interviews" or "guess";
* four stories, each with at least three acceptance criteria, of which only one is the sunny day;
* the MVP: which stories are in, what is done by hand, and *which question it answers*.

Give the page to somebody who has not heard about it. After five minutes, ask them to explain what will be built and what
will not. Every point they get wrong is a sentence you should rewrite.

## Summary

* A **PRD** explains the problem, the goal, the non-goals and the open questions on one or two pages.
* A **story** describes what a person can do afterwards. The **acceptance criteria** make "done" testable.
* Most of the work hides in the cases that are not sunny.
* An **MVP** is a thin slice through all steps that answers a question. Handwork is allowed.
* Keep the document alive: decide together, write it down the same day.
* Next you will test an idea before anybody writes code: **UX, prototypes and usability tests**.
