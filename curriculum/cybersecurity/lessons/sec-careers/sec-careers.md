---
id: sec-careers
title: "Security Careers: Roles, Legal Labs, Certifications and a Study Plan"
module: sec-careers
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [sec-cloud-security]
objectives:
  - Describe what SOC analysts, application security engineers, penetration testers and cloud security engineers do every day.
  - Build skills legally with your own virtual machines, local vulnerable apps and capture-the-flag events.
  - Treat certifications as optional signals and choose one only when it matches a target role.
  - Turn a weekly time budget into a realistic study plan and portfolio.
challenges: [sec-careers-ch-study-plan, sec-careers-ch-legal-practice, sec-careers-ch-match-the-role]
quiz:
  - type: choice
    question: A job advert says "monitor SIEM alerts, triage phishing reports, escalate confirmed incidents, work in shifts". Which role is it?
    options: ["Penetration tester", "SOC analyst (tier 1)", "Cloud architect", "Compliance auditor"]
    answer: 1
    explanation: Alert triage, phishing reports and escalation are the core of a security operations centre analyst's day.
  - type: choice
    question: Which of these is a legal way to practise attacking a web application?
    options:
      - "Running a deliberately vulnerable app such as OWASP Juice Shop in a container on your own laptop"
      - "Testing your college's student portal, because you are a student there"
      - "Scanning a random shop website at night when traffic is low"
      - "Testing a friend's company site after they say it is fine on chat"
    answer: 0
    explanation: Practise only on systems you own or have written permission from the owner to test. A local vulnerable app is yours. Being a student, a quiet time of night or a friend's chat message are not authorisation.
  - type: choice
    question: What is the most honest way to think about certifications when starting out?
    options:
      - "They are required for every security job"
      - "They are optional signals that can help get past HR filters for some roles; skills, projects and clear write-ups matter more"
      - "The more you have, the more senior you are"
      - "They are worthless"
    answer: 1
    explanation: Some employers (and many government and bank roles) filter on certain certificates, so one well-chosen certificate can help - but it does not replace being able to do the work and show it.
  - type: output
    question: You have 320 hours of material and can study 12 hours a week. What does this print?
    code: |
      import math
      print(math.ceil(320 / 12), 320 // 12)
    answer: "27 26"
    explanation: "320 / 12 = 26.67. You need 27 weeks to finish; floor division (//) says 26 and would leave the last part unplanned."
  - type: output
    question: Skills from several job adverts are counted. What does this print?
    code: |
      from collections import Counter
      wanted = ["linux", "logs", "networking", "logs", "linux", "logs"]
      print(Counter(wanted).most_common(2))
    answer: "[('logs', 3), ('linux', 2)]"
    explanation: most_common(2) returns the two most frequent items with their counts. Skills that keep appearing are the ones to learn first.
  - type: choice
    question: You solved a challenge in a CTF that is still running, and the rules say no write-ups until it ends. What do you do for your portfolio?
    options:
      - "Publish it now, because early write-ups get more readers"
      - "Keep private notes and publish after the event has ended"
      - "Publish it under another name"
      - "Send it only to other teams"
    answer: 1
    explanation: Following rules of engagement is part of the job. A write-up that breaks them tells an employer the wrong thing about you.
  - type: choice
    question: You are a developer who likes reading code and wants to move into security. Which first target role builds most directly on what you already do?
    options:
      - "Application security engineer"
      - "Data centre electrician"
      - "Digital marketing specialist"
      - "None - developers have to start again from zero"
    answer: 0
    explanation: AppSec work is reviewing code and designs and helping developers fix them, so programming experience counts from the first day.
exercise:
  prompt: >
    The Cyber Security track is about 320 hours. The program should print how many whole weeks are needed at 12 and
    at 6 hours per week - a partly used week still counts as a week. Fix the calculation.
  language: python
  starter: |
    TOTAL_HOURS = 320
    for per_week in (12, 6):
        weeks = TOTAL_HOURS // per_week
        print(f"{per_week} h/week -> {weeks} weeks")
  expectedOutput: |
    12 h/week -> 27 weeks
    6 h/week -> 54 weeks
  hint: "Floor division rounds down. Use math.ceil(TOTAL_HOURS / per_week), or the integer trick -(-a // b)."
  solution: |
    import math

    TOTAL_HOURS = 320
    for per_week in (12, 6):
        weeks = math.ceil(TOTAL_HOURS / per_week)
        print(f"{per_week} h/week -> {weeks} weeks")
---

## Why it matters

"Cyber security" is not one job. It is a family of jobs that need different skills, different personalities and
different daily routines. People who try to learn "all of hacking" at once usually burn out, while people who pick a
target role, build the matching skills in a legal lab and show them in a portfolio get hired. Banks, telecoms,
mobile financial services, software exporters and government bodies in Bangladesh, and remote employers abroad, all
hire security people - but they hire for specific roles. This lesson maps the main ones and helps you plan.

## The simple explanation

Four common entry and mid-level roles:

| Role | What the day looks like | Core skills |
|---|---|---|
| **SOC analyst** | Watch alerts in a SIEM, triage phishing reports, decide "real or false positive", escalate incidents, often in shifts | logs, networking, Windows/Linux basics, calm structured thinking, clear notes |
| **Application security (AppSec) engineer** | Review code and designs, run code scanners, threat-model new features, teach developers, fix or guide fixes | programming, web security, OWASP risks, threat modelling, diplomacy |
| **Penetration tester** | Authorised, scoped tests of apps, networks or cloud; then a report with findings, risk and fixes | networking, web, Linux, scripting, methodology, report writing |
| **Cloud security engineer** | Review IAM permissions and configurations, secure pipelines, set guardrails, respond to cloud alerts | one cloud platform deeply, IAM, infrastructure as code, automation |

Other paths include incident response and digital forensics, threat intelligence, governance/risk/compliance (GRC),
and security engineering (building internal tools). A developer who writes secure code is also doing security work -
and is the most natural route into AppSec.

**Legal practice labs.** Everything you practise must be on systems you own or have written permission to test.
Unauthorised access is a crime in Bangladesh (under the cyber law in force, the Cyber Security Act 2026 - check
the current text) and in most countries. Good, legal options:

* **Your own virtual machines** (VirtualBox, VMware, Hyper-V, WSL) on a host-only network, so lab traffic cannot reach
  anyone else.
* **Deliberately vulnerable apps run locally**, such as OWASP Juice Shop or DVWA in a container on your machine.
* **Capture-the-flag (CTF) events** and training platforms that provide their own targets and say in their rules what
  you may attack - read those rules and stay inside them.
* **Bug bounty programmes**, later, and only inside each programme's published scope.

```text
   +-------------------- your laptop --------------------+
   |   host-only network (no route to the internet)      |
   |   +-------------+            +------------------+   |
   |   | attacker VM | ---------> | vulnerable VM    |   |
   |   | (tools)     |            | (Juice Shop/DVWA)|   |
   |   +-------------+            +------------------+   |
   +------------------------------------------------------+
```

**Certifications** are optional signals, not entry tickets. Some employers and HR filters look for them: entry-level
general ones (for example CompTIA Security+ or ISC2's Certified in Cybersecurity), hands-on offensive ones (for example
OffSec's OSCP) and cloud-provider security certificates. Choose one only when it matches the role you are applying for,
check the current syllabus and price on the official site, and never let studying for a multiple-choice exam replace
building things.

**A portfolio** proves skill better than any certificate: a public repository with a tool you wrote (for example the
log analyser from this track), write-ups of CTF challenges you solved (after the event ends, if the rules require it),
and a before/after security review of an app you built.

## Real-world analogy

Security careers are like careers in medicine. A general practitioner, an emergency doctor, a surgeon and a public
health officer all "do medicine", but their days are very different. Students practise on models and supervised
cases, never on strangers in the street - your lab is the model. Certificates are like extra short courses: useful on
a CV, but no hospital hires a surgeon because of a certificate alone; they want to see the work.

## Code example

A study planner for this track. It shows the week in which you finish each stage for a given weekly time budget:

```python
import math

STAGES = [
    ("Security Foundations", 60),
    ("Cryptography and Identity", 60),
    ("Web Application Security", 80),
    ("Defence, Detection and Response", 70),
    ("Professional Security Practice", 50),
]

def plan(hours_per_week):
    total = 0
    week = 0
    for name, hours in STAGES:
        total += hours
        week = math.ceil(total / hours_per_week)
        print(f"  week {week:>3}: finish {name}")
    return week

for weekly in (10, 6):
    print(f"{weekly} hours per week:")
    print(f"  done in {plan(weekly)} weeks")
```

## Step-by-step walkthrough

1. `STAGES` lists the five stages of this track with honest hour estimates that add up to the track's 320 hours.
2. `plan` keeps a running `total` of hours. After each stage it works out the week in which that total is reached.
3. `math.ceil` rounds up: if a stage ends 2 hours into a week, that week is still needed. Rounding down would make the
   plan look shorter than it is - a common reason plans fail.
4. At 10 hours a week the track takes 32 weeks; at 6 hours a week it takes 54 weeks - about a year. Both are fine. A
   plan you keep beats an ambitious plan you abandon in week three.
5. Extend it: add a weekly "portfolio hour", a review week after every stage, and two weeks for an interview-prep
   sprint at the end.

## Another worked example

The planner answers "how long?". This one answers "what should I learn first?". Take the skills asked for in a few
job adverts for your target role, count them and remove what you can already show. The adverts here are invented.

```python
from collections import Counter

ADVERTS = [
    {"linux", "networking", "logs", "siem"},
    {"logs", "siem", "english report writing", "windows"},
    {"networking", "logs", "linux", "english report writing"},
]
I_CAN_SHOW = {"networking", "python"}

demand = Counter(skill for advert in ADVERTS for skill in advert)
gaps = [(skill, count) for skill, count in demand.items() if skill not in I_CAN_SHOW]
gaps.sort(key=lambda item: (-item[1], item[0]))

for skill, count in gaps:
    note = "learn first" if count >= 2 else "later"
    print(f"{skill:<23} {count} of {len(ADVERTS)}  {note}")

print("not asked for here:", sorted(I_CAN_SHOW - set(demand)))
```

What is new here:

* Each advert is a **set**, so a skill that one advert repeats still counts once for it.
* The sort key `(-count, skill)` puts the most wanted skill first and settles ties alphabetically.
* `logs` comes first with `3 of 3`. `english report writing`, `linux` and `siem` follow with `2 of 3` and are also
  marked `learn first`, while `windows` can wait.
* The last line is `not asked for here: ['python']`. That does not make Python useless, but it is not what will get
  this particular interview.
* "Can show" is the honest test: something you read about is not yet a skill that a portfolio proves.

## Common mistakes

* **Tool-collecting instead of learning fundamentals.** Knowing fifty tool names is worth less than understanding
  networking, Linux, HTTP and one programming language well.
* **Practising on real systems without permission.** It can end a career before it starts - and it is illegal.
* **Certificate stacking.** Five entry-level certificates and no projects is a weaker CV than one certificate and a
  strong portfolio.
* **Ignoring writing.** Every security role writes: tickets, incident notes, reports. Clear English is a core skill.
* **Hiding your developer background.** Being able to read and write code is a big advantage in AppSec and cloud
  security.

## Try it yourself

Three short drills. Write your answers down before you check them.

1. **Weeks needed.** A plan has 150 hours and you can study 8 hours a week. Print the number of whole weeks.
   *Expected:* `19`.
2. **Name the role.** "Review pull requests for security bugs, threat-model new features and coach developers."
   *Expected:* application security (AppSec) engineer.
3. **Legal or not?** Juice Shop in a container on your laptop; port-scanning your employer's server without written
   permission; testing a random website that looks weak. *Expected:* legal, not legal, not legal.

Look at your plan again every month and change the dates when your real hours change.

## Mini assignment

Pick one target role. Write down: three job adverts for it (local or remote) and the skills they have in common, the
gaps between those skills and yours, the lab you will build on your own machine, and one portfolio project. Then use
the planner above (or the challenge) with your real weekly hours to set dates, and put the plan somewhere you will see
it every week.

## Summary

* Security has many roles; SOC analyst, AppSec engineer, penetration tester and cloud security engineer are common
  starting points with different daily work.
* Practise only on your own systems, local vulnerable apps, CTFs and in-scope bug bounties.
* Certifications are optional signals - pick one that matches a target role; projects and write-ups matter more.
* A realistic, rounded-up weekly plan and a public portfolio turn study time into a job.
