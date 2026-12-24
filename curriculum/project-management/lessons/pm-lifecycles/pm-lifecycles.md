---
id: pm-lifecycles
title: "Predictive, Agile and Hybrid"
module: pm-lifecycles
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [pm-intro]
objectives:
  - "Explain predictive, agile and hybrid ways of working in plain words."
  - "Choose an approach from uncertainty, the contract, risk and access to users."
  - "Split one project into parts that are managed differently, and connect the parts."
  - "Recognise when a team uses the words of agile without its feedback."
challenges: [pm-lifecycles-ch-late-discovery, pm-lifecycles-ch-contract-clause]
quiz:
  - type: choice
    question: "What is the main reason to choose an agile approach?"
    options:
      - "The requirements are uncertain, and early feedback from users will change them"
      - "The team wants to avoid writing documents"
      - "The deadline is short, and agile teams type faster"
      - "The sponsor does not want to be involved"
    answer: 0
    explanation: "Agile buys learning. It is useful when you cannot know the right answer in advance and can get feedback often."
  - type: choice
    question: "A cable must be laid under a road, and the city gives permission for one single night. Which approach fits this part of a project?"
    options:
      - "Agile, with a new experiment every week"
      - "No approach, because it is only one night of work"
      - "Predictive, with every step planned and checked before the night"
      - "Agile, with the scope decided during the night"
    answer: 2
    explanation: "The work is well understood, cannot be repeated cheaply and has a fixed slot. Detailed planning in advance pays off."
  - type: output
    question: "A review takes place every 3 weeks. In which week is a mistake from week 4 found?"
    code: |
      import math
      review_every = 3
      wrong_week = 4
      print(math.ceil(wrong_week / review_every) * review_every)
    answer: "6"
    explanation: "4 / 3 is 1.33, rounded up to 2. The second review is in week 2 x 3 = 6."
  - type: choice
    question: "A team works in two-week sprints but shows nothing to users until month nine. What is missing?"
    options:
      - "A longer sprint"
      - "Real feedback, the thing short cycles exist for"
      - "A more detailed Gantt chart"
      - "Nothing, because the team has sprints"
    answer: 1
    explanation: "Short cycles only help if someone looks at the result and the plan may change. Otherwise it is a predictive project with extra meetings."
  - type: choice
    question: "Which description fits a hybrid approach?"
    options:
      - "The team changes its method whenever a week goes badly"
      - "Half the team refuses to follow the plan"
      - "A predictive project in which status meetings are held standing up"
      - "Fixed milestones for hardware and training, while the software grows in short cycles with user feedback"
    answer: 3
    explanation: "Hybrid is a deliberate combination: each part gets the approach that fits it, and the connection points are planned."
  - type: output
    question: "What does this print?"
    code: |
      answers = ["unclear", "clear", "unclear"]
      print(answers.count("unclear"))
    answer: "2"
    explanation: "count returns how many items of the list are equal to the given value. 'unclear' occurs twice."
  - type: choice
    question: "The contract has a fixed price and a fixed feature list. Your team wants to work in sprints. What is the most useful advice?"
    options:
      - "Sprints are forbidden under a fixed-price contract"
      - "Work in sprints and add whatever users ask for, since agile welcomes change"
      - "Work in sprints to get early feedback, and agree with the client in writing how one item can be exchanged for another"
      - "Ignore the feature list, because working software matters more"
    answer: 2
    explanation: "The way of building and the contract are separate matters, but they must not contradict each other. An exchange rule keeps the price stable while learning remains possible."
exercise:
  prompt: >
    A garments supplier plans a 12-week project. A wrong assumption slips in during week 5. The program shows how many
    weeks of work are lost when the result is reviewed only at the end. Change ONE number so that a review
    happens every 2 weeks.
  language: python
  starter: |
    import math

    wrong_week = 5
    review_every = 12

    found = math.ceil(wrong_week / review_every) * review_every
    lost = found - wrong_week + 1
    print("found in week", found)
    print("weeks to redo:", lost)
  expectedOutput: |
    found in week 6
    weeks to redo: 2
  hint: "One variable says after how many weeks somebody looks at the result."
  solution: |
    import math

    wrong_week = 5
    review_every = 2

    found = math.ceil(wrong_week / review_every) * review_every
    lost = found - wrong_week + 1
    print("found in week", found)
    print("weeks to redo:", lost)
---

## Why it matters

Ask two project managers how to run a project, and you may get a quarrel: one swears by the detailed plan, the other says
plans are dead. Both can be right, about different projects. Someone who builds a bridge in "let us see what users
like" mode is dangerous. Someone who fixes all 200 screens of a new app before the first user has seen one is wasting money.

The way of working should come from the situation and not from fashion. If you can explain **why** you chose an approach,
you can also explain it to a client who wants "agile" and a fixed list of features in the same sentence.

## The simple explanation

**Predictive** (often called *waterfall*) means: understand the work first, plan most of it, then do it in phases such as
analysis, design, build, test and launch. Changes are possible, but they go through a formal decision. It works well when
the work is well known and change is expensive.

**Agile** (also called *adaptive*) means: plan the near future in detail and the far future roughly, deliver a small usable
part, look at it with users, and adjust. *Scrum* and *Kanban* are two well-known ways to do it, and you will meet both
later in this track. It works well when you cannot know the right answer in advance, but can learn it quickly.

Two words help you to be precise:

* **Iterative** - do the same thing again, better. The first version of the search is rough, the second is good.
* **Incremental** - add the next finished piece. First search, then ordering, then payment.

Agile work is usually both.

**Hybrid** means: combine them on purpose. The delivery of 300 barcode scanners follows a predictive plan, while the
software that reads the barcodes grows in short cycles.

These questions lead to a choice:

| Question | Points to predictive | Points to agile |
|---|---|---|
| Do we know what is needed? | Yes, it is stable and written down | No, users will know it when they see it |
| What does a late change cost? | A lot: concrete, hardware, law | Little: a screen, a text, a report |
| Can we deliver in usable parts? | No, only the whole is useful | Yes, one part already helps |
| Are users available for feedback? | Rarely | Every week or two |
| What does the contract say? | Fixed list, formal acceptance | Goal and budget, scope may be exchanged |

No single row decides. A project in which users never have time cannot be run in an agile way, however uncertain it is.
In that case, solving the access to users is your first task.

## Real-world analogy

Building a house and cooking for guests you have never met are different problems. For the house you need drawings, a
permit and an order: foundation, walls, roof. Nobody wants to discuss the position of the foundation after the roof is on.

For the guests, you put out a small dish, watch what they enjoy, and cook more of it. A plan with exact quantities would
look professional and still be wrong.

And a restaurant needs both: the kitchen is built from drawings, the menu changes after every week of real customers.

## Visual explanation

The same project, delivered in three ways:

```text
 PREDICTIVE
 [ analyse ][ design ][    build    ][ test ][ launch ]
                                                  ^ users see it here

 AGILE
 [ plan-build-check ][ plan-build-check ][ plan-build-check ] ...
                    ^                   ^                   ^ users see it

 HYBRID
 hardware:  [ choose ][ order ][ ship ][ install ]--+
 software:  [ cycle ][ cycle ][ cycle ][ cycle ]----+--[ joint test ][ launch ]
                    ^        ^        ^ users see it
```

## Code example

Why is early feedback worth its price? Take a 12-week project. In week 5 the team misunderstands how a garments factory
counts rejected pieces. Everything built on that idea must be redone once somebody notices. How much is lost depends on
**when** somebody looks.

```python
import math

wrong_week = 5       # the misunderstanding starts here

for review_every in [12, 4, 2]:
    found = math.ceil(wrong_week / review_every) * review_every
    lost = found - wrong_week + 1
    print(f"review every {review_every:2} weeks: found in week {found:2}, "
          f"{lost} weeks to redo")
```

It prints:

```text
review every 12 weeks: found in week 12, 8 weeks to redo
review every  4 weeks: found in week  8, 4 weeks to redo
review every  2 weeks: found in week  6, 2 weeks to redo
```

## Step-by-step walkthrough

1. `wrong_week = 5` is the moment when the mistake enters the work. Nobody notices it, because the team believes it is right.
2. The loop tries three rhythms: one review at the end, one per month, one every two weeks.
3. `math.ceil(5 / 4) * 4` finds the first review at or after week 5: rounded up, it is the second review, in week 8.
4. `lost` counts the weeks from the mistake to its discovery, both included: weeks 5, 6, 7 and 8 are 4 weeks.
5. In the text `{found:2}` only reserves two places, so that the numbers stand under each other.

The model is simple on purpose. Real mistakes rarely ruin everything built after them, and a review costs time as well: the
users have to come, and the team has to prepare something they can look at. If the requirements are well known, many
reviews find nothing and cost money. That is exactly the trade: **you pay for feedback, and you get cheaper mistakes.**

## Another worked example

Padma Knit (fictional) sews shirts for foreign buyers. It wants to track every order from cutting to shipping. The project
has 6 months, a budget of 45 lakh taka and a buyer's inspection on a fixed date. The project manager does not ask "agile or
waterfall?" for the whole project. She splits it:

| Part | What we know | Cost of a late change | Approach |
|---|---|---|---|
| 120 scanners and the network in the hall | Well known, 7 weeks of delivery time | High, orders are binding | Predictive |
| Screens for the line supervisors | Unknown, they use paper now | Low | Agile, cycles of 2 weeks |
| Report for the foreign buyer | Fixed format from the buyer | Medium | Predictive |
| Training of 80 supervisors | Known, but depends on the screens | Medium | Dates fixed, content follows the screens |

Then she writes down where the parts meet:

```text
Week  3   Scanner model decided       (software team needs its data format)
Week  6   First screen on ONE line    (with 5 sample scanners)
Week 11   Scanners installed          (fixed by the supplier contract)
Week 14   Screens frozen for training (after this only errors are fixed)
Week 18   All lines work with it
Week 22   Buyer's inspection          (cannot move)
```

What is new here:

* The choice is made **per part**. The table gives a reason for every line, so the sponsor can disagree with a reason
  instead of a fashion.
* Hybrid projects fail at the **meeting points**, not inside the parts. That is why these dates have their own list.
* "Screens frozen" is a predictive rule inside agile work. Without it, 80 people would be trained on screens that change
  the next day.
* Five sample scanners arrive early. The supplier needs time for the big delivery, but learning does not have to wait for it.

## Common mistakes

* **Agile as an excuse for no plan.** Agile teams plan often, in smaller steps. "We are agile, so we cannot say when" is an
  answer no sponsor should accept.
* **Sprints without users.** Short cycles in which nobody from outside looks at the result bring the meetings, but not the
  benefit.
* **Choosing by contract alone.** A fixed price does not forbid working in short cycles. It requires a written rule about
  what happens when an item is exchanged.
* **A predictive plan for unknown work.** A detailed plan for something nobody has done before looks safe and is only an
  exact guess.
* **One approach for everything.** Hardware, legal approval and screens in the same project have different costs of change.
* **Calling it hybrid because nobody decided.** Hybrid is a choice with reasons and connection points. A mixture without
  them is confusion.

## Try it yourself

1. **More frequent, or not?** In the code example set `wrong_week = 1`. *Expected:* 12, 4 and 2 weeks to redo. The earlier
   the mistake, the more a rare review costs.
2. **Choose and give a reason.** Which approach fits: (a) replacing 40 identical card readers in a bank; (b) a first app for
   farmers, whose needs nobody has studied yet? *Expected:* (a) predictive, known and repeatable; (b) agile, uncertain
   needs, so test early with a few farmers.
3. **Find the meeting point.** A clinic gets new tablets and new software. Name one date at which the two parts must meet
   before launch. *Expected:* for example, "software tested on one real tablet", weeks before all tablets are handed out.

If your reason in drill 2 is "because it is modern", go back to the table with the five questions.

## Mini assignment

Take a project from your own surroundings with at least three different parts, such as opening a coaching centre: rooms,
teachers, website, admission. For each part, fill in the four columns of the Padma Knit table. Then list three points at
which the parts must meet, each with a reason. Finish with two sentences to the sponsor that explain your choice without
using the words *agile*, *waterfall* or *hybrid*. If they still convince, you have understood the reasons.

## Summary

* Predictive: understand and plan first, then deliver. Good when work is known and change is expensive.
* Agile: small usable parts, frequent feedback, an adjusted plan. Good when you have to learn what is right.
* Hybrid: a deliberate combination, decided per part, with planned meeting points.
* The later a mistake is found, the more work it spoils. Feedback costs time and makes mistakes cheaper.
* Choose from uncertainty, cost of change, access to users and the contract, and write the reasons down.
* Next you will start a project officially, with a charter and a map of the stakeholders.
