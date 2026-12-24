---
id: pm-kanban-flow
title: "Kanban and Flow Metrics"
module: pm-kanban-flow
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [pm-scrum]
objectives:
  - "Design a Kanban board that shows where work really waits."
  - "Explain why a WIP limit makes work faster, and use Little's Law for it."
  - "Calculate cycle time, throughput and a service level expectation from dates."
  - "Forecast with your own history instead of with wishes."
challenges: [pm-kanban-flow-ch-false-promise, pm-kanban-flow-ch-growing-queue]
quiz:
  - type: choice
    question: "What is a WIP limit?"
    options:
      - "The number of tasks one person has to finish per day"
      - "The highest number of items that may be in progress at the same time"
      - "The time after which a ticket is deleted"
      - "The number of tickets in the whole backlog"
    answer: 1
    explanation: "WIP means work in progress. If the limit has been reached, the team helps to finish something before starting something new."
  - type: output
    question: "What does this print?"
    code: |
      start = 8
      end = 11
      print(end - start + 1)
    answer: "4"
    explanation: "Day 8, 9, 10 and 11 are four days. Without the + 1, a ticket that starts and ends on the same day would have needed 0 days."
  - type: choice
    question: "A team has 12 tickets in progress on average and finishes 4 per week. How long does a ticket take on average?"
    options:
      - "3 weeks"
      - "4 weeks"
      - "8 weeks"
      - "48 weeks"
    answer: 0
    explanation: "Little's Law: average cycle time = average WIP / average throughput = 12 / 4 = 3 weeks."
  - type: choice
    question: "The column 'Test' is full, and a developer has just finished programming a ticket. What should the developer do first?"
    options:
      - "Start the next ticket so that no time is lost"
      - "Ask for a higher limit in 'Test'"
      - "Help with testing or remove what is blocking the tests"
      - "Put the ticket into 'Done' and have it tested later"
    answer: 2
    explanation: "The bottleneck decides how fast the whole team is. More programmed tickets only make the queue in front of it longer."
  - type: output
    question: "What does this print?"
    code: |
      times = [2, 3, 3, 4, 13]
      print(sum(times) / len(times))
    answer: "5.0"
    explanation: "25 / 5 = 5.0, although four of the five tickets were faster. One outlier pulls the average up, so look at percentiles as well."
  - type: choice
    question: "What does the statement '85% of our tickets are finished within 8 days' tell a customer?"
    options:
      - "Every ticket is finished after 8 days at the latest"
      - "The average ticket takes 8 days"
      - "85 tickets are finished every 8 days"
      - "About one of seven tickets takes longer than 8 days"
    answer: 3
    explanation: "It is a probability, not a guarantee. 15% need longer, and that is roughly one in seven."
  - type: choice
    question: "Which metric warns you while a ticket is still open?"
    options:
      - "Work item age: how long it has already been in progress"
      - "Cycle time, because it is measured from start to finish"
      - "Throughput, because it counts the finished tickets"
      - "The average of the last month"
    answer: 0
    explanation: "Cycle time and throughput only know finished work. The age shows today which ticket is about to miss the expectation."
exercise:
  prompt: >
    The team has 15 tickets in progress and finishes 5 per week. The program should calculate the average time per ticket in weeks with Little's Law,
    but it multiplies. Correct the formula. Then it also shows how long tickets take with only 10 in progress.
  language: python
  starter: |
    def weeks_per_ticket(in_progress, finished_per_week):
        return in_progress * finished_per_week

    print("today:", weeks_per_ticket(15, 5))
    print("with a limit:", weeks_per_ticket(10, 5))
  expectedOutput: |
    today: 3.0
    with a limit: 2.0
  hint: "If 15 people stand in a queue and 5 are served per week, how long does the last one wait?"
  solution: |
    def weeks_per_ticket(in_progress, finished_per_week):
        return in_progress / finished_per_week

    print("today:", weeks_per_ticket(15, 5))
    print("with a limit:", weeks_per_ticket(10, 5))
---

## Why it matters

"Where is my ticket?" "In progress." This answer is true for weeks, and it helps nobody. Everyone in the team works hard, everything has been started, and
still nothing gets finished. When the boss asks why, the team starts yet another thing, because an empty desk looks bad.

**Kanban** looks at the work and not at the people: Where is it waiting? How long does it take? How much are we finishing? For support teams,
operations and every team whose tasks arrive without asking, this fits better than sprints. And its numbers answer the question "When will it be ready?" without
a single estimate.

## The simple explanation

The Kanban Guide (May 2025) describes Kanban as a strategy for optimising the flow of value through a process, with three practices: define and visualise the workflow, manage the
items in it actively, and improve the workflow. In daily life, this means:

1. **Show the workflow.** Each step is a column, each item a card. Decide clearly when an item counts as *started* and when as *finished*.
2. **Control the work in progress.** A **WIP limit** says how many items may be in a column at the same time. New work is *pulled* when there is space, not pushed in.
3. **Look at the board from right to left.** What is closest to the finish? What blocks it? Only then ask what could be started.
4. **Write down the rules**, for example "A ticket moves to Test only with a description of how to test it".

Four numbers belong to it:

| Metric | Question | Counts |
|---|---|---|
| **WIP** | How much have we started and not finished? | Now |
| **Throughput** | How many items do we finish per week? | Per period |
| **Cycle time** | How long did an item take from start to finish? | After the end |
| **Work item age** | How long has this open item been in progress? | Today |

They are connected. **Little's Law** says, for averages over a sufficiently long and stable period:

```text
                          average WIP                12 tickets
 average cycle time  =  ------------------ ,  e.g.  ------------- = 3 weeks
                        average throughput           4 per week
```

If you want shorter times, you can finish more per week, which is hard, or start less, which only takes discipline. With 8 instead of 12 open tickets, the average falls to
2 weeks, provided the team still finishes four a week. Often it even finishes more, because people switch less between tasks.

From the history comes the **service level expectation** (SLE): a period and a probability, such as "85% of our tickets are finished within 8 days".

## Real-world analogy

A tea stall at the bus station. One man makes tea, one takes the money. If thirty people order at once, no tea gets faster. The cups stand around, the tea gets cold,
and the tea maker asks three times who wanted no sugar.

A clever owner lets five people order and the others wait in line. From outside, the line looks longer. But each person who has ordered gets hot tea after two minutes, and the
owner can say honestly: "About ten minutes until it is your turn." If the washing of cups is the slowest step, a second tea maker brings nothing.

## Visual explanation

The board of the shop team, with limits in brackets:

```text
 TO DO        | BUILD (3)      | TEST (2)        | RELEASE (2)  | DONE
 -------------+----------------+-----------------+--------------+----------
 Wishlist     | Gift voucher   | Courier link !! | Order filter | Slow search
 Size table   | Reviews        |   age 9 days    |              | Invoice PDF
 ...          | [ free ]       | Stock warning   |              | Wrong price
              |                | -- FULL --      |              |
 -------------+----------------+-----------------+--------------+----------
              started ----------------- WIP = 5 -----------------> finished

 !!  older than the expectation of 8 days: talk about this one first
 BUILD has space, but TEST is full: help there before you pull a new card
```

## Code example

Rongin Bazar (fictional) has an online shop. The team has written down the start and the end of its last ten tickets, as working days since the first of the month:

```python
import math

tickets = [                     # title, started, finished
    ("Wrong price",       1, 3),
    ("Slow search",       1, 5),
    ("Invoice PDF",       2, 4),
    ("Return form",       3, 10),
    ("Coupon error",      4, 6),
    ("Photo upload",      5, 9),
    ("Gift box option",   8, 11),
    ("Bank connection",   8, 19),
    ("Size filter",       9, 12),
    ("New bank logo",    10, 12),
]

cycle_times = sorted(end - start + 1 for title, start, end in tickets)
average = sum(cycle_times) / len(cycle_times)
rank = math.ceil(0.85 * len(cycle_times))

print("Cycle times:", cycle_times)
print(f"Average: {average:.1f} days")
print(f"85% are finished within {cycle_times[rank - 1]} days")
```

It prints:

```text
Cycle times: [3, 3, 3, 3, 4, 4, 5, 5, 8, 12]
Average: 5.0 days
85% are finished within 8 days
```

## Step-by-step walkthrough

1. For each ticket, two dates are enough. Nobody had to estimate anything.
2. `end - start + 1` counts both the first and the last day. Choose one way of counting and stay with it.
3. `sorted` puts the times in order. This lets you see at once: most tickets take 3 to 5 days, and two are outliers.
4. The average is 5.0. If you promise 5 days, two of these ten tickets break the promise. That is why the average is a bad promise.
5. `rank` is the place in the sorted list: 85% of 10 is 8.5, rounded up to the 9th place. There stands the 8. Lists in Python begin at 0, hence `rank - 1`.
6. The outliers deserve a question instead of a reproach. "Bank connection" waited nine of its twelve days for an answer from the bank. This is worth more than a tip on typing faster.

Ten tickets are few. With thirty or more, the picture becomes steadier, and you should calculate it again after a change in the team.

## Another worked example

Before Eid, the owner asks: "There are 20 tickets left. When will they be finished?" The team looks at how many it finished in each of the past eight weeks, and lets the computer play the future
ten thousand times. For each future week, the program draws one of the past weeks at random.

```python
import random

random.seed(7)                         # same draws each time
history = [3, 5, 2, 4, 0, 6, 4, 3]     # finished tickets per week

weeks_needed = []
for _ in range(10_000):
    left, weeks = 20, 0
    while left > 0:
        left -= random.choice(history)
        weeks += 1
    weeks_needed.append(weeks)

weeks_needed.sort()
for chance in [50, 85, 95]:
    print(f"{chance}%: {weeks_needed[chance * 100 - 1]} weeks or fewer")
```

The output is 6 weeks for 50%, 8 weeks for 85% and 9 weeks for 95%. She tells the owner: "In six weeks it is a coin toss. If the date is important, plan with eight. If you
need it in four, let us choose together today which ten tickets matter."

What is new here:

* No ticket has been estimated. The forecast uses only the **throughput** of the past, including the week with 0.
* The answer is a period with a probability. The owner chooses how much certainty she needs.
* The week with 0 belongs in the data: it was the week of the server move, and something like that will happen again. Whoever deletes it gets a nicer number and a worse forecast.
* The forecast assumes that the future resembles the past. If two people leave, or if the remaining tickets are much larger than usual, it no longer holds. Repeat it every week with new
  data.

## Common mistakes

* **A board without limits.** That is a coloured list. The limit is what starts the conversation: "We are full. What can we finish?"
* **Exceptions every day.** If each boss has an "urgent" lane, everything is urgent. Allow at most one urgent card at a time, and write the rule on the board.
* **Raising the limit when it hurts.** The pain shows the bottleneck. Remove the cause first.
* **Hidden waiting.** "In progress" also contains "waiting for the bank". Give waiting its own column or a mark, otherwise you optimise the wrong thing.
* **Measuring people.** Cycle time per person leads to the easy tickets being picked and nobody helping with testing. Measure the system.
* **Promising the average.** Roughly every second promise can break. Promise the 85% value, and explain what it means.
* **Starting early and measuring late.** If you count from the moment when it "really got going", the numbers look nice, and the customer still waits longer.

## Try it yourself

1. **Remove the outlier.** In the first example, let "Bank connection" end on day 11. *Expected:* average 4.2 days, and the 85% value falls from 8 to 5. Solving one kind of waiting changes
   the promise you can make.
2. **Fewer tickets.** In the forecast, replace 20 by 10. *Expected:* 3, 4 and 5 weeks. This is the price list for the conversation about leaving things out.
3. **Calculate in your head.** A clinic's IT team has 18 open requests and finishes 6 a week. How long does one take on average, and what must the WIP be for two weeks? *Expected:* 3 weeks, and a WIP of 12.

In drill 3, name one thing that must be true for the second answer: the team still finishes six a week.

## Mini assignment

Draw a board for a process you know: orders in a shop, repairs, applications, or your own study. Give it at least four columns, limits, a rule for each transition, and a mark for waiting.
Collect ten finished items with start and end dates (invent them if you must), calculate the cycle times with the program and formulate an expectation in one sentence.
Then look at the slowest item: write down on how many days somebody was really working on it, and on how many it was just lying there. Finish with one change you would try for two weeks, and the
number by which you would notice that it helps.

## Summary

* Kanban makes the workflow visible, controls the work in progress and improves the flow. It does not need sprints.
* WIP limits create pull: first finish, then start.
* Little's Law: average cycle time = average WIP / average throughput.
* Promise a percentile, not the average. Look at the age of open items every day.
* Past throughput gives a forecast with probabilities, and it must contain the bad weeks.
* Next: how to pass on such numbers so that the right people understand them and act.
