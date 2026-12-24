---
id: prod-experiments
title: "Experiments and A/B Tests"
module: prod-experiments
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [prod-metrics-analytics]
objectives:
  - Write a hypothesis with a reason, one main metric and a smallest change that matters.
  - Estimate how many people a test needs and how long it takes.
  - Read a difference, its range and its p-value without saying more than they show.
  - Explain why looking at the result every day produces false winners.
challenges: [prod-experiments-ch-how-long, prod-experiments-ch-uneven-groups]
quiz:
  - type: choice
    question: Which hypothesis can an experiment really test?
    options:
      - "Users will love the new reminder"
      - "The reminder makes our product more modern, and that is good for the brand in the long term"
      - "A reminder before the first bill raises week 1 retention from 40% to at least 44%, because people forget the app"
      - "We should send reminders, because our competitor does it too"
    answer: 2
    explanation: It names the change, the metric, the size and the reason. If the number does not move, we learn that forgetting is probably not the main reason. The other sentences cannot be wrong, so they teach us nothing.
  - type: output
    question: The share of active users rises from 40% to 44%. What does this print?
    code: |
      before, after = 0.40, 0.44
      points = (after - before) * 100
      relative = (after - before) / before * 100
      print(f"{points:.0f} points, {relative:.0f} percent")
    answer: "4 points, 10 percent"
    explanation: Both describe the same change. "10 percent better" sounds larger than "4 percentage points". Always say which one you mean, otherwise people will compare different things.
  - type: choice
    question: A test ends with a p-value of 0.03. What does this number say?
    options:
      - "If the change did nothing, a difference this large or larger would appear in about 3% of such tests"
      - "The new version is better with a probability of 97%, so in 97 of 100 companies it would also bring an improvement"
      - "The new version is 3% better than the old one"
      - "Only 3% of the users noticed the change"
    answer: 0
    explanation: The p-value starts from the assumption that there is no effect, and asks how surprising our data would then be. It does not give the probability that we are right, and it says nothing about the size or the importance of the effect.
  - type: choice
    question: The plan says 14 days. On day 4 the dashboard shows a significant win, and the director wants to stop and release. What do you say?
    options:
      - "\"Good idea, significant is significant, and we save ten days.\""
      - "\"Let us stop the test, but keep quiet about the result for ten more days.\""
      - "\"Then we should double the number of users and start again.\""
      - "\"Early results jump up and down. We agreed on 14 days, so let us look only at the guardrails until then.\""
    answer: 3
    explanation: If you stop as soon as the number looks good, you will often stop at a lucky moment. Stopping early because people are harmed is different. That is the job of the guardrails.
  - type: output
    question: A rule of thumb for the people per group is 16 x p x (1 - p) / d². In whole percent, for p = 20% and d = 2 points, what does this print?
    code: |
      p, d = 20, 2
      print(16 * p * (100 - p) // d ** 2)
      d = 4
      print(16 * p * (100 - p) // d ** 2)
    answer: |
      6400
      1600
    explanation: Twice the effect needs only a quarter of the people. That is why small companies should test bold changes and not shades of blue.
  - type: choice
    question: Kakoli Clinic has about 40 online bookings a week. The team wants an A/B test for a new button text. What is better?
    options:
      - "Run the test for exactly one week, and then release the version that has collected more bookings"
      - "Watch five patients use both versions, decide, and follow the total afterwards"
      - "Run the test until one version is ahead by at least three bookings"
      - "Buy data about button texts from a larger clinic abroad"
    answer: 1
    explanation: With 20 people per group only a gigantic effect would be visible. Such a test would mostly measure luck. Small numbers call for other tools, such as usability tests, interviews and careful judgement.
  - type: choice
    question: After the planned time the difference is +2 points, and the 95% range goes from -1 to +5. What is a correct summary?
    options:
      - "\"The change has no effect.\""
      - "\"The change works, it brings 2 points.\""
      - "\"We have not shown an effect. A loss of 1 point or a gain of 5 would both fit our data.\""
      - "\"The test was a mistake. We should not mention it in the report, because it would only confuse people.\""
    answer: 2
    explanation: '"Not shown" and "shown to be zero" are different statements. The range tells you what is still possible. Then decide: is a gain of up to 5 points worth a larger test, or is it time for a bolder idea?'
exercise:
  prompt: >
    The program shows how much better version B is. It should print the difference in **percentage points**, but it prints the
    relative change. Correct the line that calculates `points`. The correct output is `A 40%, B 44%, difference 4 points`.
  language: python
  starter: |
    a_active, a_people = 960, 2400
    b_active, b_people = 1056, 2400

    rate_a = a_active / a_people
    rate_b = b_active / b_people
    points = (rate_b - rate_a) / rate_a * 100

    print(f"A {rate_a:.0%}, B {rate_b:.0%}, difference {points:.0f} points")
  expectedOutput: "A 40%, B 44%, difference 4 points"
  hint: Percentage points are only the difference between the two rates, times 100. One division is too many.
  solution: |
    a_active, a_people = 960, 2400
    b_active, b_people = 1056, 2400

    rate_a = a_active / a_people
    rate_b = b_active / b_people
    points = (rate_b - rate_a) * 100

    print(f"A {rate_a:.0%}, B {rate_b:.0%}, difference {points:.0f} points")
---

## Why it matters

In May, Nouka Pay sends a new reminder, and retention rises. Was it the reminder? In May there was also Eid, a new television
advertisement and a repaired bug. "After it" is not the same as "because of it".

An experiment separates the two. Chance decides who gets the new version, everybody lives through the same May, and only one
thing is different. It is the strongest tool a PM has for the question *why*. It is also easy to use badly, and a badly run
test is worse than none, because it gives a wrong answer with a scientific face.

## The simple explanation

In an **A/B test**, people are divided **by chance** into two groups. Group A (control) sees the old version, group B
(treatment) sees the new one. Both run at the same time. A test has five parts, and you write all of them down *before* the
start:

1. **Hypothesis:** we believe that *change* leads to *effect*, because *reason*.
2. **One main metric**, and one or two **guardrails** that must not get worse.
3. **The smallest effect that matters.** If retention rises by 0.2 points, would you do anything differently? If not, do not
   plan a test that looks for 0.2 points.
4. **The sample size.** Small effects need many people. A common rule of thumb: people per group ≈ 16 × p × (1 - p) / d². Here
   p is today's rate and d is the smallest effect. The 16 stands for the usual settings: 5% false alarms and an 80% chance to
   find a real effect of that size (this chance is called **power**).
5. **The decision rule:** what do we do if it is better, worse or unclear?

At the end you look at three things. The **difference** says how much. The **95% confidence interval** is the range of effects
that fit the data. The **p-value** says how surprising the data would be if the change did nothing. Below 0.05, people call
the result **statistically significant**. That does not mean "important".

## Real-world analogy

Two sisters argue whether a new brand of tea powder is better. The older one makes a cup with the new powder and says,
"Much better!" But she used more milk today, she was hungry, and she had paid for the expensive packet.

The younger one does it properly. She takes the same milk, water and pot, and only the powder is different. She flips a coin
to decide who gets which cup, and nobody knows it. And she asks thirty neighbours and not three, because with three cups two
people may prefer the new one by pure luck.

She also decides beforehand that she will count after thirty cups. If she stopped at the first moment when the new powder was
ahead, she would nearly always find a "winner". This last rule is the one that companies break most often.

## Visual explanation

```text
                         all new users of two weeks
                                    |
                              coin toss (random)
                         /                          \
             A  control (50%)                  B  treatment (50%)
             no reminder                       reminder before the first bill
                         \                          /
                  same days, same Eid, same bugs, same advertisement
                                    |
                     compare ONCE, at the planned end
                                    |
     difference and range     ------------ 0 ------------------------->  points
     clear win                              |     [----o----]            range right of 0
     not shown                         [----|---o--------]               range contains 0
     clear loss          [----o----]        |                            range left of 0
```

And the **test plan** on one page:

```text
TEST        Reminder before the first electricity bill          Owner: Tanim
HYPOTHESIS  A reminder one day before the bill is due raises week 1 retention,
            because 5 of 8 people we interviewed had simply forgotten the app.
METRIC      Week 1 retention, today 40%. Smallest effect that matters: 4 points.
GUARDRAIL   People who switch off all notifications: stays under 3%.
SIZE        16 x 0.40 x 0.60 / 0.04² = 2,400 people per group. About 345 new users a day
            -> 14 days, plus 14 days until everybody's week 1 is complete.
DECISION    Range above 0 and guardrail fine: give it to everyone.
            Range contains 0: do not release, try an earlier reminder.
            Guardrail broken: stop at once, whatever the metric says.
```

## Code example

Four weeks later the numbers are here. The program compares the two groups with Python's standard library.

```python
from math import sqrt
from statistics import NormalDist

a_people, a_active = 2400, 960          # without reminder
b_people, b_active = 2400, 1056         # with reminder

rate_a = a_active / a_people
rate_b = b_active / b_people
difference = rate_b - rate_a

# How surprising is this difference if both versions are really the same?
common = (a_active + b_active) / (a_people + b_people)
noise = sqrt(common * (1 - common) * (1 / a_people + 1 / b_people))
z = difference / noise
p_value = 2 * (1 - NormalDist().cdf(abs(z)))

# Which effects fit the data? (95% confidence interval)
spread = sqrt(rate_a * (1 - rate_a) / a_people + rate_b * (1 - rate_b) / b_people)
low, high = difference - 1.96 * spread, difference + 1.96 * spread

print(f"A {rate_a:.1%}   B {rate_b:.1%}   difference {difference * 100:+.1f} points")
print(f"range from {low * 100:+.1f} to {high * 100:+.1f} points")
print(f"p-value {p_value:.3f}")
```

It prints:

```text
A 40.0%   B 44.0%   difference +4.0 points
range from +1.2 to +6.8 points
p-value 0.005
```

## Step-by-step walkthrough

1. The two rates are simple divisions. The rest of the program answers one question: could this be luck?
2. `noise` says how much the difference between two *equal* groups typically jumps. Here it is about 1.4 points. More people
   mean less noise.
3. `z` counts how many times larger our difference is than this noise: 2.8 times. From about 1.96 on, people speak of
   significance.
4. The p-value of 0.005 means: if the reminder did nothing, a difference like this would come up in about 5 of 1,000 tests.
   So "it did nothing" is hard to believe.
5. For the decision, the range is more useful. The true effect may well be 1.2 or 6.8 points. Do not promise the director
   exactly 4.
6. Now the guardrail: 2.1% switched off all notifications. That is below 3%, and the rule from the plan applies: release.
7. If you do not want to touch the formulas, change only the four numbers at the top. With 96 and 106 active users of 240
   each, the rates are nearly the same as here, but the p-value is 0.355. The same difference in a small group proves
   nothing.

## Another worked example

Why must you not stop as soon as the result looks good? The program runs 1,000 tests in which **both versions are identical**.
Each correct answer would be "no winner". One team looks only on day 14. The other one looks every day and stops at the first
"significant" result.

```python
import random
from math import sqrt

dice = random.Random(1)

def looks_significant(a, b, people):
    common = (a + b) / (2 * people)
    noise = sqrt(common * (1 - common) * 2 / people)
    return abs(a - b) / people / noise > 1.96

patient_team, impatient_team = 0, 0
for _ in range(1000):
    a = b = 0
    ever = False
    for day in range(1, 15):
        a += sum(dice.random() < 0.4 for _ in range(50))      # 50 people a day, 40% active
        b += sum(dice.random() < 0.4 for _ in range(50))      # exactly the same chance
        today = looks_significant(a, b, 50 * day)
        ever = ever or today
    patient_team += today                                     # only the last day counts
    impatient_team += ever                                    # any day counts

print("False winners, looking once on day 14:", patient_team, "of 1000")
print("False winners, looking every day:     ", impatient_team, "of 1000")
```

```text
False winners, looking once on day 14: 50 of 1000
False winners, looking every day:      207 of 1000
```

What is new here:

* Even the patient team finds 50 false winners. This is the 5% that the level 0.05 allows. No test is free of errors.
* The impatient team is wrong four times as often, with the same data and the same formula. This is called **peeking**.
* The same trap has other doors: testing ten metrics and reporting the one that won, or searching in subgroups until "women
  over 40 in Sylhet" show an effect. If you look at 20 things, one of them will usually look significant by luck.
* Looking is allowed if it is planned. There are methods for repeated looks (*sequential testing*), and many testing tools
  offer them. What is not allowed is the normal formula with an open end.

## Common mistakes

* **No hypothesis.** "Let us see what happens" always ends with a story that fits the data.
* **Too small to see anything.** Calculate the size first. If the test would take a year, use another method.
* **Uneven groups.** You planned 50:50 and got 5,000 and 4,200? Then chance did not decide alone. Something is broken in the
  assignment or in the tracking, and the result is worthless until you find it.
* **Stopping in the middle of the week.** People behave differently on Friday. Test in whole weeks.
* **"Not significant" read as "no effect".** Look at the range.
* **Winning the click and losing the customer.** A larger red button gets more taps and perhaps more complaints. That is why
  there are guardrails.
* **Testing what you may not test.** Do not experiment with prices for sick people, with hidden fees or with safety. Ask: would
  we be comfortable explaining this test to the people in group B?

## Try it yourself

1. **Write the hypothesis.** The idea: "Show the delivery time on the first page." *Expected:* something like "If shops see the
   delivery time at once, orders per visit rise from 30% to 34%, because in interviews they called us to ask for it."
2. **Calculate the size.** Today's rate is 10%, and the smallest effect that matters is 2 points. *Expected:* 16 × 0.10 × 0.90 /
   0.02² = 3,600 people per group.
3. **Change the result.** In the first program, set `b_active` to 1008. What are the range and the p-value, and what does the
   decision rule from the plan say? *Expected:* from -0.8 to +4.8 points, p-value 0.159. The range contains 0: do not release,
   try an earlier reminder.

Drill 3 is uncomfortable, because 42% *looks* better than 40%. That is exactly why the rule was written down before anybody had
seen the numbers.

## Mini assignment

Write a complete test plan for a change to a product you use:

* hypothesis with a reason that comes from research, not from taste;
* one main metric with today's value (or your guess), the smallest effect that matters, and one guardrail;
* the people per group from the rule of thumb and the number of whole weeks, if 300 suitable users come each day;
* the decision rule for better, worse and unclear.

Then invent a result that is *not* clear, run it through the first program and write the message to your team in three
sentences. Avoid the words "failed" and "proved".

## Summary

* Chance divides the groups, and only one thing is different. That is what allows you to say "because of".
* Write the hypothesis, the metric, the smallest effect, the size and the decision rule before the start.
* Small effects need many people: half the effect needs four times as many.
* Read the **difference** and its **range** first, then the p-value.
* **Peeking** and searching in subgroups produce false winners.
* Not everything can or should be tested. Next you will decide what it costs and how it reaches the market: **pricing, unit
  economics and launch**.
