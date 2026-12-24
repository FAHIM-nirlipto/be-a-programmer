---
id: prod-okrs
title: "Goals and OKRs"
module: prod-okrs
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [prod-strategy-vision]
objectives:
  - Write an objective and two to four key results that describe a change and not a task.
  - Calculate the progress of a key result from its start, current and target values.
  - Add a guardrail so that a goal cannot be reached in a harmful way.
  - Run a short weekly check-in and an honest review at the end of the quarter.
challenges: [prod-okrs-ch-progress-report, prod-okrs-ch-guardrail-review]
quiz:
  - type: choice
    question: Which of these is a key result?
    options:
      - "Launch the new admission form"
      - "Make parents happy"
      - "Parents who finish the form on a phone rise from 52% to 70%"
      - "Hold six workshops with schools"
    answer: 2
    explanation: It has a measure, a start and a target, and it describes a change for people. Launching and holding workshops are tasks, and "make parents happy" cannot be checked.
  - type: output
    question: A team wants to cut support calls from 30 to 12 per 100 forms. They are at 21 now. What does this print?
    code: |
      start, now, target = 30, 21, 12
      progress = (now - start) / (target - start)
      print(f"{progress:.0%}")
    answer: "50%"
    explanation: They have moved 9 of the 18 steps. Both differences are negative, so the result is positive. The same formula works for numbers that should rise and for numbers that should fall.
  - type: choice
    question: What is the job of a guardrail next to an objective?
    options:
      - "To add one more target that the team must reach"
      - "To name a number that must not get worse while the team chases its key results"
      - "To limit how many people may work on the objective"
      - "To replace the key results when they are too difficult"
    answer: 1
    explanation: A team can shorten a form by removing important questions. A guardrail such as "incomplete forms stay under 5%" makes this kind of success visible as a failure.
  - type: choice
    question: A key result says "Release the new search by 30 June". The team releases it on 28 June, and nobody uses it. What went wrong with the key result?
    options:
      - "The date was too easy"
      - "It measured the delivery of a feature and not the change the feature was meant to cause"
      - "It should have been an objective"
      - "Nothing, the team reached its goal"
    answer: 1
    explanation: The release is an output. A better key result would be "searches that end with an opened result rise from 40% to 60%". Then the team would still be working on it.
  - type: output
    question: What does this print?
    code: |
      scores = [1.0, 1.0, 0.1]
      average = sum(scores) / len(scores)
      print(f"{average:.0%}", "lowest:", f"{min(scores):.0%}")
    answer: "70% lowest: 10%"
    explanation: The average looks comfortable, but one key result has hardly moved. Always show the single values next to the average.
  - type: choice
    question: A company decides that everyone's bonus depends directly on the OKR score. What will most likely happen?
    options:
      - "Teams will choose safe targets that they are sure to reach"
      - "Teams will choose braver targets"
      - "The numbers will become more exact"
      - "Nothing will change"
    answer: 0
    explanation: If a missed target costs money, people protect themselves by asking for less. The goal stops being a tool for learning and becomes a negotiation.
  - type: choice
    question: "It is week 6 of 13. A key result is at 5%, and the team says, \"Everything is on track.\" What is the best question in the check-in?"
    options:
      - "\"Who is responsible for this failure?\""
      - "\"Can we write 50% so that the slide looks better?\""
      - "\"Shall we lower the target now?\""
      - "\"What have we learned since week 1, and what will we do differently this week?\""
    answer: 3
    explanation: The check-in exists to change the plan early. Blame teaches people to hide numbers, and changing the target removes the signal instead of the problem.
exercise:
  prompt: >
    The program shows the progress of two key results, but it calculates `now / target`. That is wrong: the form starts at
    52 and not at 0, and calls should go down. Write the correct formula in the `progress` line: the way already gone,
    divided by the whole way. The correct output is `finish on phone: 50%` and then `calls: 67%`.
  language: python
  starter: |
    key_results = [
        # name, start, now, target
        ("finish on phone", 52, 61, 70),
        ("calls", 30, 18, 12),
    ]
    for name, start, now, target in key_results:
        progress = now / target
        print(f"{name}: {progress:.0%}")
  expectedOutput: |
    finish on phone: 50%
    calls: 67%
  hint: The way already gone is now - start. The whole way is target - start. Put both differences in brackets before you divide.
  solution: |
    key_results = [
        # name, start, now, target
        ("finish on phone", 52, 61, 70),
        ("calls", 30, 18, 12),
    ]
    for name, start, now, target in key_results:
        progress = (now - start) / (target - start)
        print(f"{name}: {progress:.0%}")
---

## Why it matters

A strategy says which direction to walk. It does not tell you on a rainy Wednesday whether you are getting closer. Without
a measurable goal, two things happen. Every team works hard on its own idea of progress, and at the end of the quarter
everybody can explain why it went well.

Good goals do the opposite. They make it possible to be *wrong* early, while there is still time to change something. That
is uncomfortable, and it is the whole point.

## The simple explanation

**OKR** stands for *Objectives and Key Results*. The method was developed at Intel under Andy Grove and became widely known
when John Doerr brought it to Google. It has two parts:

* The **objective** says in one sentence *what* should become better and for whom. It has no number. People should remember
  it without looking it up.
* Two to four **key results** say *how we will know*. Each has a measure, a **start**, a **target** and an end date.

A practical addition is the **guardrail**: a number that must not get worse while you chase the others.

The most common mistake is writing tasks instead of results:

| Task (output) | Key result (outcome) |
|---|---|
| Launch the new form | Parents who finish the form on a phone rise from 52% to 70% |
| Send 5 training videos to schools | Schools that publish results without our help rise from 3 to 15 of 20 |
| Improve the server | Forms lost through an error on the last evening fall from 40 to under 5 |
| Do 12 interviews | This is a task. Keep it in the weekly plan. |

A quick test: *could we do all of it and still help nobody?* If yes, it is a task.

Some teams mark each key result as **committed** (we promise it, others depend on it) or **aspirational** (we aim high and
expect to reach a part). Both are fine. Mixing them up is not, because 70% is a good result for one and a broken promise for
the other.

## Real-world analogy

A student wants to improve her English before going abroad. *Objective:* "Feel at home in an English conversation."
*Key results:* speak for ten minutes without changing to Bangla (today: two minutes), and understand 8 of 10 short news
clips (today: 4). *Guardrail:* sleep does not fall under seven hours.

"Buy a grammar book" and "attend a course" are not key results. She can buy the book, attend every lesson, and still be
silent at the airport. They are possible *ways*, and if the ten minutes do not come closer after a month, she should try
another way. The objective stays, and the method changes.

## Visual explanation

```text
  STRATEGY    win small schools with an admission form that needs no help
      |
  OBJECTIVE   "Every parent can finish the admission form on a phone, alone."
      |
      +-- KR 1  finish on a phone          52% -----#####-----> 70%
      +-- KR 2  calls per 100 forms        30  -----########--> 12
      +-- KR 3  median minutes to finish   18  -----##--------> 10
      |
      +-- GUARDRAIL   incomplete forms stay under 5%   (do not cheat)
      |
  WEEKLY IDEAS   shorter page 3, save and continue, photo upload ...
                 (these may change every week, the lines above may not)
```

The bottom line is free. This is where designers and engineers use their creativity. If management also fixes the ideas,
you do not have goals. You have a task list with percentages.

## Code example

BhortiDesk is an invented admission service. It is week 6 of the quarter. The program calculates the progress of each key
result and checks the guardrail.

```python
key_results = [
    # name, start, now, target
    ("Finish on a phone (%)", 52, 61, 70),
    ("Calls per 100 forms", 30, 18, 12),
    ("Median minutes to finish", 18, 16, 10),
]
incomplete_now, incomplete_limit = 7, 5      # guardrail, in percent

total = 0
for name, start, now, target in key_results:
    progress = (now - start) / (target - start)
    total += progress
    print(f"{name:<26}{start} -> {now} -> {target}   {progress:.0%}")

print(f"Average progress: {total / len(key_results):.0%}")
if incomplete_now > incomplete_limit:
    print(f"GUARDRAIL BROKEN: incomplete forms {incomplete_now}%, limit {incomplete_limit}%")
```

It prints:

```text
Finish on a phone (%)     52 -> 61 -> 70   50%
Calls per 100 forms       30 -> 18 -> 12   67%
Median minutes to finish  18 -> 16 -> 10   25%
Average progress: 47%
GUARDRAIL BROKEN: incomplete forms 7%, limit 5%
```

## Step-by-step walkthrough

1. Each key result has three numbers. Without the **start** value you cannot calculate progress, so measure it before the
   quarter begins. "We do not know the start value" is a normal situation. Then the first task is to measure it.
2. `now - start` is the way already gone, and `target - start` is the whole way. The formula also works when the number
   should fall, because then both differences are negative.
3. Using `now / target` is a classic error. It would show 87% for the first line (61 of 70), although the team is only
   halfway from 52.
4. The average of 47% in week 6 of 13 looks fine. The single lines tell more: minutes to finish are far behind.
5. The guardrail changes the story. Perhaps the form became shorter because an important question was removed. The number of
   calls falls today, and the schools will call tomorrow.
6. So the check-in should talk about the guardrail first, then about line three, and only briefly about the good news.

## Another worked example

Progress alone does not tell you whether you are *fast enough*. A rough forecast compares the pace so far with the time
left. It assumes that the number keeps moving at the same speed, which is a simplification, so treat it as a warning light.

```python
weeks, week = 13, 6
key_results = [
    ("Finish on a phone (%)", 52, 61, 70),
    ("Calls per 100 forms", 30, 18, 12),
    ("Median minutes to finish", 18, 16, 10),
]
for name, start, now, target in key_results:
    pace = (now - start) / week              # change per week so far
    forecast = start + pace * weeks          # value at the end, same pace
    done = (forecast - start) / (target - start)
    if done >= 1:
        status = "on track"
    elif done >= 0.7:
        status = "at risk"
    else:
        status = "needs a new idea"
    print(f"{name}: about {forecast:.0f} at the end, target {target}: {status}")
```

```text
Finish on a phone (%): about 72 at the end, target 70: on track
Calls per 100 forms: about 4 at the end, target 12: on track
Median minutes to finish: about 14 at the end, target 10: needs a new idea
```

What is new here:

* The forecast turns three percentages into three different conversations.
* A straight line is often too optimistic, because the easy improvements come first. Calls will hardly fall to 4.
* "Needs a new idea" is addressed to the plan and not to the people. The team should try something different, not the same
  thing with more overtime.

This is the **check-in note** the team wrote that Monday. It took fifteen minutes:

| Line | Now | Confidence | What we learned | This week |
|---|---|---|---|---|
| KR 1 finish on phone | 61% | 8 of 10 | Save and continue helped evening users | Test photo upload with 5 parents |
| KR 2 calls | 18 | 8 of 10 | Form number by SMS removed the main question | Nothing new |
| KR 3 minutes | 16 | 3 of 10 | Parents search for the birth certificate number | Show the list of papers *before* page 1 |
| Guardrail | 7% | - | Schools miss the blood group we made optional | Ask 3 schools whether they need it, decide by Thursday |

## Common mistakes

* **Too many.** Five objectives with five key results are 25 priorities. Start with one objective per team.
* **Targets without a start.** "Reach 70%" may be a huge jump or a step back. Always write from and to.
* **Copying numbers from above.** If a manager writes all key results, the team delivers numbers and nothing else. Agree on
  the objective together, and let the team propose the key results.
* **Setting and forgetting.** OKRs that are opened twice, in January and in March, are decoration.
* **Tying the score to salary.** People then ask for easy targets. Keep pay and learning apart.
* **Averages that hide.** 100%, 100% and 10% give a nice 70%. Look at the lowest line.
* **Forgetting daily work.** OKRs describe the change you want. Support, security updates and salaries go on without a key
  result.

## Try it yourself

1. **Repair the key result.** "Publish 20 blog articles about health." *Expected:* something like "Patients who book after
   reading an article rise from 15 to 60 a month." It has a start, a target and a change in behaviour.
2. **Add a guardrail.** A delivery team wants to cut the average delivery time from 50 to 35 minutes. *Expected:* for
   example "accidents and speeding reports do not rise" or "damaged parcels stay under 1%".
3. **Calculate.** A key result starts at 200, stands at 260 now and has a target of 300. What is the progress? What would
   the wrong formula `now / target` show? *Expected:* 60%, and the wrong formula shows 87%.

When you write a guardrail, imagine a clever and slightly lazy person who only wants to reach the number. What would they
do? That is what the guardrail must catch.

## Mini assignment

Write one OKR for the business or project from your strategy page:

* one objective without a number that a new colleague would remember tomorrow;
* three key results in the form "*measure* from *start* to *target* by *date*". If you do not know the start, write how you
  would measure it this week;
* one guardrail;
* three ideas for the first two weeks, clearly separated from the key results.

Then play week 6. Invent current values, run them through the forecast program, and fill in the four columns of the check-in
table. Which conversation would you start with?

## Summary

* The **objective** says what should become better. **Key results** show how you will know, with a start and a target.
* Tasks belong in the plan. Ask: could we do all of it and still help nobody?
* Progress is (now - start) / (target - start), for rising and for falling numbers.
* A **guardrail** protects people from a goal that is reached in a bad way.
* Check in every week, look at the lowest line first, and change the ideas and not the goal.
* Next you will decide which of many ideas to try first: **prioritisation**.
