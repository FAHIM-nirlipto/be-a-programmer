---
id: ba-business-case
title: "Business Case and Solution Options"
module: ba-business-case
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [ba-api-integration]
objectives:
  - "Compare real options, including doing nothing, before anybody chooses a solution."
  - "Separate money that really arrives from benefits that only look like money."
  - "Calculate payback and net present value and explain both in plain words."
  - "Test how much an assumption may fail before the recommendation changes."
challenges: [ba-business-case-ch-compare-options, ba-business-case-ch-counted-twice]
quiz:
  - type: choice
    question: "Why does a business case need the option \"do nothing\"?"
    options:
      - "Because the committee usually rejects everything else"
      - "It shows what happens without the project and is the baseline for every other option"
      - "Because it is always the cheapest option"
      - "So that the list has at least three entries"
    answer: 1
    explanation: "Doing nothing has costs as well: the losses go on, perhaps they grow. Only the difference to that is the benefit of a project."
  - type: choice
    question: "A new form saves 40 clerks ten minutes a day each. When is that money?"
    options:
      - "Always: minutes times hourly wage"
      - "Never, because time cannot be measured"
      - "Only if the project is finished within a year"
      - "When it changes a payment, for example less overtime or a position that need not be filled"
    answer: 3
    explanation: "Forty times ten spare minutes do not lower any bill. The benefit can still be real, such as fewer mistakes or shorter queues, but then name it that way."
  - type: output
    question: "What does this print?"
    code: |
      cost = 600
      yearly = 240
      print(cost / yearly, "years")
    answer: "2.5 years"
    explanation: "With equal amounts per year, the payback period is the investment divided by the yearly net benefit."
  - type: choice
    question: "What does a net present value (NPV) of 0 at a discount rate of 12% mean?"
    options:
      - "The project brings no money at all"
      - "The project loses 12% per year"
      - "The project earns exactly the 12% that the company demands, no more and no less"
      - "The payback period is 12 years"
    answer: 2
    explanation: "The discount rate is the yardstick: what the money would have to earn elsewhere. An NPV above 0 is better than the yardstick, one below 0 is worse."
  - type: output
    question: "At a rate of 10%, what is 1,210 taka in two years worth today?"
    code: |
      print(round(1210 / 1.10 ** 2))
    answer: "1000"
    explanation: "1,000 taka grow to 1,100 in the first year and to 1,210 in the second. Discounting goes the same way backwards."
  - type: choice
    question: "Your recommendation holds if the benefits reach at least 80% of the plan. What do you do with this result?"
    options:
      - "Write it into the business case and propose a pilot that tests the benefit early"
      - "Raise the planned benefits until the margin looks larger"
      - "Leave it out, because it could make the management nervous"
      - "Reject the project, because no assumption may be uncertain"
    answer: 0
    explanation: "Uncertainty is normal, hidden uncertainty is a trap. A cheap test of the most important assumption is worth more than a fourth decimal place."
  - type: choice
    question: "When is building your own software often the better choice than buying?"
    options:
      - "When the developers have some free time at the moment"
      - "When the process is the same in all companies, such as payroll"
      - "When the process is what sets the company apart, and no product supports it well"
      - "When the purchase price is higher than the salary of one developer"
    answer: 2
    explanation: "Buy what everybody needs in the same way, build what makes you different. And count maintenance for years, not only the first version."
exercise:
  prompt: |
    The program should calculate the net present value of a small project: 100 (thousand taka) today, then 60 after one year and 60 after two years, at a rate of 10%. It treats all years alike. Money that comes later must be divided by
    `(1 + rate)` **to the power of the year**. Repair the line so that it prints `NPV: 4.1`.
  language: python
  starter: |
    rate = 0.10
    flows = [-100, 60, 60]          # today, after 1 year, after 2 years

    npv = 0
    for year, flow in enumerate(flows):
        npv += flow / (1 + rate)    # repair this line

    print(f"NPV: {npv:.1f}")
  expectedOutput: "NPV: 4.1"
  hint: "In Python ** means \"to the power of\". Year 0 must stay unchanged: (1 + rate) ** 0 is 1."
  solution: |
    rate = 0.10
    flows = [-100, 60, 60]          # today, after 1 year, after 2 years

    npv = 0
    for year, flow in enumerate(flows):
        npv += flow / (1 + rate) ** year

    print(f"NPV: {npv:.1f}")
---

## Why it matters

Jamuna Stitch, a fictional garments factory, ships too many orders late. Then the goods go by plane instead of by ship, at the factory's expense. The director has seen a demonstration and says: "We buy this order tracking system." The head of IT says: "We can build it ourselves, and cheaper." Both are waiting for the analyst to
prove them right.

This is the moment in which most money is won or lost, long before anybody writes a requirement. The question is not "Which system is nicer?" but: What does the problem cost us? What are our real options? What must be true for this one to pay off? A **business case** answers this on a few pages, so that others can decide,
and can check in a year whether it came true.

## The simple explanation

A business case has five parts:

1. **Problem and goal**, with numbers for today.
2. **Options**, at least three: do nothing, a small solution, a large one. Often there is also one without software.
3. **Costs and benefits** of each option over the same period, compared with doing nothing.
4. **Risks and assumptions**, and what happens to the result if they do not hold.
5. **Recommendation**, with the next small step.

**Costs** are more than the price: introduction, training, moving data, interfaces, yearly fees, support, and the time of your own people. **Benefits** come in three kinds. Keep them apart:

| Kind | Example | How to treat it |
|---|---|---|
| Money that arrives or stays | less air freight, less overtime | Goes into the calculation |
| Measurable, but no payment | answers after 2 hours instead of 2 days | Name it with its number, do not turn it into taka |
| Not measurable | "more modern image" | One sentence; never the main reason |

Three key figures are enough for most decisions:

* **Payback period:** after how long has the money come back? Easy to understand, but blind to everything afterwards.
* **Net present value (NPV):** the sum of all payments, with later ones counting less. A taka next year is worth less than one today, because today's taka could be working in the meantime. The **discount rate** says how much less. It comes from the finance department, not from you.
* **Break-even point:** how far may the benefit fall before the project is no longer worth it?

**Buy or build?** Buy when the process is the same everywhere, building time matters and products exist. Build when the process sets you apart and you can care for the software for years. In between lies "buy and adapt", which becomes expensive if the adaptations grow larger than the product.

## Real-world analogy

A rickshaw owner thinks about buying a battery-driven one. The price is only the beginning. He also has to pay for charging, new batteries and a place to park it safely. On the other side he can do more trips a day, if there are enough passengers.

A clever owner does not ask, "How fast is it?" He asks: "How many more trips do I need each day so that it pays off? Do I get them on a rainy day in July, too?" And he borrows one for a week before he buys. That is payback, sensitivity analysis and pilot.

## Visual explanation

```text
 Money in thousand taka, summed up year by year            B = BUY     D = BUILD ("do it yourself")

  +1000 |                                             B
   +500 |                                  B          D 300
      0 |-----------------------B--------------------------------  payback BUY: 2.0 years
   -500 | B          B                     D -450                  payback BUILD: 3.6 years
  -1000 |                       D -1200
  -1500 |
  -2000 | D          D -1950
        +--------------------------------------------------
         today      year 1     year 2     year 3     year 4
```

The deep valley on the left is the risk: that much money is gone before the first benefit arrives. The deeper and the longer the valley, the more surely the assumptions must hold. (Positions are rounded.)

## Code example

The figures come from interviews and invoices. Air freight and overtime because of late orders cost the factory 1,000 (thousand taka) a year. BUY costs 600 at the beginning and 500 a year. BUILD costs 2,000 at the beginning and 250 a year. In the first year only a part of the benefit arrives, because
people have to get used to it: 60% with BUY, and 30% with BUILD, because the system is finished only in the middle of the year.

```python
RATE = 0.12                                  # given by the finance department

# yearly net flow = benefit - running costs, in thousand taka
options = {
    "BUY":   [-600, 600 - 500, 1000 - 500, 1000 - 500, 1000 - 500],
    "BUILD": [-2000, 300 - 250, 1000 - 250, 1000 - 250, 1000 - 250],
}

def npv(flows):
    return sum(flow / (1 + RATE) ** year for year, flow in enumerate(flows))

def payback(flows):
    balance = 0
    for year, flow in enumerate(flows):
        if balance < 0 and balance + flow >= 0:
            return year - 1 + -balance / flow     # part of the year that is still needed
        balance += flow
    return None

for name, flows in options.items():
    print(f"{name:<6} total {sum(flows):>5}   payback {payback(flows):.1f} years   NPV {npv(flows):>6.0f}")
```

## Step-by-step walkthrough

1. `options` lists the **difference to doing nothing** for each year. "Do nothing" itself is therefore always 0. But write next to it what it means: the 1,000 per year continue to flow out.
2. All options cover the same period, here four years. Whoever compares four years of one option with ten years of another can prove anything.
3. `total` adds up without looking at time: BUY 1,000, BUILD 300. Both look like a gain.
4. `payback` walks from year to year until the balance is no longer negative. BUY needs 2.0 years, BUILD 3.6.
5. `npv` divides each amount by 1.12 for each year of waiting. BUY remains positive with about 562. BUILD falls to about -347: the plus of 300 comes too late to earn the 12% demanded.

BUILD could still win over ten years, because its running costs are lower. That is a real argument, but then you have to believe in ten quiet years without a rewrite. Write both down, and let the management decide what it believes.

## Another worked example

The calculation has one weak spot: "The benefit is 1,000 per year." Who knows that? Let the benefit fail on purpose and see when the recommendation tips over.

```python
RATE = 0.12

def npv_buy(share):                       # share of the planned benefit that really arrives
    flows = [-600, 600 * share - 500] + [1000 * share - 500] * 3
    return sum(flow / (1 + RATE) ** year for year, flow in enumerate(flows))

for percent in (120, 100, 80, 60):
    print(f"{percent}% of the benefit: NPV {npv_buy(percent / 100):>6.0f}")

percent = 100
while npv_buy(percent / 100) > 0:
    percent -= 1
print("not worth it any more at", percent, "%")
```

What is new here:

* **One question to the model instead of one answer.** With 80% of the benefit only 25 remain, at 60% the project loses about 511.
* **The tipping point is 79%.** BUY can stand a miss of about one fifth. Is that much? Ask the people in charge of shipping: "How many of last year's late orders would the system really have prevented?"
* **Now you know what to test.** Not the colour of the screens, but whether late orders become fewer. One production line for three months can show that, for little money.
* **The result is a better recommendation.** Neither "yes" nor "no", but "a small step first, and here is the number that decides".

```text
BUSINESS CASE   Order tracking at Jamuna Stitch                                    one-page summary
Problem         31 of 240 orders were late last year. Air freight and overtime: 1,000 thousand taka.
Options         0 Do nothing          loss of 1,000 a year continues, two buyers threaten to leave
                1 Weekly status round  no software, cost about 60 a year, effect unknown
                2 BUY                  payback 2.0 years, NPV 562 (4 years, 12%)
                3 BUILD                payback 3.6 years, NPV -347
Tipping point   BUY pays off only if at least 80% of the planned benefit arrives.
Risks           Line managers do not enter data in time; the supplier raises the fee after year 1.
Not in taka     Buyers get an answer on the same day instead of after three days.
Recommendation  Start option 1 at once. Test BUY on one line for 3 months. Continue if late orders
                on this line fall by at least 80% of the planned value.
Checked by      Finance (figures), head of shipping (causes). Review one year after the start.
```

## Common mistakes

* **The answer comes first, the calculation afterwards.** If only one option was looked at seriously, everybody notices. Describe the rejected ones fairly.
* **Counting a benefit twice.** "Fewer late orders" and "less air freight" can be the same taka. Ask of each benefit: which bill becomes smaller?
* **Forgetting your own people.** Two hundred hours of workshops, data cleaning and training are a cost, even without an invoice.
* **Full benefit from day one.** Nobody works at full speed with a new system in the first week.
* **Exact numbers for rough guesses.** "NPV 561,483 taka" pretends knowledge. Round, and show a range.
* **Looking at money already spent.** What has been paid is gone in every option. Only what comes next counts.
* **Never looking back.** Agree in advance who will check the benefit after a year. This alone makes the estimates more honest.

## Try it yourself

1. **Sort the benefits.** (a) 200 fewer hours of paid overtime (b) staff are happier (c) customers wait 5 instead of 20 minutes. *Expected:* (a) money, goes into the calculation; (b) not measurable as it stands, so mention it or measure it with a survey; (c) measurable, but no payment.
2. **Negotiate.** The supplier lowers the yearly fee from 500 to 400. Change all four places in the first program. *Expected:* BUY: total 1,400, payback 1.7 years, NPV 865.
3. **Look for the fourth option.** "The clinic needs an app, because the phone is always busy." Name two options without an app. *Expected:* for example a second line at peak times, fixed call hours for results, or an appointment form on the existing website.

In drill 2 a reduction of 100 a year is worth about 300 today. Take such a number with you into the negotiation.

## Mini assignment

Choose a decision from your surroundings that costs money: a new printer for a club, a delivery motorbike for a shop, a paid learning platform. Write a business case on one page, following the example. Give at least four options, including doing nothing and one without buying anything.

Calculate payback and NPV with the program. Mark every number: **M** for measured, **E** for estimated, **G** for guessed. Find the tipping point of the most important G. Then propose a test that would turn this G into an M, for as little money as possible. Finally show it to the
person who would pay, and note their first question. It belongs on the page next time.

## Summary

* A business case compares options with doing nothing, over the same period, and ends with a recommendation that can be checked.
* Only changed payments are money. Name other benefits with their own number, without turning them into taka.
* Payback shows how long money is at risk. NPV also weighs when it comes back. The discount rate comes from finance.
* The tipping point of the most important assumption says more than the third decimal place, and shows what a pilot has to test.
* Buy what is the same everywhere, build what sets you apart, and count the costs of all years.
* When the decision has been made and the solution is ready, somebody has to accept it: **UAT, traceability and careers**.
