---
id: fund-sdlc
title: The Software Development Lifecycle
module: fund-sdlc
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-git-github]
objectives:
  - Name the phases of the software development lifecycle and what happens in each.
  - Compare waterfall and agile ways of working.
  - Explain Scrum basics - backlog, sprint, stand-up, review and retrospective.
  - Describe how environments (dev, test, staging, production) and CI/CD move code to users.
challenges: [fund-sdlc-ch-pipeline-gate, fund-sdlc-ch-which-ceremony, fund-debugging-mindset-ch-fix-average]
quiz:
  - type: choice
    question: In which phase do you find out WHAT the users actually need?
    options: ["Deployment", "Requirements / analysis", "Maintenance", "Testing"]
    answer: 1
    explanation: Requirements analysis turns a vague idea into concrete, testable needs before design and coding start.
  - type: choice
    question: What is the main difference between waterfall and agile?
    options:
      - "Agile has no planning at all"
      - "Waterfall finishes each phase once in order; agile repeats all phases in short cycles"
      - "Waterfall is only for Java projects"
      - "Agile does not test software"
    answer: 1
    explanation: Agile works in short iterations that each plan, build, test and deliver a small slice; waterfall does each phase once for the whole project.
  - type: output
    question: What does this print?
    code: |
      stages = ["plan", "build", "test", "release"]
      print(stages.index("test") + 1, "of", len(stages))
    answer: "3 of 4"
    explanation: index("test") is 2 because counting starts at 0, plus 1 gives 3; the list has 4 items.
  - type: choice
    question: Where should real customers use the software?
    options: ["The development environment", "The staging environment", "The production environment", "Your laptop"]
    answer: 2
    explanation: Production is the live system. Staging is a copy for final checks, dev is for developers.
  - type: output
    question: What does this print?
    code: |
      sprint_points = [5, 3, 8, 2]
      done = [True, False, True, True]
      print(sum(p for p, d in zip(sprint_points, done) if d))
    answer: "15"
    explanation: Only finished stories count - 5 + 8 + 2 = 15. This sum is the team's velocity for the sprint.
  - type: output
    question: What does this print?
    code: |
      board = {"To do": 4, "In progress": 3, "Done": 5}
      limit = 3
      print("start new work" if board["In progress"] < limit else "finish something first")
    answer: "finish something first"
    explanation: There are already 3 items in progress and the limit is 3, so 3 < 3 is False. A work-in-progress limit tells the team to finish before starting.
  - type: choice
    question: In the middle of a sprint a customer asks for a large new feature. What is the usual Scrum response?
    options:
      - "The developer who heard it starts coding it immediately"
      - "The product owner adds it to the product backlog and orders it against the other items"
      - "It is rejected forever"
      - "The team switches to waterfall"
    answer: 1
    explanation: New requests go to the backlog, where the product owner prioritises them. The current sprint goal is protected, and the feature can be planned in a coming sprint.
---

## Why it matters

Writing code is only one part of building software. Before code there is the question "what should we build?",
and after code comes testing, releasing, watching it in production and fixing it for years. Companies organise this
journey with a **software development lifecycle (SDLC)** and a way of working such as **Scrum** or **Kanban**. In
your first job you will be dropped into one of these processes on day one: you will get tickets, attend a
stand-up, open pull requests and see your code move from "dev" to "production". Knowing the map makes you useful
much faster - and interviewers often ask about it.

## The simple explanation

The classic SDLC has six phases:

1. **Planning** - Is the idea worth doing? What is the budget and deadline?
2. **Requirements / analysis** - What exactly must the software do? Often written as *user stories*:
   "As a student, I want to download my marksheet as PDF so that I can send it to a university."
3. **Design** - How will it be built? Architecture, database tables, API endpoints, screen sketches.
4. **Implementation** - Writing the code, in small commits, with code review.
5. **Testing** - Unit tests, integration tests, manual and automated checks that it really works.
6. **Deployment and maintenance** - Releasing to users, monitoring, fixing bugs, adding improvements.

**Waterfall** walks through these phases once, in order, for the whole project. It suits work where requirements
truly cannot change (some government or hardware projects), but if the customer changes their mind late, it is
expensive.

**Agile** goes through all phases in **short cycles** (often 1-3 weeks), delivering a small working piece each
time and adjusting based on feedback. Most software companies work this way.

**Scrum** is the most popular agile framework:

* **Product backlog** - an ordered list of everything that might be built, owned by the **product owner**.
* **Sprint** - a fixed time box (commonly 2 weeks). The team picks items from the backlog in **sprint planning**.
* **Daily stand-up** - 15 minutes: what I did yesterday, what I will do today, what is blocking me.
* **Sprint review** - show the working software to stakeholders.
* **Retrospective** - the team discusses how to work better next sprint.
* The **Scrum master** helps the team follow the process and removes blockers.

**Kanban** is a lighter alternative: a board with columns (To do, In progress, Review, Done) and a limit on how
many items may be "in progress" at once.

**Environments and CI/CD:** code usually travels through several copies of the system:

* **dev** - where developers try things,
* **test / QA** - where testers check features,
* **staging** - a production-like copy for final checks,
* **production** - the real system with real users and real data.

**CI (continuous integration)** automatically builds and tests every push. **CD (continuous delivery /
deployment)** automatically prepares or performs the release once the tests pass.

## Real-world analogy

Building a house follows the same lifecycle. The family decides they can afford it (planning), explains they need
three bedrooms and a home office (requirements), an architect draws plans (design), builders construct it
(implementation), an inspector checks wiring and plumbing (testing), the family moves in and calls a plumber when
a pipe leaks (deployment and maintenance).

A **waterfall** house is designed completely before the first brick. An **agile** approach is more like building
one usable room first, letting the family live in it, then adding the next room based on what they learned -
"actually, the office needs more light".

## Visual explanation

```text
 WATERFALL (once, in order)
 Plan -> Requirements -> Design -> Build -> Test -> Deploy -> Maintain

 AGILE / SCRUM (repeat every sprint)
          +-------------------------------------------+
          |  sprint planning                          |
 backlog -+-> design -> build -> test -> review/demo -+--> working increment
   ^      |      daily stand-up every morning         |
   |      +----------------- retrospective -----------+
   +---------------- feedback from users -------------+

 CODE'S JOURNEY TO USERS
 laptop --git push--> CI (build + tests) --> dev --> test/QA --> staging --> production
```

## Code example

A tiny simulation of a Kanban board. Each ticket moves through the workflow; the program refuses to skip a step,
just as a real team does not deploy code that was never reviewed.

```python
WORKFLOW = ["To do", "In progress", "Code review", "Testing", "Done"]

tickets = {
    "BAP-101": {"title": "Login page", "status": "Testing", "points": 5},
    "BAP-102": {"title": "Export marksheet PDF", "status": "In progress", "points": 8},
    "BAP-103": {"title": "Fix typo on home page", "status": "To do", "points": 1},
}

def move(ticket_id, new_status):
    ticket = tickets[ticket_id]
    current = WORKFLOW.index(ticket["status"])
    target = WORKFLOW.index(new_status)
    if target != current + 1:
        print(f"{ticket_id}: cannot jump from '{ticket['status']}' to '{new_status}'")
        return
    ticket["status"] = new_status
    print(f"{ticket_id}: moved to '{new_status}'")

move("BAP-101", "Done")
move("BAP-103", "Done")
move("BAP-102", "Code review")

print()
for column in WORKFLOW:
    ids = [tid for tid, t in tickets.items() if t["status"] == column]
    print(f"{column:12} | {', '.join(ids) if ids else '-'}")

velocity = sum(t["points"] for t in tickets.values() if t["status"] == "Done")
print("\nStory points done this sprint:", velocity)
```

## Step-by-step walkthrough

1. `WORKFLOW` is an ordered list of board columns. The order matters, just like the order of SDLC phases.
2. Each ticket has an id (like a Jira key), a title, a status and **story points** - a rough size estimate the team
   agrees on.
3. `move()` finds the position of the current and target column with `index()`. Only a move of exactly one step
   forward is allowed.
4. `BAP-101` goes from Testing to Done - allowed. `BAP-103` tries to jump from To do straight to Done - refused,
   because it skipped development, review and testing.
5. The loop over `WORKFLOW` prints the board column by column, the way you see it in Jira, Trello or GitHub
   Projects.
6. **Velocity** is the sum of story points finished in a sprint. Teams use it to plan how much they can take on
   next time, not to compare people.

## Another worked example

The board above moved tickets one step at a time. Here we look at the moment before that: **sprint planning**. The
team has a backlog ordered by priority and can finish about 16 story points per sprint, so it must decide what goes
in and what waits.

```python
CAPACITY = 16

backlog = [
    ("Student login", 5, True),
    ("Online fee payment", 13, True),
    ("Download marksheet", 8, True),
    ("Dark mode", 3, False),
    ("Fix slow search", 3, True),
]

sprint = []
waiting = []
used = 0
for title, points, ready in backlog:          # already ordered by priority
    if not ready:
        waiting.append(f"{title} (requirement unclear)")
    elif used + points > CAPACITY:
        waiting.append(f"{title} (no room this sprint)")
    else:
        sprint.append(title)
        used += points

print("Sprint:", ", ".join(sprint))
print(f"Planned {used} of {CAPACITY} points")
for item in waiting:
    print("Later:", item)
```

What is new here:

* Each backlog item carries a third fact: is it **ready**? Many teams call this the *definition of ready* - an item
  with an unclear requirement ("Dark mode": which screens?) is not started, however small it is.
* "Online fee payment" is 13 points. It does not fit after the 5-point login, so it waits. In a real team you would
  split it into smaller stories such as "show the amount due" and "pay by mobile banking".
* The loop keeps going after a big item is skipped, so smaller items that still fit are taken: the sprint is
  `Student login, Download marksheet, Fix slow search` and the program prints `Planned 16 of 16 points`.
* The three `Later:` lines do not mean "rejected". Those items stay in the backlog and are discussed again at the
  next planning.

## Common mistakes

* **Starting to code before the requirement is clear.** Ask questions first. "What should happen if the file is
  empty?" is cheaper to answer before coding than after release.
* **Thinking agile means "no documentation, no plan".** Agile plans every sprint; it simply plans in smaller pieces
  and adapts.
* **Huge tickets.** A task that takes three weeks hides problems. Split it until each piece fits in a day or two.
* **Testing only at the end.** Bugs found late are the most expensive. Write tests while you build.
* **"Works on my machine".** If it was not tested in an environment like production (staging), it was not really
  tested.
* **Silent blockers.** If you are stuck for hours, say it at stand-up. That is what the meeting is for.

## Try it yourself

Three short thinking and coding tasks.

1. **Name the phase.** For each situation write the SDLC phase: (a) you interview a shopkeeper about how she records
   sales, (b) you draw the database tables, (c) you restart a crashed server at night. *Expected:* requirements,
   design, maintenance.
2. **Write one user story.** A library wants members to renew a borrowed book online. Write the story and two
   acceptance criteria. *Expected:* a sentence in the form "As a ..., I want ... so that ..." and two checks that can
   each be answered with yes or no.
3. **Change the capacity.** In the worked example set `CAPACITY = 24` and predict the sprint before you run it.
   *Expected:* `Student login, Online fee payment, Fix slow search` with `Planned 21 of 24 points`.

If a criterion cannot be tested ("the page should be nice"), rewrite it until a tester could check it.

## Mini assignment

Pick a small app idea, for example "a to-do list for a study group". Write:

1. Three user stories in the form "As a ..., I want ... so that ...".
2. For each story, two **acceptance criteria** - concrete checks that prove it is done.
3. A Kanban board on paper or in a free tool (GitHub Projects, Trello) with the stories split into tasks of at most
   one day each.

Then extend the Python board above: add a `move_back()` function that sends a ticket from "Code review" back to
"In progress" when a reviewer requests changes.

## Summary

* SDLC phases: planning, requirements, design, implementation, testing, deployment and maintenance.
* Waterfall does each phase once in order; agile repeats them in short cycles with constant feedback.
* Scrum: backlog, sprint planning, daily stand-up, review, retrospective; product owner and Scrum master roles.
* Kanban: a board with columns and work-in-progress limits.
* Code travels dev -> test -> staging -> production, pushed along by CI/CD pipelines.
* Next you will learn the most valuable everyday skill in that whole cycle: debugging.
