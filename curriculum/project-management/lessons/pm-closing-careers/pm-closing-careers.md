---
id: pm-closing-careers
title: "Closing, Lessons and Careers"
module: pm-closing-careers
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [pm-quality-change-vendors]
objectives:
  - "Close a project so that operations can continue without you."
  - "Compare plan and result honestly, including the benefit that comes later."
  - "Turn a retrospective into lessons that somebody else can use."
  - "Plan the way to your first project management job with evidence instead of buzzwords."
challenges: [pm-closing-careers-ch-hidden-knowledge, pm-closing-careers-ch-useful-lesson]
quiz:
  - type: choice
    question: "When is a project really finished?"
    options:
      - "When the software goes live"
      - "When the budget has been used up"
      - "When the result has been accepted, handed over to an owner, and contracts, money and open points have been settled"
      - "When the team has started the next project"
    answer: 2
    explanation: "Going live is one of the last milestones, not the end. Without a handover, the old team remains the unofficial support for years."
  - type: output
    question: "What does this print?"
    code: |
      plan = 1200
      actual = 1500
      print(f"{(actual - plan) / plan:+.0%}")
    answer: "+25%"
    explanation: "300 more than planned, measured against the plan of 1200, is 25%. The + in the format shows the sign for overruns as well."
  - type: choice
    question: "Who should own the system after the project?"
    options:
      - "A named person in operations who knew about it weeks before and has accepted it"
      - "The project manager, because they know it best"
      - "The vendor, because they built it"
      - "The whole organisation together"
    answer: 0
    explanation: "Operations go on after the project team has been dissolved. The owner has to be able to help shape the handover and not be surprised by it."
  - type: choice
    question: "Which lesson learned will help the next project most?"
    options:
      - "Communication should be improved"
      - "The team was great"
      - "The bank was slow again"
      - "Bank contracts took 7 weeks instead of 2; request the contract in the first week and plan 8 weeks for it"
    answer: 3
    explanation: "It contains a fact, a number and an action for a certain moment. The others are opinions that nobody can act on."
  - type: output
    question: "What does this print?"
    code: |
      open_points = ["password list", "training video"]
      if open_points:
          print("not closed:", len(open_points))
      else:
          print("closed")
    answer: "not closed: 2"
    explanation: "A list with content counts as true. Two open points are not a disaster, but each needs a name and a date before the team goes apart."
  - type: choice
    question: "The project was cancelled after half the time. Does it need a closing?"
    options:
      - "No, because there is no result"
      - "Yes: secure the usable parts, end contracts, explain the reason and record the lessons"
      - "Only if the sponsor asks for it"
      - "No, it is better not to talk about it any more"
    answer: 1
    explanation: "Cancelled projects still have running contracts, data and people with experience. Often they contain the most valuable lessons."
  - type: choice
    question: "You are applying for your first PM job without the title. What convinces most?"
    options:
      - "A list of all the PM tools you have heard of"
      - "The sentence 'I am a born leader'"
      - "A concrete case: starting point, what you did, the result with a number, and what you would do differently"
      - "The remark that you can learn everything quickly"
    answer: 2
    explanation: "A case can be checked and invites questions. A student event with a budget, a deadline and a problem says more than a certificate without any story."
exercise:
  prompt: >
    The closing report should show by how many percent the cost was above the plan. The program divides by the actual cost, so the overrun looks smaller than
    it was. Correct the function: the deviation is measured against the plan.
  language: python
  starter: |
    def deviation(plan, actual):
        return (actual - plan) / actual

    print(f"booking page: {deviation(400, 500):+.0%}")
    print(f"training: {deviation(200, 150):+.0%}")
  expectedOutput: |
    booking page: +25%
    training: -25%
  hint: "The question is: how much of the PLAN is the difference? The plan therefore belongs below the line."
  solution: |
    def deviation(plan, actual):
        return (actual - plan) / plan

    print(f"booking page: {deviation(400, 500):+.0%}")
    print(f"training: {deviation(200, 150):+.0%}")
---

## Why it matters

The end of a project is strangely quiet. The system is running, there was cake, and on Monday everybody is working on something new. Three months later the clinic calls: Who has the password for the SMS account? Why does the
invoice still come every month? And why do the patients still wait as long as before?

A project that has not been closed does not disappear. It lives on as calls, costs and guilty feelings. A clean ending takes a few days, and it gives you two things that you can get at no other time: an honest look at what you
achieved, and a story with which you can win the next project or the next job.

## The simple explanation

Closing has five parts:

1. **Acceptance.** The sponsor confirms in writing that the result meets the agreed criteria, or names the open points with a date.
2. **Handover.** Operations take over: an owner, documentation, access data, support contract, training. It begins weeks *before* the end.
3. **Settlement.** Final invoices are paid, contracts and accounts that are no longer needed are ended, and the budget is closed.
4. **Evaluation.** Plan and result are placed side by side: scope, time, cost, quality. And the **benefit** gets a date on which it is measured.
5. **Farewell.** Lessons are recorded, people are thanked by name, and their line managers hear what they achieved.

An **output** is what you delivered (a booking page). The **benefit** is why somebody paid for it (shorter waiting). Often the benefit can only be seen months later, when the project no longer exists. That is why the closing report names a person
who will measure it.

A **retrospective** looks at the work and not at the guilty. Good rounds follow the same path: What did we expect? What happened? Why? What do we do differently next time, starting when, and who? In agile teams this takes place in each sprint, and the one at the end then only
collects what matters to others.

Cancelled projects are closed in the same way. A sponsor who stops a hopeless project has done something right.

## Real-world analogy

You move out of a rented flat. You could simply lock the door and leave. Then the electricity bill keeps running in your name, the neighbour does not know what to do with your post, and you never see the deposit again.

Or you go through the rooms with the owner, write down the meter reading, hand over the keys, cancel the contracts and leave a note: "The tap in the kitchen must be closed firmly." The new tenant is grateful for this one sentence for years. That is a
handover: not everything you know, but what the next person will need.

## Visual explanation

```text
 weeks before launch        launch     weeks after                   3-6 months
      -6        -3             0          +2            +4               later
       |         |             |           |             |                |
 name the    operations     go live     acceptance   closing report,   measure the
 new owner   work along,                in writing,  contracts ended,  BENEFIT
             documents                  open points  thanks, team      (named
             are tested                 with dates   released          person)
       |<------- handover ------------------>|
                               |<- project team helps ->|
                                                         |<- operations alone ->
```

## Code example

The appointment system of Doya Clinic (fictional) went live five weeks late and without the SMS reminder, as agreed with the sponsor. For the closing report, the project manager compares plan and result, in thousand taka:

```python
packages = {                      # planned, actual
    "Project management": (120, 150),
    "Booking page":       (400, 590),
    "Reception desk":     (240, 260),
    "SMS reminder":       (100, 0),
    "Launch":             (340, 400),
}

for name, (plan, actual) in packages.items():
    difference = actual - plan
    print(f"{name:19} {plan:5} {actual:5} {difference:+5} {difference / plan:+5.0%}")

plan_total = sum(plan for plan, actual in packages.values())
actual_total = sum(actual for plan, actual in packages.values())
print(f"Total: {actual_total} instead of {plan_total} "
      f"({(actual_total - plan_total) / plan_total:+.0%})")
```

It prints:

```text
Project management    120   150   +30  +25%
Booking page          400   590  +190  +48%
Reception desk        240   260   +20   +8%
SMS reminder          100     0  -100 -100%
Launch                340   400   +60  +18%
Total: 1400 instead of 1200 (+17%)
```

## Step-by-step walkthrough

1. Each package has two numbers: what was planned and what the accounts say.
2. `:+5` in the output shows the sign and keeps five places. Plus means more expensive than planned.
3. The total says +17%, and that sounds acceptable. But 100 of the plan was never delivered. Without the SMS, the comparison is 1400 against 1100, that is +27%. A closing report has to say this without being asked.
4. The booking page accounts for the largest part. The reason is known from the earlier reports: the booking rules changed three times.
5. The table answers "What did it cost?" but not "Was it worth it?" For that, another line belongs in the report:

```text
BENEFIT   Waiting time, average   before 74 min   goal below 30 min
          Measured on             15 September, by Ms Akter, reception
          If not reached          Head doctor and Ms Akter decide on
                                  the SMS reminder as a separate project
```

## Another worked example

In the final retrospective, the team collects sentences. The first versions are honest but useless. The project manager asks "What exactly?" and "What should the next team do, and when?" until they can stand alone:

| First version | Usable lesson |
|---|---|
| "The rules changed all the time" | The booking rules changed 3 times and cost about 190,000 taka. **Next time:** before programming, have two doctors go through ten real appointments, and get the rules signed. |
| "Reception was great" | Two receptionists tested from week 3 and found 14 of 22 errors. **Keep:** agree on two hours per week with the head of department in the charter. |
| "Nobody knew who had the passwords" | It took 4 days to find the SMS account. **Next time:** an access list from day 1, with a named keeper. |

One of the team members, Rima, had led the training on the side. She is looking for her first job as a project manager, and turns the same facts into a story for her CV and an interview:

```text
CV    Organised the training for a clinic's new appointment system:
      34 staff in 9 groups within 3 weeks, without closing reception;
      calls to support in the first week: 11 (previous system: not
      measured).

Interview, two minutes
      SITUATION  Launch date fixed, reception works in three shifts.
      TASK       Train all 34 people before launch.
      ACTION     I asked the shift leaders first, planned groups of
                 four and trained two receptionists as helpers.
      RESULT     33 of 34 trained in time; one was ill, and a helper
                 trained her in the first week.
      LEARNED    I forgot the night shift at first. Today I would ask
                 "Who works when nobody sees them?" on the first day.
```

What is new here:

* A lesson has a fact, a number, an action and a moment. Good things are recorded too, so that they are repeated on purpose.
* Rima writes what **she** did and not what "we" did. She does not invent a comparison: "not measured" is more credible than a nice percentage.
* The mistake at the end does not make her weaker. Interviewers ask for one anyway, and those who have none have not looked closely.

## Your way to the first job

Few people start with the title "project manager". Common first steps are project coordinator, project management officer, Scrum Master in a small team, or a specialist role in which you take over the planning. If you are a developer, tester or
analyst, offer to lead one thing with a beginning and an end: a move, a launch, a training.

**Certificates** open doors to interviews, but they do not lead the conversation. As of December 2026, these are well known:

| Certificate | Organisation | Good to know |
|---|---|---|
| **CAPM** | PMI | For beginners: a school-leaving certificate and training hours in project management are required, but no experience in leading projects |
| **PMP** | PMI | For experienced people: several years of leading projects and training hours are required. The exam was renewed in July 2026, so use up-to-date material |
| **PSM I** | Scrum.org | On Scrum. A course is recommended but not required, and the certificate does not expire |
| **CSM** | Scrum Alliance | On Scrum. It has to be renewed every two years |

Requirements and prices change. Read the page of the organisation itself before you pay, and not the advert of a course provider. And first look at ten job adverts in your city: which certificate is really asked for there?

**Your portfolio** counts at least as much: the charter, WBS, schedule, risk register, status report and change request from this track, for one continuous project. Remove confidential names and numbers of real employers first.

## Common mistakes

* **The team leaves before the handover.** Then operations discover the gaps, and nobody is left to answer. Plan the handover as a package with days and names.
* **Documentation nobody has tried.** Let the new owner carry out three tasks with it while you stay silent and watch.
* **A closing report as an advert.** If everything was "successful", nobody will learn, and the next sponsor will not believe you.
* **A retrospective as a court.** As soon as names stand next to mistakes, everybody falls silent. Ask about conditions: "What made it easy to overlook this?"
* **Lessons in a drawer.** Read them at the *start* of the next project. Put them on the agenda of its first meeting.
* **Forgetting the benefit.** Without a date and a name, nobody will ever measure whether it was worth it.
* **Collecting certificates instead of experience.** One small project that you really led beats three logos in your profile.

## Try it yourself

1. **Compare fairly.** Remove the line "SMS reminder" from the code example. *Expected:* `Total: 1400 instead of 1100 (+27%)`. Same money, different story, and only one of the two compares like with like.
2. **Repair the lesson.** "We should have tested earlier." *Expected:* fact, number, action and moment, for example "The first test with real patients was in week 11 and found 9 errors. Next time: five patients try the first screen
   in week 4".
3. **Output or benefit?** (a) 120 scanners installed, (b) 30% fewer lost parcels, (c) new admission form online, (d) parents need no day off for admission. *Expected:* (a) and (c) are outputs, (b) and (d) benefits.

For drill 3, name the person you would ask to measure (b) after four months.

## Mini assignment

Close the project that has accompanied you through this track. Write a closing report of at most two pages: result against goals, plan against actual cost and time, open points with name and date, a handover list with at least eight entries, and the benefit with
the person who will measure it. Add three lessons in the form of the table above, one of them about something that went well. Then write your own story with situation, task, action, result and learned, and tell it to someone in two
minutes. Ask afterwards: "What did *I* do in this story?" If the answer is unclear, there is still too much "we" in it.

## Summary

* Closing means: acceptance, handover, settlement, evaluation, farewell. This also applies to cancelled projects.
* The handover begins weeks before the end and has a named owner in operations.
* Compare like with like, and say what was not delivered.
* The output is delivered at the end, the benefit is measured later. Both belong in the report.
* A usable lesson has a fact, a number, an action and a moment.
* You reach the first PM job through small projects you have really led, a portfolio and an honest story. You have now practised all the parts. Choose a small project and begin.
