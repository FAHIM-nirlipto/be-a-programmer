---
id: business-analysis-cheatsheet
title: Business Analysis Cheat Sheet
category: cheatsheet
tracks: [business-analysis]
languages: [python, sql]
summary: Questions, templates, symbols, formulas and checklists for the daily work of a business analyst - from the first wish to the acceptance.
---

# Business Analysis Cheat Sheet

Copy the templates and delete what you do not need. A short document that is read beats a complete one that is not.

## 1. From a wish to a need

People bring solutions. Ask three questions before you write anything:

1. What happens today without it? Tell me about the last time.
2. Who is affected, how often, and what does it cost them?
3. If you had it, what would you do differently the next morning?

```text
NEED STATEMENT
Problem      what, where, since when, how often (no cause, no solution)
Affected     who, how many
Evidence     number + source + period
Goal         measure from <baseline> to <target> within <period>
Not included what we do not touch
Options      A, B, one without software, do nothing
Unknown      the fact that could change the decision
```

## 2. Which elicitation technique?

| You want to know | Use | Remember |
|---|---|---|
| details, opinions, sensitive topics | interview | ask about the last real case |
| what several groups can agree on | workshop | one goal, one facilitator, written result |
| how the work is really done | observation | explain why you are there |
| official rules and terms | document analysis | check the date of the document |
| answers from many people | survey | poor for "why"; who did not answer? |
| how often something happens | data | shows what, not why |

Mark notes as **F** (fact), **O** (opinion) or **I** (idea). Repeat what you understood, and ask at the end: "Who else should I talk to?"

**Avoid:** "Wouldn't it be better if ...?" **Better:** "What happens if ...?", "How do you know?", "When was it different?"

## 3. Stakeholders and RACI

| | Low interest | High interest |
|---|---|---|
| **High power** | keep satisfied | manage closely |
| **Low power** | monitor | keep informed (they often know the most) |

**R** does the work, **A** answers for the result, **C** is asked before, **I** is told afterwards. Check each row: exactly one A, at
least one R.

## 4. Root causes

1. State the problem without explaining it.
2. Collect causes in a fishbone diagram: people, process, rules, system, material, environment.
3. Count the cases and sort them (Pareto). Cumulative share = running total / total.
4. Follow the largest one with "why?" and write "How do we know?" beside every step.
5. Stop at something the organisation can change. "Human error" is almost never the end.

## 5. Requirements

> **When** *trigger*, **the** *system or role* **shall** *action* *object* *limit*.

| Level | Question | ID |
|---|---|---|
| business | Why, and how do we measure success? | BR |
| stakeholder | What does this group need? | ST |
| functional | What must the solution do? | FR |
| non-functional | How well: speed, availability, security, language, usability? | NF |
| transition | What is needed only for the move? | TR |

```text
FR-n  <title>                                              Priority: must / should / could
Text      When ... the ... shall ...
Failure   If ... then ...
Check     how somebody can say pass or fail
Reason    ID of the need or goal above          Source   who, date
```

- [ ] necessary, clear, testable, complete, consistent, free of design
- [ ] one requirement per sentence, with a named actor
- [ ] no fast, easy, modern, large, normally, if possible, etc.
- [ ] each number has a unit, a way to measure it and a reason

Sort by **MoSCoW**: must, should, could, won't this time. If everything is a must, nothing has been decided.

## 6. Stories and scenarios

> **As a** *real role*, **I want** *goal*, **so that** *reason*.

* **INVEST:** independent, negotiable, valuable, estimable, small, testable.
* **Split by** path, data, rule or extra step. Never by database, server and screen.
* **Given** the situation, **when** one action, **then** a visible result, always with values.

| Edge case | Ask |
|---|---|
| boundary | smallest, largest, one below, one above |
| empty | nothing entered, nothing found, zero |
| twice | same action again, two people at the same time |
| too late | expired, closed, cancelled |
| not allowed | wrong role, blocked account |
| broken | no network, no answer |

## 7. Rules and decision tables

* Combinations = product of the answers of all conditions. Three yes/no conditions: 2 x 2 x 2 = 8. One condition with 3 values and two yes/no
  conditions: 3 x 2 x 2 = 12.
* A row with *k* dashes covers 2 to the power of *k* cases (with yes/no conditions).
* **Complete:** every combination fits a row. **Free of conflicts:** no combination gets two different results.
* Hit policy **U** = at most one row fits, **F** = the first fitting row from the top counts.
* Ranges: write "more than 1 kg, up to and including 5 kg" and test every boundary.
* Every table names its owner, start date and defined words.

## 8. BPMN in one table

| Symbol | Meaning | Check |
|---|---|---|
| thin / thick circle | start / end event | also an end for bad results? |
| rounded box | task: verb + object | one role does it |
| diamond X | exactly one path | question on it, an answer on every arrow |
| diamond + | all paths; the merge waits for all | split with + and merge with + |
| solid arrow | sequence flow | stays inside the pool |
| dashed arrow | message flow | only between pools |
| clock on a task | timer | what happens if nobody answers? |

Lead time = waiting + work. Share of work = work / lead time. Parallel branches: the slowest one counts. Exclusive branches: weight with their share.
**Remove** waste first, then simplify, then automate.

## 9. Use case and state model

```text
UC-n  <goal as verb + object>        Primary actor:            Supporting actor:
Precondition        true before the start
Main scenario       1 ... 2 ... 3 ...        three to nine steps, each says who does what
Extensions          2a <what else can happen>: <reaction>. Back to 2. / Use case ends.
Success guarantee   true when the goal is reached
Minimal guarantee   always true, also after a failure
```

State model: list `(state, event) -> new state`. A state that is not final and has no way out is a dead end. For each empty combination decide:
impossible, forbidden with a message, or forgotten.

## 10. Data

| End of the line | Read as |
|---|---|
| `\|\|` | exactly one |
| `o\|` | zero or one |
| `\|<` | one or many |
| `o<` | zero or many |

* Read every relationship aloud in both directions. Many-to-many needs an entity in the middle.
* "Current price" and "price at the time of the order" are two different facts.
* Dictionary: name, meaning (also what is not meant), allowed values, may be empty?, owner.
* Quality: completeness, validity, uniqueness, integrity, accuracy, timeliness.

## 11. From question to SQL

```text
Decision | Measure | Population (in / out) | Period and date field | Grain | Check | Limits
```

```sql dataset=shop
WITH order_value AS (                      -- grain: one row per order
    SELECT o.id, o.status,
           SUM(i.quantity * i.unit_price) AS taka
    FROM orders AS o
    JOIN order_items AS i ON i.order_id = o.id
    WHERE o.ordered_at >= '2025-01-01'     -- first day
      AND o.ordered_at <  '2025-09-01'     -- first day that no longer belongs
    GROUP BY o.id, o.status
)
SELECT status, COUNT(*) AS orders, SUM(taka) AS taka
FROM order_value
GROUP BY status;
```

- [ ] rows counted after every join (more rows can mean doubled sums)
- [ ] `LEFT JOIN` where zeros belong to the answer, with the condition in `ON`
- [ ] total compared with a second source
- [ ] every percentage names its base

## 12. KPI card and charts

```text
Name, owner | Goal | Formula | Counts | Does not count | Date field | Source, rhythm
Target, and what happens below it | Can be cheated by ... | Watch together with ...
```

* Rate of a group = sum of the numerators / sum of the denominators. Never average the rates of groups of different size.
* Time: line. Comparison: sorted bars from zero. Spread: histogram. Connection: scatter plot. Exact value: number or table.

## 13. Interfaces

| Code | Meaning | Reaction |
|---|---|---|
| 200, 201 | done, created | continue |
| 400, 422 | data wrong | a person corrects it, no repeat |
| 401, 403 | not logged in, not allowed | check access |
| 404 | not found | check the number |
| 409 | conflict, for example exists already | look first |
| 429, 500, 503 | too many requests, error, not available | repeat later, with an end |
| no answer | unknown, perhaps done | ask or repeat with the same reference |

Mapping line: source, target, must?, rule and unit, empty means ..., open question. Read it from both sides. Plan a unique reference and a daily
reconciliation.

## 14. Business case

| Figure | Formula | Note |
|---|---|---|
| net flow | benefit - running cost, for each year | compared with doing nothing |
| payback | years until the running total reaches 0 | blind to what comes later |
| NPV | sum of flow / (1 + rate) ^ year, start = year 0 | the rate comes from finance |
| tipping point | share of the benefit at which NPV = 0 | shows what a pilot must test |
| availability | allowed downtime = time x (100 - percent) / 100 | 99.9% of 30 days = 43 minutes |
| staff time | cases x minutes / 60 | only money if a bill becomes smaller |

```python
def npv(rate, flows):
    return sum(flow / (1 + rate) ** year for year, flow in enumerate(flows))

print(round(npv(0.12, [-600, 100, 500, 500, 500])))   # prints 562
```

- [ ] same period for all options, including doing nothing
- [ ] own staff, training, data transfer and parallel operation counted
- [ ] no benefit counted twice: which bill becomes smaller?
- [ ] a person and a date for checking the benefit afterwards

## 15. Traceability, UAT and changes

* **Forward:** does every goal have a requirement, and every requirement a test? **Backward:** does everything have a reason?
* Fix before the UAT: testers, real cases, entry criteria, exit criteria, who decides.
* **Defect** = breaks the agreement. **Change request** = alters it. **Question** = works, but was not understood. **Gap** = nobody agreed on anything.

```text
CHANGE REQUEST n   <title>                      asked by, date
Reason | Impact (direct and indirect) | If we don't | Options with price | Decision, person, date
```

## 16. Before you hand it over

- [ ] A developer and a tester told me separately what they would build and test, and it was the same.
- [ ] The first page contains the decision needed, the recommendation and the date.
- [ ] Facts, opinions and guesses can be told apart.
- [ ] Every open question has a person and a date.
- [ ] Every "shall" has an answer to "and if not?".
- [ ] Nobody finds something in it that they should have heard from me personally first.
