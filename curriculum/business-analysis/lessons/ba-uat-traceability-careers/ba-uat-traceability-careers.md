---
id: ba-uat-traceability-careers
title: "UAT, Traceability and Careers"
module: ba-uat-traceability-careers
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ba-business-case]
objectives:
  - "Trace every requirement from the goal to the test and find gaps in both directions."
  - "Prepare a user acceptance test with real tasks, real users and agreed exit criteria."
  - "Tell a defect from a change request and assess the impact of a change."
  - "Build a portfolio and prepare for the first job as a business analyst."
challenges: [ba-uat-traceability-careers-ch-go-no-go, ba-uat-traceability-careers-ch-defect-or-change]
quiz:
  - type: choice
    question: "What question does a user acceptance test (UAT) answer?"
    options:
      - "Does every function work without technical errors?"
      - "Is the system fast enough for ten thousand users?"
      - "Can the users do their real work with it, so that the business accepts the solution?"
      - "Has the team kept to the schedule?"
    answer: 2
    explanation: "Technical errors should be found before, in the tests of the team. In UAT the business decides whether the solution fits its work."
  - type: choice
    question: "A traceability matrix shows a requirement without a goal. What does that tell you?"
    options:
      - "Perhaps nobody needs it, or a goal has been forgotten. Ask who wanted it and why"
      - "The requirement must be deleted at once"
      - "The requirement has not been tested yet"
      - "The matrix was exported incorrectly"
    answer: 0
    explanation: "Tracing backwards finds work without a purpose. Sometimes a legal duty is behind it, and then the goal is missing in the list, not in reality."
  - type: output
    question: "What does this print?"
    code: |
      requirements = ["R1", "R2", "R3", "R4"]
      tested = {"R1", "R3"}
      print([r for r in requirements if r not in tested])
    answer: "['R2', 'R4']"
    explanation: "These two requirements have no test. Nobody can say whether they are fulfilled, and that is found before the start and not after it."
  - type: choice
    question: "The requirement says: \"at most 2 MB per photo\". The system refuses 3 MB. A tester says: \"That is too small for my phone.\" What is this?"
    options:
      - "A defect, because the user is not satisfied"
      - "A change request, because the system does what was agreed and the agreement is to be changed"
      - "A mistake of the tester, which you do not write down"
      - "A training topic, because she can make the photo smaller"
    answer: 1
    explanation: "Compare with the agreement. The wish may be very justified, but it takes the way of a change: assess the impact, decide, plan."
  - type: output
    question: "98 of 100 UAT cases passed. One of the two failures is critical. What does this print?"
    code: |
      passed, total, critical_open = 98, 100, 1
      print("GO" if critical_open == 0 and passed / total >= 0.95 else "NO GO")
    answer: "NO GO"
    explanation: "The rate alone would be enough, but an open critical defect blocks the start. A percentage must not hide the one case that matters."
  - type: choice
    question: "Who should carry out the UAT cases?"
    options:
      - "The developers, because they know the system best"
      - "The analyst alone, because she wrote the requirements"
      - "The management, because it signs the acceptance"
      - "People who will do this work with the system every day, also those who are sceptical"
    answer: 3
    explanation: "Whoever knows the solution avoids its weak spots without noticing. The sceptical colleague finds them on the first morning."
  - type: choice
    question: "You have no job experience as an analyst. What convinces most in an application?"
    options:
      - "A list of all tools that you have ever opened"
      - "A small but complete case: problem, questions, requirements, model, rules, and what you would do differently today"
      - "The sentence \"I am a good communicator\""
      - "Certificates of as many online courses as possible"
    answer: 1
    explanation: "A finished piece of work shows how you think. It also gives you something to talk about in the interview."
exercise:
  prompt: |
    The program decides whether the admission system may start. It looks only at the pass rate. The agreed exit criteria say: at least 95% passed **and** no critical defect open. Complete the condition so that it prints `NO GO`.
  language: python
  starter: |
    passed = 97
    total = 100
    critical_open = 1

    if passed / total >= 0.95:
        print("GO")
    else:
        print("NO GO")
  expectedOutput: "NO GO"
  hint: "Two conditions that must both be true are connected with and. The second one compares critical_open with 0."
  solution: |
    passed = 97
    total = 100
    critical_open = 1

    if passed / total >= 0.95 and critical_open == 0:
        print("GO")
    else:
        print("NO GO")
---

## Why it matters

The fictional Surma College gets its online admission. All tests of the team are green. On the day before the start the office tries it for the first time. "Where do I enter that an elder sister is already here? Siblings go first." Silence. The rule was in the interview notes from March. It never became a requirement, so nobody built it, and nobody missed it in the
tests, because the tests were written from the requirements.

Two things would have helped. **Traceability** shows for each need whether something was made of it, and for each piece of work why it exists. And a **user acceptance test** with real cases, three weeks earlier, would have found the rule within an hour. Both belong to the analyst's last mile. That is where a correct system becomes one that is used.

## The simple explanation

**Traceability** means that the links between things are recorded: goal - requirement - design - test. You can walk them in both directions.

* **Forward:** has something become of each goal and each requirement? Finds what was forgotten.
* **Backward:** does each requirement and each test have a reason? Finds what nobody needs.
* **Sideways:** what else is affected if this changes? That is the **impact analysis**.

**User acceptance testing (UAT)** is testing against the needs and business processes of the users, so that the business can decide whether it accepts the solution. It is not the first test but the last one. Five things have to be agreed before it starts:

| Question | Example Surma College |
|---|---|
| Who tests? | Two clerks, one teacher, three parents |
| With what? | 20 real cases from last year, with changed names |
| When may it begin? (entry criteria) | Team tests passed, test data loaded, no critical defect open |
| When is it finished? (exit criteria) | All MUST cases carried out, 95% passed, no critical defect open |
| Who decides? | The principal, in writing |

A UAT case describes a **task**, not a click path: "Admit a child whose birth certificate arrives two days later." If the tester does not find the way, that is a result.

What the testers report is sorted into three groups. **Defect:** the system does not do what was agreed. **Change request:** it does what was agreed, but something else is wanted. **Question or training:** it works, but was not understood. When many people stumble at the same place, it is not a training topic.

## Real-world analogy

You have a suit made. The tailor writes down your measurements, and for each measurement there is a seam. Before you pay, you put it on, sit down, and raise your arms. The tailor may have kept to every number, and still you cannot reach the top shelf.

Trying it on is the UAT. The sheet with the measurements is the traceability: if the sleeve is too short, both of you look there. If the sheet says 62 and the sleeve measures 60, it is a defect. If it says 62 and you now want 64, it is a change, and you talk about cloth and price.

## Visual explanation

```text
 FORWARD: did something become of it?  ------------------------------------------------>

  GOAL                   REQUIREMENT                        DESIGN / RULE         TEST
  G1 fewer trips to ---> R1 apply online              --->  form, 3 pages   --->  T1 passed
     the office     +--> R2 see the status by SMS     --->  message texts   --->  T2 failed
  G2 no application ---> R3 confirm every submission  --->  receipt no.     --->  T3, T4 passed
     gets lost      +--> R4 hand over a missing paper --->  state ON_HOLD   --->  ???
  ???               ---> R5 export to Excel           --->  export button   --->  T5 passed

 <------------------------------------------------  BACKWARD: why does it exist?
```

Two question marks, two conversations. Nobody has checked R4. And who wanted R5?

## Code example

With 20 requirements a table is enough. With 200 nobody finds the gaps by reading. The program asks the two questions for each line.

```python
# requirement: goal it serves (None = nobody knows)
requirements = {"R1": "G1", "R2": "G1", "R3": "G2", "R4": "G2", "R5": None}

# test: (requirement it checks, result)
tests = {
    "T1": ("R1", "passed"),
    "T2": ("R2", "failed"),
    "T3": ("R3", "passed"),
    "T4": ("R3", "passed"),
    "T5": ("R5", "passed"),
    "T6": ("R7", "passed"),
}

for requirement, goal in requirements.items():
    results = [result for target, result in tests.values() if target == requirement]
    if not results:
        status = "NO TEST"
    elif "failed" in results:
        status = "failed"
    else:
        status = "passed"
    print(requirement, "|", goal or "NO GOAL", "|", status)

for name, (target, _) in tests.items():
    if target not in requirements:
        print(name, "checks", target, "- which does not exist")
```

## Step-by-step walkthrough

1. `requirements` holds the link backwards to the goal, `tests` the link from the test to the requirement. This is a complete **traceability matrix**, only written differently.
2. For each requirement the program collects the results of its tests. One failure is enough for `failed`.
3. `R4 | G2 | NO TEST`: the most dangerous line. No red mark appears anywhere, because nothing was checked.
4. `R5 | NO GOAL | passed`: tested, working, and nobody knows what for. Ask before it has to be maintained for ten years.
5. `T6 checks R7 - which does not exist`: perhaps R7 was deleted and the test forgotten, or somebody mistyped.

Keep the matrix as small as possible. Goal, requirement and test are usually enough, and the numbers in the ticket tool can do the rest. A matrix with twelve columns is out of date after two weeks, and then it is worse than none.

## Another worked example

In the UAT a parent asks: "Can I also hand in the papers as a PDF?" It sounds small. Before anybody says yes, follow the links from the requirement and see what hangs on it.

```python
affects = {
    "R4 hand over papers": ["upload screen", "rule: photo at most 2 MB", "document store"],
    "upload screen": ["test T7", "training slides"],
    "rule: photo at most 2 MB": ["test T7", "help text"],
    "document store": ["virus check", "yearly hosting fee"],
}

found = []
to_visit = ["R4 hand over papers"]
while to_visit:
    item = to_visit.pop(0)
    for other in affects.get(item, []):
        if other not in found:
            found.append(other)
            to_visit.append(other)
            print(item, "->", other)
print(len(found), "things to check")
```

What is new here:

* **Three direct effects, eight in total.** The hosting fee and the virus check are the ones that nobody would have thought of in the meeting.
* **Each thing is counted once.** `test T7` hangs on the screen and on the rule, but has to be changed only once.
* **The list is not a "no".** It turns a feeling into a decision with a price, which belongs on one page:

```text
CHANGE REQUEST 14   Papers also as PDF                          asked by: parents, in the UAT
Reason       7 of 20 test cases: certificate exists only as a PDF
Impact       8 things (list attached); about 4 days of work; hosting fee +10%
If we don't  Parents photograph the screen; the office can hardly read the papers
Options      a) now, start 1 week later   b) 3 weeks after the start   c) never
Decision     b) - until then the office accepts PDFs by e-mail.  Principal, 12 May
```

## From here to your first job

**What employers look for** in beginners is less a tool than a way of working: asks precisely, writes clearly, finds the missing case, stays calm between two parties. Show it with a **portfolio** of one or two complete cases: problem statement, stakeholder list, a process, five to eight requirements with criteria, a decision table, a data model,
an SQL query, a traceability matrix. Use invented or public data, never documents of an employer.

**In the interview** you often get a small case: "Our customers want an app. What do you do?" Do not design the app. Ask about the problem, the people, today's numbers and the decision. For questions about your past, tell it as situation, task, action, result, and say what you would do differently.

**Ways in** are often closer than you think: support, testing, accounting, teaching, administration. Whoever knows a field and learns to write requirements has an advantage over someone who knows only the method. The IIBA, which publishes the BABOK Guide, offers the certificates ECBA for beginners and CCBA and CBAP for experienced analysts. Content, conditions and prices
change, so read them on iiba.org. A certificate can open a door. A case that you can explain gets you through it.

## Common mistakes

* **UAT as a demonstration.** The analyst clicks, the users nod. Sit on your hands and write down where they hesitate.
* **UAT in the last week.** Then every finding is either ignored or delays the start. Let users try parts early, and keep the UAT for the confirmation.
* **Only cases that go well.** Take last year's ugly ones: the missing paper, the changed name, twins.
* **Calling every wish a defect.** The team feels unfairly treated, and the budget disappears without a decision. The opposite is just as bad: calling a real defect a "change" in order to be paid for it.
* **Acceptance without open points.** "Accepted" is rarely the whole truth. Write down what is still open, with an owner and a date.
* **Finished on the day of the start.** Who trains, who answers calls in the first week, and which number shows after a month that it is really used?

## Try it yourself

1. **Defect, change or question?** (a) The SMS arrives twice (b) "I would like the SMS in English, too"; only Bangla was agreed (c) "Where can I see my application?"; the button is there. *Expected:* defect; change request; question - but if many people ask, a problem of the design.
2. **Close the gap.** Add `"T7": ("R4", "failed")` to the tests in the first program. *Expected:* the line for R4 becomes `R4 | G2 | failed`. Why is that good news?
3. **Write a UAT case.** Task: a family withdraws the application after the fee was paid. Write down the starting situation, the task, the expected result and what is recorded. *Expected:* no click path, a clear result (for example the seat is free again, the refund is on the finance list) and at least one open
   question about a rule.

In drill 2 a failed test is progress: now somebody knows about the problem before the parents do.

## Mini assignment

Put your portfolio case together. Take the work from this track: problem statement, elicitation notes, requirements, rules, process, use case, data model, a query and a business case. If they belong to different examples, choose one and add what is missing in a short form.

Then build the traceability matrix with goal, requirement and test, and look for gaps in both directions. Write five UAT cases, and let somebody who does not know the case carry out two of them on paper, while you say nothing. Sort the findings into defect, change and question. Close with half a page: "What I would do
differently today." In an interview this half page is often the best part.

## Summary

* Traceability links goal, requirement and test. Forwards it finds what was forgotten, backwards what nobody needs, sideways the impact of a change.
* UAT lets real users do real tasks. Entry and exit criteria, and the person who decides, are fixed beforehand.
* A defect breaks the agreement, a change request alters it. Compare with the requirement, not with the mood in the room.
* A change is decided with impact, options and price in view, and the work goes on after the start with training, support and a measure of use.
* A small, complete and honestly explained case is the best application for your first job.
* You have reached the end of the track. Take one real problem of a real person, and go through it from the first question to the acceptance.
