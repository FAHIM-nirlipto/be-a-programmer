---
id: pm-risk
title: "Risk Management"
module: pm-risk
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [pm-budget-evm]
objectives:
  - "Write a risk as cause, event and effect, and tell it apart from an issue."
  - "Rate probability and impact, and calculate the exposure of a risk."
  - "Choose a response with an owner, a date and a price."
  - "Size a contingency reserve and explain what it does not promise."
challenges: [pm-risk-ch-worth-the-price, pm-risk-ch-silent-register]
quiz:
  - type: choice
    question: "Which of these sentences describes a risk that a team can work with?"
    options:
      - "Payment problems"
      - "The bank signs contracts only on Sundays, so ours may be a week late, and the payment test would then start too late"
      - "The payment test started a week late because the bank had not signed"
      - "We must take care that nothing goes wrong with the payment"
    answer: 1
    explanation: "It names a cause, an uncertain event and an effect. The third sentence has already happened, so it is an issue, and the other two are only worries."
  - type: output
    question: "What does this print?"
    code: |
      probability = 25
      impact = 400
      print(probability * impact / 100)
    answer: "100.0"
    explanation: "Exposure is probability times impact: 25% of 400 thousand taka is 100 thousand taka."
  - type: choice
    question: "The server has just failed. What happens to the entry 'server may fail' in the risk register?"
    options:
      - "Its probability is set to 100% and it is watched further"
      - "It is deleted, because the risk is over"
      - "Nothing, until the next monthly risk meeting"
      - "It becomes an issue: somebody solves it now, and the prepared plan B starts"
    answer: 3
    explanation: "A risk is uncertain. As soon as it occurs, you need action today, an owner and a deadline, not a probability."
  - type: choice
    question: "A clinic insures its new servers against fire. Which response is that?"
    options:
      - "Transfer: somebody else carries the financial damage"
      - "Avoid: the fire can no longer happen"
      - "Accept: the clinic lives with the damage"
      - "Escalate: the risk is outside the project's authority"
    answer: 0
    explanation: "The fire can still happen, and the clinic would still be without servers for days. Only the cost moves to the insurer."
  - type: output
    question: "What does this print?"
    code: |
      before = 20 * 600 / 100
      after = 5 * 600 / 100
      price = 40
      print(before - after - price)
    answer: "50.0"
    explanation: "The response lowers the exposure from 120 to 30, which is worth 90. After its price of 40, an expected gain of 50 remains."
  - type: choice
    question: "The exposures of all risks add up to 330 thousand taka, and exactly this sum becomes the reserve. What is true?"
    options:
      - "The reserve is always enough, because every risk is included"
      - "The reserve is far too big, because most risks do not happen"
      - "It covers an average outcome, so there is a real chance that it will not be enough"
      - "The reserve is exactly what the project will spend"
    answer: 2
    explanation: "The sum is an average over many imagined projects. Yours happens once, and in some outcomes two expensive risks occur together."
  - type: choice
    question: "Who should own the risk 'the bank delays the contract'?"
    options:
      - "The project team as a whole, since everybody is affected"
      - "The accountant who speaks to the bank every week and can notice and influence it"
      - "Always the project manager, because all risks belong to them"
      - "Nobody, because the bank is outside the company"
    answer: 1
    explanation: "An owner is one named person who is close enough to notice the risk and do something. The project manager makes sure that every risk has one."
exercise:
  prompt: >
    An online shop has two risks. The program should print the exposure of each and the sum, but it treats the probability like a plain
    number, so 30% becomes 30 times the damage. Correct the function `exposure`: the probability is given in percent.
  language: python
  starter: |
    def exposure(probability, impact):
        return probability * impact

    courier = exposure(30, 200)
    stock = exposure(10, 900)
    print(f"courier: {courier:.0f}")
    print(f"stock: {stock:.0f}")
    print(f"sum: {courier + stock:.0f}")
  expectedOutput: |
    courier: 60
    stock: 90
    sum: 150
  hint: "30 percent means 30 of 100. What do you have to divide by?"
  solution: |
    def exposure(probability, impact):
        return probability * impact / 100

    courier = exposure(30, 200)
    stock = exposure(10, 900)
    print(f"courier: {courier:.0f}")
    print(f"stock: {stock:.0f}")
    print(f"sum: {courier + stock:.0f}")
---

## Why it matters

After a project has gone wrong, you often hear a strange sentence: "We all knew that this could happen." The developer knew that only one person
understood the old database. The accountant knew that the bank always takes longer. Nobody hid anything. There was simply no place where such
knowledge was collected, and no moment when somebody asked what to do about it.

**Risk management** is that place and that moment. It does not predict the future. It makes sure that you think about a problem while
an answer is still cheap.

## The simple explanation

A **risk** is an uncertain event that affects at least one goal of the project if it happens. The effect can be bad (a **threat**) or good (an
**opportunity**). An **issue** has already happened. You prepare for risks and you solve issues.

A useful risk has three parts:

```text
CAUSE   Admission opens for all classes at 9:00 on the same day,
EVENT   so the server may fail in the first hour,
EFFECT  and parents would have to come to school and fill in paper forms.
```

The cause tells you where to act, and the effect tells you whether it is worth it.

Then you rate two things: **probability** (how likely?) and **impact** (how bad?). For a first look, a scale from 1 to 5 is enough. For the few large
risks, estimate in percent and in taka or days. Multiplied, they give the **exposure**, also called *expected monetary value*.

For each important threat you choose a response:

| Response | Meaning | Example: the server may fail on opening day |
|---|---|---|
| **Avoid** | Change the plan so that it cannot happen | Open each class on a different day, and the rush disappears |
| **Mitigate** | Lower the probability or the impact | Load test two weeks before, and repair what breaks |
| **Transfer** | Somebody else carries the damage | Hosting contract with compensation for downtime |
| **Accept** | Live with it, with money or a plan ready | Prepare 500 paper forms and an SMS to parents |
| **Escalate** | It is outside your authority | The education office may move the date: tell the sponsor |

Each response is a piece of work. It needs an owner, a date and a place in the schedule. A response that nobody has planned is a wish.

Money for accepted and remaining risks is the **contingency reserve** you know from the budget lesson.

## Real-world analogy

You travel from Dhaka to Barishal for your cousin's wedding. It is the rainy season. You leave a day earlier (mitigate), you put the sari in a waterproof
bag (mitigate again, this time the impact), you keep money for a hotel (accept, with a reserve), and you do not take the last launch of the day at
all (avoid).

You did not become a pessimist by doing this. You are the guest who arrives. And notice what you did *not* do: you did not plan for a meteorite. Managing
risk also means deciding what you will not worry about.

## Visual explanation

The probability and impact matrix. Each letter is a risk of the example below:

```text
 probability
   high  |      D
         |                B
  medium |
         |                                       S
   low   |                                 E
         +--------------------------------------------
             small       medium         large    impact

 upper right : plan a response now, look at it every week
 middle      : name an owner and a warning sign
 lower left  : write it down, look again once a month

 B bank contract late     S server fails on opening day
 D old data has errors    E only expert leaves
```

## Code example

Shapla Model School (fictional) wants to move its admission online. The date is fixed by the school year. The four largest threats, with estimates
from a workshop with the team:

```python
risks = {                       # probability in %, impact in thousand taka
    "Bank contract comes late":    (40, 250),
    "Server fails on opening day": (20, 600),
    "Old student data has errors": (50, 120),
    "The only form expert leaves": (10, 500),
}

exposure = {name: p * cost / 100 for name, (p, cost) in risks.items()}

for name in sorted(exposure, key=exposure.get, reverse=True):
    print(f"{name:28} {exposure[name]:5.0f}")
print("Sum of the exposures:", sum(exposure.values()))
print("If everything happens:", sum(cost for p, cost in risks.values()))
```

It prints:

```text
Server fails on opening day    120
Bank contract comes late       100
Old student data has errors     60
The only form expert leaves     50
Sum of the exposures: 330.0
If everything happens: 1470
```

## Step-by-step walkthrough

1. Each risk has a probability and an impact. The impact contains everything the event would cost: extra days of work, paper forms, a rented server.
2. `exposure` multiplies both. 20% of 600 is 120. This value is good for **comparing** risks, not for predicting one: the server costs either 600 or
   nothing, never 120.
3. The sorted list surprises the team. Bad data is the most probable risk, but only third in exposure. People tend to talk about what happens often.
4. The sum, 330, is a starting point for the reserve. The worst case, 1470, shows the distance between "on average" and "everything goes wrong".
5. The numbers are estimates. If somebody argues whether it is 20% or 25%, stop: the order of the list barely changes. If somebody says 60%, ask what they know that
   the others do not.

The list alone changes nothing. This is the entry in the **risk register**, after the team has decided on a response:

```text
ID          R-02
Risk        All classes open at 9:00 on the same day, so the server may
            fail in the first hour, and parents would have to use paper.
Rating      20%, 600 thousand taka, exposure 120
Response    Mitigate: load test with 3,000 simulated parents (cost: 40)
            Fallback: 500 paper forms and a prepared SMS
Owner       Farid, developer
Due         10 November, task 3.4 in the schedule
Warning     More than 2 seconds per page in the test
Status      Open, last looked at on 27 October
```

## Another worked example

Is a reserve of 330 enough? One project cannot answer that, but you can let the computer play ten thousand of them. This is a **Monte Carlo
simulation**: for each project the program throws dice for every risk.

```python
import random

random.seed(7)                  # same dice each time
risks = [(40, 250), (20, 600), (50, 120), (10, 500)]
runs = 10_000

totals = []
for _ in range(runs):
    total = 0
    for probability, cost in risks:
        if random.random() * 100 < probability:
            total += cost
    totals.append(total)

for reserve in [0, 120, 330, 400, 750, 1000]:
    enough = sum(total <= reserve for total in totals)
    print(f"reserve {reserve:4}: enough in {enough / runs:.0%} of the runs")
```

The output is 22% for no reserve, 43% for 120, 57% for 330, 72% for 400, 89% for 750 and 98% for 1000. The project manager takes it to the
head teacher and says: "With 330 we get through in a bit more than half of the cases. With 750 it is about nine out of ten. How safe do you want to be?"

What is new here:

* The sum of the exposures is **not** a safe reserve. Here it fails in more than four of ten projects.
* A small step can help a lot. From 330 to 400 the chance rises from 57% to 72%, because 400 also covers the bank and the data errors (370) together.
* The sponsor decides about safety, because safety costs money. You supply the choice.
* The program assumes that the risks are independent. If the expert's leaving also makes a server failure more likely, reality is worse than the model.

## Common mistakes

* **One word as a risk.** "Server" is a topic. Without cause and effect nobody knows what to do.
* **Risks as decoration.** The register is filled in at the start and never opened again. Give it ten minutes a week: what is new, what has changed,
  what can be closed?
* **"The team" as owner.** If everybody owns it, nobody checks it. Write one name.
* **"Monitor" as a response.** Watching is acceptable only with a warning sign and a plan for the day when it appears.
* **Punishing the messenger.** If you react to a risk with "Don't be so negative", you will hear about the next one when it is an issue.
* **Forgetting the new risks.** A response can create its own. Whoever opens the classes on different days risks parents coming on the wrong day.
* **Seeing only threats.** If another school offers to share its tested form, that is an opportunity, and it deserves an owner too.

## Try it yourself

1. **An opportunity.** Add the line `"A partner school shares its SMS contract": (30, -100),` to the first code example. *Expected:* it appears last
   with -30, the sum of the exposures falls to 300.0, and the second total to 1370.
2. **Pay for the load test.** In the simulation, change `(20, 600)` to `(5, 600)`. *Expected:* a reserve of 400 is now enough in roughly 85% of the runs instead
   of 72%.
3. **Repair a risk.** Rewrite "Problem with teachers" for a school that introduces digital attendance. *Expected:* cause, event and effect, for example
   "The training is in the exam week, so many teachers may miss it, and attendance would stay on paper in the first month."

If your sentence contains no "may" or "could", check whether you have written down an issue.

## Mini assignment

Take the project from your earlier assignments. Ask two people the question: "Imagine it is six months later and the project has failed. What happened?" This is called a
*pre-mortem*, and people answer it more openly than "Which risks do you see?". Write eight risks with cause, event and effect. Rate all of them from 1 to 5, and the
top four also in percent and taka. For these four, fill in the register entry from above completely, including the warning sign. Finally, calculate a reserve and
explain in two sentences to the sponsor how safe it is.

## Summary

* A risk is uncertain, an issue has happened. Write risks as cause, event and effect.
* Exposure = probability x impact. It ranks risks but does not predict any single one.
* Responses to threats: avoid, mitigate, transfer, accept, escalate. Each needs an owner, a date and a place in the schedule.
* The sum of exposures is an average. How much safety beyond it is worth paying for is the sponsor's decision.
* A register lives only if somebody opens it every week.
* Next the work itself begins: how a Scrum team delivers, sprint by sprint.
