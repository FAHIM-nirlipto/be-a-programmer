---
id: pm-scrum
title: "Scrum in Practice"
module: pm-scrum
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [pm-risk]
objectives:
  - "Name the three accountabilities, five events and three artifacts of Scrum and say what each is for."
  - "Write a sprint goal that helps the team to decide during the sprint."
  - "Handle new wishes and bad surprises in a running sprint without hiding anything."
  - "Recognise common misuse of Scrum and say what the project manager's work becomes."
challenges: [pm-scrum-ch-honest-velocity, pm-scrum-ch-urgent-wish]
quiz:
  - type: choice
    question: "Who decides how many Product Backlog items the team takes into a sprint?"
    options:
      - "The Product Owner, because they know the value"
      - "The Scrum Master, because they lead the Sprint Planning"
      - "The Developers, because they do the work and know their capacity"
      - "The sponsor, because they pay"
    answer: 2
    explanation: "The Product Owner orders the backlog and proposes a goal, but the Developers select how much they can finish."
  - type: output
    question: "What does this print?"
    code: |
      items = [(5, "done"), (8, "in test"), (3, "done")]
      print(sum(points for points, state in items if state == "done"))
    answer: "8"
    explanation: "Only finished items count: 5 + 3. The item in test does not meet the Definition of Done and brings nothing yet."
  - type: choice
    question: "What is the main purpose of the Daily Scrum?"
    options:
      - "The Scrum Master collects the status for the management report"
      - "The Developers check the progress towards the Sprint Goal and adapt their plan for the next day"
      - "Everybody proves that they were busy yesterday"
      - "The Product Owner distributes the tasks of the day"
    answer: 1
    explanation: "It is a planning meeting of the Developers for the Developers, at most 15 minutes long. A report to a boss is a different meeting with a different effect."
  - type: choice
    question: "On the last day an item is programmed but not tested. Testing is part of the Definition of Done. What happens?"
    options:
      - "It counts as half done"
      - "The sprint is extended by two days"
      - "It is shown in the Sprint Review with the note 'almost finished'"
      - "It is not part of the Increment and returns to the Product Backlog"
    answer: 3
    explanation: "Work that does not meet the Definition of Done is not released and not presented as a result. The sprint keeps its length."
  - type: choice
    question: "Which Sprint Goal helps the team most when time gets short?"
    options:
      - "A shop owner can refund a payment without calling support"
      - "Finish all 11 items"
      - "Work on refunds, login, colours and the report"
      - "Reach 26 points"
    answer: 0
    explanation: "It names a result for somebody. The team can leave something out and still reach it. The other three only repeat the list or a number."
  - type: output
    question: "What does this print?"
    code: |
      done_points = [21, 13, 20]
      print(sum(done_points) / len(done_points))
    answer: "18.0"
    explanation: "54 / 3 = 18.0. For planning the next sprint, this average is a better starting point than the best sprint."
  - type: choice
    question: "Who may cancel a sprint?"
    options:
      - "Any Developer who finds a serious mistake"
      - "The Scrum Master, if the rules are broken"
      - "Only the Product Owner, for example if the Sprint Goal has become obsolete"
      - "The customer, at any time"
    answer: 2
    explanation: "According to the Scrum Guide, only the Product Owner has this authority. In practice it is rare, since a sprint is short anyway."
exercise:
  prompt: >
    The team wants to know how much it usually finishes. Each pair holds the planned and the finished points of a sprint. The program
    calculates the average of the planned points, which is only an average of hopes. Change it so that it uses the finished points.
  language: python
  starter: |
    sprints = [(26, 21), (24, 13), (25, 20)]   # planned, finished

    total = 0
    for planned, finished in sprints:
        total += planned
    print("average:", total / len(sprints))
  expectedOutput: "average: 18.0"
  hint: "Which of the two names in the loop holds what was really completed?"
  solution: |
    sprints = [(26, 21), (24, 13), (25, 20)]   # planned, finished

    total = 0
    for planned, finished in sprints:
        total += finished
    print("average:", total / len(sprints))
---

## Why it matters

Many companies say that they "do Scrum". Look closer and you find a daily meeting of 45 minutes, a list of tasks cut into two-week pieces, and a
manager who distributes them. The words are new, the work is the same, and everybody has more meetings than before.

Scrum is not complicated. The official description, the **Scrum Guide** (the current edition is from November 2020), is shorter than many contracts. It is
hard because it makes things visible: unfinished work, missing decisions, a customer nobody has asked. Those who understand what each part is
*for* can use this. Those who only copy the meetings pay the price without getting the benefit.

## The simple explanation

A small team delivers a usable piece of the product in fixed periods of at most one month, shows it, learns and plans the next piece. Such a period is a
**sprint**. Two weeks are common.

**Three accountabilities** in one team, typically of ten or fewer people:

| Who | Is accountable for | Typical question |
|---|---|---|
| **Product Owner** | The value of the product, the order of the backlog | "What is most worth doing next?" |
| **Developers** | A usable Increment each sprint, and its quality | "How do we do it, and how much can we manage?" |
| **Scrum Master** | Scrum working well, an effective team | "What is stopping us?" |

"Developers" means everybody who works on the result, so testers and designers are included.

**Three artifacts**, each with a commitment that gives it direction:

| Artifact | What it is | Commitment |
|---|---|---|
| **Product Backlog** | Ordered list of what could improve the product | **Product Goal** |
| **Sprint Backlog** | Sprint Goal, selected items and the plan for them | **Sprint Goal** |
| **Increment** | The usable result, together with everything before it | **Definition of Done** |

**Five events.** The sprint is the container, and the other four take place inside it:

| Event | Result | Longest duration for a one-month sprint |
|---|---|---|
| Sprint Planning | Goal, selected items, plan | 8 hours |
| Daily Scrum | Adapted plan for the next day | 15 minutes, always |
| Sprint Review | Feedback from stakeholders, adapted backlog | 4 hours |
| Sprint Retrospective | The most useful improvements for the team | 3 hours |

For shorter sprints, the events are usually shorter too.

And the project manager? The Scrum Guide does not mention one. The *work* does not disappear, it is divided: order and value go to the
Product Owner, daily planning to the Developers, obstacles to the Scrum Master. In larger projects, contracts, budget, other teams
and the bank remain. This is often what a project manager does next to one or more Scrum teams. What they do **not** do is distribute tasks in the Daily Scrum.

Story points, velocity, user stories and burndown charts are popular additions, but they are not part of the Scrum Guide. You may use them, and you may leave them out.

## Real-world analogy

A small restaurant changes its menu every two weeks. The owner knows the guests and decides what matters: "This time we want office workers to have a good
lunch in 20 minutes." The kitchen decides how many dishes it can manage for that. Each morning the cooks discuss for a few minutes who does what
today, because the fish has not come.

A dish goes out only when it is cooked, tasted and hot. "Almost cooked" is not served. After two weeks they ask the guests, and then,
without guests, they talk about why it was always so loud at the stove.

## Visual explanation

One sprint of two weeks:

```text
 PRODUCT BACKLOG          SPRINT (2 weeks)
 ordered by the PO   +--------------------------------------------+
 [1] refund          | Planning   Daily  Daily  ...  Daily        |
 [2] SMS      -----> |    |                                       |
 [3] login           |  SPRINT GOAL  ->  work  ->  INCREMENT      |
 [4] colours         |                             (it is DONE)   |
 [5] ...             |                      Review  Retrospective |
      ^              +------------------------|----------|--------+
      |                                       |          |
      +------- new ideas, new order ----------+          v
                                               better way of working
                                               in the next sprint
```

## Code example

Meghna Wallet (fictional) is a mobile wallet for small shops. The Sprint Goal: **"A shop owner can refund a payment without calling support."** At the end of
the sprint, the team looks at its items twice: once by points and once by the goal.

```python
# title, points, needed for the goal?, done?
items = [
    ("Refund button in the app",  5, True,  True),
    ("Refund limits from finance", 3, True,  True),
    ("SMS to the customer",       3, True,  False),
    ("Faster login",              8, False, True),
    ("New colours",               5, False, True),
    ("Export for support",        2, False, True),
]

planned = sum(points for title, points, goal, done in items)
finished = sum(points for title, points, goal, done in items if done)
missing = [title for title, points, goal, done in items if goal and not done]

print(f"Points: {finished} of {planned} ({finished / planned:.0%})")
print("Sprint Goal reached:", not missing)
print("Missing for the goal:", missing)
```

It prints:

```text
Points: 23 of 26 (88%)
Sprint Goal reached: False
Missing for the goal: ['SMS to the customer']
```

## Step-by-step walkthrough

1. Each item says whether it is needed for the goal. It is normal that not everything is: a sprint may contain small things as well.
2. `finished` counts only items that are done. There is no column for "80%".
3. 88% of the points sounds like a good sprint. Yet customers do not learn that their money is coming back, so they call support. The goal has been missed.
4. The team finished login and colours while the SMS was stuck. The question for the retrospective is not "Who was slow?" but "When did we
   notice, and why did nobody leave the colours to help?"
5. A good Sprint Goal does its work *before* the end. On day 6 it says what can be dropped.

The **Definition of Done** is the shared rule for when something counts. For this team:

```text
DEFINITION OF DONE - Meghna Wallet
[ ] A second developer has read the code
[ ] Automatic tests pass, and refund tests cover 0, the limit and one taka more
[ ] Tested on a cheap phone with a slow connection
[ ] Texts available in Bangla and English
[ ] Installed in the test environment, no known serious error
[ ] The support team knows about it
```

## Another worked example

The next sprint, the same goal, because it was missed. This time the team notices the problem early:

```text
Day 1   Planning. Goal: refund without calling support. 5 items, 18 points.
Day 3   Daily: "The SMS provider has blocked our test account.
        I am waiting." The Scrum Master takes over the phone call.
Day 4   Provider: new contract form needed, 8 working days.
        The goal is in danger.
Day 4   Developers + Product Owner, 15 minutes. Options:
          a) wait and hope
          b) show the refund in the app and by push message,
             SMS later
          c) cancel the sprint
        Decision: b. "New icons" leaves the sprint, push enters.
Day 5   PO tells the head of support: customers without the app
        still have to call until the SMS is ready.
Day 10  Review with three shop owners. Two find the refund button
        at once, the third looks for it under "History".
Day 10  Retro. Improvement: test external accounts BEFORE planning.
        Owner: Tania. It goes into the next Sprint Backlog.
```

What is new here:

* The Daily Scrum was not a status round. It found an obstacle, and someone took it over the same day.
* The **scope** of the sprint was renegotiated between the Developers and the Product Owner. The **goal** and the **quality** stayed. That is what the Scrum Guide allows, and it
  is the opposite of silently delivering less.
* The remaining gap was named: some customers still have to call. Nobody found out from an angry message.
* In the review, users tried the product. A review without outsiders is only a presentation to yourself. "Under History" becomes a new item in the Product Backlog.
* The retrospective ended with one improvement and one name, not with fifteen wishes.

## Common mistakes

* **The Daily as a report to the boss.** You recognise it because everybody looks at one person. Let the Developers talk to each other about the goal.
* **"Almost done" counts.** Three sprints later, there is a mountain of almost-done work that nobody can release.
* **Velocity as a target.** If points are rewarded, estimates grow and the product does not. Velocity helps one team to plan. It never compares two teams.
* **A Product Owner who may not decide.** If every order has to be approved by a committee, the team waits. Either the person gets the authority, or you need the person who has it.
* **A sprint zero that lasts four months.** Requirements phase, design phase, then "sprints" for programming: that is a predictive plan with other names. It can be right, but say so honestly.
* **Changing the sprint every day.** If every wish enters at once, you do not need sprints. Consider Kanban, which comes next.
* **Skipping the retrospective when time is short.** Those are the weeks in which it would have helped most.

## Try it yourself

1. **The goal first.** In the code example, set the SMS to done and "Faster login" to not done. *Expected:* `Points: 18 of 26 (69%)`, goal reached `True`,
   and an empty list. Fewer points, but a better sprint.
2. **Repair the goal.** A clinic's team writes: "Finish appointment items 14 to 21." Turn it into a Sprint Goal. *Expected:* a result for a person, for example "A
   patient can move an appointment on the phone without calling the clinic".
3. **Find the misuse.** "Our Scrum Master assigned the tasks this morning and extended the sprint by three days, because two items were not ready." *Expected:* two mistakes:
   the Developers plan their own work, and a sprint has a fixed length, so unfinished items go back to the Product Backlog.

In drill 1, think about which of the two results you would rather explain to a shop owner.

## Mini assignment

Plan one sprint of two weeks for a product you know, or for the online admission of Shapla Model School. Write a Product Backlog with ten ordered items, a Sprint Goal in one
sentence, the selected items and a Definition of Done with five checkable points. Then roll a dice: on 1 or 2 the most important developer is ill for three
days, on 3 or 4 a director wants something urgent, on 5 or 6 an external service is missing. Write down in ten lines who talks to whom, what
leaves the sprint and what you tell the stakeholders.

## Summary

* Scrum: Product Owner, Developers and Scrum Master deliver a usable Increment in each sprint.
* Three artifacts have three commitments: Product Goal, Sprint Goal, Definition of Done.
* The Sprint Goal is a result for somebody. It helps to decide what may be left out.
* Done means done. What is not done goes back to the Product Backlog and is not reported as a result.
* Points and velocity are optional helpers for planning, never a measure of performance.
* Next comes a method without sprints: Kanban, and the numbers that show how work really flows.
