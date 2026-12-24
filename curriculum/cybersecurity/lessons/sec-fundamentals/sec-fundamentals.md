---
id: sec-fundamentals
title: "Security Fundamentals: CIA, Risk and Defence in Depth"
module: sec-fundamentals
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: []
objectives:
  - Explain confidentiality, integrity and availability with everyday examples.
  - Tell the difference between an asset, a threat, a vulnerability and a risk.
  - Score a risk as likelihood x impact and place it on a risk matrix.
  - Explain why defence in depth beats one "perfect" control.
challenges: [sec-fundamentals-ch-risk-matrix, sec-fundamentals-ch-cia-incidents]
quiz:
  - type: choice
    question: "An attacker changes the marks in a school database from 45 to 85, but nobody else can read the data and the site stays online. Which property was broken?"
    options: ["Confidentiality", "Integrity", "Availability", "None - nothing was stolen"]
    answer: 1
    explanation: Integrity means data is accurate and only changed by authorised people. Changing marks breaks integrity even if no data leaks and the system stays up.
  - type: choice
    question: Which sentence describes a VULNERABILITY (not a threat or a risk)?
    options:
      - "A criminal group that steals customer data"
      - "The admin panel accepts the default password admin/admin"
      - "There is a high chance of losing customer data this year, which would cost a lot"
      - "The customer database"
    answer: 1
    explanation: A vulnerability is a weakness. The criminal group is a threat, the customer database is an asset, and the third option is a risk statement (likelihood plus impact).
  - type: output
    question: What does this print?
    code: |
      likelihood, impact = 4, 3
      score = likelihood * impact
      print(score, "HIGH" if score >= 10 else "MEDIUM" if score >= 5 else "LOW")
    answer: "12 HIGH"
    explanation: 4 x 3 = 12, and 12 is at least 10, so the first branch of the conditional expression wins.
  - type: output
    question: Three independent controls each stop an attacker half the time. What does this print?
    code: |
      chance = 1.0
      for stop in [0.5, 0.5, 0.5]:
          chance *= 1 - stop
      print(f"{chance:.3f}")
    answer: "0.125"
    explanation: The attacker must get past every layer, so the chances multiply - 0.5 x 0.5 x 0.5 = 0.125, which is 12.5%.
  - type: choice
    question: Why is "we have a firewall, so we are secure" a weak argument?
    options:
      - "Firewalls never work"
      - "One control can be misconfigured, bypassed or irrelevant to the attack; independent layers are needed so one failure does not mean total failure"
      - "Firewalls are illegal in some countries"
      - "Firewalls only protect availability"
    answer: 1
    explanation: Defence in depth assumes every control will fail sometimes. Phishing, stolen passwords and buggy code all go straight through a firewall.
  - type: output
    question: A control lowers the likelihood of a risk but not its impact. What does this print?
    code: |
      likelihood, impact = 4, 5
      before = likelihood * impact
      likelihood = 1
      after = likelihood * impact
      print(before, after, before - after)
    answer: "20 5 15"
    explanation: The risk starts at 4 x 5 = 20. With likelihood 1 it is 1 x 5 = 5, so the control removed 15 points and 5 points of residual risk remain.
  - type: choice
    question: A school takes a backup every night and keeps it on another disk. Which kind of control is this, and which property does it mainly help?
    options:
      - "Preventive control, confidentiality"
      - "Corrective control, availability (and integrity)"
      - "Detective control, confidentiality"
      - "It is not a control, it is an asset only"
    answer: 1
    explanation: A backup does not stop the incident and does not announce it. It lets you recover the data afterwards, so it is corrective and brings back access and a correct copy.
exercise:
  prompt: >
    Each security layer below stops an attacker with the given probability (assume the layers are independent).
    The program should print the chance that an attacker gets past only the first layer, and then the chance that
    they get past ALL layers. Fix the second calculation so the program prints the expected output.
  language: python
  starter: |
    layers = {"password policy": 0.5, "multi-factor login": 0.6, "alerting on odd logins": 0.7}
    stops = list(layers.values())

    one = 1 - stops[0]
    print(f"one layer: {one * 100:.1f}%")

    every = 1 - stops[0]   # TODO: the attacker must get past every layer
    print(f"all layers: {every * 100:.1f}%")
  expectedOutput: |
    one layer: 50.0%
    all layers: 6.0%
  hint: "Start with 1.0 and multiply by (1 - stop) for every value in stops."
  solution: |
    layers = {"password policy": 0.5, "multi-factor login": 0.6, "alerting on odd logins": 0.7}
    stops = list(layers.values())

    one = 1 - stops[0]
    print(f"one layer: {one * 100:.1f}%")

    every = 1.0
    for stop in stops:
        every *= 1 - stop
    print(f"all layers: {every * 100:.1f}%")
---

## Why it matters

Every security job - SOC analyst, application security engineer, penetration tester, cloud engineer - uses the same
small vocabulary: assets, threats, vulnerabilities, risk, controls. When a manager asks "how bad is this bug?" or
"should we fix this before the release?", you cannot answer with "it is scary". You answer with **what** is at risk,
**how likely** it is to go wrong and **how much damage** it would do. This lesson gives you that vocabulary and a
simple, honest way to compare risks so that limited time and money go to the problems that matter most.

Security is not about making a system impossible to attack - nothing is. It is about making attacks hard, noticed and
limited in damage.

## The simple explanation

Security protects three properties of information, known as the **CIA triad**:

| Property | Plain meaning | Broken when... |
|---|---|---|
| **Confidentiality** | Only the right people can read it | exam questions leak a day early |
| **Integrity** | It is correct and only changed by the right people | someone edits a bank transfer amount |
| **Availability** | It is there when people need it | the results website is down on results day |

Four more words you will use every day:

* **Asset** - something of value: a database of student records, a payment API, a laptop, a reputation.
* **Threat** - something or someone that could cause harm: a criminal, a careless insider, a flood, a power cut.
* **Vulnerability** - a weakness a threat can use: a default password, an unpatched server, no backups.
* **Risk** - the chance that a threat uses a vulnerability, combined with the damage it would cause.

A common, simple way to compare risks is a **risk matrix**. Rate likelihood and impact from 1 (very low) to 5 (very
high) and multiply them:

```text
            IMPACT ->   1      2      3      4      5
 LIKELIHOOD  5        5 M   10 H   15 H   20 C   25 C
     |       4        4 L    8 M   12 H   16 H   20 C
     v       3        3 L    6 M    9 M   12 H   15 H
             2        2 L    4 L    6 M    8 M   10 H
             1        1 L    2 L    3 L    4 L    5 M

 L = LOW (1-4)   M = MEDIUM (5-9)   H = HIGH (10-16)   C = CRITICAL (17-25)
```

The bands are a team choice, not a law of nature - what matters is that everyone scores the same way. Once a risk is
scored, you **treat** it: reduce it with a control (patch, MFA, backups), transfer it (insurance, a vendor), avoid it
(stop doing the risky thing) or accept it consciously and write that decision down.

**Controls** come in three flavours: *preventive* (stop it happening - a lock, input validation), *detective* (notice
it - logs and alerts) and *corrective* (recover - backups, incident response). **Defence in depth** means stacking
independent controls so that one failure is not a disaster.

```text
 attacker -> [ strong passwords ] -> [ MFA ] -> [ least privilege ] -> [ alerting ] -> [ backups ] -> asset
               fails sometimes       fails       limits damage          notices it      recovers it
```

## Real-world analogy

Think of a bank branch. The cash is the **asset**. Robbers are a **threat**. A back door with a broken lock is a
**vulnerability**. The **risk** is "how likely is a robbery through that door, and how much would we lose?". The bank
does not rely on one perfect lock: it has a guard, cameras, a time-locked safe, alarm buttons and insurance. Any single
control can fail; together they make a successful, unnoticed, high-damage robbery very unlikely. That is defence in
depth.

## Code example

A tiny risk register for a school's IT system, scored and sorted so the worst risk comes first:

```python
RISKS = [
    ("Laptop with student records stolen", 3, 5),
    ("Website defaced", 2, 3),
    ("Admin password reused on a forum", 4, 5),
    ("Printer jams during exams", 4, 1),
]

def level(score):
    if score >= 17:
        return "CRITICAL"
    if score >= 10:
        return "HIGH"
    if score >= 5:
        return "MEDIUM"
    return "LOW"

for name, likelihood, impact in sorted(RISKS, key=lambda r: r[1] * r[2], reverse=True):
    score = likelihood * impact
    print(f"{score:>2} {level(score):<8} {name}")
```

Output:

```text
20 CRITICAL Admin password reused on a forum
15 HIGH     Laptop with student records stolen
 6 MEDIUM   Website defaced
 4 LOW      Printer jams during exams
```

## Step-by-step walkthrough

1. Each risk is a tuple of a description, a likelihood (1-5) and an impact (1-5). In a real team this lives in a
   spreadsheet or ticket system called a **risk register**, with an owner and a review date for every row.
2. `level` turns a number into a band. The checks go from the highest band down, so each score lands in exactly one
   band.
3. `sorted(..., key=lambda r: r[1] * r[2], reverse=True)` orders the register by score, worst first - the order in
   which the team should spend its effort.
4. The reused admin password wins: password reuse is common (likelihood 4) and admin access means total compromise
   (impact 5). The fix is cheap - a unique password plus MFA - which makes it an easy first action.
5. The stolen laptop is HIGH because of impact. Full-disk encryption does not change the likelihood of theft, but it
   cuts the impact on confidentiality dramatically. Controls can lower either factor.
6. The printer jam is an availability problem, but a low one. Not every CIA issue is a security emergency.

## Another worked example

The first register told the team which risk is the worst. The next question a manager asks is "what should we buy
first?". Here we re-score each risk **after** a proposed control and compare how many points each control removes for
the money it costs.

```python
def score(likelihood, impact):
    return likelihood * impact

# name, risk today (L, I), risk after the control (L, I), cost in taka
CONTROLS = [
    ("MFA on the admin account", (4, 5), (1, 5), 2000),
    ("Encrypt the office laptop", (3, 5), (3, 2), 1000),
    ("New printer", (4, 1), (1, 1), 15000),
]

ranked = []
for name, before, after, cost in CONTROLS:
    removed = score(*before) - score(*after)
    per_thousand = removed / (cost / 1000)
    ranked.append((per_thousand, name, score(*before), score(*after)))

for per_thousand, name, old, new in sorted(ranked, reverse=True):
    print(f"{name}: {old} -> {new} ({per_thousand:.1f} points per 1000 taka)")
```

What is new here:

* The score that is left after a control is called **residual risk**. It is rarely zero.
* MFA lowers the **likelihood** (4 to 1) but leaves the impact at 5. Encryption lowers the **impact** (5 to 2) but
  leaves the likelihood at 3.
* Dividing the points removed by the cost ranks controls by value, not only by the size of the risk.
* The output is three lines in order of value: `Encrypt the office laptop: 15 -> 6 (9.0 points per 1000 taka)`,
  `MFA on the admin account: 20 -> 5 (7.5 points per 1000 taka)` and `New printer: 4 -> 1 (0.2 points per 1000 taka)`.

## Common mistakes

* **Mixing up the words.** "SQL injection" is a vulnerability class; "an attacker reading every customer record" is
  the impact; "a criminal group" is a threat. Precise words lead to precise fixes.
* **Only thinking about confidentiality.** Ransomware is mostly an availability attack; a tampered price list is an
  integrity attack.
* **Scoring without evidence.** Likelihood should come from facts (is the service on the internet? is the bug known?),
  not from a gut feeling on a bad day.
* **Trusting one control.** A firewall does nothing against a phished password; MFA does nothing against a SQL
  injection bug. Layer your controls.
* **Forgetting the "accept" decision.** Accepting a risk is fine - silently ignoring it is not. Write it down with a
  name and a date.

## Try it yourself

Three short drills. Write each one in the Playground, starting from the code in this lesson.

1. **One risk.** Score a risk with likelihood 2 and impact 5 and print the score with its level from `level`.
   *Expected:* `10 HIGH`.
2. **Extend the register.** Add `("Backup never tested", 3, 4)` to `RISKS` and run the program again.
   *Expected:* a new third line, `12 HIGH     Backup never tested`.
3. **Count the layers.** Every layer stops an attacker half the time. Use a `while` loop to add layers until the
   chance of getting past all of them is below 5%. Print the number of layers and the chance with one decimal.
   *Expected:* `5 layers, 3.1%`.

For every number you type, be ready to say which fact made you choose it.

## Mini assignment

Build a risk register for something you own: your laptop, your phone or a small website you made. List at least six
risks, each with the asset, the threat, the vulnerability, a likelihood and an impact from 1 to 5, the CIA property it
hurts, and one control (preventive, detective or corrective) that would lower it. Score them with the code above and
pick the top two to fix this week. Keep this exercise to your own devices and data.

## Summary

* Security protects **confidentiality**, **integrity** and **availability**.
* A **threat** uses a **vulnerability** to harm an **asset**; **risk** combines likelihood and impact.
* A risk matrix (likelihood x impact) lets a team compare and prioritise risks consistently.
* Risks are reduced, transferred, avoided or consciously accepted.
* **Defence in depth** stacks preventive, detective and corrective controls so that one failure is survivable.
