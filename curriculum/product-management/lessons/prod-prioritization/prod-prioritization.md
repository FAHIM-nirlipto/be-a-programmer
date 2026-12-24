---
id: prod-prioritization
title: "Prioritisation"
module: prod-prioritization
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [prod-okrs]
objectives:
  - Score ideas with RICE and explain what each letter means.
  - Use value and effort, Kano and cost of delay for the questions they fit.
  - Test how much a ranking depends on one uncertain guess.
  - Explain a priority decision to people whose idea was not chosen.
challenges: [prod-prioritization-ch-rice-ranking, prod-prioritization-ch-reach-from-data]
quiz:
  - type: output
    question: What does this RICE calculation print?
    code: |
      reach, impact, confidence, effort = 4000, 1, 0.8, 2
      score = reach * impact * confidence / effort
      print(score)
    answer: "1600.0"
    explanation: 4000 x 1 x 0.8 = 3200, divided by 2 person-months gives 1600. Python prints .0 because a division always returns a decimal number.
  - type: choice
    question: An idea has a high reach and impact, but nobody on the team has any evidence for either number. What should RICE do with it?
    options:
      - "Leave the score as it is, because the idea sounds good"
      - "Raise the effort, so that the idea falls down the list"
      - "Lower the confidence, and plan a cheap test that could raise it"
      - "Give it to the most experienced person to decide"
    answer: 2
    explanation: Confidence is there exactly for this case. A low value does not kill the idea. It says that the next step is a test and not three months of building.
  - type: choice
    question: Which item should NOT compete in the RICE ranking at all?
    options:
      - "A new law requires a consent text on the form from 1 March"
      - "A reorder button that many shops asked for"
      - "A nicer start page"
      - "A chat for questions about the form"
    answer: 0
    explanation: A legal duty is not an option you weigh against others. Put must-do items outside the ranking, plan them first, and rank what remains.
  - type: choice
    question: A wallet app shows the wrong balance for a few seconds after a transfer. In the Kano model, a correct balance is ...
    options:
      - "a delighter, because users will be surprised"
      - "a must-have, because nobody praises it, but its absence makes people angry"
      - "a performance feature, because more of it always makes users happier"
      - "indifferent, because the error disappears by itself"
    answer: 1
    explanation: Must-haves bring no applause and cannot be replaced by delighters. No animation makes up for a balance people cannot trust.
  - type: output
    question: Two jobs wait for the same team. What does this print?
    code: |
      # (cost of delay per week, weeks of work)
      big, small = (60, 6), (40, 1)
      big_first = 60 * 6 + 40 * 7
      small_first = 40 * 1 + 60 * 7
      print(big_first, small_first)
    answer: "640 460"
    explanation: If the big job goes first, the small one waits six weeks and finishes in week 7. The other way round, the big one waits only one week. The total cost falls from 640 to 460.
  - type: choice
    question: Two ideas have RICE scores of 1,600 and 1,500. What is the most sensible conclusion?
    options:
      - "The first one wins, because the formula is objective"
      - "Calculate both again with more decimal places"
      - "Drop both and look for a clearer winner"
      - "They are equal for practical purposes, so use another reason, such as the strategy or a quick test"
    answer: 3
    explanation: The inputs are rough estimates, often wrong by half or more. A difference of a few percent in the result means nothing.
  - type: choice
    question: A manager changes the impact of her favourite idea from 1 to 3, and it jumps to first place. What is the best response?
    options:
      - "\"What did we see that supports a 3, and what would we expect to change for a user?\""
      - "\"Fine, you are the manager.\""
      - "\"Then I will give my own idea a 3 as well.\""
      - "\"RICE is useless, let us vote instead.\""
    answer: 0
    explanation: The number is only the place where the assumption becomes visible. Ask for the evidence behind it, politely, and for every idea in the same way.
exercise:
  prompt: >
    The ranking puts a huge project first, because the program **multiplies** by the effort. More effort should make the
    score smaller. Correct the formula in the line that starts with `return`. Then the program should print
    `Form number by SMS 5000`, `Save and continue 1600` and `University module 75`.
  language: python
  starter: |
    def rice(reach, impact, confidence, effort):
        return reach * impact * confidence * effort

    ideas = [
        ("University module", 300, 3, 0.5, 6),
        ("Form number by SMS", 5000, 0.5, 1.0, 0.5),
        ("Save and continue", 4000, 1, 0.8, 2),
    ]
    ranked = sorted(ideas, key=lambda idea: rice(*idea[1:]), reverse=True)
    for idea in ranked:
        print(idea[0], round(rice(*idea[1:])))
  expectedOutput: |
    Form number by SMS 5000
    Save and continue 1600
    University module 75
  hint: RICE is reach times impact times confidence, divided by effort. Only one character in the return line is wrong.
  solution: |
    def rice(reach, impact, confidence, effort):
        return reach * impact * confidence / effort

    ideas = [
        ("University module", 300, 3, 0.5, 6),
        ("Form number by SMS", 5000, 0.5, 1.0, 0.5),
        ("Save and continue", 4000, 1, 0.8, 2),
    ]
    ranked = sorted(ideas, key=lambda idea: rice(*idea[1:]), reverse=True)
    for idea in ranked:
        print(idea[0], round(rice(*idea[1:])))
---

## Why it matters

Every product team has more good ideas than time. Choosing one means that nine people hear "not now", and some of them are
powerful. Without a visible method the loudest voice wins, or the most recent complaint, or the idea that is most fun to
build.

A prioritisation method does not make the decision for you. It does something more useful: it splits one big argument ("my
idea is better!") into small questions that can be checked ("how many parents does it reach in a month?").

## The simple explanation

Four tools, four different questions:

| Tool | Question it answers | Use it when |
|---|---|---|
| **Value and effort** | What is cheap and useful? | You have 20 ideas and one hour |
| **RICE** | Which idea gives the most effect per month of work? | You compare 5-15 similar ideas |
| **Kano** | How will people feel if it is there, or missing? | You choose what belongs in a first version |
| **Cost of delay** | What do we lose each week we wait? | Order and dates matter |

**Value and effort** is a square with four fields: do quick wins first, plan big bets carefully, fill gaps with small
extras, and avoid the "expensive and not useful" corner.

**RICE** was published by Sean McBride at the software company Intercom:

> score = Reach × Impact × Confidence / Effort

* **Reach:** how many people it touches in a fixed period, for example parents per month.
* **Impact:** how much it helps each of them: 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal.
* **Confidence:** how sure we are of the numbers: 100%, 80% or 50%. Below that you are dreaming.
* **Effort:** work of the whole team in person-months, including design and testing.

**Kano** (named after the Japanese professor Noriaki Kano) sorts features by feeling. *Must-haves* are noticed only when
they are missing. *Performance* features please more the better they get. *Delighters* surprise people, who do not miss them
when they are absent. With time, delighters turn into must-haves.

**Cost of delay** asks what one more week of waiting costs in money, lost customers or risk.

## Real-world analogy

A mother has one hour and an empty kitchen before guests arrive. She does not score her tasks from 1 to 10. She thinks:
rice takes forty minutes, so waiting is expensive - start it now. Salt is a *must-have*. Nobody will praise it, but
everybody notices if it is missing. The fresh salad takes five minutes and all ten guests eat it: high reach, small effort.
The complicated dessert is a big bet, and only two guests like it.

And if a guest calls and says "my son is allergic to nuts", that is not one more wish on the list. It goes to the top,
outside every ranking.

## Visual explanation

```text
  all ideas (30)
     |
     v
  [1] MUST DO?  law, security, contract  ------------> plan first, no scoring
     |
     v
  [2] FITS THE STRATEGY and the objective?  -- no ---> "not now" + reason
     |
     v
  [3] SCORE with RICE                                  about 10 ideas left
     |
     v
  [4] SHAKE IT  change the weakest guess, does the order change?
     |                       |
     | no                    | yes
     v                       v
  [5] DECIDE              cheap test first, then score again
     |
     v
  [6] WRITE DOWN  why, and the date when we look again
```

## Code example

BhortiDesk, our invented admission service, has five ideas for the next two months. Reach is counted in parents per month.

```python
ideas = [
    # name, reach, impact, confidence, effort in person-months
    ("Save and continue later", 4000, 1, 0.8, 2),
    ("Form number by SMS", 5000, 0.5, 1.0, 0.5),
    ("Help with photo upload", 3000, 1, 0.5, 1),
    ("University module", 300, 3, 0.5, 6),
    ("Dark mode", 5000, 0.25, 0.8, 1),
]

def rice(reach, impact, confidence, effort):
    return reach * impact * confidence / effort

scored = []
for name, reach, impact, confidence, effort in ideas:
    scored.append((rice(reach, impact, confidence, effort), name))
scored.sort(reverse=True)

for place, (score, name) in enumerate(scored, start=1):
    print(f"{place}. {name:<25}{score:>6,.0f}")

# Shake it: what if saving the form helps more than we think?
print("With impact 2:", rice(4000, 2, 0.8, 2))
```

It prints:

```text
1. Form number by SMS        5,000
2. Save and continue later   1,600
3. Help with photo upload    1,500
4. Dark mode                 1,000
5. University module            75
With impact 2: 3200.0
```

## Step-by-step walkthrough

1. Each idea is one line with the four estimates. Write down where they come from: 5,000 is the number of forms last month,
   and 0.5 is an opinion.
2. `rice` is the whole formula. Effort stands below the line, so an idea that needs twice the work gets half the score.
3. "Form number by SMS" wins although its impact is low. It reaches everybody, is well understood and takes two weeks. RICE
   likes small, certain improvements, and that is both its strength and its weakness.
4. Places 2 and 3 are 1,600 and 1,500. That is the same number for people who estimate. "Photo upload" has a confidence of
   only 50%, so watch five parents upload a photo before you decide between the two.
5. The last line shakes the result. If saving helps more than we think, the score doubles, but the SMS still wins. The first
   place is stable, and we can start.
6. "University module" is last, and RICE may be unfair to it. A new customer group has little reach *today*. Such a question
   belongs to the strategy, not to a formula for improvements.

## Another worked example

RICE says what is worth doing. It does not say in which **order** to do it when one team works on one job at a time. For
this you need the cost of delay. The team estimated how much each week of waiting costs, in taka.

```python
# name: (cost of delay per week in taka, weeks of work)
jobs = {
    "Online fee payment": (60000, 6),
    "Stop losing forms": (50000, 2),
    "Form number by SMS": (40000, 1),
}

def total_cost(order):
    week, cost = 0, 0
    for name in order:
        per_week, duration = jobs[name]
        week += duration                 # this job is finished in this week
        cost += per_week * week          # until then we lose money every week
    return cost

by_value = sorted(jobs, key=lambda name: jobs[name][0], reverse=True)
by_ratio = sorted(jobs, key=lambda name: jobs[name][0] / jobs[name][1], reverse=True)
for title, order in [("Largest value first", by_value), ("Value per week first", by_ratio)]:
    print(f"{title}: {', '.join(order)}")
    print(f"   cost of waiting: {total_cost(order):,} taka")
```

```text
Largest value first: Online fee payment, Stop losing forms, Form number by SMS
   cost of waiting: 1,120,000 taka
Value per week first: Form number by SMS, Stop losing forms, Online fee payment
   cost of waiting: 730,000 taka
```

What is new here:

* The same three jobs, the same team and the same nine weeks. Only the order changes, and the loss falls by 390,000 taka.
* The rule is: divide the cost of delay by the duration and start with the largest result. Short, urgent jobs go first,
  because they make everything else wait only a little.
* The largest job is not "less important". It starts in week 4 instead of week 1.
* If a job has a fixed date, such as the first day of admissions, the calendar decides and not the ratio.

And this is the **decision note** that the PM sent to everyone who had suggested something:

| Idea | Decision | Reason | When we look again |
|---|---|---|---|
| Consent text (new rule) | Do first | Legal duty, not ranked | - |
| Form number by SMS | Now | Reaches all parents, 2 weeks of work | 2 weeks after release |
| Save and continue | Next | Strong, but larger | After the SMS review |
| Photo upload | Test first | We are only 50% sure | After 5 tests, on Thursday |
| Dark mode | Not now | Does not move any key result | Next quarter |
| University module | Not now | Outside this year's strategy | At the yearly strategy review |

## Common mistakes

* **Believing the decimals.** A score of 1,612.5 comes from guesses such as "impact 1". Talk about groups: clearly first,
  about equal, clearly last.
* **Working backwards.** People know the result they want and choose the numbers to fit. Estimate *before* anyone sees the
  ranking, and ask the engineers for the effort.
* **Mixing units.** Reach per month for one idea and per year for another makes the second look twelve times better.
* **Scoring everything.** Laws, security holes and signed contracts are not candidates.
* **Only small wins.** RICE prefers safe improvements. Keep a fixed part of the time, for example a fifth, for bigger bets
  that follow the strategy.
* **Forgetting must-haves.** A first version made of delighters, without a reliable balance or a receipt, disappoints everyone.
* **Saying no by silence.** Ideas that disappear into a list with 400 entries make people angry. A short, honest "not now,
  because ..." does not.

## Try it yourself

1. **Calculate by hand.** Reach 2,000, impact 2, confidence 50%, effort 4. *Expected:* 2,000 × 2 × 0.5 / 4 = 500.
2. **Sort with Kano.** For a clinic app: (a) the appointment is really there when the patient arrives, (b) shorter waiting
   time, (c) a kind message on the patient's birthday. *Expected:* must-have, performance, delighter.
3. **Shake the ranking.** In the first program, change the confidence of "Help with photo upload" to 1.0. Which place does
   it get, and what does that tell you about the five tests on Thursday? *Expected:* second place with 3,000. The tests are
   worth doing, because their result can change the decision.

Drill 3 holds a rule for your whole career: research is most valuable where the answer could change what you do next.

## Mini assignment

Collect at least eight ideas for a product you know. You can take them from app-store reviews, friends or your own
interviews. Then:

* take out the must-do items and those that do not fit the strategy, with one sentence of reason each;
* score the rest with RICE and write the source of every number, or the word "guess";
* find the one guess that could change first place, and describe a test that takes less than a week;
* write the decision note as a table with the four columns above.

Read your "not now" lines aloud as if the person were sitting in front of you. If a sentence sounds cold, explain the
reason better. Do not make the promise softer.

## Summary

* Take out must-do items first, then check the fit with the strategy, and only then score.
* **RICE** = reach × impact × confidence / effort. Use the same period for every reach.
* **Kano** separates must-haves, performance features and delighters. **Cost of delay** gives the order.
* Scores are rough. Treat close results as equal and shake the weakest guess.
* A decision is finished only when the people who asked know the reason and the next date.
* Next you will show these decisions over time without promising too much: **roadmaps**.
