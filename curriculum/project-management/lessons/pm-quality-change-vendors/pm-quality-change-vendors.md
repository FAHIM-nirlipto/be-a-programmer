---
id: pm-quality-change-vendors
title: "Quality, Change and Vendors"
module: pm-quality-change-vendors
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [pm-people-conflict]
objectives:
  - "Tell acceptance criteria and the Definition of Done apart, and plan quality instead of testing it in at the end."
  - "Lead a change from the wish to the updated plan, with a visible price."
  - "Choose a contract type that puts each risk where it can be controlled."
  - "Compare vendors fairly and check deliveries before you pay."
challenges: [pm-quality-change-vendors-ch-change-log, pm-quality-change-vendors-ch-dangerous-offer]
quiz:
  - type: choice
    question: "What is the difference between acceptance criteria and a Definition of Done?"
    options:
      - "Acceptance criteria belong to one item; the Definition of Done applies to every item"
      - "They are two names for the same list"
      - "The Definition of Done is written by the customer, acceptance criteria by the testers"
      - "Acceptance criteria apply only to predictive projects"
    answer: 0
    explanation: "'A patient sees only their own reports' belongs to one item. 'Tested on a cheap phone' applies to all. An item needs both to be finished."
  - type: output
    question: "What does this print?"
    code: |
      weights = [60, 40]
      points = [5, 2]
      print((weights[0] * points[0] + weights[1] * points[1]) / 100)
    answer: "3.8"
    explanation: "60 x 5 = 300 and 40 x 2 = 80, together 380, divided by 100 is 3.8. The heavier criterion pulls the result towards itself."
  - type: choice
    question: "A director says in the corridor: 'Please add a page for doctors, it is only small.' What is your best answer?"
    options:
      - "Of course, we will do it straight away"
      - "No, the scope has been signed"
      - "Send me a formal letter, otherwise I cannot do anything"
      - "I will write it down and tell you by Tuesday what it costs in days, money and other work; then we decide"
    answer: 3
    explanation: "You take the wish seriously without promising it. The decision comes when its price is visible. Agreeing in the corridor is how scope creep begins."
  - type: choice
    question: "What is needed is still unclear, and you will discover it together with the vendor. Which contract usually fits best?"
    options:
      - "A fixed price for everything, because then the cost is certain"
      - "Payment by time and materials, with an upper limit and regular checks"
      - "Payment in full before the start, for the lowest price"
      - "No contract until everything has been clarified"
    answer: 1
    explanation: "With a fixed price, the vendor would have to add a lot for the uncertainty or argue about every change. Time and materials is flexible, and the limit protects you from an open end."
  - type: output
    question: "What does this print?"
    code: |
      plan_days = 60
      changes = [("approved", 5), ("open", 8), ("rejected", 3)]
      for state, days in changes:
          if state == "approved":
              plan_days += days
      print(plan_days)
    answer: "65"
    explanation: "Only approved changes alter the plan. The open one with 8 days is a warning for the sponsor but not yet part of the baseline."
  - type: choice
    question: "Which measure *prevents* mistakes instead of finding them?"
    options:
      - "A test at the end by two additional testers"
      - "A check of the delivery before payment"
      - "Going through three real lab reports with the laboratory staff before programming begins"
      - "A telephone number for complaints"
    answer: 2
    explanation: "Misunderstandings are cheapest before anything has been built. The other measures find mistakes that already exist, which you need as well, but later and at a higher price."
  - type: choice
    question: "The vendor asks for the last payment. What do you check first?"
    options:
      - "Whether the results agreed in the contract have been accepted against the agreed criteria"
      - "Whether the vendor has worked hard"
      - "Whether there is still money in the budget"
      - "Whether the vendor is friendly, because you may need them again"
    answer: 0
    explanation: "The payment follows the acceptance and the acceptance follows the criteria. After the last payment your influence is small, so handover and access data belong before it."
exercise:
  prompt: >
    The program adds up what the project costs after the changes. But it also counts changes that nobody has approved, so the number is too high.
    Make sure that only changes with the status "approved" are counted.
  language: python
  starter: |
    cost = 1800
    changes = [("doctor page", 150, "open"),
               ("second language", 90, "approved"),
               ("dark colours", 40, "rejected")]

    for title, amount, status in changes:
        cost += amount
    print("approved cost:", cost)
  expectedOutput: "approved cost: 1890"
  hint: "Put an if in front of the addition that looks at the status."
  solution: |
    cost = 1800
    changes = [("doctor page", 150, "open"),
               ("second language", 90, "approved"),
               ("dark colours", 40, "rejected")]

    for title, amount, status in changes:
        if status == "approved":
            cost += amount
    print("approved cost:", cost)
---

## Why it matters

Three sentences have ruined many projects: "We will test at the end." "Can you just add this quickly?" "The vendor will take care of it." Each sounds harmless. The first moves all
mistakes to the week in which there is no time. The second changes the project without anybody noticing. And the third gives away the work, although the responsibility stays with you.

They belong together. Quality is what was agreed. A change alters the agreement. A contract is an agreement with somebody outside your company. In all three cases your job is the same: make the agreement
clear, make deviations visible, and have somebody decide.

## The simple explanation

### Quality: fit for the agreement

Quality does not mean "as good as possible" but "meets the requirements and serves its purpose". A form that works on every cheap phone can have better quality than a beautiful one with
animations.

Two lists say what "ready" means:

* **Acceptance criteria** belong to *one* item: "A patient sees only their own reports."
* The **Definition of Done** applies to *all* items: "Read by a second person, tested on a cheap phone, texts in Bangla and English."

And there are two directions of work. **Prevention** stops mistakes from arising (examples, templates, clear criteria, small steps). **Inspection** finds those that exist (tests, reviews, acceptance). You need both, but a misunderstanding
that you clear up with three examples on paper costs an hour, and after launch it costs weeks.

### Change: allowed, but never invisible

Changes are normal. What is dangerous is **scope creep**: many small additions without a decision about time and money. **Change control** is a short path:

```text
 WISH -> write it down -> impact: days, money, risk, other work
      -> DECISION by the person with the authority -> yes / no / later
      -> update plan and budget -> tell everybody concerned
```

In agile teams the path is shorter, since the Product Owner orders the backlog anyway. The rule is the same: something new pushes something else back, and somebody decides that knowingly.

### Vendors: buying work, keeping responsibility

The contract type decides who carries which risk:

| Contract | You pay | Fits when | The risk lies mostly with |
|---|---|---|---|
| **Fixed price** | An agreed sum for an agreed result | The scope is clear and stable | The vendor, but every change is negotiated |
| **Time and materials** | Hours or days at an agreed rate | The scope still has to be discovered | The customer, hence an upper limit |
| **Cost-reimbursable** | Real costs plus an agreed fee | Large, very uncertain work | The customer, and it needs open books |

This table explains the idea. For a real contract you need someone who knows the law in your country.

## Real-world analogy

You have a wardrobe made by a carpenter. *Quality* is not the most expensive wood, but doors that close and a height that fits under your ceiling. Whoever measures the ceiling
beforehand (prevention) saves himself the saw in the living room (inspection, late).

In the second week you would like a mirror in the door. A good carpenter says: "That is possible, 3,000 taka and four days, because the hinges have to be stronger. Shall I?" A bad one says "No problem", and in the end
you argue about the bill. And you would never pay him everything on the first day, however friendly he is.

## Visual explanation

Payments linked to accepted results. This way both sides always have something to lose, and something to gain:

```text
 result    signing    screens      reports for    launch, and     30 days without
                      accepted     1 branch       staff trained   serious error
              |           |            |              |               |
 payment     15%         20%          25%            25%             15%
              |           |            |              |               |
 checked     contract   5 patients   200 real       checklist,      error list
 by                     try them     reports        code received   is empty
```

## Code example

Karnaphuli Diagnostics (fictional), a laboratory with six branches, wants to show reports online. Three vendors have made offers. The team first agrees on the criteria and weights, and **only then** opens the
offers:

```python
weights = {"price": 30, "experience": 30, "support": 25, "speed": 15}

# points from 1 (bad) to 5 (very good)
offers = {
    "Alpha Soft":  {"price": 5, "experience": 2, "support": 2, "speed": 5,
                    "code belongs to us": True},
    "Bengal Code": {"price": 3, "experience": 5, "support": 4, "speed": 3,
                    "code belongs to us": True},
    "Cheap Click": {"price": 5, "experience": 4, "support": 4, "speed": 4,
                    "code belongs to us": False},
}

for name, offer in offers.items():
    if not offer["code belongs to us"]:
        print(f"{name:12} excluded: missing must-have")
        continue
    score = sum(weights[c] * offer[c] for c in weights) / 100
    print(f"{name:12} {score:.2f}")
```

It prints:

```text
Alpha Soft   3.35
Bengal Code  3.85
Cheap Click  excluded: missing must-have
```

## Step-by-step walkthrough

1. The weights add up to 100. They express what matters to the laboratory: experience with medical data counts as much as the price.
2. A **must-have** is not a criterion with points. Without rights to the code, the laboratory could never change the vendor. No low price makes up for that, so the offer drops out.
3. `score` multiplies points by weight and adds them up. Bengal Code: 30 x 3 + 30 x 5 + 25 x 4 + 15 x 3 = 385, so 3.85.
4. The most expensive offer wins, and the table explains why. If someone asks in a year, the answer is on one page.
5. The points need reasons. "Experience 5" means here: two laboratories were called, and both have been using the system for over a year. Without evidence, points are only feelings with decimal places.

The result does not have to be accepted blindly. If everybody is uneasy about the winner, a criterion is missing. Find it, name it, and apply it to all offers.

## Another worked example

Three weeks after the signing, the head doctor asks for a page where doctors can see all reports of their patients. The project manager says neither yes nor no. She writes this down:

```text
CHANGE REQUEST CR-07                                   date: 14 March
Wish        Doctors see all reports of their patients on one page
From        Dr Rahman, on behalf of 22 doctors
Reason      They call the lab about 50 times a day to ask for results
Impact      Time    +9 working days, launch moves from 2 to 15 June
            Money   +1.6 lakh taka (vendor's offer attached)
            Risk    Doctors may only see their own patients: new rights
                    check needed, otherwise a data leak is possible
            Other   Training for reception starts later
If not      The calls go on until the next version (planned for October)
Options     A  Do it now, launch on 15 June
            B  Launch on 2 June without it, page follows in July
            C  Doctors get a daily list by secure message, +1 day
Proposal    C now, then B. Calls fall early, and the launch date stays.
Decision    C and B approved - Ms Haque, sponsor - 17 March
```

What is new here:

* The reason is a number: 50 calls a day. This allowed a third option to be found that solves most of the problem in one day.
* The impact goes beyond time and money. The new risk about patient data is worth more than both.
* "If not" is part of a fair decision. Doing nothing also has a price.
* The sponsor decided and not the project manager, because the date was at stake. Smaller changes the project manager may approve herself: her charter allows up to 50,000 taka without a new date.
* After the decision, the plan, the budget and the contract are updated, and the 22 doctors hear about it. An approved change that nobody knows about creates the next misunderstanding.

## Common mistakes

* **Testing only at the end.** The later a mistake is found, the more has been built on it. Have each piece accepted as soon as it is ready.
* **"Good quality" as a requirement.** Ask how you would check it: "Opens in under 3 seconds with a slow connection."
* **Saying yes to be liked.** Every silent yes is paid for later by the team, in the evening. Say: "Gladly, and here is what it costs."
* **A change process like an authority.** If a new colour needs four signatures, people will go round it. Set a limit below which it is quick.
* **Taking the cheapest offer.** The price is only the beginning. Support, changes, training and leaving the vendor also cost money.
* **Changing the weights after opening the offers.** Then the table only confirms what somebody wanted anyway, and it looks like corruption even if it was not.
* **Leaving the vendor alone.** "They are the experts" is no replacement for a short joint review every one or two weeks.
* **Paying everything before the handover.** Code, access data and documentation belong to the result. Whoever has been paid in full answers the phone more slowly.

## Try it yourself

1. **What the weights do.** In the code example, change price to 40 and experience to 20. *Expected:* both offers get 3.65. With price 50 and experience 10, Alpha Soft wins by 3.95 to
   3.45. The weights are the real decision, so agree on them first.
2. **Make it checkable.** Turn "The report should be easy to find" into two acceptance criteria. *Expected:* for example "With the number on the receipt, a patient finds the report in at most three steps" and "Four of five
   test persons over 50 manage it without help".
3. **Choose the contract.** (a) 40 identical printers with installation; (b) an app for nurses, whose work nobody has observed so far; (c) moving 12 years of old reports whose condition is unknown.
   *Expected:* (a) fixed price, (b) time and materials with an upper limit, (c) first a small paid sample by the hour, then perhaps a fixed price per 1,000 reports.

In drill 3, name for each answer what would happen if the vendor turned out to be wrong in the estimate.

## Mini assignment

Take your project and write three pages. Page one: four acceptance criteria for its most important result and a Definition of Done with six points. Page two: a complete change request like CR-07 for a realistic wish of your
sponsor, with "If not" and three options, one of which is small. Page three: a vendor comparison with four weighted criteria, two must-haves and three invented offers, calculated with the program, plus a payment plan with
at least four steps, each linked to something that can be checked. Finally, note the size of change up to which you would like to decide yourself, and why.

## Summary

* Quality means meeting the agreement and serving the purpose. Preventing is cheaper than finding.
* Acceptance criteria apply to one item, the Definition of Done to all.
* Changes are welcome and never invisible: write down, assess, decide, update, inform.
* Fixed price fits clear scope, time and materials with a limit fits discovery. Responsibility stays with you.
* Decide on weights and must-haves before you open the offers, and pay for accepted results.
* Next, the last step: closing a project properly, and turning it into the next step of your career.
