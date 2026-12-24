---
id: product-management-cheatsheet
title: Product Management Cheat Sheet
category: cheatsheet
tracks: [product-management, business-analysis]
languages: [python, sql]
summary: Formulas, templates and checklists of a product manager on one page - interviews, strategy, OKR, RICE, PRD, metrics, A/B tests, pricing and launch.
---

# Product Management Cheat Sheet

The terms and formulas are the ones from the lessons of the Product Manager track. Rules of thumb are marked as such. They
start a conversation and do not end it.

## 1. Before you say yes

| Risk | Question | Cheapest check |
|---|---|---|
| Value | Will people choose it? | 5 conversations about the last real event |
| Usability | Can they work out how to use it? | Prototype, 5 people |
| Feasibility | Can we build it? | One hour with an engineer |
| Viability | Does it work for our business? | Law, cost, support, sales |

Three questions for every request: *Who? When did it last happen? What did they do then?*

## 2. Interviews

| Instead of | Ask |
|---|---|
| "Would you use this?" | "When did this last happen? What did you do?" |
| "Don't you find it too long?" | "Tell me how you filled it in." |
| "How much would you pay?" | "What do you pay today? What does the problem cost you?" |

* Order: welcome and consent, warm-up, last event, problem, close.
* Count **people**, not mentions. Write "4 of 6 people" and never a percentage.
* Chance to hear a problem at least once in `n` interviews: `1 - (1 - share) ** n`. With 5 interviews: 83% for a problem that
  touches 30% of people, 23% for one that touches 5%.

## 3. Sentences to fill in

```text
JOB STORY     When <situation>, I want to <motivation>, so I can <result I hope for>.
POSITIONING   For <who, with which problem>, <product> is a <category> that <main benefit>.
              Unlike <alternative>, it <difference>. It is not for <whom>.
USER STORY    As a <real role>, I want <goal>, so that <benefit>.
CRITERION     Given <situation>, when <action>, then <result>.
HYPOTHESIS    We believe that <change> leads to <effect>, because <reason>.
A KIND NO     You are right about <pain>. We have chosen <focus> until <date>, and this does not
              support it. We look again on <date>. It would change our mind if <fact>.
```

## 4. Strategy and goals

* **Strategy** = diagnosis + choice with a price + actions that support each other. Add "We are wrong if ...".
* Opposite test: does the turned-around sentence make sense? No test: which three good ideas does it reject?
* **Objective**: what gets better for whom, without a number. **Key result**: start, target, date. **Guardrail**: what must not
  get worse.
* Is it a task? *Could we do all of it and still help nobody?*

## 5. Formulas

| Name | Formula | Example |
|---|---|---|
| Market, bottom-up | customers you can count × share that pays × price per year | 960 × 0.25 × 18,000 = 4,320,000 taka |
| OKR progress | (now - start) / (target - start) | (61 - 52) / (70 - 52) = 50% |
| RICE | reach × impact × confidence / effort | 4,000 × 1 × 0.8 / 2 = 1,600 |
| Order by delay | cost of delay per week / weeks of work, largest first | 40,000 / 1 before 60,000 / 6 |
| Capacity | people × weeks × 0.75 | 4 × 6 × 0.75 = 18 person-weeks |
| Conversion | people at this step / people at the step before | 360 / 720 = 50% |
| Retention | active after some time / size of the cohort at the start | 80 / 200 = 40% |
| Sample size per group (rule of thumb) | 16 × p × (1 - p) / d² | 16 × 0.4 × 0.6 / 0.04² = 2,400 |
| Contribution margin | price - variable costs | 6,000 - 1,500 = 4,500 |
| CAC | all marketing and sales costs / new customers | 900,000 / 20 = 45,000 |
| LTV (estimate) | margin per month / churn per month | 4,500 / 0.03 = 150,000 |
| Payback | CAC / margin per month | 45,000 / 4,500 = 10 months |

RICE scales: impact 3, 2, 1, 0.5, 0.25. Confidence 100%, 80%, 50%. Effort in person-months of the whole team. Use the same period
for every reach. Rule of thumb for subscriptions: LTV at least 3 × CAC.

## 6. Prioritise in six steps

1. Take out what must be done: law, security, contract.
2. Remove what does not fit the strategy.
3. Score the rest.
4. Change the weakest estimate and look whether the order changes.
5. Decide, or test first.
6. Write down the reason and the date of the next look.

Close scores are equal. **Kano**: must-have (noticed when missing), performance (more is better), delighter (a surprise).

## 7. Roadmap

| Now | Next | Later |
|---|---|---|
| Outcome, measure, effort | Outcome, measure, open question | One sentence, no date |

| Kind of date | Say |
|---|---|
| Fixed, from outside | "Admissions open on 1 November." |
| Forecast | "50% by week 7, 85% by week 8." |
| Wish | "What happens if it becomes a month later?" |

## 8. PRD on one page

```text
PRD  <change for the user>          Owner:          Status:          Version:

PROBLEM     what happens to whom, how often            (no feature here)
EVIDENCE    numbers and quotes with a source
GOALS       G1  from ... to ... by ...
NON-GOALS   what we leave out, and why
SOLUTION    five sentences and a sketch
RISKS       what could go wrong -> what we do
EVENTS      what we record / what we never record
OPEN        question, name, date
```

Ask for every story: what if it is **empty, wrong, slow, done twice, not allowed**? An **MVP** is a thin slice through all steps, and
some of them may be done by hand.

## 9. Usability test

* 5 people from the target group, one at a time. The task gives a situation and a goal, never the words on the screen.
* Wait 10 seconds before you help. Count only success without help.
* Rank by severity (4 catastrophe, 3 major, 2 minor, 1 cosmetic), then by number of people. Change, and test with **new** people.
* Normal text needs a contrast of at least 4.5:1 (WCAG 2.2, level AA).

## 10. Metrics

* **North star**: rises when customers get value, and can fall. Add 3-5 input metrics and one guardrail.
* **AARRR**: acquisition, activation, retention, referral, revenue.
* Count people, not events. Write the base next to every percentage. Unknown is not zero.

```sql dataset=shop
-- a small funnel: customers, not orders
SELECT (SELECT COUNT(*) FROM customers) AS registered,
       COUNT(DISTINCT o.customer_id) AS ordered,
       COUNT(DISTINCT CASE WHEN p.id IS NOT NULL THEN o.customer_id END) AS paid
FROM orders o
LEFT JOIN payments p ON p.order_id = o.id;
```

Result: 10 registered, 9 ordered, 8 paid.

## 11. A/B test

Before the start: hypothesis, one main metric, guardrails, smallest effect, size, whole weeks, decision rule.

```python
from math import sqrt

a_people, a_active, b_people, b_active = 2400, 960, 2400, 1056
a, b = a_active / a_people, b_active / b_people
spread = sqrt(a * (1 - a) / a_people + b * (1 - b) / b_people)
low, high = b - a - 1.96 * spread, b - a + 1.96 * spread
print(f"{(b - a) * 100:+.1f} points, range {low * 100:+.1f} to {high * 100:+.1f}")
```

```text
+4.0 points, range +1.2 to +6.8
```

| You see | You do |
|---|---|
| Group sizes far from the plan | Stop reading, find the error |
| Guardrail broken | Do not release this version |
| Range above 0 | Release, if the low end is still worth it |
| Range contains 0 | Not shown. This is not the same as "no effect" |
| A winner in a subgroup you had not planned | An idea for the next test |

Do not look every day and stop at the first good result (**peeking**). Half the effect needs four times as many people.

## 12. Launch

- [ ] Goal with number and date, and a review in the calendar
- [ ] Stages, for example 5%, 20%, 50%, 100%, each with a condition for going on and one for going back
- [ ] An off switch that somebody has tried, and names of people who may use it without asking
- [ ] Support has the answers, sales has one clear sentence
- [ ] Not before a weekend or a holiday
- [ ] The review ends with continue, change or stop

## 13. AI and honesty

- [ ] A simple rule or a good search would not be enough
- [ ] Evaluation set with 100 to 300 real, anonymous examples, and a minimum for **each** group of users
- [ ] The limit for answering alone follows from the cost of a mistake and the cost of a person
- [ ] Users know that a program answered, and can reach a person
- [ ] No hidden costs, no invented scarcity, no ticked boxes, leaving is as easy as joining
- [ ] Only data with a purpose is collected, and it has a date for deletion
