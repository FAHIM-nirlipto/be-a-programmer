---
id: pm-budget-evm
title: "Budget and Earned Value"
module: pm-budget-evm
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [pm-schedule-critical-path]
objectives:
  - "Build a budget from work packages, with reserves that everybody can see."
  - "Explain PV, EV and AC and calculate them from a simple status table."
  - "Read CPI and SPI and forecast the final cost."
  - "Tell a sponsor what the numbers mean, and where they mislead."
challenges: [pm-budget-evm-ch-status-check, pm-budget-evm-ch-labour-cost]
quiz:
  - type: choice
    question: "Half of the time has passed and half of the money has been spent. Is the project on track?"
    options:
      - "Yes, because time and money match"
      - "No, because less than half of the money should have been spent"
      - "You cannot tell, because nobody has said how much work is done"
      - "Yes, provided that the team is satisfied"
    answer: 2
    explanation: "Time and money are only two of the three facts. Without the value of the finished work, you cannot say what you got for the money."
  - type: output
    question: "What does this print?"
    code: |
      ev = 300
      ac = 400
      print(ev / ac)
    answer: "0.75"
    explanation: "CPI = EV / AC. For each taka spent, the project got work worth 0.75 taka."
  - type: choice
    question: "What is the earned value (EV)?"
    options:
      - "The budgeted cost of the work that is really finished"
      - "The money the project will earn after the launch"
      - "The money that has been spent so far"
      - "The budgeted cost of the work that should be finished by today"
    answer: 0
    explanation: "EV measures finished work at the prices of the plan. The money spent is AC, and the work planned until today is PV."
  - type: choice
    question: "CPI = 1.10 and SPI = 0.80. What does that describe?"
    options:
      - "Too expensive and too slow"
      - "Too expensive, but faster than planned"
      - "Exactly on plan"
      - "The finished work was cheaper than planned, but less is finished than planned"
    answer: 3
    explanation: "CPI above 1 is good for cost, SPI below 1 means behind the plan. One common reason is a team with too few people."
  - type: output
    question: "What does this print?"
    code: |
      bac = 1200
      ev = 480
      ac = 640
      eac = bac / (ev / ac)
      print(round(eac))
    answer: "1600"
    explanation: "480 / 640 = 0.75, and 1200 / 0.75 = 1600. If the work goes on at this cost, the project will cost 1600 instead of 1200."
  - type: choice
    question: "What is the contingency reserve for?"
    options:
      - "For additional wishes of the sponsor"
      - "For known risks, such as a possible second round of tests with the bank"
      - "For the profit of the company"
      - "For everything that anybody forgot, without a record"
    answer: 1
    explanation: "It belongs to identified risks and is part of the cost baseline. For surprises nobody could name, there is the management reserve. New wishes need a scope decision."
  - type: choice
    question: "A package has been reported as '90% done' for four weeks. What is the best remedy?"
    options:
      - "Report 95% so that the report moves"
      - "Remove the package from the report"
      - "Agree on a rule, for example value only for accepted results, and break the package down further"
      - "Ask for the percentage every day"
    answer: 2
    explanation: "Percentages by feeling get stuck at 90. Small packages and a fixed rule make progress something you can check."
exercise:
  prompt: >
    An online shop's project has a budget of 900 thousand taka. Work worth 300 is finished, and 400 has been spent. The program divides the
    wrong way round and therefore forecasts a saving. Correct the line for `cpi`: earned value divided by actual cost.
  language: python
  starter: |
    bac = 900
    ev = 300
    ac = 400

    cpi = ac / ev
    print(f"CPI: {cpi:.2f}")
    print(f"forecast: {bac / cpi:.0f}")
  expectedOutput: |
    CPI: 0.75
    forecast: 1200
  hint: "More was spent than was earned, so the CPI must be below 1."
  solution: |
    bac = 900
    ev = 300
    ac = 400

    cpi = ev / ac
    print(f"CPI: {cpi:.2f}")
    print(f"forecast: {bac / cpi:.0f}")
---

## Why it matters

"We have spent 640,000 of 1,200,000 taka, so we are within budget." This sentence stands in many status reports and says almost nothing. If half
of the work is finished, it is fine. If a third is finished, the project is heading for a big hole, and nobody will notice until the money runs out. By then
it is too late to do anything about it.

**Earned value management** (EVM) closes this gap with one additional question: *What is the work that we have really finished worth?* With
this number you can see problems when there is still time to choose.

## The simple explanation

First the budget. You build it from below, like the estimate:

```text
   estimates of all work packages       people, licences, devices, travel
 + contingency reserve                  for risks you know by name
 = COST BASELINE                        you are measured against this
 + management reserve                   for surprises, released by the sponsor
 = PROJECT BUDGET
```

People are usually the biggest item: days x daily cost. Spread over the weeks of the schedule, the baseline shows how much work should be finished,
and paid for, by each date.

Then you need three numbers for a certain day:

| Name | Question | Example |
|---|---|---|
| **PV** - planned value | What is the work worth that should be finished by today? | 600 |
| **EV** - earned value | What is the work worth that **is** finished? | 480 |
| **AC** - actual cost | What have we really paid for it? | 640 |

PV and EV both use the prices of the **plan**. That is the trick: only the amount of work differs. The whole planned
budget is called **BAC**, budget at completion.

From this follow the best-known measures:

* **CPI = EV / AC** (cost). Below 1 means: the work costs more than planned.
* **SPI = EV / PV** (schedule). Below 1 means: less is finished than planned.
* **CV = EV - AC** and **SV = EV - PV** say the same thing in money. Negative is bad.
* **EAC = BAC / CPI** (estimate at completion). What will it cost in the end if we go on like this?
* **TCPI = (BAC - EV) / (BAC - AC)**. How well would we have to work from now on to stay within the budget?

## Real-world analogy

You pay someone to paint a wall of 100 square metres. The agreement: 10 days, 1,000 taka per day, so 10 square metres per day. After 5 days you look at it: 40
square metres are finished, and the painter has received 6,000 taka, because he needed a helper.

The plan said 50 square metres by now, worth 5,000 (PV). 40 are finished, worth 4,000 at the agreed price (EV). 6,000 has been paid (AC).
"More than half of the time is still ahead of us" sounds calm. "We get 40 square metres for the price of 60" does not. If it goes on like this, the wall
will cost 15,000.

## Visual explanation

The three curves on the day of the status report:

```text
 thousand taka
 1200 |                                        . BAC
      |                                    .
      |                              .
  640 |              A <-- AC  spent
  600 |              P <-- PV  planned           A - E = 160 too expensive
      |          a . 
  480 |        . p   E <-- EV  earned            P - E = 120 behind plan
      |      .   e
      |   . e
    0 +--------------|-------------------------|--->  time
                   today                   planned end
```

## Code example

The status of the appointment system of Doya Clinic, in thousand taka. For each package you need only the budget, the planned
percentage and the finished one.

```python
# package: (budget, planned % until today, finished %)
packages = {
    "Project management": (120, 50, 50),
    "Booking page":       (400, 100, 75),
    "Reception desk":     (240, 50, 50),
    "SMS reminder":       (100, 20, 0),
    "Launch":             (340, 0, 0),
}
ac = 640                      # from the accounts

bac = sum(budget for budget, plan, done in packages.values())
pv = sum(budget * plan / 100 for budget, plan, done in packages.values())
ev = sum(budget * done / 100 for budget, plan, done in packages.values())

cpi = ev / ac
spi = ev / pv
eac = bac / cpi
tcpi = (bac - ev) / (bac - ac)

print(f"BAC {bac}  PV {pv:.0f}  EV {ev:.0f}  AC {ac}")
print(f"CPI {cpi:.2f}  SPI {spi:.2f}")
print(f"Forecast (EAC): {eac:.0f}, that is {eac - bac:.0f} over the budget")
print(f"Needed from now on (TCPI): {tcpi:.2f}")
```

It prints:

```text
BAC 1200  PV 600  EV 480  AC 640
CPI 0.75  SPI 0.80
Forecast (EAC): 1600, that is 400 over the budget
Needed from now on (TCPI): 1.29
```

## Step-by-step walkthrough

1. Each package has a budget and two percentages. The booking page should be finished (100), but only three of its four parts are accepted (75).
2. `ac` does not come from the plan but from accounting. Be careful with bills that have not arrived yet: the work is done, but the cost is not visible.
3. `pv` and `ev` multiply the same budget by different percentages. The booking page contributes 400 to PV and 300 to EV.
4. CPI 0.75: each taka brought work worth 75 poisha. SPI 0.80: 80% of the planned work is finished.
5. The EAC assumes that the cost situation remains the same. If the reason was a single event, for example a server that had to be bought twice, another formula fits better:
   `AC + (BAC - EV)` = 640 + 720 = 1360. Always say which assumption you use.
6. TCPI 1.29 is the reality check. To stay within 1200, the team would have to be 29% **more** efficient than planned, starting tomorrow. So far it has reached 75%. Without a
   change in scope, budget or method, that is a wish.

## Another worked example

A single day is a photo, but several months are a film. The project manager looks at the cumulative numbers of three months:

```python
months = [            # PV, EV, AC, each since the start
    ("March", 150, 150, 150),
    ("April", 320, 290, 350),
    ("May",   600, 480, 640),
]
for name, pv, ev, ac in months:
    print(f"{name:6} CPI {ev / ac:.2f}  SPI {ev / pv:.2f}")
```

The output is 1.00 and 1.00 for March, 0.83 and 0.91 for April, and 0.75 and 0.80 for May. She writes to the sponsor:

```text
Status 31 May        Cost: RED     Schedule: RED
Fact       Work worth 480 is finished, 640 has been spent.
Reason     The booking rules changed three times; the page was
           rebuilt twice. This is not over: two rules are still open.
Forecast   About 1,600 if nothing changes (budget 1,200).
Options    1. Freeze the rules on 7 June, launch without SMS
              reminder: about 1,450
           2. Continue as before: about 1,600, launch 5 weeks later
           3. Stop after the reception desk: about 960, no booking page
Needed     Decision on 4 June, 30 minutes with the head doctor
```

What is new here:

* The trend was visible in April. At 0.83 a conversation about the rules would have cost far less than now.
* The indices do not explain anything. "CPI 0.75" is only the reason to look for the cause, and the cause (changing rules) is what must be solved.
* The forecast comes with options, and each option has a price. The amounts for the options were estimated from the remaining packages and do not come from a formula.
* The report has a red light **and** a request. Bad news without a request only makes people nervous.

## Common mistakes

* **Comparing only plan and expenses.** AC below PV looks like saving. Often it only means that less work was done.
* **Percentages by feeling.** Agree on a rule: value counts only when the package is accepted, or half at the start and half at acceptance. Small packages make this
  fair.
* **Trusting the SPI at the end.** When everything is finished, EV equals PV, and the SPI is 1.00 even if the project was half a year late. For dates,
  look at the critical path.
* **Mixing the reserves.** If a new wish is paid from the reserve for risks, the money will be missing when the risk arrives.
* **Changing the baseline to look better.** A new baseline needs an approved change. Otherwise you measure nothing.
* **Precise nonsense.** An EAC of 1,603,412 taka after two weeks is not better than "about 16 lakh, still very uncertain".

## Try it yourself

1. **Only slow.** In the first code example set `ac = 480`. *Expected:* CPI 1.00, SPI still 0.80, forecast 1200, TCPI 1.00. The work costs what it should, but
   there is too little of it.
2. **The last part is accepted.** Set `ac` back to 640 and the booking page to 100% finished. *Expected:* EV 580, CPI 0.91, SPI 0.97, forecast 1324.
3. **Read without calculating.** A project shows CPI 1.20 and SPI 0.70. Name one likely reason and one question. *Expected:* for example "There are fewer people than
   planned, so little is spent and little is finished. When do the two missing developers arrive?"

Compare drill 1 and drill 2: the same project looks quite different, depending on which of the three numbers changes.

## Mini assignment

Use the WBS from your earlier assignment or invent a project with five packages. Give each a budget in taka, a planned percentage and a
finished one, and choose the actual cost so that the project is in trouble. Run the program. Then write a status message of at most eight lines to the
sponsor: fact, reason, forecast, two options with a price, and the decision you need. Have someone read it who does not know EVM. If this person asks what CPI
means, rewrite it without the abbreviation.

## Summary

* Cost baseline = estimates plus contingency reserve. The management reserve comes on top and is released by the sponsor.
* PV is the work planned, EV the work finished, both at planned prices. AC is the money really spent.
* CPI = EV / AC and SPI = EV / PV. Below 1 is a warning, and the trend matters more than a single value.
* EAC = BAC / CPI forecasts the end if nothing changes. TCPI shows whether the original budget is still realistic.
* Numbers point to a problem. The cause, the options and the request must come from you.
* Next you will manage what has not happened yet: the risks.
