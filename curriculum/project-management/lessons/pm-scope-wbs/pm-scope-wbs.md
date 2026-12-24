---
id: pm-scope-wbs
title: "Scope and Work Breakdown"
module: pm-scope-wbs
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [pm-charter-stakeholders]
objectives:
  - "Write a scope statement with deliverables, exclusions and acceptance criteria."
  - "Break a project down into a work breakdown structure with work packages."
  - "Check a WBS with the 100% rule and find missing or additional work."
  - "Handle a small extra wish without letting the scope grow unnoticed."
challenges: [pm-scope-wbs-ch-roll-up, pm-scope-wbs-ch-hundred-percent]
quiz:
  - type: choice
    question: "What is a deliverable?"
    options:
      - "Any hour of work that the team writes down"
      - "A result that can be handed over and checked, such as a tested booking page or a training manual"
      - "The date on which the project ends"
      - "A person who hands over documents"
    answer: 1
    explanation: "A deliverable is a thing, not an activity. You can point at it and ask whether it is complete."
  - type: choice
    question: "What does the 100% rule of the WBS say?"
    options:
      - "The WBS contains all the work of the scope and nothing outside it, and the parts of each box add up to the box"
      - "Every work package must be 100% finished before the next one begins"
      - "The team must be available for 100% of its working time"
      - "The estimate must be exact"
    answer: 0
    explanation: "The rule works in both directions: missing work is an error, and so is work nobody agreed to. It also applies at each level."
  - type: output
    question: "What does this print?"
    code: |
      code = "1.3.2"
      parts = code.split(".")
      print(".".join(parts[:2]))
    answer: "1.3"
    explanation: "split gives ['1', '3', '2']. The first two parts joined with a dot are the code of the parent, 1.3."
  - type: choice
    question: "Which is the best acceptance criterion for 'SMS reminder'?"
    options:
      - "The SMS function works well"
      - "The SMS function is programmed as discussed"
      - "Patients are happy with the SMS"
      - "A patient with a booking for tomorrow gets one SMS between 5 and 6 pm with date, time and doctor"
    answer: 3
    explanation: "It says who gets what and when, so a tester and the clinic will reach the same verdict. The others leave room for an argument."
  - type: choice
    question: "The developer adds a chart to the report that nobody asked for, as a present. How is this called, and what is the problem?"
    options:
      - "Quality, and there is no problem"
      - "Critical path, because it delays the launch"
      - "Gold plating: it costs time, needs testing and support, and nobody decided that it is worth it"
      - "A milestone, because it is finished"
    answer: 2
    explanation: "Extra work from inside the team is also additional scope. A good idea goes on the list and is decided like any other wish."
  - type: output
    question: "What does this print?"
    code: |
      work = {"1.1": 5, "1.2": 8, "2.1": 3}
      total = 0
      for code, days in work.items():
          if code.startswith("1."):
              total += days
      print(total)
    answer: "13"
    explanation: "Only 1.1 and 1.2 start with '1.', so 5 + 8 = 13. The package 2.1 belongs to another branch."
  - type: choice
    question: "The WBS has the box 'Testing - 30 days' and nobody can say what belongs to it. What do you do?"
    options:
      - "Leave it, because testing cannot be broken down"
      - "Delete it, because developers test their own work"
      - "Double the number of days to be safe"
      - "Break it down by result, for example test cases, test data, test on phones, until someone can own and estimate each part"
    answer: 3
    explanation: "A box is small enough when one person or a small team can own it, estimate it and say when it is done."
exercise:
  prompt: >
    The program adds up the days of branch 1.1 (booking page). The result is too large, because the test
    `startswith("1.1")` also matches the packages of branch 1.10. Change the text in the test so that only the packages of
    branch 1.1 are counted.
  language: python
  starter: |
    work = {"1.1.1": 8, "1.1.2": 4, "1.2.1": 7, "1.10.1": 6}

    total = 0
    for code, days in work.items():
        if code.startswith("1.1"):
            total += days
    print("branch 1.1:", total, "days")
  expectedOutput: "branch 1.1: 12 days"
  hint: "Every package of branch 1.1 has a dot after 1.1. Does 1.10.1 have one at that place?"
  solution: |
    work = {"1.1.1": 8, "1.1.2": 4, "1.2.1": 7, "1.10.1": 6}

    total = 0
    for code, days in work.items():
        if code.startswith("1.1."):
            total += days
    print("branch 1.1:", total, "days")
---

## Why it matters

"But I thought that was included." Few sentences cost more. The client thought the old patient data would be moved over, the
team thought the clinic would do it, and both noticed in the last week. Nobody lied. The scope was simply never written down
in a way that allowed the gap to be seen.

Scope is also the basis of everything that follows. You cannot estimate work you have not listed, you cannot order it, and you
cannot pay for it. A missing package makes the estimate, the schedule and the budget wrong at the same time.

## The simple explanation

The **scope** is the answer to "what exactly do we deliver, and what not?" You write it down in a **scope statement** with these parts:

* **Deliverables** - the results you hand over. Nouns, not verbs: "tested booking page", not "programming".
* **Exclusions** - things someone might reasonably expect but will not get.
* **Acceptance criteria** - how both sides recognise that a deliverable is done.
* **Assumptions and constraints** - what you rely on, and which limits apply.

Then you break the deliverables down into a **work breakdown structure** (WBS): a tree of all the work. The top is the project, the
next level contains the big results, and the lowest boxes are **work packages**, small enough to be estimated, assigned and
checked. Every box gets a number such as 1.3.2, so you can always see where it belongs.

Two rules keep the tree healthy:

* **The 100% rule.** The WBS covers all the work in the scope, including project management, training and moving old data. It
  contains nothing outside the scope. The children of a box add up to exactly that box.
* **Results before activities.** Break it down by what is created. "Reception desk" and "SMS reminder" are good boxes. "Meetings",
  "Programming" and "Miscellaneous" hide what is missing.

How small should a work package be? Many teams use a rule of thumb: between about one day and two weeks of work. It is more
important that one person can own it, someone can estimate it, and you can say without discussion whether it is finished.

A WBS is **not a schedule**. It has no order and no dates. First you find out *what*, later *when*.

## Real-world analogy

You move to a new flat and tell a friend: "We only have to bring the things over." Then you walk through the rooms with a sheet of
paper. Kitchen: dishes, stove, gas connection. Living room: shelves, books. In the store room you find your brother's
bicycle. Is it coming too? Ask him now, and not on the day the van is waiting.

The rooms are the first level of your WBS, the boxes are the work packages, and "the bicycle stays" is an exclusion.

## Visual explanation

A WBS for the appointment system of Doya Clinic (fictional), with work days in brackets:

```text
 1 Appointment system
 |
 +-- 1.1 Project management
 |        1.1.1 Plan, reports, meetings    (8)
 +-- 1.2 Booking page
 |        1.2.1 Booking rules              (4)
 |        1.2.2 Screen design              (5)
 |        1.2.3 Working booking page      (12)
 +-- 1.3 Reception desk
 |        1.3.1 List of the day            (6)
 |        1.3.2 Patients without booking   (5)
 +-- 1.4 SMS reminder
 |        1.4.1 Contract with SMS company  (3)
 |        1.4.2 Sending the reminder       (4)
 +-- 1.5 Launch
          1.5.1 Data of doctors and rooms  (3)
          1.5.2 Training                   (4)
          1.5.3 Help in the first week     (5)
```

## Code example

Only the lowest boxes get an estimate. The boxes above are **calculated**, never guessed separately. That is the 100% rule as a
program:

```python
work = {                     # work package: days
    "1.1.1": 8,
    "1.2.1": 4, "1.2.2": 5, "1.2.3": 12,
    "1.3.1": 6, "1.3.2": 5,
    "1.4.1": 3, "1.4.2": 4,
    "1.5.1": 3, "1.5.2": 4, "1.5.3": 5,
}
names = {
    "1": "Appointment system", "1.1": "Project management",
    "1.2": "Booking page", "1.3": "Reception desk",
    "1.4": "SMS reminder", "1.5": "Launch",
}

totals = {}
for code, days in work.items():
    parts = code.split(".")
    for level in range(1, len(parts)):
        parent = ".".join(parts[:level])
        totals[parent] = totals.get(parent, 0) + days

for code, name in names.items():
    print(f"{code:4}{name:20}{totals[code]:4} days")
```

It prints:

```text
1   Appointment system    59 days
1.1 Project management     8 days
1.2 Booking page          21 days
1.3 Reception desk        11 days
1.4 SMS reminder           7 days
1.5 Launch                12 days
```

## Step-by-step walkthrough

1. `work` contains the lowest level only. Eleven packages, each with its code and its days.
2. `code.split(".")` turns `"1.2.3"` into the parts `1`, `2` and `3`.
3. The inner loop builds all parents: for `level` 1 it is `"1"`, for `level` 2 it is `"1.2"`. The package itself is left out,
   because `range` stops before the last number.
4. `totals.get(parent, 0) + days` adds the days to each parent. The first time, `get` returns 0.
5. So 12 days for the booking page count in 1.2 and in 1. If someone changes the 12 to 15, both sums are right again at once.

Look at the result as a project manager: launch and project management take 20 of 59 days. Exactly these boxes are often
forgotten when only programmers write the list.

## Another worked example

Here is the scope statement that belongs to the tree, shortened, together with the entry for one package. Such an entry is part of the
**WBS dictionary**, the description behind each box.

```text
SCOPE STATEMENT        Appointment system, Doya Clinic
Deliverables   Booking page (Bangla), reception desk screen,
               SMS reminder, training for 6 receptionists
Not included   Payment, video consultation, lab reports,
               moving old paper records
Assumption     The clinic names the rules for cancelled bookings
               by 5 March
Acceptance     Two receptionists handle a complete morning with the
               system, and no patient has to be written on paper

1.4.2 SENDING THE REMINDER
Result         A patient with a booking for tomorrow gets one SMS
Accepted when  - SMS arrives between 5 and 6 pm, in Bangla
               - it contains date, time and the doctor's name
               - no SMS after a cancellation
Owner          Jui (developer)        Estimate   4 days
Needs          1.4.1 contract with the SMS company
```

In week 4 a doctor says in the corridor: "Patients could also see their lab reports there. That is just a small link." The project
manager walks through three questions:

1. **Is it in the scope?** No. Lab reports are listed under "Not included".
2. **What would it need?** Login for patients, data protection, a connection to the lab. The "small link" has at least four new work
   packages.
3. **Who decides?** The sponsor, with numbers: about 14 days more. Until then, it stands on the wish list.

What is new here:

* The exclusion was worth its line. Without it, the talk would be about who remembers what.
* An acceptance criterion also names what must **not** happen: no SMS after a cancellation.
* Unnoticed growth through many small favours is called **scope creep**. The remedy is not a rigid "no", but a visible path: look
  up, estimate, let the right person decide, write down.

## Common mistakes

* **Listing activities instead of results.** "Discuss", "coordinate" and "program" are never clearly finished. Name what exists afterwards.
* **Forgetting the unglamorous work.** Moving data, training, permissions, test devices, help after the launch, project management.
* **A box called "Other".** It is an honest sign that something is not understood. Open it.
* **Splitting down to the hour.** A WBS with 600 boxes for four people is out of date on the second day.
* **Leaving out exclusions to avoid trouble.** The trouble comes anyway, only later and at a higher price.
* **Building the WBS alone at the desk.** The people who will do the work know the missing packages. An hour with sticky notes finds
  more than a week alone.

## Try it yourself

1. **Change a leaf.** In the code example the training grows from 4 to 9 days. *Expected:* branch 1.5 shows 17 days, the project 64,
   and all other lines stay the same.
2. **Noun or verb?** Rewrite as results: "test the app", "talk to the SMS company", "teach the receptionists". *Expected:* for example
   "signed test report", "signed contract with the SMS company", "six trained receptionists".
3. **Find the gap.** An online shop's WBS contains: product pages, shopping cart, payment, launch campaign. Name two packages that are
   probably missing. *Expected:* for example product photos and texts, delivery and returns, training of support, project management.

A good test for drill 3: imagine the first real customer from the first click to the parcel at the door.

## Mini assignment

Take a project of your choice and write a scope statement of at most half a page with at least three deliverables and four exclusions.
Break it down into a WBS with two levels below the project and 10 to 15 work packages. Put the packages with your days into the code
example and let the program calculate the sums. Then show the tree to someone who knows the subject and ask only one question: "What is
missing?" Add what they find, and note how many days you would have forgotten.

## Summary

* A scope statement contains deliverables, exclusions, acceptance criteria and assumptions.
* The WBS breaks the whole scope into results, down to work packages that one person can own.
* 100% rule: all the work and nothing more, and the children of a box add up to it.
* Estimate at the lowest level only and calculate everything above.
* New wishes are welcome on the list: check the scope, estimate, and let the right person decide.
* Next you will learn to estimate the work packages so that the numbers survive reality.
