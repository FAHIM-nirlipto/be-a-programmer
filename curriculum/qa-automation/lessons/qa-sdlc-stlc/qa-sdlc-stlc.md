---
id: qa-sdlc-stlc
title: "SDLC and STLC: Where Testing Fits in Delivery"
module: qa-sdlc-stlc
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [qa-bug-reporting]
objectives:
  - Describe the phases of the software development life cycle and compare Waterfall, V-model and Agile/Scrum.
  - Walk through the software testing life cycle - analysis, planning, design, environment, execution, closure.
  - Write entry and exit criteria and use them to make a release decision.
  - Explain "shift-left" testing and the tester's role in an Agile team.
challenges: [qa-sdlc-stlc-ch-exit-criteria]
projects: [qa-regression-suite, qa-e2e-framework]
quiz:
  - type: choice
    question: In the V-model, which test level is planned from the requirements analysis phase?
    options: ["Unit testing", "Integration testing", "Acceptance testing", "Smoke testing"]
    answer: 2
    explanation: Each development phase on the left of the V pairs with a test level on the right; requirements pair with acceptance testing.
  - type: choice
    question: Which is a sensible ENTRY criterion for system test execution?
    options:
      - "All defects are closed"
      - "The build is deployed to the test environment, the smoke test passes and test data is ready"
      - "The product owner signs the release"
      - "100% of test cases have passed"
    answer: 1
    explanation: Entry criteria say when it makes sense to start. Exit criteria (like pass rates and no open critical bugs) say when you can stop.
  - type: output
    question: What does this print?
    code: |
      executed, passed = 180, 171
      print(f"{passed / executed:.0%}")
    answer: "95%"
    explanation: 171 / 180 = 0.95, formatted as a percentage with no decimals.
  - type: choice
    question: What does "shift-left" mean?
    options:
      - "Moving testers to another team"
      - "Starting testing activities earlier - reviewing requirements, testing APIs and automating checks as code is written"
      - "Testing only after release"
      - "Writing tests from right to left"
    answer: 1
    explanation: Finding problems earlier on the timeline (to the left) makes them much cheaper to fix.
  - type: output
    question: What does this print?
    code: |
      results = ["PASS", "PASS", "NOT RUN"]
      print(results.count("FAIL"), results.count("PASS") == len(results))
    answer: "0 False"
    explanation: Nothing has failed, but not every test has passed either. "No failures" is not the same as "finished".
  - type: choice
    question: A new build has just been deployed. What is the purpose of running a smoke test first?
    options:
      - "To prove that every old feature still works"
      - "To check quickly that the build is stable enough to be worth testing in detail"
      - "To measure how the system behaves under heavy load"
      - "To get the product owner's sign-off"
    answer: 1
    explanation: A smoke test is a small, fast check of the basics. Checking that existing features still work after a change is regression testing.
exercise:
  prompt: >
    Complete `release_decision(stats)` with these exit criteria: pass rate (passed / executed) at least 95%, zero open
    critical defects, and every planned high-priority test executed. Return "READY" or "NOT READY: " followed by the
    failed criteria joined with "; ".
  language: python
  starter: |
    def release_decision(stats):
        # TODO
        return "READY"

    print(release_decision({"executed": 200, "passed": 196, "open_critical": 0, "high_planned": 40, "high_executed": 40}))
    print(release_decision({"executed": 200, "passed": 180, "open_critical": 1, "high_planned": 40, "high_executed": 38}))
  expectedOutput: |
    READY
    NOT READY: pass rate 90.0% below 95%; 1 open critical defect(s); 2 high-priority test(s) not executed
  hint: "Collect messages in a list; the pass rate is stats['passed'] / stats['executed'] * 100 formatted with :.1f."
  solution: |
    def release_decision(stats):
        problems = []
        rate = stats["passed"] / stats["executed"] * 100 if stats["executed"] else 0
        if rate < 95:
            problems.append(f"pass rate {rate:.1f}% below 95%")
        if stats["open_critical"] > 0:
            problems.append(f"{stats['open_critical']} open critical defect(s)")
        missing = stats["high_planned"] - stats["high_executed"]
        if missing > 0:
            problems.append(f"{missing} high-priority test(s) not executed")
        return "READY" if not problems else "NOT READY: " + "; ".join(problems)

    print(release_decision({"executed": 200, "passed": 196, "open_critical": 0, "high_planned": 40, "high_executed": 40}))
    print(release_decision({"executed": 200, "passed": 180, "open_critical": 1, "high_planned": 40, "high_executed": 38}))
---

## Why it matters

Testing is not a phase that happens "at the end, if there is time". Where and when testing happens decides how expensive
bugs are, how predictable releases are, and how much the team trusts the product. QA engineers who understand the whole
delivery life cycle can join planning meetings, challenge unclear requirements, and argue for a release decision with
evidence. Interviewers often ask "What is the STLC?" or "How do you work as a tester in Scrum?" to see whether you
understand testing as part of delivery, not as clicking around after developers finish.

## The simple explanation

The **SDLC** (software development life cycle) describes how software goes from idea to production:
requirements -> design -> implementation -> testing -> deployment -> maintenance.

Common models:

* **Waterfall** - phases happen one after another. Simple to plan, but testing comes late, so defects in requirements
  are found when they are most expensive.
* **V-model** - Waterfall with a test level planned for every development phase:

```text
  Requirements --------------------------------> Acceptance testing
     System design --------------------------> System testing
        Architecture / module design -------> Integration testing
           Coding / units --------------> Unit testing
                         \______  ______/
                                \/  (build)
```

* **Agile (Scrum)** - small increments in short sprints (1-4 weeks). Testers are part of the team: they refine user
  stories, define acceptance criteria with the product owner, test stories inside the sprint, automate regression
  checks, and help define the "Definition of Done".

The **STLC** (software testing life cycle) is the set of testing activities inside that flow:

1. **Requirement analysis** - read and question requirements; identify what is testable; list risks.
2. **Test planning** - scope, approach, tools, environments, roles, schedule, entry and exit criteria.
3. **Test design** - test scenarios and cases (using EP, BVA, decision tables...), test data, traceability to requirements.
4. **Environment setup** - test servers, databases, accounts, data; a smoke test proves the environment works.
5. **Test execution** - run tests, log results, report defects, retest fixes, run regression.
6. **Test closure** - summary report, metrics, lessons learned, archive test assets.

**Entry criteria** say when an activity can start (build deployed, smoke test green, test data ready). **Exit criteria**
say when it can stop (planned tests executed, pass rate above a threshold, no open critical defects, known issues
accepted by the product owner).

**Shift-left** means moving testing earlier: reviewing requirements, testing APIs before the UI exists, running
automated checks on every commit. **Shift-right** adds testing in production: monitoring, feature flags, canary releases.

## Real-world analogy

Building a house with Waterfall is like inspecting it only after it is finished: if the foundation is wrong, you
demolish walls. The V-model is like planning each inspection while drawing each plan: the electrical inspection checklist
is written when the wiring is designed. Agile is building one room at a time and having the family live in each room for
a week before building the next - problems surface quickly and cheaply.

## Code example

A traceability matrix connects requirements to test cases and results. It answers the questions a release meeting asks:
"Is every requirement tested? Which ones are failing?"

```python
requirements = {
    "REQ-1": "User can register with email and password",
    "REQ-2": "User can log in",
    "REQ-3": "User can reset a forgotten password",
    "REQ-4": "Admin can deactivate a user",
}
test_cases = {
    "TC-01": ("REQ-1", "PASS"), "TC-02": ("REQ-1", "PASS"),
    "TC-03": ("REQ-2", "PASS"), "TC-04": ("REQ-2", "FAIL"),
    "TC-05": ("REQ-3", "NOT RUN"),
}

print(f"{'requirement':8} {'tests':>5} {'pass':>4} {'fail':>4}  status")
for req_id, title in requirements.items():
    results = [res for tc, (req, res) in test_cases.items() if req == req_id]
    passed, failed = results.count("PASS"), results.count("FAIL")
    if not results:
        status = "NOT COVERED"
    elif failed:
        status = "FAILING"
    elif passed == len(results):
        status = "OK"
    else:
        status = "INCOMPLETE"
    print(f"{req_id:11} {len(results):>5} {passed:>4} {failed:>4}  {status} - {title}")
```

## Step-by-step walkthrough

1. `requirements` comes from the specification or the user stories in the backlog.
2. Each test case records which requirement it verifies and its latest result - in real teams this lives in a test
   management tool (TestRail, Xray, Zephyr) or simply in a spreadsheet.
3. For each requirement, the loop collects its test results.
4. The status rules are what a test lead reports: **NOT COVERED** (no test at all - a gap in test design),
   **FAILING** (at least one failure), **INCOMPLETE** (some tests not yet run) and **OK**.
5. Run it: REQ-4 has no tests, REQ-2 is failing and REQ-3 has not been executed - three different risks that need three
   different actions (write tests, fix a bug, finish execution).
6. Combined with exit criteria, this table turns "Are we ready?" from a feeling into a fact-based decision.

## Another worked example

It is Thursday, the release is tomorrow and there are 12 testing hours left. Test planning now means **risk-based
testing**: score each feature as likelihood of failure times impact of failure, and spend the hours from the top.

```python
features = [
    # name, likelihood (1-5), impact (1-5), hours needed
    ("bKash payment",       4, 5, 6),
    ("Login",               2, 5, 3),
    ("Result PDF download", 3, 3, 4),
    ("Profile photo",       3, 1, 2),
    ("Dark mode",           2, 1, 2),
]
hours_left = 12

ranked = sorted(features, key=lambda f: f[1] * f[2], reverse=True)
for name, likelihood, impact, hours in ranked:
    if hours <= hours_left:
        hours_left -= hours
        decision = "test"
    else:
        decision = "skip - tell the product owner"
    print(f"{name:20} risk={likelihood * impact:2}  {decision}")
print("unused hours:", hours_left)
```

What is new here:

* **Risk = likelihood x impact** gives the team a reason for the order instead of "whatever is first in the list".
* Payment (20) and login (10) are tested; the PDF download (9) needs 4 hours when only 3 are left, so it is skipped
  and reported.
* Profile photo (3) has a much lower risk but still fits, so it is tested. Dark mode does not fit, and 1 hour stays
  unused.
* The last line is `unused hours: 1`. Skipped tests are a **visible risk** that the product owner accepts or not,
  never a silent omission.

## Common mistakes

* **Testing only at the end.** Late testing means late, expensive defects and a squeezed test phase.
* **No exit criteria.** Without them, testing ends when the deadline arrives, not when quality is known.
* **Treating STLC steps as paperwork.** In Agile the steps still happen - just lighter and every sprint.
* **Testers outside the team.** "Throwing builds over the wall" to QA creates delays; testers belong in refinement
  and planning.
* **No traceability.** Without links between requirements and tests you cannot tell what is untested.
* **Confusing smoke and regression testing.** Smoke = a quick check that the build is testable at all; regression =
  making sure existing features still work after changes.

## Try it yourself

Three short tasks.

1. **Order the STLC.** Sort these: execution, test design, closure, requirement analysis, environment setup, planning.
   *Expected:* requirement analysis, planning, test design, environment setup, execution, closure.
2. **Entry or exit?** (a) The smoke test passes on the test server; (b) no critical defect is open; (c) test accounts
   are ready; (d) all high-priority tests are executed. *Expected:* (a) entry, (b) exit, (c) entry, (d) exit.
3. **Close the gaps.** In the traceability example add `"TC-06": ("REQ-4", "PASS")` and change TC-05 to `"PASS"`.
   *Expected:* REQ-3 and REQ-4 show `OK`, REQ-2 still shows `FAILING`.

When you say "ready" or "not ready", always name the criterion behind it.

## Mini assignment

Take a user story such as *"As a student, I can download my result card as a PDF"*. Write: three acceptance criteria
in Given/When/Then form; entry and exit criteria for testing it; five test cases traced to the acceptance criteria; and
a short test summary as if execution had finished with one open minor defect. Decide whether the story meets the
Definition of Done and justify your answer.

## Summary

* The SDLC covers idea to maintenance; Waterfall tests late, the V-model pairs each phase with a test level, Agile
  tests every sprint.
* The STLC: requirement analysis, planning, design, environment setup, execution, closure.
* Entry criteria decide when to start, exit criteria when to stop - both should be measurable.
* Traceability links requirements to tests and reveals gaps.
* Shift-left: test earlier and continuously; testers are full members of the delivery team.
