---
id: prod-pricing-launch
title: "Pricing, Unit Economics and Launch"
module: prod-pricing-launch
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [prod-experiments]
objectives:
  - Choose a pricing model that fits the way customers get value.
  - Calculate CAC, contribution margin, LTV and payback time, and know their limits.
  - Plan a launch in stages with clear conditions for going on and for going back.
  - Run a launch review that leads to a decision.
challenges: [prod-pricing-launch-ch-lifetime-value, prod-pricing-launch-ch-rollout-decision]
quiz:
  - type: choice
    question: A service saves a factory about 40,000 taka a month and costs us 1,500 taka a month to run. A competitor asks for 7,000. Which statement about our price is right?
    options:
      - "It must be 1,500 plus a small profit, because everything else would be unfair"
      - "Anything between 1,500 and 40,000 is possible, and the competitor and interviews help us to narrow it down"
      - "It must be clearly below 7,000, because customers compare the offers and in the end always take the cheapest one"
      - "It should be 40,000, because this is exactly what the service is worth"
    answer: 1
    explanation: The cost is the floor and the value is the ceiling. At 40,000 the factory would have no reason to change anything. The alternatives show what people are used to, and a clear advantage can justify a higher price.
  - type: output
    question: A marketing month costs 60,000 taka for advertisements and 90,000 taka for the sales team. It brings 5 new customers. What does this print?
    code: |
      advertisements, salaries, new_customers = 60000, 90000, 5
      cac = (advertisements + salaries) / new_customers
      print(f"{cac:,.0f}")
    answer: "30,000"
    explanation: The CAC contains everything that was necessary to win the customers, including salaries. Counting only the advertisements would give 12,000 and a much too rosy picture.
  - type: output
    question: Each month 4% of the customers leave. How long does a customer stay on average, in months? What does this print?
    code: |
      churn = 0.04
      print(1 / churn)
    answer: "25.0"
    explanation: With a constant loss of 4% a month, the average lifetime is 1 / 0.04 = 25 months. If the churn falls to 2%, the lifetime doubles. That is why keeping customers is often worth more than winning new ones.
  - type: choice
    question: Why does the LTV use the contribution margin and not the full price?
    options:
      - "Because the price changes too often to be used in a calculation"
      - "Because accountants require it in every company report, and all numbers should be comparable"
      - "Because the margin is easier to find out than the price"
      - "Because part of each payment goes straight out again, for SMS, payment fees and support"
    answer: 3
    explanation: Only what remains after the variable costs can pay for winning the customer, for the team and for the profit. With the full price, a customer who costs us money can look valuable.
  - type: choice
    question: What is the main reason to release to 5% of the users first?
    options:
      - "If something is broken, few people are harmed, and we can go back quickly"
      - "The other 95% become curious and talk about the product"
      - "5% are always enough for a statistically significant A/B test"
      - "The servers can never handle all users on the same day"
    answer: 0
    explanation: A staged release limits the damage and shows real problems that no test environment has. It needs two things to be useful, namely numbers that somebody watches and a switch to turn the feature off.
  - type: choice
    question: A company offers a free plan. 2% of the free users pay, and each free user costs 20 taka a month. What must the PM check first?
    options:
      - "Whether the free plan can get more features, so that everybody is happy"
      - "Whether the word \"free\" is large enough on the start page"
      - "Whether the margin from the 2% covers the cost of all the others"
      - "Whether competitors also have a free plan with the same name"
    answer: 2
    explanation: For each paying customer there are 49 free ones, and they cost 980 taka a month. If a paying customer brings less than that, growth makes the loss larger. Free is a marketing cost and has to be calculated like one.
  - type: choice
    question: Four weeks after the launch, the numbers are clearly below the goal. What is the purpose of the launch review?
    options:
      - "To find out who is responsible for the result"
      - "To decide what we do next - continue, change or stop - and to write down what we learned"
      - "To explain to the management why the goal was wrong from the beginning"
      - "To collect ideas for completely new features, so that the team has enough work for the next quarter"
    answer: 1
    explanation: A review without a decision is only a presentation. Stopping is a proper result too. It gives the team back the time that a zombie feature would eat every month.
exercise:
  prompt: >
    The program calculates how many months it takes until a new customer has paid back the cost of winning him. It divides by
    the price and forgets that each month also costs us something. Change the line that calculates `months`, so that it
    uses the margin. The correct output is `payback: 10 months`.
  language: python
  starter: |
    price = 6000              # taka per month
    variable_cost = 1500      # SMS, payment fees, support per customer and month
    cac = 45000               # cost of winning one customer

    months = cac / price

    print(f"payback: {months:.0f} months")
  expectedOutput: "payback: 10 months"
  hint: What remains each month is price minus variable_cost. Put this difference in brackets, because the division would otherwise come first.
  solution: |
    price = 6000              # taka per month
    variable_cost = 1500      # SMS, payment fees, support per customer and month
    cac = 45000               # cost of winning one customer

    months = cac / (price - variable_cost)

    print(f"payback: {months:.0f} months")
---

## Why it matters

A product can be loved and still die. If every new customer costs more than he ever brings, success makes the company poorer,
and the more it grows, the faster it happens. And a good product can also fail because nobody heard about it, or because
everybody got it on the same evening and the server broke down.

Price and launch are often decided in the last week, tired and in a hurry. They deserve the same care as the product, because
the customer meets them first.

## The simple explanation

**How high?** Every price lives between a floor and a ceiling. The floor is what the customer costs us. The ceiling is what
the product is worth to him. Between them, the alternatives matter: competitors, a notebook, or doing nothing.

**Which model?**

| Model | Fits when | Danger |
|---|---|---|
| One payment | Value comes once (a book, a tool) | You must find new customers for ever |
| Subscription | Value comes every month | People leave if a month goes by without value |
| Fee per transaction | Value comes with each use (a payment, an order) | Large customers ask for discounts |
| Plans (small, medium, large) | Customer groups need different amounts | Too many plans confuse people |
| Freemium | A free user costs very little and brings others | Free users who never pay |

**Unit economics** looks at *one* customer:

* **CAC** (customer acquisition cost) = all costs of marketing and sales / new customers in the same period.
* **Contribution margin** = price - variable costs, that is, costs that appear only because this customer exists.
* **Churn** = the share of customers who leave in a month.
* **LTV** (lifetime value) = margin per month / churn per month.
* **Payback** = CAC / margin per month: how long until we have our money back.

A common rule of thumb says that the LTV should be at least three times the CAC. It is a rough guide and not a law.

**Launch** means bringing the product to people on purpose. A **rollout** opens it step by step, for example to 5%, 20%, 50%
and 100% of the users. Each step has a condition for going on and one for going back.

## Real-world analogy

Khalamma opens a small tehari shop near a university. One plate costs her 90 taka for rice, meat and gas. Students would pay up
to 180, and the shop next door asks 140. She chooses 130.

On the first day she pays 4,000 taka for leaflets, and 100 students come. That is 40 taka per new guest (CAC). Each plate brings
her 40 taka (margin). A guest who comes only once has just paid back his leaflet, and nothing is left for the rent. The
business lives from those who come every week.

She does not open with a big party either. In the first week she cooks only for one department. The salt was wrong on Monday,
and twenty people noticed, not two hundred. On the next Monday she opens the door for everybody.

## Visual explanation

```text
  PRICE per month (SutaTrack, order tracking for garment factories)

     1,500          6,000   7,000                                     40,000
       |--------------[P]-----|-----------------------------------------|
     floor           our    competitor                               ceiling
     our cost        price                                     value for the factory


  ROLLOUT      5% ------> 20% ------> 50% ------> 100% ------> review after 4 weeks
                |          |           |            |
     go on if   errors < 1%, calls < 10 a day, factories finish the first order
     go back if errors > 3%, or any order is lost   ->  switch off within 15 minutes
```

And the **launch plan**, on one page, for everybody:

| Question | Answer |
|---|---|
| What changes, for whom? | Factories can send order updates to buyers by link. Starts with factories with up to 5 lines |
| Message in one sentence | "Your buyer sees the state of the order without phoning you." |
| Who prepares what? | Support: 10 answers by the 3rd. Sales: price page by the 5th. Engineering: off switch, tested on the 4th |
| Stages | 5% on Sunday, 20% on Wednesday, 50% the week after, then all |
| Who watches? | Mitu, every day at 11:00 and 16:00, writes one line in the team channel |
| Who may stop it? | Mitu and the engineer on duty, without asking anybody |
| Goal | 40% of the factories share a link within 4 weeks |

## Code example

SutaTrack, our invented order tracker for garment factories, considers two prices. The sales team visits each factory, so
winning a customer costs 45,000 taka in both cases. The team expects more churn with the cheap plan, because it also attracts
factories that need the product less. That is an assumption, and it has to be tested.

```python
plans = [
    # name, price, variable cost per month, CAC, churn per month
    ("Standard", 6000, 1500, 45000, 0.03),
    ("Cheap", 2500, 1500, 45000, 0.05),
]

for name, price, variable, cac, churn in plans:
    margin = price - variable
    lifetime = 1 / churn                    # average number of months
    ltv = margin * lifetime
    payback = cac / margin
    print(f"{name}: margin {margin:,} taka a month, stays about {lifetime:.0f} months")
    print(f"   LTV {ltv:,.0f}, CAC {cac:,}, that is {ltv / cac:.1f} times")
    print(f"   paid back after {payback:.0f} months")
    if payback > lifetime:
        print("   WARNING: the average customer leaves before that")
```

It prints:

```text
Standard: margin 4,500 taka a month, stays about 33 months
   LTV 150,000, CAC 45,000, that is 3.3 times
   paid back after 10 months
Cheap: margin 1,000 taka a month, stays about 20 months
   LTV 20,000, CAC 45,000, that is 0.4 times
   paid back after 45 months
   WARNING: the average customer leaves before that
```

## Step-by-step walkthrough

1. `margin` is what remains each month. The cheap plan has less than half the price, but its margin is 4.5 times smaller,
   because the variable costs stay the same.
2. `1 / churn` is the average lifetime, if the same share leaves each month. In reality many leave early and the rest stay long,
   so read the number as an estimate.
3. The Standard plan brings back 3.3 times what it costs to win a customer. That covers the CAC and leaves something for
   salaries, office and profit, which are *not* in this calculation.
4. The cheap plan loses 25,000 taka per customer. Selling more of it would not help. Volume cannot repair a negative
   customer.
5. The payback of 10 months is a question of cash. The company has to pay 45,000 taka today and gets it back in small
   pieces. With 100 new customers, 4.5 million taka are on the way.
6. What could make a cheap plan possible? A lower CAC, for example if factories register alone, without a visit. So the price
   and the way of selling belong together.

## Another worked example

A rollout to 5% sounds simple, but *which* 5%? If a computer throws a coin at each visit, a factory has the new feature in the
morning and has lost it in the afternoon. The usual solution calculates a fixed number between 0 and 99 from the customer's
id.

```python
from hashlib import sha256

def bucket(customer):
    """always the same number from 0 to 99 for the same customer"""
    return int(sha256(customer.encode()).hexdigest(), 16) % 100

stages = [5, 20, 50, 100]
for customer in ["factory-1", "factory-3", "factory-7", "factory-16"]:
    number = bucket(customer)
    first = next(stage for stage in stages if number < stage)
    print(f"{customer} has number {number:>2} and joins at {first}%")

customers = [f"factory-{i}" for i in range(1, 2001)]
for stage in stages:
    inside = sum(1 for customer in customers if bucket(customer) < stage)
    print(f"{stage:>3}% stage: {inside} of 2000 customers")
```

```text
factory-1 has number 13 and joins at 20%
factory-3 has number 43 and joins at 50%
factory-7 has number 88 and joins at 100%
factory-16 has number  4 and joins at 5%
  5% stage: 105 of 2000 customers
 20% stage: 402 of 2000 customers
 50% stage: 980 of 2000 customers
100% stage: 2000 of 2000 customers
```

What is new here:

* `sha256` mixes the letters of the id into a huge number, and `% 100` keeps the last two digits. The same id always gives the
  same result, so nobody loses the feature between two visits.
* Whoever is inside at 5% is also inside at 20%. A stage only adds people.
* The groups are not exactly 100 or 400 customers, but close. With a few customers it can be far off, so then choose them by
  name.
* Going back means setting one number to 0. It must be possible without a new release, and somebody must have tried it before.

Four weeks later came the **launch review**. It took 45 minutes and ended with a decision:

```text
GOAL       40% of the factories share a link within 4 weeks      RESULT  31%
EXPECTED   Buyers ask for the link                    TRUE for 6 of 8 buyers we called
SURPRISE   Factories with 1-2 lines never use it: they know their buyers personally
COSTS      212 support calls, 140 of them: "Can the buyer see my prices?"
DECISION   Continue for factories with 3 lines or more. Show "prices are hidden" on the
           sharing page. No further work for very small factories.
NEXT LOOK  1 August. If we are below 35% then, we stop working on it.
```

## Common mistakes

* **"We will earn it with volume."** A loss per customer, multiplied by a thousand, is a large loss.
* **CAC without salaries.** Advertisements are only the visible part.
* **LTV from three months of data.** The churn of new customers says little about year three. Show the calculation with a better
  and a worse value.
* **Asking "How much would you pay?"** People answer politely. Better: "What do you pay today? What does the problem cost you?"
  Best: a real offer with a real price.
* **Raising prices silently.** Tell existing customers early, explain it, and consider keeping their old price for some time.
* **Launching on a Thursday afternoon.** The problems arrive on Friday, when nobody is there.
* **Support hears about it from customers.** They should have the answers before the first question comes.
* **No review.** Without a date in the calendar, the next feature always wins.

## Try it yourself

1. **Choose the model.** (a) an app for wedding invitations, (b) the salary calculation for a company, (c) a marketplace for used
   books. *Expected:* one payment, subscription, fee per transaction. Give the reason with the word "value".
2. **Lower the churn.** In the first program, change the churn of the Standard plan from 0.03 to 0.02. *Expected:* it stays about
   50 months, the LTV is 225,000, that is 5.0 times. The payback does not change.
3. **Rescue the cheap plan.** Which CAC would the cheap plan need, so that the LTV is three times as high? *Expected:* 20,000 / 3,
   about 6,700 taka. This is possible without visits, but hardly with them.

In drill 2, look at what did *not* change. Keeping customers longer makes them more valuable, but the money for winning them is
needed just as early.

## Mini assignment

For the product from your PRD, prepare a launch folder with three pages:

* **Price:** floor, ceiling and two alternatives with their prices. Your model and your price, with one sentence of reason.
* **Unit economics:** CAC, margin, churn, LTV and payback. Mark each number as "known" or "assumed". Calculate again with
  double the churn. Does the plan survive?
* **Launch:** the table from above, stages with conditions for going on and going back, and the date of the review.

Finally, write the answer that support will give to the angriest question you can imagine. If you cannot write it, something
in the product or in the price is not ready yet.

## Summary

* A price lies between our cost and the customer's value, and the alternatives show where.
* The model should follow the value: once, every month or with each use.
* **LTV** = margin / churn. Compare it with the full **CAC**, and look at the **payback** time.
* These are estimates. Calculate a worse case before you believe them.
* Launch in stages, with conditions, a responsible person and a tested switch.
* A review ends with a decision. Next comes the last lesson of the track: **AI products, ethics and careers**.
