---
id: pm-estimation
title: "Estimation That Survives Reality"
module: pm-estimation
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [pm-scope-wbs]
objectives:
  - "Give an estimate as a range with assumptions, not as a single promised number."
  - "Calculate a three-point estimate for a package and for a whole project."
  - "Use story points and velocity for a forecast, and know what they are not for."
  - "Notice the biases that make almost every first estimate too low."
challenges: [pm-estimation-ch-three-point-range, pm-estimation-ch-sprint-forecast]
quiz:
  - type: choice
    question: "What is the difference between an estimate and a commitment?"
    options:
      - "None, because both name a date"
      - "An estimate is made by the client, a commitment by the team"
      - "An estimate is a prediction with uncertainty, a commitment is a promise that somebody decides to make"
      - "An estimate is always larger than a commitment"
    answer: 2
    explanation: "First comes the honest prediction, then the decision about what to promise. If both are mixed, the wish becomes the prediction."
  - type: output
    question: "What does this print?"
    code: |
      best, likely, worst = 2, 4, 12
      print((best + 4 * likely + worst) / 6)
    answer: "5.0"
    explanation: "(2 + 16 + 12) / 6 = 30 / 6 = 5.0. The bad case pulls the expected value above the most likely one."
  - type: choice
    question: "Why is the expected value of a task often higher than its most likely value?"
    options:
      - "Because the formula contains a safety margin for the client"
      - "Because work can become much longer than planned, but only a little shorter"
      - "Because developers always exaggerate"
      - "Because the worst case is counted four times"
    answer: 1
    explanation: "A five-day task may take 15 days, but never minus five. The long side pulls the average up. It is the likely value that has weight four."
  - type: choice
    question: "A manager says: 'This surely takes two weeks, doesn't it?' and then asks for your estimate. Which effect is at work?"
    options:
      - "Anchoring: the number you heard first pulls your own estimate towards it"
      - "The 100% rule"
      - "Velocity: the team becomes faster through motivation"
      - "Gold plating"
    answer: 0
    explanation: "Even experts move towards a number they have heard. Let people write their estimate down before anyone says a number."
  - type: output
    question: "What does this print?"
    code: |
      import math
      points_left = 75
      velocity = 20
      print(math.ceil(points_left / velocity))
    answer: "4"
    explanation: "75 / 20 is 3.75. A sprint that has started counts as a whole one, so math.ceil gives 4."
  - type: choice
    question: "Team A completes 40 points per sprint, team B 25. What follows from that?"
    options:
      - "Team A works harder"
      - "Team B needs more people"
      - "Team A's tasks are more difficult"
      - "Nothing, because each team has its own scale"
    answer: 3
    explanation: "Points compare the tasks of one team with each other. If you compare teams, the numbers grow, but not the work done."
  - type: choice
    question: "In planning poker, one person shows 3 and another 13. What should happen?"
    options:
      - "Write down 8, the average, and continue"
      - "The two explain what they thought of, then everyone chooses again"
      - "The more senior person decides"
      - "Take 13 to be on the safe side"
    answer: 1
    explanation: "The difference is the valuable part. One of them probably knows about a problem, or an easy way, that the other has not seen."
exercise:
  prompt: >
    The program calculates the expected days for one package, but it uses the simple average, where all three values count the
    same. Change the formula to the PERT formula: the likely value counts four times, and you divide by 6.
  language: python
  starter: |
    best = 4
    likely = 6
    worst = 20

    expected = (best + likely + worst) / 3
    print("expected:", expected, "days")
  expectedOutput: "expected: 8.0 days"
  hint: "Put 4 * in front of the likely value. How many values are you adding up now, if you count it four times?"
  solution: |
    best = 4
    likely = 6
    worst = 20

    expected = (best + 4 * likely + worst) / 6
    print("expected:", expected, "days")
---

## Why it matters

"How long will it take?" is the question you will hear most often. The wrong answer has consequences: a printed notice, a rented hall, a
contract with a penalty. Yet the most common answer is a number that someone said in a corridor, trying to be friendly.

Nobody can predict the future. You can do something else: show how uncertain the number is, which assumptions it stands on, and
when you will know more. An estimate that says "five to eight weeks, and after the first two weeks I will be able to say it more exactly" is
less comfortable than "six weeks". In return, it is still true in week seven.

## The simple explanation

Keep three things apart:

* **Estimate** - what we honestly expect, given what we know today. It is a range.
* **Target** - what somebody wishes for: "before the holidays".
* **Commitment** - what we promise after comparing the two.

There are several ways to estimate, and a good PM uses two of them and compares the results:

| Method | How it works | Good when |
|---|---|---|
| **Analogous** | "The last shop took 11 weeks, this one is a little larger" | Early, little is known |
| **Parametric** | Quantity x rate: 40 reports x 1.5 days | The work repeats |
| **Bottom-up** | Estimate each work package and add up | The WBS exists |
| **Three-point** | Best, likely and worst case per package | Uncertainty is high |
| **Story points** | Compare tasks with each other, measure the pace | A team works in short cycles |

For the **three-point estimate** you ask for three numbers instead of one: **O** (optimistic, everything goes well), **M** (most likely) and **P**
(pessimistic, several things go wrong, but the building does not burn down). The PERT formula makes one expected value out of them:

```text
 expected  E  = (O + 4 x M + P) / 6
 spread    SD = (P - O) / 6
```

The spread, called **standard deviation**, tells you how much you do not know. Two packages can both have an expected value of 10 days,
one of them between 9 and 11, the other between 4 and 24. They are not the same package.

**Story points** measure size, not time. The team takes a task everybody knows, calls it 3, and compares: "This is about twice as much."
After some sprints you see how many points are completed on average, the **velocity**. Points are a widespread practice, but they are not part of
Scrum: the Scrum Guide does not mention them. What it does say is that the Developers who will do the work are responsible for the
sizing.

## Real-world analogy

How long does it take from Uttara to Motijheel? Somebody from abroad asks the map and says 45 minutes. You ask back: Which day? What time?
Is it raining? Then you say: "On a good morning 50 minutes, usually an hour and a half, and in the rain on a Thursday up to three hours."

You have just given a three-point estimate. If the meeting is important, you will not leave 45 minutes before, nor will you leave
three hours early for a cup of tea with a friend. The range is a fact about the traffic, the time you leave is a decision.

## Visual explanation

Why the average lies to the right of the most likely value:

```text
 how often
   |        M most likely = 5
   |       ##
   |      ####   E expected = 6
   |     ######  |
   |    #########v
   |   #################
   |  ##########################
   +--+----+----+----+----+----+---> days
      3    5    7    9    11   13
      O                         P

 Better than the best case? Hardly.  Worse than planned? By a lot.
```

## Code example

Jonaki Pay, a fictional mobile wallet, wants shops to be able to accept payments by QR code. The team gives three numbers per package.

```python
import math

# package: (optimistic, most likely, pessimistic) in days
packages = {
    "QR screen":       (3, 5, 13),
    "Payment to shop": (6, 10, 26),
    "Fraud rules":     (4, 8, 24),
    "Receipt by SMS":  (1, 2, 3),
}

likely_sum = 0
expected_sum = 0
variance_sum = 0

for name, (o, m, p) in packages.items():
    expected = (o + 4 * m + p) / 6
    sd = (p - o) / 6
    print(f"{name:16} expected {expected:4.1f}   spread {sd:.1f}")
    likely_sum += m
    expected_sum += expected
    variance_sum += sd ** 2

sd_total = math.sqrt(variance_sum)
print("Sum of the likely values:", likely_sum, "days")
print(f"Expected: {expected_sum:.0f} days, spread {sd_total:.1f}")
print(f"Usual range: {expected_sum - sd_total:.0f} to {expected_sum + sd_total:.0f} days")
print(f"Cautious value: {expected_sum + 2 * sd_total:.0f} days")
```

It prints:

```text
QR screen        expected  6.0   spread 1.7
Payment to shop  expected 12.0   spread 3.3
Fraud rules      expected 10.0   spread 3.3
Receipt by SMS   expected  2.0   spread 0.3
Sum of the likely values: 25 days
Expected: 30 days, spread 5.0
Usual range: 25 to 35 days
Cautious value: 40 days
```

## Step-by-step walkthrough

1. Each package has three numbers. Ask for the worst case **first**. Whoever begins with the good case tends to find reasons to stay close to it.
2. `expected` and `sd` are the two formulas from above, one package at a time.
3. You may add the expected values: 6 + 12 + 10 + 2 = 30 days.
4. You may **not** simply add the spreads. Not every package goes wrong at the same time, so some differences cancel out. You square them, add the
   squares, and take the root at the end: 5.0 instead of 8.7.
5. The sum of the likely values is 25, which is the number somebody would have named in the corridor. It is the lower end of the usual range.
6. The cautious value adds two spreads. It is a sensible basis when a missed date is expensive.

This calculation has a weak point you must know. It assumes that the packages are independent. If all four depend on the same bank interface, and
it comes late, all four are late. Such common causes do not belong in the spread but on the risk list, by name.

## Another worked example

The same team now works in two-week sprints and has 96 points on its list. Management asks: "How many sprints?" The honest answer uses the
past, and not only its average:

```python
import math

points_left = 96
last_sprints = [18, 25, 21, 14, 22]

average = sum(last_sprints) / len(last_sprints)
print("average velocity:", average)

for label, pace in [("good", max(last_sprints)),
                    ("average", average),
                    ("bad", min(last_sprints))]:
    sprints = math.ceil(points_left / pace)
    print(f"{label:8} {sprints} sprints = {sprints * 2} weeks")
```

What is new here:

* The output is `average velocity: 20.0`, then 4 sprints (8 weeks) for the good pace, 5 sprints (10 weeks) for the average one and 7 sprints
  (14 weeks) for the bad one.
* No task was estimated in days. The pace was **measured**, with all the interruptions of real weeks already in it.
* The answer to management: "Most likely ten weeks, between eight and fourteen. After the next two sprints I can narrow it down." A sentence with a
  range **and** a date for the next, better estimate.
* The bad sprint with 14 points had a reason, two holidays. Look ahead as well: if Eid falls into the forecast, plan with less.

## Common mistakes

* **One number without a range.** People remember it as a promise, even if you said "roughly".
* **Estimating for others.** The person who will do the work must take part. You contribute questions, not days.
* **Negotiating an estimate.** You can negotiate scope, people and date. If "ten days" becomes "six days" only because someone frowned, nothing has
  become faster.
* **Planning fallacy.** We picture everything going smoothly and forget that the last three projects were late. Remedy: look up how long
  similar work **really** took.
* **Hidden safety.** Everyone adds a little and nobody says so. The time is then used up anyway, because work tends to fill the time available.
  Show the reserve openly, in one place.
* **Converting points to hours.** "One point is four hours" turns the points into bad days and makes them useless for comparing.
* **Estimating once.** Estimate again when you know more, and say what has changed.

## Try it yourself

1. **By hand first.** O = 5, M = 8, P = 23. Calculate E and SD on paper, then with the program. *Expected:* E = 10.0 and SD = 3.0.
2. **Less uncertainty.** A day of trying things out shows that the fraud rules are clearer than expected: change them to `(6, 8, 10)`. *Expected:*
   the expected sum falls to 28 days, the spread to 3.8, and the cautious value to 36.
3. **Say it as a sentence.** Turn the result of the first code example into two sentences for the client, without the word "spread". *Expected:* for example "We
   expect about six weeks of work for one person, more likely between 25 and 35 days. The biggest unknown is the payment to the shop, and we will
   know more after the first test with the bank."

Drill 2 shows a tool that is often forgotten: sometimes the best way to a better estimate is a day of research.

## Mini assignment

Choose something you will do in the next two weeks and that consists of at least five steps: preparing an exam, cleaning out a room, building
a small web page. Write O, M and P for each step and calculate the expected value, the spread and the cautious value with the program. Write down your
assumptions. Then do the work and note the real times. At the end, compare: which step was furthest away, and was it outside the range? Write three
sentences about what you will ask differently next time. Collecting such comparisons is the fastest way to become good at estimating.

## Summary

* Estimate, target and commitment are three different things. Name them separately.
* Three points per package show the uncertainty: E = (O + 4M + P) / 6 and SD = (P - O) / 6.
* Add the expected values. Spreads are combined through their squares, as long as the packages are independent.
* Story points compare tasks within one team. The measured velocity gives a forecast, again as a range.
* Anchoring, optimism and pressure make numbers too small. Real past durations are the best remedy.
* Next you will put the estimated packages in order and find the critical path.
