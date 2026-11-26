---
id: qa-bug-reporting
title: "Bug Reporting: Reports Developers Can Act On"
module: qa-bug-reporting
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [qa-test-design]
objectives:
  - Write a bug report with a precise title, steps to reproduce, expected and actual results and evidence.
  - Distinguish severity (impact) from priority (urgency) and assign both sensibly.
  - Follow a defect through its life cycle from New to Closed.
  - Isolate and minimise a bug before reporting it.
challenges: [qa-bug-reporting-ch-severity-priority]
projects: [qa-regression-suite]
quiz:
  - type: choice
    question: Which bug title is the most useful?
    options:
      - "Checkout broken!!!"
      - "Bug in payment"
      - "Checkout: bKash payment of 0.50 BDT shows 'Payment failed' although the amount is charged"
      - "Please fix ASAP"
    answer: 2
    explanation: A good title names where, what action, which data and what goes wrong - someone can triage it without opening the report.
  - type: choice
    question: The company logo is misspelled on the home page of a bank's website. Which combination fits best?
    options:
      - "Severity critical, priority low"
      - "Severity low, priority high"
      - "Severity high, priority low"
      - "Severity low, priority low"
    answer: 1
    explanation: Functionally harmless (low severity) but embarrassing and highly visible, so the business wants it fixed quickly (high priority).
  - type: output
    question: What does this print?
    code: |
      report = {"title": "Login fails for emails with +", "steps": ["Open /login"], "expected": "", "actual": "Error 500"}
      missing = [k for k in ("title", "steps", "expected", "actual", "environment") if not report.get(k)]
      print(missing)
    answer: "['expected', 'environment']"
    explanation: An empty expected result and a missing environment both make the report incomplete.
  - type: choice
    question: A developer marks your bug "Cannot reproduce". What should you do first?
    options:
      - "Reopen it angrily"
      - "Check environment differences (build, browser, data, account role), try again from a clean state, and add the missing details or a video"
      - "Close it"
      - "Report it again as a new bug"
    answer: 1
    explanation: Most "cannot reproduce" cases come from a missing precondition. Find it, document it, and work with the developer.
exercise:
  prompt: >
    Complete `validate(report)` so it returns a list of problems: every required field that is missing or empty
    (in the order of REQUIRED), plus "steps must be numbered actions" when steps has fewer than 2 entries.
    The program checks two reports.
  language: python
  starter: |
    REQUIRED = ["title", "environment", "steps", "expected", "actual", "severity"]

    def validate(report):
        problems = []
        # TODO
        return problems

    good = {"title": "Cart: quantity resets to 1 after page refresh", "environment": "Chrome 131, build 2.4.1",
            "steps": ["Add a notebook", "Set quantity 3", "Refresh"], "expected": "Quantity 3",
            "actual": "Quantity 1", "severity": "major"}
    bad = {"title": "cart bug", "steps": ["it breaks"], "expected": "", "actual": "wrong"}
    print(validate(good))
    print(validate(bad))
  expectedOutput: |
    []
    ['missing environment', 'missing expected', 'missing severity', 'steps must be numbered actions']
  hint: "Loop over REQUIRED and append f'missing {field}' when not report.get(field); then check len(report.get('steps', [])) < 2."
  solution: |
    REQUIRED = ["title", "environment", "steps", "expected", "actual", "severity"]

    def validate(report):
        problems = []
        for field in REQUIRED:
            if not report.get(field):
                problems.append(f"missing {field}")
        if len(report.get("steps") or []) < 2:
            problems.append("steps must be numbered actions")
        return problems

    good = {"title": "Cart: quantity resets to 1 after page refresh", "environment": "Chrome 131, build 2.4.1",
            "steps": ["Add a notebook", "Set quantity 3", "Refresh"], "expected": "Quantity 3",
            "actual": "Quantity 1", "severity": "major"}
    bad = {"title": "cart bug", "steps": ["it breaks"], "expected": "", "actual": "wrong"}
    print(validate(good))
    print(validate(bad))
---

## Why it matters

Finding a bug is only half the job. If the report is vague, the developer cannot reproduce it, the bug bounces back as
"works on my machine", and days are lost - or the bug is closed and reaches customers. A clear report gets fixed fast,
earns the trust of developers, and creates a record the whole team can learn from. Many hiring managers ask candidates
to write a bug report during the interview because it shows, in five minutes, how carefully someone thinks.

## The simple explanation

A good bug report answers: **what, where, how, and how bad**.

```text
 Title        Checkout: applying coupon SAVE10 twice doubles the discount
 ID / Build   BUG-1042  |  web 2.4.1 (staging), API 1.9.0
 Environment  Windows 11, Chrome 131; Android 14, Chrome mobile - both affected
 Preconditions Logged in as a customer with 2 items (total 1000 BDT) in the cart
 Steps        1. Open /cart
              2. Enter SAVE10 and press Apply
              3. Enter SAVE10 again and press Apply
 Expected     Second attempt shows "Coupon already applied"; total stays 900 BDT
 Actual       Total becomes 800 BDT; order can be placed at that price
 Frequency    Always (5/5)
 Severity     Major - direct revenue loss     Priority  High - live campaign this week
 Evidence     screen recording, network log (POST /api/cart/coupon returned 200 twice)
```

Key ideas:

* **Title**: area + action + condition + wrong result. It should be searchable and understandable alone.
* **Steps**: numbered, minimal, starting from a known state. Include the exact test data.
* **Expected vs actual**: the expected result comes from the requirement, not from opinion.
* **Evidence**: screenshots, screen recordings, console errors, network requests, log lines with timestamps.
* **Isolation**: before reporting, find the smallest set of steps that still fails, and check other browsers, users or
  data - "fails only for emails containing +" is far more useful than "login fails sometimes".

**Severity vs priority** are different axes:

| | Low priority | High priority |
|---|---|---|
| **High severity** | crash in a rarely used admin export | payments fail for all users |
| **Low severity** | tooltip typo on a settings page | company name misspelled on the home page |

Severity (critical / major / minor / trivial) is the technical **impact**, usually set by QA. Priority (high / medium /
low) is the business **urgency**, usually set by the product owner.

The **defect life cycle** shows where a bug is:

```text
 New -> Triaged/Open -> In Progress -> Fixed (Resolved) -> Ready for Retest -> Verified -> Closed
                 \-> Rejected / Duplicate / Won't Fix / Cannot Reproduce        |
                                                   Reopened <-------------------+ (retest fails)
```

## Real-world analogy

A bug report is like a good medical referral letter. "Patient feels bad" sends the specialist back to square one.
"Sharp pain in the lower right abdomen for 12 hours, worse when walking, fever 38.5, white cell count high, ultrasound
attached" lets the specialist act immediately. The tester is the general practitioner: observe precisely, run the basic
checks, attach the evidence, and let the specialist (developer) treat the cause.

## Code example

Teams often lint bug reports automatically before they enter triage. This checker enforces the basics and flags
common smells in the text.

```python
REQUIRED = ["title", "environment", "steps", "expected", "actual", "severity", "priority"]
VAGUE_WORDS = {"broken", "doesn't work", "not working", "bug", "issue", "asap", "sometimes"}
SEVERITIES = {"critical", "major", "minor", "trivial"}

def lint(report):
    problems = []
    for field in REQUIRED:
        if not report.get(field):
            problems.append(f"missing {field}")
    title = report.get("title", "").lower()
    if len(title) < 20 or any(word in title for word in VAGUE_WORDS):
        problems.append("title is vague - say where, what and the wrong result")
    if len(report.get("steps") or []) < 2:
        problems.append("steps should be a numbered list of actions")
    if report.get("severity") and report["severity"] not in SEVERITIES:
        problems.append(f"unknown severity {report['severity']!r}")
    if report.get("expected") and report.get("expected") == report.get("actual"):
        problems.append("expected and actual are identical - is this a bug?")
    return problems

reports = [
    {"title": "Login doesn't work", "steps": ["login"], "actual": "error", "severity": "urgent"},
    {"title": "Login: email with '+' (rina+test@example.org) returns HTTP 500",
     "environment": "staging build 3.2.0, Firefox 133",
     "steps": ["Open /login", "Enter rina+test@example.org / valid password", "Press Log in"],
     "expected": "Dashboard opens", "actual": "Error page, HTTP 500 in network tab",
     "severity": "major", "priority": "high"},
]
for r in reports:
    issues = lint(r)
    print(r["title"][:40], "->", "OK" if not issues else "; ".join(issues))
```

## Step-by-step walkthrough

1. `REQUIRED` lists the fields every report needs; empty strings count as missing because `not ""` is true.
2. Titles shorter than 20 characters or containing vague words are flagged - "doesn't work" describes a feeling, not
   a behaviour.
3. A single "step" usually means the reporter skipped the real actions.
4. Severity must come from an agreed scale; "urgent" is a priority word, not a severity.
5. Identical expected and actual results reveal a copy-paste report.
6. The first report fails several checks; the second is precise: exact data (`rina+test@...`), exact environment,
   minimal steps, observable result (`HTTP 500`), and it already hints at the cause - the `+` character.

## Common mistakes

* **One report, several bugs.** Each defect gets its own report so it can be fixed, retested and closed independently.
* **Missing data and environment.** Which account, which build, which browser, which language setting?
* **Opinions instead of observations.** "The page is slow and ugly" -> "Search results take 8-9 s with 50 products
  (measured 5 times); the requirement is under 2 s".
* **Severity inflation.** Marking everything critical makes the label meaningless.
* **No retest after the fix.** "Fixed" is a claim; "Verified" is evidence. Also check nearby features for regressions.
* **Blame.** Write about the product, not the person. Good relations with developers make everyone faster.

## Mini assignment

Find a real bug - in a public website, a mobile app or one of your own projects - and write a complete report using
the template above, including a screen recording or screenshot and the network or console evidence. Then rewrite the
title three times, each shorter and more precise. Finally, run your report through the `lint` function and fix every
problem it finds.

## Summary

* A report needs a precise title, environment, preconditions, numbered steps, test data, expected and actual results,
  and evidence.
* Isolate and minimise before reporting; note the frequency.
* Severity measures impact; priority measures urgency - they are set independently.
* Follow the defect life cycle and always verify fixes yourself.
* Facts, not feelings - and one bug per report.
