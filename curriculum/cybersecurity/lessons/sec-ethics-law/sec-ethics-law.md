---
id: sec-ethics-law
title: "Ethics, Law and Responsible Disclosure"
module: sec-ethics-law
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [sec-fundamentals]
objectives:
  - Explain why written authorisation is what separates security testing from a crime.
  - Read a scope document and decide whether a target, time and technique are allowed.
  - Describe the steps of responsible (coordinated) vulnerability disclosure.
  - Name the cyber laws that apply in Bangladesh and in other countries, and know where to check the current text.
challenges: [sec-ethics-law-ch-scope-checker, sec-ethics-law-ch-found-a-bug]
quiz:
  - type: choice
    question: "Your friend says: 'My company's website is weak, go ahead and scan it, I work there.' What should you do?"
    options:
      - "Scan it - an employee gave permission"
      - "Scan it slowly so nobody notices"
      - "Do nothing until someone with the authority to approve testing gives you written permission and a scope"
      - "Scan only the login page"
    answer: 2
    explanation: An employee usually has no authority to approve testing of company systems. Permission must come from the system owner, in writing, with a clear scope. Without it, scanning can be a crime.
  - type: choice
    question: While testing an in-scope app you notice the database server belongs to a third-party hosting company that is not mentioned in the scope. What is correct?
    options:
      - "Test it anyway - it serves the in-scope app"
      - "Stop, note it in your findings, and ask the client before touching it; they may need the third party's permission"
      - "Delete the database to prove the risk"
      - "Post about it on social media so the hoster fixes it"
    answer: 1
    explanation: Scope is about who owns the system, not what is connected. Systems owned by someone else need their own authorisation.
  - type: output
    question: What does this print?
    code: |
      in_scope = {"app.lab.test", "api.lab.test"}
      out_of_scope = {"api.lab.test"}
      host = "API.lab.test".lower()
      print(host in in_scope and host not in out_of_scope)
    answer: "False"
    explanation: After lower-casing, the host is in both sets. An explicit exclusion always wins, so the expression is False.
  - type: output
    question: A vendor promised a fix within 90 days of your report. What does this print?
    code: |
      from datetime import date, timedelta
      reported = date(2026, 1, 15)
      print(reported + timedelta(days=90))
    answer: "2026-04-15"
    explanation: "16 days remain in January, 28 in February 2026 and 31 in March (75 in total), so 15 more days lands on 15 April."
  - type: choice
    question: Which is a responsible way to report a vulnerability you found by accident on a public website?
    options:
      - "Email the details to every employee you can find"
      - "Contact the security contact (for example the address in /.well-known/security.txt) privately, with clear steps and minimal data, and agree a disclosure timeline"
      - "Ask for money before you tell them what you found"
      - "Download the whole database first as proof"
    answer: 1
    explanation: "Coordinated disclosure: private report to the right contact, only the evidence needed, no extortion, no extra data access, and a timeline agreed with the owner."
exercise:
  prompt: >
    A researcher reported a bug on 2026-03-01 and the vendor agreed to a 90-day coordinated disclosure deadline.
    Complete the program so it prints the date after which the details may be published, and how many days are left
    on 2026-04-15.
  language: python
  starter: |
    from datetime import date, timedelta

    reported = date(2026, 3, 1)
    today = date(2026, 4, 15)

    deadline = reported   # TODO: 90 days after the report
    print("reported:", reported)
    print("public after:", deadline)
    print("days left on", today, "=", 0)   # TODO: days between today and the deadline
  expectedOutput: |
    reported: 2026-03-01
    public after: 2026-05-30
    days left on 2026-04-15 = 45
  hint: "Add timedelta(days=90). Subtracting two dates gives a timedelta; use its .days attribute."
  solution: |
    from datetime import date, timedelta

    reported = date(2026, 3, 1)
    today = date(2026, 4, 15)

    deadline = reported + timedelta(days=90)
    print("reported:", reported)
    print("public after:", deadline)
    print("days left on", today, "=", (deadline - today).days)
---

## Why it matters

The skills in this track - reading traffic, finding weak passwords, spotting injection bugs - are the same skills a
criminal uses. The difference is not the tool or the technique. The difference is **permission**. A penetration tester
with a signed contract and a scope document is doing a job; the same person running the same scan against a system
they were not authorised to test may be committing a crime, can be prosecuted and can lose any chance of a career in
the field.

Every serious security employer checks how you behave, not only what you know. Knowing the rules - and following them
when nobody is watching - is part of being professional.

## The simple explanation

**Authorisation** means the owner of a system, or someone with the authority to decide for them, has given you
permission to test it. In professional work this is always **written** and signed before testing starts.

The **scope** says exactly what you may do:

* **Targets** - which hosts, applications or address ranges are in scope, and which are explicitly excluded.
* **Time window** - when testing may happen (for example, outside business hours).
* **Techniques** - what is allowed (for example, no denial-of-service, no social engineering, no physical access).
* **Data handling** - what you may look at, how you store evidence, and when you delete it.
* **Contacts** - who to call if something breaks or you find something serious.

Anything not clearly in scope is **out of scope**. When in doubt, stop and ask.

```text
          is it in the written scope?
                   |
          no ------+------ yes
          |                 |
       STOP, ask       inside the time window and allowed techniques?
                            |
                   no ------+------ yes
                   |                 |
                STOP, ask         test carefully, log what you do,
                                  touch only the data you need
```

**The law.** Most countries make unauthorised access to computers a crime - for example the Computer Fraud and Abuse
Act in the United States and the Computer Misuse Act in the United Kingdom. In Bangladesh, the Cyber Security Act 2023
was repealed and replaced by the **Cyber Security Ordinance 2025**, gazetted in May 2025; this is the cyber law in force,
and laws change, so always check the current text (and ask a lawyer for real cases) rather than relying on a summary.
The rule that keeps you safe everywhere is simple: **test only systems you own or have written permission to test**.

**Responsible (coordinated) disclosure** is what you do when you find a vulnerability:

1. Stop. Do not access more data or "prove it harder" than needed.
2. Find the right contact: a bug bounty or vulnerability disclosure programme, or the address in
   `/.well-known/security.txt` (the format is standardised in RFC 9116).
3. Report privately: what you found, where, how to reproduce it, the impact, and only the minimum evidence.
4. Agree a timeline - 90 days is a common default - for the fix and for any public write-up.
5. Never demand payment as a condition of telling them. That is extortion, not a bug report.

Bug bounty programmes usually include a "safe harbour" promise not to pursue researchers who follow their rules - but
only for the targets and techniques they list.

## Real-world analogy

A locksmith who opens your front door because you hired them and showed proof that you live there is doing a job. A
locksmith who opens a stranger's door "to show them the lock is weak" is breaking in, however good their intentions.
If the locksmith notices the neighbour's lock is broken, the right move is to tell the neighbour quietly - not to walk
in, and not to put a notice on the street.

## Code example

A scope checker for a practice lab made of your own virtual machines. Real scope documents are legal text, but turning
the key rules into code is a good habit - test tools can refuse to touch anything outside the scope.

```python
from datetime import datetime

SCOPE = {
    "owner": "Practice lab - my own virtual machines",
    "in_scope": {"app.lab.test", "api.lab.test", "db.lab.test"},
    "out_of_scope": {"db.lab.test"},
    "window_start": datetime(2026, 1, 10, 9, 0),
    "window_end": datetime(2026, 1, 10, 17, 0),
}

def may_test(host, when):
    host = host.strip().lower().rstrip(".")
    if host in SCOPE["out_of_scope"]:
        return "NO  - explicitly excluded"
    if host not in SCOPE["in_scope"]:
        return "NO  - not in the written scope"
    if not SCOPE["window_start"] <= when <= SCOPE["window_end"]:
        return "NO  - outside the agreed time window"
    return "YES - in scope and inside the window"

attempts = [
    ("api.lab.test", datetime(2026, 1, 10, 10, 30)),
    ("db.lab.test", datetime(2026, 1, 10, 11, 0)),
    ("mail.lab.test", datetime(2026, 1, 10, 11, 0)),
    ("APP.lab.test.", datetime(2026, 1, 10, 18, 5)),
]
for host, when in attempts:
    print(f"{host:<15} {when:%H:%M}  {may_test(host, when)}")
```

## Step-by-step walkthrough

1. The scope lives in one place, `SCOPE`, written before any testing - just like the signed document in a real
   engagement. The `.test` domain is reserved for testing and never points at a real company.
2. `may_test` normalises the host: trims spaces, lower-cases it (DNS names are case-insensitive) and removes a trailing
   dot (`app.lab.test.` and `app.lab.test` are the same name). Without this, `APP.lab.test.` could slip past a check.
3. Exclusions are checked **first**. The database is listed as in scope but also excluded - perhaps it holds real
   data - and the exclusion wins.
4. Anything not listed is refused. The default answer is always "no".
5. The time window is checked last. A target that is in scope at 10:30 is out of scope at 18:05.
6. The output gives a reason for each decision, which is what you would write in your testing log.

## Common mistakes

* **"It is public, so I can test it."** Being reachable on the internet is not permission.
* **Trusting verbal permission.** If it is not written down and signed by someone with authority, you do not have it.
* **Scope creep.** Following a link to a partner's system or a cloud provider's API because "it is connected".
* **Proving too much.** Downloading thousands of records to show impact when one redacted example would do.
* **Going public first.** Publishing a vulnerability before the owner could fix it puts every user at risk.
* **Assuming the law is the same everywhere.** It is not, and it changes. Check the current text for your country.

## Mini assignment

Write a one-page scope document for a lab you will build in later modules: two or three virtual machines on your own
computer. Include the owner (you), the targets, the excluded items, the allowed techniques, the forbidden techniques,
the time window, how you store evidence and an emergency contact. Then extend the code example so it also refuses any
technique not on the allowed list.

## Summary

* Written authorisation from the system owner is what makes security testing legal.
* The scope lists targets, exclusions, time windows, techniques and data rules; everything else is out of scope.
* Unauthorised access is a crime in most countries (CFAA, Computer Misuse Act; in Bangladesh, the Cyber Security
  Ordinance 2025 - check the current text).
* Responsible disclosure: stop, report privately to the right contact, give minimal evidence, agree a timeline.
* When in doubt, stop and ask.
