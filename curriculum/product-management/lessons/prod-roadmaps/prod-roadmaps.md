---
id: prod-roadmaps
title: "Roadmaps"
module: prod-roadmaps
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [prod-prioritization]
objectives:
  - Build a now, next, later roadmap from outcomes instead of features.
  - Check that the work under "now" fits the time the team really has.
  - Answer the question "when?" with a range and a level of confidence.
  - Show the same roadmap to a team, a management board and a customer without contradicting yourself.
challenges: [prod-roadmaps-ch-fill-the-board, prod-roadmaps-ch-promise-in-an-email]
quiz:
  - type: choice
    question: Which line belongs on an outcome roadmap?
    options:
      - "Release version 4.2 of the form module, with all the agreed changes"
      - "Move the photo service to a new server and update the library"
      - "Photos are accepted the first time (rejected photos 30% to 10%)"
      - "Finish 45 tickets from the backlog"
    answer: 2
    explanation: It says what becomes better for someone and how we will see it. The other lines are tasks. They may be necessary, but they belong in the team's plan and not on the roadmap.
  - type: output
    question: A team of 5 plans 4 weeks and keeps 20% free for repairs. What does this print?
    code: |
      people, weeks, keep_free = 5, 4, 0.2
      capacity = people * weeks * (1 - keep_free)
      print(round(capacity))
    answer: "16"
    explanation: 5 x 4 = 20 person-weeks. 20% of them are reserved, so 16 remain for new work.
  - type: choice
    question: What does the word "later" promise on a now, next, later roadmap?
    options:
      - "That we see the problem, but have not decided on a solution or a date"
      - "That the work starts right after the items under \"next\" are finished"
      - "That it will be delivered in the second half of the year"
      - "Nothing at all. It is a polite place for ideas we have rejected"
    answer: 0
    explanation: Later means "we think this matters, and we know little". A rejected idea gets an honest no with a reason. Hiding it under "later" only postpones the disappointment.
  - type: choice
    question: A simulation says 7 weeks with 50% confidence and 8 weeks with 85%. A partner wants to print a date on posters. Which number do you use?
    options:
      - "6 weeks, so that the team feels some pressure and works with more focus"
      - "7 weeks, because it is the most likely value"
      - "7.5 weeks, the middle of the two numbers"
      - "8 weeks, or later, because printed posters cannot be changed"
    answer: 3
    explanation: With 7 weeks you would be late about half of the time. The more expensive a missed date is for others, the more confidence you need before you name it.
  - type: output
    question: What does this print?
    code: |
      items = [("now", 6), ("next", 9), ("now", 5), ("later", None)]
      planned = sum(effort for place, effort in items if place == "now")
      print(planned, "too much" if planned > 10 else "fits")
    answer: "11 too much"
    explanation: Only the two items under "now" count, 6 + 5 = 11, and that is more than 10. The item under "later" has no estimate, and it does not need one yet.
  - type: choice
    question: Two weeks before the end of the quarter, a planned item turns out to help nobody in the usability tests. What should happen to the roadmap?
    options:
      - "Leave it as it is, because a roadmap that changes looks weak"
      - "Take the item out, and tell people what we learned"
      - "Build it anyway, but with half of the features"
      - "Move it to \"later\" and say nothing"
    answer: 1
    explanation: Learning is a good reason to change a plan. What damages trust is a silent change, because then people discover it by themselves.
  - type: choice
    question: Which of these is a real fixed date?
    options:
      - "The founder said in a meeting that \"end of March\" would look good to investors"
      - "The team would like to finish before the holidays"
      - "School admissions open on 1 November, and parents come on that day"
      - "The last quarter ended without a big release"
    answer: 2
    explanation: The outside world sets this date, and it will not move. The other three are wishes. They may be good wishes, but you can talk about them.
exercise:
  prompt: >
    The program says that the plan fits, but it forgets that a quarter of the time is kept free for repairs and surprises.
    Change the line that calculates `capacity`, so that only the remaining part counts. The correct output is
    `capacity: 18` and then `over by 3 person-weeks`.
  language: python
  starter: |
    people, weeks, keep_free = 4, 6, 0.25
    planned = 10 + 3 + 8

    capacity = people * weeks

    print("capacity:", round(capacity))
    if planned > capacity:
        print("over by", round(planned - capacity), "person-weeks")
    else:
        print("fits")
  expectedOutput: |
    capacity: 18
    over by 3 person-weeks
  hint: If a quarter is kept free, the part that remains is 1 - keep_free. Multiply the capacity by it.
  solution: |
    people, weeks, keep_free = 4, 6, 0.25
    planned = 10 + 3 + 8

    capacity = people * weeks * (1 - keep_free)

    print("capacity:", round(capacity))
    if planned > capacity:
        print("over by", round(planned - capacity), "person-weeks")
    else:
        print("fits")
---

## Why it matters

You have chosen what to do first. Now everybody wants to know the rest: sales wants a list for customers, the director wants
dates, and the engineers want to know whether next month will be different from what they were told last month.

Many teams answer with a coloured bar chart that shows 14 features over 12 months. It looks like knowledge. In reality
nobody knows what the team will learn in March, so the bars for October are fiction. The chart is wrong after six weeks, and
the PM spends the rest of the year explaining delays of things that perhaps should never have been built.

A good roadmap is honest about what you know. That makes it shorter, and people trust it more.

## The simple explanation

A **roadmap** shows which problems you will solve, in which order, and why. It is not a list of features and not a schedule.

The format **now, next, later** was made popular by Janna Bastow and Simon Cast, the founders of ProdPad. It has three
columns, and the difference between them is not only time. It is *how much you know*:

| Column | What we know | What the entry contains | May it change? |
|---|---|---|---|
| **Now** | Problem and solution are clear | Outcome, measure, team, effort | Rarely, with a reason |
| **Next** | Problem is clear, solution is being tested | Outcome, measure, open questions | Yes, after tests |
| **Later** | We see a problem or a chance | One sentence | Yes, at any time |

Each entry is an **outcome theme**: a change for a person, with a number that shows it. "Parents never lose a half-filled
form" is a theme. "Autosave" is one possible solution, and it stays inside the team's plan.

**What about dates?** Three kinds need three answers:

* **Fixed dates** come from outside: admission day, a law, a signed contract. Write them on the roadmap.
* **Forecasts** come from your own data: "between week 6 and week 8". Give a range and say how sure you are.
* **Wishes** come from a meeting: "end of March would be nice". Ask what happens if it becomes April. If the answer is
  "nothing", it was a wish.

## Real-world analogy

A family travels by bus from Dhaka to Cox's Bazar. For *today* they know everything: bus number, seats, who carries the
food. For *tomorrow* they know the plan: beach in the morning, and Himchhari in the afternoon if the weather is good. For
*the last day* they only have an idea: "something with the children".

Nobody calls this bad planning. It would be strange to reserve a table for 1:15 p.m. on the last day before anyone has seen
the weather. But one thing is fixed for all of them: the bus home leaves on Friday at 9 p.m. Everything else bends around
that.

A roadmap works the same way: exact where you stand, open further away, with a few dates that really do not move.

## Visual explanation

```text
   what we know:   much  <------------------------------------>  little

   NOW (these 6 weeks)       NEXT                      LATER
  +------------------------+-------------------------+------------------------+
  | Parents never lose a   | Photos are accepted     | Schools see fees       |
  | half-filled form       | the first time          | without a bank visit   |
  | lost forms 40 -> 5     | rejected 30% -> 10%     | (measure: open)        |
  |                        | open: camera or tips?   |                        |
  | Parents find their     |                         | Families with two      |
  | form number alone      |                         | children fill in once  |
  | calls 18 -> 12         |                         | (measure: open)        |
  +------------------------+-------------------------+------------------------+
   FIXED DATE: admissions open on 1 November

   NOT THIS YEAR: universities, dark mode     (with a reason for each)
```

The last line is part of the roadmap. People read it first, because it answers the question they came with.

## Code example

BhortiDesk, our invented admission service, has four people and plans the next six weeks. A quarter of the time stays free
for repairs and surprises. The program prints the roadmap and checks whether "now" fits.

```python
people, weeks, keep_free = 4, 6, 0.25
capacity = people * weeks * (1 - keep_free)

roadmap = [
    # column, outcome, measure, person-weeks (None = not estimated yet)
    ("NOW", "Parents never lose a half-filled form", "lost forms 40 -> 5", 10),
    ("NOW", "Parents find their form number alone", "calls 18 -> 12", 3),
    ("NEXT", "Photos are accepted the first time", "rejected 30% -> 10%", 8),
    ("LATER", "Schools see fees without a bank visit", "", None),
]

planned = 0
for column in ["NOW", "NEXT", "LATER"]:
    print(column)
    for place, outcome, measure, effort in roadmap:
        if place != column:
            continue
        print(f"  {outcome} | {measure or 'measure still open'}")
        if column == "NOW":
            planned += effort

print(f"NOW needs {planned} of {capacity:.0f} person-weeks")
if planned > capacity:
    print("Too much. Move something to NEXT.")
```

It prints:

```text
NOW
  Parents never lose a half-filled form | lost forms 40 -> 5
  Parents find their form number alone | calls 18 -> 12
NEXT
  Photos are accepted the first time | rejected 30% -> 10%
LATER
  Schools see fees without a bank visit | measure still open
NOW needs 13 of 18 person-weeks
```

## Step-by-step walkthrough

1. Four people for six weeks are 24 person-weeks, but only 18 are planned. A plan that uses 100% of the time breaks at the
   first bug or the first sick day.
2. Each entry is an outcome with a measure. If you cannot fill in the measure, the entry is not ready for "now".
3. "Later" has no estimate. `None` is honest here. An estimate for something we have not understood would only look exact.
4. The program checks only the column "now". The other columns do not compete for these six weeks.
5. 13 of 18 looks like space for the photo theme, which needs 8. It is not: 13 + 8 = 21. The team can use the 5 free
   person-weeks to *test* the photo idea, so that it is ready when "now" becomes empty.

## Another worked example

A school group asks, "When will the half-filled forms be safe?" The team has 24 small stories left. Dividing by the average
gives one number and hides the risk. This program uses the real weeks of the past instead: it plays the future 10,000 times,
and each simulated week copies a random week from the history.

```python
import random

finished_per_week = [3, 5, 2, 6, 4, 4, 1, 5]    # the last eight weeks
stories_left = 24

dice = random.Random(7)                         # fixed seed: same result every time
results = []
for _ in range(10000):
    left, week = stories_left, 0
    while left > 0:
        left -= dice.choice(finished_per_week)
        week += 1
    results.append(week)
results.sort()

average = sum(finished_per_week) / len(finished_per_week)
print(f"24 divided by the average: {stories_left / average:.1f} weeks")
print(f"50% of the runs were done after {results[5000]} weeks")
print(f"85% of the runs were done after {results[8500]} weeks")
```

```text
24 divided by the average: 6.4 weeks
50% of the runs were done after 7 weeks
85% of the runs were done after 8 weeks
```

What is new here:

* The history contains good and bad weeks. The simulation keeps both, and the average throws them away.
* "6.4 weeks" sounds exact, but there is no 0.4 of a release. Half of the runs needed 7 weeks or less.
* You choose the confidence by asking what a missed date costs. For a chat with a colleague, 50% is fine. For printed
  posters, use 85% or more.
* The method assumes that the future resembles the last eight weeks. If two people leave, or somebody adds ten stories, run
  it again and say so.

The PM sent this answer. Notice that it contains a range, a reason and the next date:

```text
Dear Ms Sultana,

Parents will be able to close the form and continue later. We expect this between
week 7 and week 8 from today. Eight weeks is the number I would plan with.
It will certainly not be ready this month.

What could change it: we are still testing with old phones.
I will write to you again on the 15th, whether the date has moved or not.
```

And this is how one roadmap serves three audiences:

| Audience | They ask | Show them |
|---|---|---|
| Team | What next, and why this? | All columns, measures, open questions |
| Management | Does it support the goal? What are the risks? | Outcomes, key results, fixed dates, capacity |
| Customers and sales | Is my problem on it? | Problems under "now" and "next", no feature names, no dates without a confidence level |

The three views leave things out, but they never say different things.

## Common mistakes

* **A list of features with bars.** Nobody can see why, and every change looks like a failure.
* **"Later" as a bin.** Forty entries under "later" are forty small lies. Say no to what you will not do.
* **Planning 100% of the time.** Support, bugs and holidays are not surprises. They happen every month.
* **A date without its condition.** "March" is remembered. "March, if the bank answers by January" is forgotten unless you
  write it in the same line.
* **Changing it silently.** Keep a small log: what moved, when and why.
* **One person makes it alone.** If engineering sees the roadmap for the first time in the big meeting, it is the PM's wish
  list.
* **Treating every date as evil.** Partners and marketing need dates to do their work. Give them a forecast instead of a
  lecture about agility.

## Try it yourself

1. **Turn a feature into an outcome.** A clinic writes "SMS module Q2". *Expected:* something like "Patients come at the
   right time (missed appointments from 20% to 10%)". The SMS is one possible way.
2. **Sort the dates.** (a) "Eid is on the 21st, and shops want the offer page before." (b) "The boss would love to show it
   in May." (c) "Our data says 5 to 7 weeks." *Expected:* fixed date, wish, forecast.
3. **Change the history.** In the second program, replace the bad weeks 2 and 1 with 4 and 4. How do the two confidence
   numbers change? *Expected:* 6 weeks for both 50% and 85%. Steady weeks make the forecast shorter *and* narrower.

Drill 3 shows something that surprises many managers: a team that delivers evenly is easier to plan with than a team that is
sometimes brilliant.

## Mini assignment

Make a one-page roadmap for a product you know, or for the ideas from your last assignment:

* two or three outcome themes under "now", each with a measure and a rough effort, checked against the capacity of an
  imagined team;
* two themes under "next", each with the question you must answer first;
* at most three single sentences under "later";
* a line "not this year" with two entries and their reasons;
* every fixed date, with the source.

Then write two messages about the same roadmap: one to the director and one to a customer who asks for a feature that is not
on it. Read them side by side. Would the two people be surprised if they compared them?

## Summary

* A roadmap shows problems, order and reasons. It is not a feature list and not a schedule.
* **Now, next, later** differ in how much you know. Details belong only under "now".
* Keep part of the capacity free, and check that "now" really fits.
* Separate **fixed dates**, **forecasts** and **wishes**. Give forecasts as a range with a confidence level.
* Change the roadmap when you learn something, and tell people why.
* Next you will describe one item from "now" so that a team can build it: **PRDs, stories and MVPs**.
