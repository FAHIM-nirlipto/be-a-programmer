---
id: prod-metrics-analytics
title: "Metrics, Funnels and Cohorts"
module: prod-metrics-analytics
order: 1
difficulty: intermediate
minutes: 60
language: python
prerequisites: [prod-ux-prototyping]
objectives:
  - Choose a north star metric and the few input metrics that move it.
  - Build a funnel with SQL and find the step that loses the most people.
  - Read a cohort table and calculate retention without the classic mistakes.
  - Write a tracking plan before the release, so that the numbers exist when you need them.
challenges: [prod-metrics-analytics-ch-second-order, prod-metrics-analytics-ch-falling-retention]
quiz:
  - type: choice
    question: Which number is the best north star for a wallet app?
    options:
      - "Downloads since the launch"
      - "Number of people who follow the company on social media"
      - "Registered accounts, including those that were never used"
      - "People who complete at least one payment in a week"
    answer: 3
    explanation: It rises only when people really get something from the product, and it can also fall. Downloads and registered accounts can only go up, even when everybody stops using the app.
  - type: output
    question: What does this funnel step print?
    code: |
      opened, finished = 800, 520
      print(f"{finished / opened:.0%} continue, {opened - finished} are lost")
    answer: "65% continue, 280 are lost"
    explanation: 520 / 800 = 0.65. Always look at both numbers. The percentage tells you how good a step is, and the number of people tells you how much there is to win.
  - type: choice
    question: Last week 1,000 new people signed up after a television report. The share of active users among all users fell from 50% to 40%. What is the most careful conclusion?
    options:
      - "The product got worse, so the last release should be taken back"
      - "The mix of users changed, so compare groups by the week they signed up"
      - "Television reports are harmful and should be avoided in future"
      - "40% is still a good number, so there is nothing to look at"
    answer: 1
    explanation: Many curious people came at once and changed the average. In a cohort table you can see whether earlier groups behave as before. An average over a changing mix can fall although no group got worse.
  - type: output
    question: A cohort of 200 people. How many percent are active in week 4? What does this print?
    code: |
      active = [200, 110, 84, 76, 72]     # week 0, 1, 2, 3, 4
      for week in (1, 4):
          print(week, round(100 * active[week] / active[0]))
    answer: |
      1 55
      4 36
    explanation: Retention always divides by the size of the cohort at the start, here 200. Dividing 72 by 76 would show how many stayed since last week, which is a different question.
  - type: choice
    question: Which description of "activation" is useful for BhortiDesk, the admission service?
    options:
      - "The parent has sent the first complete form"
      - "The parent has opened the start page and looked at the list of schools"
      - "The parent has been registered for 30 days"
      - "The parent has received our welcome email"
    answer: 0
    explanation: Activation is the moment when a person gets the value for the first time. Opening a page or receiving an email is something that happens before it, and it costs the person nothing.
  - type: choice
    question: A new feature was released a month ago. Now the director asks how many people use it, and nobody can say. What was forgotten?
    options:
      - "A larger database that can store the answers"
      - "A survey among all customers"
      - "A tracking plan that says before the release which events are recorded"
      - "A second analyst for the team"
    answer: 2
    explanation: Data cannot be collected afterwards. Decide the question first, then the event and its properties, and check before the release that they really arrive.
  - type: choice
    question: Four cohorts have a week 1 retention of 40%, 42%, 47% and 53%, from oldest to newest. What does it tell you?
    options:
      - "Older customers are becoming less loyal every week, so the product needs a loyalty programme"
      - "The numbers are random, because they are all different"
      - "The total number of users must be rising"
      - "People who joined recently stay more often in their first week than earlier groups did"
    answer: 3
    explanation: Reading down a column compares groups at the same age. Something about the first week probably improved. To know what caused it, you need an experiment, and that is the next lesson.
exercise:
  prompt: >
    The program shows for each step of the funnel how many people continue **from the step before**. But it divides by the
    first step. Change the line that calculates `rate`. The correct output is `amount: 80%`, `name check: 90%` and
    `PIN: 50%`.
  language: python
  starter: |
    funnel = [("open", 1000), ("amount", 800), ("name check", 720), ("PIN", 360)]

    for i in range(1, len(funnel)):
        name, count = funnel[i]
        before = funnel[i - 1][1]
        rate = count / funnel[0][1]
        print(f"{name}: {rate:.0%}")
  expectedOutput: |
    amount: 80%
    name check: 90%
    PIN: 50%
  hint: The variable before already holds the number of people in the previous step, and nobody uses it yet.
  solution: |
    funnel = [("open", 1000), ("amount", 800), ("name check", 720), ("PIN", 360)]

    for i in range(1, len(funnel)):
        name, count = funnel[i]
        before = funnel[i - 1][1]
        rate = count / before
        print(f"{name}: {rate:.0%}")
---

## Why it matters

After a release, two kinds of teams exist. The first one celebrates with cake and starts the next feature. The second one
eats the same cake and asks on Monday, "Do people use it? Do they come back? Where do they give up?"

Numbers answer such questions quickly, but they can also lie politely. "50,000 downloads!" sounds like success, even if
49,000 people deleted the app the same evening. A PM needs a few honest numbers, and has to know how each one is calculated.

## The simple explanation

**North star metric.** One number that rises when customers get more value, and that the whole company understands. For
Nouka Pay: *people who complete at least one payment per week*. A few **input metrics** move it, for example new activated
users, or payments per user.

A number that looks good and never changes a decision is a **vanity metric**. Test: can it fall? And what would we do then?

**The way of a user.** Dave McClure's model has five stages. Their first letters are AARRR, so people call them *pirate
metrics*:

| Stage | Question | Example for Nouka Pay |
|---|---|---|
| Acquisition | How do people find us? | New installations per channel |
| Activation | Do they experience the value once? | First payment within 3 days |
| Retention | Do they come back? | Active again in week 4 |
| Referral | Do they bring others? | Invitations that become active users |
| Revenue | Does it bring money? | Fee income per active user |

**Funnel.** People go through steps, and at each step some leave. A funnel counts them and shows where.

**Cohort.** A group of people who started in the same period, for example everyone who signed up in week 1. You follow each
group separately. **Retention** is the share of a cohort that is still active after some time.

**Events.** All of this needs records such as `payment_completed` with a time and a user. Somebody has to plan them before
the release.

## Real-world analogy

A private tutor in Mirpur says proudly, "I have already taught 300 students!" That is the vanity number. It can never fall.

His sister, who does the accounts, keeps a notebook. For each *January group* she writes down how many came in the first
month, in the second and in the third. She sees that of 20 students who start, 12 are there in the second month and 11 in
the third. So the problem is not the teaching in general. It is the first month, because those who survive it stay.

And she sees more: the group that got a call from him after the first lesson lost only three students. She now has an idea
worth testing. The number 300 would never have told her.

## Visual explanation

```text
  FUNNEL: send money, last week                     COHORTS: % active after ... weeks

  open         ##################### 1000            joined    size   +0    +1    +2    +3
  amount       ################      800  (80%)     week 1    200   100    40    31    29
  name check   ##############        720  (90%)     week 2    240   100    42    33     .
  PIN          #######               360  (50%) <-- week 3    230   100    47     .     .
  done         #######               350  (97%)     week 4    260   100     .     .     .

  largest loss: between name check and PIN          across a row:   one group gets older
                                                    down a column:  newer against older groups
```

The dots are important. Week 4 has no value for "+1" yet, because that week has not passed. It is unknown, and it is not
zero.

This is a **tracking plan** for the name check from the last PRD, agreed with engineering before the release:

| Question | Event | Properties | Never record |
|---|---|---|---|
| Do people see the name? | `name_shown` | seconds until shown, result (found, no wallet, error) | the name or number |
| Do they correct a mistake? | `receiver_changed` | seconds after `name_shown` | old and new number |
| Do they finish? | `payment_completed` | amount class (under 500, 500-5,000, over 5,000) | exact amount, PIN |

## Code example

The sample shop has customers, orders and payments. How many customers get to each step? Each line of the query is one step
of the funnel.

```sql dataset=shop
SELECT '1 registered' AS step, COUNT(*) AS customers
FROM customers
UNION ALL
SELECT '2 ordered', COUNT(DISTINCT customer_id)
FROM orders
UNION ALL
SELECT '3 paid', COUNT(DISTINCT o.customer_id)
FROM orders o
JOIN payments p ON p.order_id = o.id
UNION ALL
SELECT '4 paid twice', COUNT(*)
FROM (SELECT o.customer_id
      FROM orders o
      JOIN payments p ON p.order_id = o.id
      GROUP BY o.customer_id
      HAVING COUNT(DISTINCT o.id) >= 2);
```

The result:

```text
step          customers
1 registered         10
2 ordered             9
3 paid                8
4 paid twice          3
```

## Step-by-step walkthrough

1. Every step is a small question of its own. `UNION ALL` puts the four answers under each other.
2. `COUNT(DISTINCT customer_id)` counts **people**. `COUNT(*)` on orders would count 16 orders, and the second step would be
   larger than the first. If a funnel grows, somebody is counting events and not people.
3. The step "paid" joins the payments, because an order without a payment is only a wish.
4. For "paid twice", the inner query makes one group per customer, and `HAVING` keeps the groups with two or more paid
   orders. The outer query counts what remains.
5. Now read it: 10 → 9 → 8 is a small loss. 8 → 3 is the large one. The shop does not need a nicer registration. It needs a
   reason to come back.
6. But be careful. Some customers bought only a few weeks ago. Perhaps they will still come back. To answer this fairly, you
   need cohorts.

## Another worked example

Eleven people joined Nouka Pay in three different weeks. The program puts them into cohorts and calculates how many were
active one, two and three weeks later.

```python
joined = {"Asha": 1, "Babu": 1, "Chitra": 1, "Dipu": 1, "Emon": 2, "Farid": 2,
          "Gita": 2, "Hena": 2, "Ila": 2, "Jui": 3, "Kamal": 3}
active_weeks = {"Asha": {1, 2, 3, 4}, "Babu": {1}, "Chitra": {1, 2, 4}, "Dipu": {1}, "Emon": {2, 3},
                "Farid": {2, 3, 4}, "Gita": {2, 3, 4}, "Hena": {2}, "Ila": {2}, "Jui": {3, 4}, "Kamal": {3, 4}}
last_week = 4                                  # we have complete data up to this week

print("joined   size   +1w   +2w   +3w")
for start in (1, 2, 3):
    cohort = [person for person, week in joined.items() if week == start]
    line = f"week {start}   {len(cohort):>4}"
    for age in (1, 2, 3):
        if start + age > last_week:
            line += "     ."                   # not known yet, so not zero
        else:
            back = sum(1 for person in cohort if start + age in active_weeks[person])
            line += f"{back / len(cohort):>6.0%}"
    print(line)
```

```text
joined   size   +1w   +2w   +3w
week 1      4   50%   25%   50%
week 2      5   60%   40%     .
week 3      2  100%     .     .
```

What is new here:

* Everybody is measured by their own age in the product and not by the calendar. "+1w" is week 2 for Asha and week 4 for Jui.
* The denominator is always the size of the whole cohort. People who left stay in the calculation. Without them, every
  product looks wonderful.
* Week 1 goes 50%, 25%, 50%. Chitra paused for a week and came back. Decide beforehand what "active" means: in exactly this
  week, or in this week *or later*?
* 100% in the last line means two people. Never report a percentage without the size of the group next to it.

What did the team do with the real, larger table? This is the note the PM wrote:

```text
WHAT WE SEE    Week 1 retention went from 40% to 47% in three cohorts (200-240 people each).
WHAT WE THINK  The reminder about the first electricity bill helps. We do not know it yet.
WHAT WE DO     Test it: half of the new users get the reminder, the others do not.
WHEN           Decision on 20 June, after four complete weeks.
```

## Common mistakes

* **Only totals.** "Registered users" is a staircase that goes only up. Use numbers per week that can fall.
* **A percentage without its base.** "Up by 100%" can mean one more customer. Write "from 1 to 2".
* **Changing definitions.** If "active" means opening the app in May and paying in June, the comparison is worthless. Write
  definitions down in one place.
* **Counting unfinished cohorts.** People who joined yesterday cannot have come back after four weeks. Leave them out until
  then.
* **Confusing cause and coincidence.** Users of the savings feature stay longer. Perhaps loyal people simply find the feature.
* **Recording everything.** Names, exact amounts and phone numbers in analytics are a risk without a use. Record what answers
  a question.
* **40 charts.** Nobody looks at them. One north star, three to five input metrics and one guardrail are enough for a weekly
  meeting.

## Try it yourself

1. **Find the vanity number.** (a) Total number of messages ever sent, (b) shops that reordered this week, (c) visitors since
   2019. What decision could each change? *Expected:* only (b) is useful for a weekly decision. The other two can never fall.
2. **Add a step.** Insert the step `'5 paid three times'` into the SQL query. *Expected:* 1 customer.
3. **Change the definition.** Count "active" only for people who came back in the *second or third* week after joining, using
   the cohort of week 1. How many of the four are that? *Expected:* 2 of 4, Asha and Chitra. The table showed 25%
   for "+2w", and the same people give 50% with this definition.

After drill 3 you know why experienced analysts answer the question "What is our retention?" with "Which one?"

## Mini assignment

Choose the feature from your PRD and write a measurement page:

* the north star of the product, and why it is not a vanity metric;
* three input metrics and one guardrail, each with an exact definition: who is counted, in which period, divided by what;
* a funnel with four to six steps, and your guess for each percentage *before* you have data;
* a tracking plan with four events, including a column "never record".

Then invent numbers for four cohorts, put them into a table and write the four-line note: what we see, what we think, what we
do, when.

## Summary

* The **north star** rises when customers get value, and it can fall.
* A **funnel** shows where people leave. Count people, look at the rate and at the number lost.
* A **cohort** follows people who started together. **Retention** divides by the size at the start.
* Unknown is not zero, and a percentage needs its base.
* Plan the events before the release, and do not record what you do not need.
* A chart shows *that* something changed. To learn *why*, you need the next lesson: **experiments and A/B tests**.
