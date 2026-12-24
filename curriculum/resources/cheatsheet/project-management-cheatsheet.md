---
id: project-management-cheatsheet
title: Project Management Cheat Sheet
category: cheatsheet
tracks: [project-management]
languages: [text, python]
summary: Formulas, templates and checklists for the whole life of a project - charter, WBS, estimates, critical path, earned value, risks, Scrum, Kanban, reports, changes and closing.
---

# Project Management Cheat Sheet

Everything in short form, in the order in which a project needs it. The Scrum part follows the Scrum Guide of November 2020, the
Kanban part the Kanban Guide of May 2025.

## 1. Which document answers which question?

| Question | Document | Most common mistake |
|---|---|---|
| Why, what is success, who decides? | Charter | Goals without a number |
| Who cares, who can stop it? | Stakeholder register | Only friendly people on the list |
| What exactly, and what not? | Scope statement | Exclusions left out |
| Which work? | WBS | Activities instead of results |
| When, and what depends on what? | Schedule | Dates without dependencies |
| How much money? | Cost baseline and reserves | Hidden safety |
| What could happen? | Risk register | Never opened again |
| Who does what? | RACI | Two accountable people |
| Who hears what, and when? | Communication plan | Everybody gets everything |
| What has changed, who allowed it? | Change log, decision log | Agreed by phone, written nowhere |

## 2. Charter on one page

```text
Project      <name>
Why          <problem in 2-3 sentences, with a number>
Goals        <measure + target + date>, two or three of them
In / Out     <big blocks only; Out is as important as In>
Limits       <money, dates that cannot move, rules>
Assumptions  <what we rely on>
Main risks   <the two or three biggest>
Authority    Sponsor decides on ...
             Project manager decides alone up to ... taka
Signed       <sponsor, date>
```

**Goal test:** could somebody who was not there check it later? "Better service" fails. "A parent waits at most 10 minutes" passes.

| | Low interest | High interest |
|---|---|---|
| **High power** | keep satisfied | manage closely |
| **Low power** | monitor | keep informed |

## 3. Scope and WBS

* Deliverables are nouns: "tested booking page", not "programming".
* **100% rule:** all the work in the scope and nothing outside it. The children of a box add up to the box.
* Estimate only the lowest level. Calculate everything above.
* A work package has one owner, an estimate, and a clear answer to "Is it finished?".
* Often forgotten: project management, moving old data, training, permissions, test devices, help after the launch.

## 4. Estimates

| Method | Use it when |
|---|---|
| Analogous | little is known, but a similar project exists |
| Parametric | the work repeats: quantity x rate |
| Bottom-up | the WBS exists |
| Three-point | uncertainty is high |
| Story points and velocity | one team works in sprints |

```text
expected         E  = (O + 4 x M + P) / 6
spread           SD = (P - O) / 6
several packages E total  = sum of the E
                 SD total = square root of (SD1^2 + SD2^2 + ...)     only if independent
cautious value   E total + 2 x SD total
sprints left     points left / velocity, rounded up; use a good, an average and a bad velocity
capacity         people x weeks x project days per week (4 rather than 5)
```

**Estimate** = what we expect. **Target** = what somebody wishes. **Commitment** = what we promise. Always say: range, assumption, date
of the next estimate.

## 5. Schedule

```text
forward    earliest start  = largest earliest finish of all predecessors
           earliest finish = earliest start + duration
backward   latest finish   = smallest latest start of all successors
           latest start    = latest finish - duration
float      latest finish - earliest finish
critical   the chain with the smallest float, usually 0
```

* A delay smaller than the float does not move the end, but it takes the float away from the whole chain.
* **Crashing** = more people or money. It helps only on the critical path.
* **Fast tracking** = work in parallel. It costs no extra money at first, but it increases the risk of doing things twice.
* First ask: does this task really need **all** of the one before it?
* Then check the people: nobody can work on two packages at the same time.

## 6. Budget and earned value

```text
work packages + contingency reserve = COST BASELINE
cost baseline + management reserve  = PROJECT BUDGET
```

| Short | Meaning | Formula | Read it like this |
|---|---|---|---|
| PV | planned value | budget x planned % | value of the work that should be finished |
| EV | earned value | budget x finished % | value of the work that is finished |
| AC | actual cost | from the accounts, plus open invoices | what it really cost |
| CV | cost variance | EV - AC | negative = too expensive |
| SV | schedule variance | EV - PV | negative = behind plan |
| CPI | cost performance index | EV / AC | below 1 = too expensive |
| SPI | schedule performance index | EV / PV | below 1 = behind plan |
| EAC | estimate at completion | BAC / CPI | if it goes on like this |
| EAC | estimate at completion | AC + (BAC - EV) | if the rest goes as planned |
| TCPI | to-complete performance index | (BAC - EV) / (BAC - AC) | efficiency needed to stay within the budget |

```python
def earned_value(bac, pv, ev, ac):
    cpi, spi = ev / ac, ev / pv
    return {
        "CPI": round(cpi, 2),
        "SPI": round(spi, 2),
        "EAC": round(bac / cpi),
        "TCPI": round((bac - ev) / (bac - ac), 2),
    }

print(earned_value(bac=1200, pv=600, ev=480, ac=640))
```

It prints `{'CPI': 0.75, 'SPI': 0.8, 'EAC': 1600, 'TCPI': 1.29}`.

At the end of a project, SPI is always 1.00, however late it was. For dates, look at the critical path.

## 7. Risks

```text
Because <cause>, <event> may happen, and then <effect>.
exposure = probability x impact
```

| Response to a threat | Meaning |
|---|---|
| Avoid | change the plan so that it cannot happen |
| Mitigate | lower the probability or the impact |
| Transfer | somebody else carries the damage |
| Accept | live with it, with money or a plan ready |
| Escalate | outside your authority: give it to the right level |

Register entry: id, cause - event - effect, rating, response, **one** owner, date, warning sign, status. An event that has happened is an
**issue**. The sum of the exposures is an average and not a safe reserve.

## 8. Scrum on a page

| Accountability | Artifact and commitment | Event (longest for a one-month sprint) |
|---|---|---|
| Product Owner | Product Backlog - Product Goal | Sprint Planning (8 hours) |
| Developers | Sprint Backlog - Sprint Goal | Daily Scrum (15 minutes) |
| Scrum Master | Increment - Definition of Done | Sprint Review (4 hours), Retrospective (3 hours) |

The Sprint is the fifth event and contains the others. Story points, velocity and burndown charts are optional additions. Unfinished
items go back to the Product Backlog.

## 9. Kanban and flow

```text
average cycle time = average WIP / average throughput        (Little's Law)
SLE                = "85% of our items are finished within 8 days"
```

* Pull instead of push: a new item only when there is space under the WIP limit.
* Read the board from right to left, and look at the oldest open item first.
* Promise a percentile, never the average.

## 10. Status report and escalation

| Colour | Example of a limit agreed beforehand |
|---|---|
| GREEN | at most 3 days late and at most 5% over plan, no open decision |
| AMBER | more than 3 days or 5%, or a decision is open |
| RED | more than 10 days or 10%: the goal is in danger |

```text
Subject    Decision needed by <date>: <topic>
Effect     What happens to the goal if nothing changes
Reason     Facts, without blame
Tried      What we have already done
Options    1. ... (days, money, risk)     2. ... (days, money, risk)
Advice     I recommend ... because ...
```

You may be more pessimistic than the rule, never more optimistic. Call first, then write.

## 11. People

* **RACI:** exactly one A and at least one R per task. C is asked before, I is told afterwards.
* **Delegate:** result, date, level of freedom, limit.
* **Feedback:** situation, behaviour, impact, then a question. In private.
* **Conflict:** talk to each alone, find the interests behind the positions, agree on criteria, then solutions.

## 12. Change request

```text
Wish       <one sentence>              From     <name>
Reason     <problem behind it, with a number>
Impact     days / money / risk / other work
If not     <what happens without it>
Options    A ... B ... C (a small one)
Decision   <yes, no, later> - <name> - <date>
```

After the decision: update the plan, the budget and the contract, and tell everybody concerned.

| Contract | Fits when | The risk lies mostly with |
|---|---|---|
| Fixed price | the scope is clear and stable | the vendor |
| Time and materials, with an upper limit | the scope still has to be discovered | the customer |
| Cost-reimbursable | large, very uncertain work | the customer |

## 13. Checklists

**Before the project starts**

- [ ] One sponsor with a name has signed the charter
- [ ] The situation before the project has been measured
- [ ] At least three exclusions are written down
- [ ] The people who do the work have made the estimates

**Every week**

- [ ] What was accepted, and by whom?
- [ ] Has the critical path moved?
- [ ] Risk register: anything new, changed or to be closed?
- [ ] Which decision is open, and who is waiting for it?
- [ ] Were all changes written down?

**Before the launch**

- [ ] Operations have an owner and have tried the documentation themselves
- [ ] There is a way back if the launch fails, and somebody may decide to use it
- [ ] Support knows what is new and whom to call

**Closing**

- [ ] Acceptance in writing, open points with name and date
- [ ] Access data, code and contracts handed over, unused accounts ended
- [ ] Plan and result compared, including what was not delivered
- [ ] The benefit has a date and a person who measures it
- [ ] Lessons with fact, number, action and moment; people thanked by name
