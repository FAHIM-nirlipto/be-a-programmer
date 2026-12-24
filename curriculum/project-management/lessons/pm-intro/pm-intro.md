---
id: pm-intro
title: "What a Project Manager Does"
module: pm-intro
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: []
objectives:
  - "Tell a project apart from operations, and say why the difference changes how you manage it."
  - "Explain how scope, time, cost and quality pull on each other, and offer a sponsor real options."
  - "Separate the work of a project manager, a product manager and a business analyst."
  - "Describe what a project manager does in an ordinary week."
challenges: [pm-intro-ch-capacity-gap, pm-intro-ch-whose-decision]
quiz:
  - type: choice
    question: "Which of these is a project?"
    options:
      - "Answering customer calls for a mobile wallet every day"
      - "Paying staff salaries on the last working day of each month"
      - "Moving the wallet's customer records to a new system before the old contract ends"
      - "Checking the server backup report every morning"
    answer: 2
    explanation: "The move has an end and produces something unique. The other three repeat without a planned end, so they are operations."
  - type: choice
    question: "The sponsor adds two features and says the date, the budget and the quality must stay the same. What is the best first response?"
    options:
      - "Accept, and ask the team to work weekends until it is done"
      - "Refuse, because scope is never allowed to change after the start"
      - "Accept, and mention the risk in the closing report"
      - "Show the effect of the two features and give options: a later date, more budget, or something else removed"
    answer: 3
    explanation: "Scope may change, but its cost must be visible. A project manager brings options and lets the person with authority choose."
  - type: output
    question: "What does this print?"
    code: |
      work_days = 60
      people = 3
      days_per_person_per_week = 4
      print(work_days / (people * days_per_person_per_week))
    answer: "5.0"
    explanation: "Three people deliver 3 x 4 = 12 work days per week. 60 / 12 = 5.0 weeks. The / operator always gives a decimal number in Python."
  - type: choice
    question: "Who normally answers the question 'Should we build this feature for our customers at all?'"
    options:
      - "The product manager"
      - "The project manager"
      - "The business analyst"
      - "The tester"
    answer: 0
    explanation: "Value and priority belong to the product manager. The project manager organises delivery, and the business analyst makes needs and rules clear."
  - type: choice
    question: "A project delivered on the planned day and within budget, but the clinic went back to paper after two weeks. How should you describe it?"
    options:
      - "A full success, because time and cost were met"
      - "The delivery targets were met, but the expected benefit was not reached"
      - "A failure of the clinic, which has nothing to do with the project"
      - "An operation, because the clinic kept working"
    answer: 1
    explanation: "Finishing on time is one measure. A project exists to give someone a benefit, so an unused result must be reported honestly as a problem."
  - type: output
    question: "What does this print?"
    code: |
      needed = 90
      available = 72
      gap = needed - available
      if gap > 0:
          print("short by", gap)
      else:
          print("fits")
    answer: "short by 18"
    explanation: "90 days of work do not fit in 72 available days. The gap is 18, which is greater than 0, so the first branch runs."
  - type: choice
    question: "A programmer tells you on Monday that the payment part will be late. The status meeting is on Thursday. What do you do?"
    options:
      - "Wait for Thursday so that everyone hears it at the same time"
      - "Ask the programmer to keep it quiet until the delay is certain"
      - "Find out the effect now, tell the sponsor early, and bring options with the news"
      - "Change the plan so the delay is not visible"
    answer: 2
    explanation: "Early bad news leaves time to act. Three days can be the difference between a small change and a missed launch."
exercise:
  prompt: >
    The program compares the work of a project with the time the team has. It assumes that every person is
    available all 5 days of the week. Real people also have meetings, support calls and leave. Change ONE number so
    that each person gives 4 project days per week, and run it again.
  language: python
  starter: |
    work_days = 150
    people = 5
    weeks = 6
    days_per_person = 5

    available = people * weeks * days_per_person
    print("available:", available)
    print("gap:", work_days - available)
  expectedOutput: |
    available: 120
    gap: 30
  hint: "Look for the variable that says how many days one person works on the project in a week."
  solution: |
    work_days = 150
    people = 5
    weeks = 6
    days_per_person = 4

    available = people * weeks * days_per_person
    print("available:", available)
    print("gap:", work_days - available)
---

## Why it matters

Most projects that go wrong do not fail because the programmers could not program. They go wrong because two people
understood the goal differently, because nobody asked who approves the text on the payment page, or because everyone
knew about a delay except the person who had already announced the date. Someone has to look after the whole thing:
the goal, the agreements, the order of work and the uncomfortable news. That is the job of the **project manager** (PM).

You do not need to write code to be good at it. You need to ask clear questions, do honest arithmetic and write things
down. This track shows you how, with documents you can copy and small programs that do the sums.

## The simple explanation

A **project** is temporary work that creates something unique: a product, a service or a result. It has a beginning and
an end. **Operations** are the ongoing work that keeps an organisation running, and they repeat.

| Project | Operations |
|---|---|
| Build an online admission form for a school | Answer parents' questions about admission every day |
| Move a clinic from paper files to a computer system | Register the patients who come in each morning |
| Open a second warehouse for an online shop | Pack and send today's orders |

The difference matters because the two are managed differently. Operations are improved by repeating the same steps
better each time. A project is done for the first time, so its plan is full of guesses, and part of your job is to find
the wrong guesses early.

Every project lives inside **constraints**. The best known are:

* **Scope** - what will be delivered.
* **Time** - when it must be ready.
* **Cost** - the money and people available.
* **Quality** - how well it has to work.

They are connected. If scope grows, time or cost must grow too, or quality will quietly pay the bill. A good PM
never says only "impossible". A good PM says: "Here are three ways to do it, and here is what each one costs."

Three jobs are often mixed up, sometimes even in job adverts:

| Role | Main question | Typical output |
|---|---|---|
| **Product manager** | What is worth building, for whom, and why? | Product goals, priorities, roadmap |
| **Business analyst** | What exactly is needed, and which rules apply? | Process maps, requirements, acceptance criteria |
| **Project manager** | How do we deliver it, by when, with whom, at what cost and risk? | Plan, budget, risk list, status report |

In a small company one person may do all three. That works, as long as they know which question they are answering at
the moment.

## Real-world analogy

Think of the person who organises a wedding. The couple decides what kind of wedding they want. The cook cooks, the
decorator decorates, and the photographer takes photos, each far better than the organiser could. The organiser knows
that the stage must be ready before the lights go up, that the hall has to be paid for by Friday, and that the uncle who
is paying has to approve the menu. When rain is forecast on Tuesday, the family hears about it on Tuesday, together with
the price of a tent.

The organiser cooks nothing, yet without them the food arrives before the tables.

## Visual explanation

What the project manager stands between, and what moves in each direction:

```text
   SPONSOR  (pays, decides, removes obstacles)
      |  goal, money, limits          ^  honest status, options, decisions needed
      v                               |
   +----------------- PROJECT MANAGER -----------------+
   |  goal - plan - people - risks - changes - report  |
   +---------------------------------------------------+
      |  clear priorities, answers    ^  progress, problems, estimates
      v                               |
   TEAM  (analysts, designers, developers, testers)
```

## Code example

Nodi Soft, a small fictional company in Khulna, has promised a school an online admission system in 8 weeks. The team
estimates 180 work days. Is the promise realistic? You can answer that with four numbers.

```python
import math

work_days = 180          # estimated effort for the whole scope
people = 4
weeks = 8
days_per_person = 4      # project days one person really has per week

capacity = people * weeks * days_per_person
gap = work_days - capacity

print("Capacity:", capacity, "days")
print("Gap:", gap, "days")

if gap > 0:
    more_weeks = math.ceil(work_days / (people * days_per_person))
    more_people = math.ceil(work_days / (weeks * days_per_person))
    print("Option A - time:  ", more_weeks, "weeks instead of", weeks)
    print("Option B - people:", more_people, "people instead of", people)
    print("Option C - scope:  remove", gap, "days of work")
else:
    print("The plan fits, with", -gap, "days to spare")
```

It prints:

```text
Capacity: 128 days
Gap: 52 days
Option A - time:   12 weeks instead of 8
Option B - people: 6 people instead of 4
Option C - scope:  remove 52 days of work
```

## Step-by-step walkthrough

1. `work_days` is **effort**: how much work there is, whoever does it. 180 work days means one person for 180 days, or
   roughly four people for 45 days.
2. `days_per_person = 4` is the honest part. A week has five working days, but people have meetings, support calls,
   illness and leave. Planning with 5 is the most common way to promise too much.
3. `capacity` multiplies people, weeks and days: 4 x 8 x 4 = 128 days.
4. `gap` is 52. The team has not failed, and nobody is lazy. The promise and the arithmetic simply do not match.
5. `math.ceil` rounds **up**: 180 / 16 is 11.25 weeks, and a school cannot use a system that is a quarter finished, so we
   say 12.
6. The program ends with options. The PM does not choose alone. The sponsor decides, because the sponsor owns the money
   and the goal.

Treat option B with suspicion. New people need time to learn, and they need help from the people who are already busy.
Six people are not automatically 1.5 times as fast as four. Say this aloud when you present the options.

## Another worked example

Now the same thinking without code. It is Monday morning at Nodi Soft, and the school's principal, who is the sponsor,
writes: *"Parents must also be able to pay the fee by mobile wallet. Same date please, the notice is already printed."*

Here is the note the project manager sends back that afternoon:

```text
To:       Principal (sponsor)
Subject:  Mobile wallet payment - decision needed by Wednesday

Request   Parents pay the admission fee inside the form.
Effect    About 15 more work days, plus the wallet company's approval,
          whose duration we do not control.
Options   1. Keep the date. Launch the form without payment; parents pay
             at the bank as last year. Payment follows 4 weeks later.
          2. Add payment now. Launch moves by 2 weeks.
          3. Keep date and payment. Remove the SMS notices and the
             seat-plan report from the first version.
Advice    Option 1. A late approval then cannot block the admission.
Needed    Your choice by Wednesday, 4 pm. Until then we continue
          with the current plan.
```

What is new here:

* The answer is neither "yes" nor "no". It describes the **effect** and gives three real choices.
* The note separates what the team controls (15 days of work) from what it does not (an outside approval). The second is
  a **risk**, and it is the reason behind the advice.
* It says who decides, by when, and what happens until then. Without the last line, the team would stop and wait.
* It is written down. In two months, nobody will remember the phone call the same way.

A PM's ordinary week consists mostly of such small things: asking what is blocked, checking the next deadlines, writing
down decisions, updating the risk list, and telling people things before they have to ask.

## Common mistakes

* **Being a messenger only.** Forwarding emails between the client and the team adds delay, not value. Understand the
  problem, then pass on a clear question or a decision.
* **Planning with 100% availability.** Nobody has five free days a week. Ask the team what they really have.
* **Saying yes to be polite.** A friendly yes on Monday becomes an angry phone call in the last week. Give the effect and
  the options instead.
* **Hiding a delay until it is certain.** By then the choices are gone. "We may lose a week, I will know on Wednesday" is
  a professional sentence.
* **Deciding what others should decide.** The PM does not pick the database, and does not cancel a feature alone either.
  Make sure the right person decides, in time.
* **Treating the final date as the only goal.** A system delivered on time that nobody uses has not helped anyone.

## Try it yourself

Use a notebook, or change the numbers in the code example.

1. **Project or operations?** Sort these: printing daily sales reports; opening an online shop for a boutique; repairing
   garments machines as they break; training 200 teachers on a new system before January. *Expected:* the shop and the
   training are projects, the other two are operations.
2. **A smaller promise.** In the code example, set `work_days` to 100 and leave the rest unchanged. *Expected:* the last line
   says the plan fits, with 28 days to spare.
3. **Whose question is it?** Write PM, product manager or BA next to each: "Which discount rule applies when a student has
   two siblings?", "Is it worth supporting English?", "Who covers for the tester next week?" *Expected:* BA, product
   manager, PM.

If you hesitate on the third drill, ask which decision the question leads to: value, rules or delivery.

## Mini assignment

Choose a project you know: a family event, moving house, a university assignment, a website for a relative's shop. On one
page, write the goal in one sentence, the start and end, one line for each of the four constraints, and the name of the
person who can change them. Then imagine that person adds one wish without moving the date. Write the note you would send
them, using the format from the second worked example: request, effect, at least two options, your advice, and the
decision needed.

## Summary

* A project is temporary and creates something unique; operations are ongoing and repeat.
* Scope, time, cost and quality are connected. Changing one has a price in the others.
* The product manager asks what is worth building, the business analyst what exactly is needed, the project manager how
  to deliver it.
* Capacity is people x weeks x **realistic** days. Compare it with the effort before you promise a date.
* Bring effects and options, let the right person decide, and give bad news early.
* Next you will choose a way of working: predictive, agile or hybrid.
