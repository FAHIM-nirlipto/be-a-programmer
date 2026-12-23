---
id: sec-incident-response
title: "Incident Response: Triage, Containment and Learning"
module: sec-incident-response
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [sec-network-defense]
objectives:
  - Describe the incident response lifecycle and how NIST SP 800-61 Rev. 3 ties it to the CSF 2.0 functions.
  - Triage an alert into a severity level using impact, data sensitivity, spread and confidence.
  - Tell containment, eradication and recovery apart and choose the right first action.
  - Build a UTC timeline from mixed-format events and compute time to detect and time to contain.
  - Run a blameless post-incident review that produces concrete improvements.
challenges: [sec-incident-response-ch-timeline, sec-incident-response-ch-triage]
quiz:
  - type: choice
    question: "A laptop is confirmed infected and is talking to an unknown server. What is the right FIRST action?"
    options:
      - "Reinstall the operating system immediately"
      - "Contain it: isolate the laptop from the network (keep it powered on) so evidence and memory are preserved"
      - "Write the post-incident report"
      - "Email all staff with the details of the attack"
    answer: 1
    explanation: Containment stops the damage from growing. Reimaging is eradication/recovery and comes later - doing it first destroys the evidence you need to find out how far the attacker got.
  - type: output
    question: "What does this print?"
    code: |
      from datetime import datetime
      a = datetime.fromisoformat("2026-12-23T08:00:00+06:00")
      b = datetime.fromisoformat("2026-12-23T02:30:00+00:00")
      print(b - a)
    answer: "0:30:00"
    explanation: 08:00 at UTC+6 is 02:00 UTC, so b is 30 minutes later. Aware datetimes subtract correctly across offsets.
  - type: choice
    question: What makes a post-incident review "blameless"?
    options:
      - "Nobody is allowed to say what went wrong"
      - "It looks for the conditions that allowed the mistake (missing checks, unclear runbooks) instead of punishing the person who made it"
      - "Only managers attend"
      - "The review is skipped when nobody is to blame"
    answer: 1
    explanation: People hide facts when they fear punishment. A blameless review asks how the system let a normal human error turn into an incident, and fixes that.
  - type: choice
    question: "In NIST SP 800-61 Rev. 3, which CSF 2.0 functions cover the activities that happen BEFORE an incident (preparation)?"
    options:
      - "Detect and Respond"
      - "Govern, Identify and Protect"
      - "Recover only"
      - "None - Rev. 3 removed preparation"
    answer: 1
    explanation: Rev. 3 maps preparation to Govern, Identify and Protect; the incident itself to Detect, Respond and Recover; and lessons learned feed back into Identify (improvement).
  - type: output
    question: Which incident goes first in the sorted triage queue?
    code: |
      queue = [("INC-4", 3), ("INC-2", 1), ("INC-9", 2), ("INC-1", 1)]
      queue.sort(key=lambda item: item[1])
      print(queue[0][0])
    answer: "INC-2"
    explanation: Python's sort is stable, so among the two SEV1 incidents the one that came first in the list (INC-2) stays first.
exercise:
  prompt: >
    The script below reports how long each incident took to contain, but INC-102 shows a negative number. The
    detection time was recorded in Dhaka time (+06:00). Fix `minutes_between` so it respects the UTC offsets, then
    print the mean time to contain with one decimal.
  language: python
  starter: |
    from datetime import datetime

    incidents = [
        ("INC-101", "2026-12-01T10:00:00+00:00", "2026-12-01T10:45:00+00:00"),
        ("INC-102", "2026-12-05T14:00:00+06:00", "2026-12-05T08:30:00+00:00"),
        ("INC-103", "2026-12-09T23:50:00+00:00", "2026-12-10T01:20:00+00:00"),
    ]

    def minutes_between(start, end):
        a = datetime.fromisoformat(start[:19])   # drops the offset!
        b = datetime.fromisoformat(end[:19])
        return int((b - a).total_seconds() // 60)

    total = 0
    for inc_id, detected, contained in incidents:
        m = minutes_between(detected, contained)
        total += m
        print(f"{inc_id} contained in {m} min")
    print(f"mean time to contain: {total / len(incidents):.1f} min")
  expectedOutput: |
    INC-101 contained in 45 min
    INC-102 contained in 30 min
    INC-103 contained in 90 min
    mean time to contain: 55.0 min
  hint: "Do not cut the string. datetime.fromisoformat() understands '+06:00' and returns an aware datetime; subtracting two aware datetimes gives the real difference."
  solution: |
    from datetime import datetime

    incidents = [
        ("INC-101", "2026-12-01T10:00:00+00:00", "2026-12-01T10:45:00+00:00"),
        ("INC-102", "2026-12-05T14:00:00+06:00", "2026-12-05T08:30:00+00:00"),
        ("INC-103", "2026-12-09T23:50:00+00:00", "2026-12-10T01:20:00+00:00"),
    ]

    def minutes_between(start, end):
        a = datetime.fromisoformat(start)
        b = datetime.fromisoformat(end)
        return int((b - a).total_seconds() // 60)

    total = 0
    for inc_id, detected, contained in incidents:
        m = minutes_between(detected, contained)
        total += m
        print(f"{inc_id} contained in {m} min")
    print(f"mean time to contain: {total / len(incidents):.1f} min")
---

## Why it matters

Sooner or later every organisation has an incident: a phished password, a ransomware infection, a leaked API key
in a public repository, a misconfigured storage bucket. The difference between a bad day and a catastrophe is
almost never the attack itself - it is whether the team **knew what to do**. Teams without a plan argue in chat,
reinstall the infected server before anyone looks at it (destroying the evidence), forget to tell legal, and repeat
the same incident three months later.

Incident response (IR) is the discipline of handling these events in a calm, repeatable way: detect, decide how
serious it is, stop the damage, remove the cause, restore service, and learn. It is also one of the most common
entry-level security jobs - SOC analysts triage alerts every day.

## The simple explanation

An **event** is anything observable (a login, a blocked packet). An **incident** is an event that actually harms -
or threatens - confidentiality, integrity or availability, or breaks a security policy. Most alerts turn out *not*
to be incidents; deciding that quickly is part of the job.

The classic lifecycle (from NIST SP 800-61 Rev. 2, still taught everywhere) has four phases. **NIST SP 800-61
Rev. 3** (2025) keeps the same activities but organises them around the six **CSF 2.0 functions**, making incident
response part of everyday risk management instead of a separate plan on a shelf:

```text
   BEFORE                         DURING                            AFTER
 +--------------------+   +-------------------------------+   +-------------------+
 | Preparation        |   | Detection & analysis          |   | Post-incident     |
 | (CSF: GOVERN,      |-->| (CSF: DETECT)                 |-->| activity          |
 |  IDENTIFY, PROTECT)|   | Containment, eradication,     |   | (CSF: IDENTIFY -  |
 |  plans, roles,     |   |  recovery (CSF: RESPOND,      |   |  improvement)     |
 |  logging, backups  |   |  RECOVER)                     |   |  lessons learned  |
 +--------------------+   +-------------------------------+   +-------------------+
          ^                                                             |
          +------------------- improvements feed back ------------------+
```

**Triage** decides severity. Typical questions: How critical is the affected asset? Is sensitive (personal,
financial) data involved? Is it spreading? Is it confirmed or just suspected? The answer sets the response speed:
a SEV1 pages the on-call team at 3 a.m.; a SEV4 waits for Monday.

Then three different actions that beginners often mix up:

* **Containment** - stop the bleeding *now*: isolate a host, disable an account, block an IP, revoke a token.
* **Eradication** - remove the cause: delete the malware, close the vulnerability, remove the attacker's accounts.
* **Recovery** - return to normal safely: restore from clean backups, monitor closely for the attacker's return.

**Communication** runs through all of it: one incident lead who decides, a written action log with timestamps, an
out-of-band channel if the normal chat or email may be compromised, need-to-know sharing, and early involvement of
legal/management because laws and contracts may require notifying regulators or customers within fixed deadlines.

## Real-world analogy

A kitchen fire in a restaurant. **Preparation** is the extinguisher on the wall and staff who trained with it.
**Detection** is the smoke alarm. **Containment** is closing the door and shutting off the gas - not repainting the
wall while it still burns. **Eradication** is making sure the fire is completely out and finding the faulty fryer.
**Recovery** is cleaning up and reopening, carefully. The **post-incident review** asks "why was the fryer not
serviced, and why did the alarm take five minutes?" - not "whose fault was it?", because a cook who fears being
fired will not tell you the oil was already smoking yesterday.

## Code example

The first thing an investigator builds is a **timeline**. Each system logs in its own format and time zone, so
everything is converted to UTC, sorted, and then the key metrics fall out.

```python
from datetime import datetime, timezone

# Evidence gathered from four systems, each with its own clock format
events = [
    ("2026-12-23T08:41:00+06:00", "EDR",          "alert: powershell spawned by invoice.exe on HR-07", "detect"),
    ("2026-12-23T02:05:00Z",      "mail gateway", "phishing email delivered to hr mailbox",          "start"),
    ("2026-12-23T09:10:00+06:00", "SOC",          "HR-07 isolated from the network",                 "contain"),
    ("2026-12-23T02:31:00Z",      "web proxy",    "HR-07 downloaded invoice.zip",                    ""),
    ("2026-12-23T03:40:00+00:00", "IT",           "HR-07 reimaged, hr password reset, MFA enforced",  "recover"),
]

timeline = sorted(
    (datetime.fromisoformat(ts).astimezone(timezone.utc), source, text, tag)
    for ts, source, text, tag in events
)

for when, source, text, tag in timeline:
    print(f"{when:%Y-%m-%d %H:%M}Z  {source:<12}  {text}")

first = {tag: when for when, _, _, tag in reversed(timeline) if tag}   # earliest time per tag
print("time to detect :", first["detect"] - first["start"])
print("time to contain:", first["contain"] - first["detect"])
print("time to recover:", first["recover"] - first["start"])
```

Output:

```text
2026-12-23 02:05Z  mail gateway  phishing email delivered to hr mailbox
2026-12-23 02:31Z  web proxy     HR-07 downloaded invoice.zip
2026-12-23 02:41Z  EDR           alert: powershell spawned by invoice.exe on HR-07
2026-12-23 03:10Z  SOC           HR-07 isolated from the network
2026-12-23 03:40Z  IT            HR-07 reimaged, hr password reset, MFA enforced
time to detect : 0:36:00
time to contain: 0:29:00
time to recover: 1:35:00
```

## Step-by-step walkthrough

1. The raw events are deliberately out of order and use three offset styles: `Z`, `+00:00` and Dhaka's `+06:00`.
   In input order, the EDR alert (08:41) seems to come *six hours after* the phishing email - which is false.
2. `datetime.fromisoformat` (Python 3.11+ accepts the `Z` suffix) creates **aware** datetimes, and
   `.astimezone(timezone.utc)` puts them on one clock. Sorting tuples sorts by the first element - the time.
3. The sorted story is now readable: mail delivered, file downloaded 26 minutes later, alert 10 minutes after that.
4. `reversed(...)` plus a dict comprehension keeps the **earliest** time for each tag (later writes overwrite
   earlier ones, and we iterate newest-first).
5. Subtracting aware datetimes gives `timedelta` values: time to detect 36 minutes, time to contain 29 minutes.
   Teams track these (often as mean time to detect / respond, MTTD / MTTR) to see whether they are improving.

## Common mistakes

* **Destroying evidence first.** Rebooting or reimaging before collecting memory, logs and disk images.
* **Tipping off the attacker** by discussing the incident on a mail system they control.
* **Containing too little** - disabling one account while the attacker has three others and a stolen API key.
* **No single lead.** Five people making decisions means nobody is.
* **Mixing time zones** in the timeline, which reverses cause and effect.
* **Skipping the review** once service is restored; the same weakness then causes the next incident.
* **Blame.** Punishing the employee who clicked the link guarantees that the next one will not report it.

## Mini assignment

Write a one-page runbook for "an employee reports they typed their password into a fake login page". List: who is
informed, the triage questions, the containment steps (reset password, revoke sessions and tokens, check MFA and
mail-forwarding rules), what logs to pull for the timeline, when the incident is closed, and three questions for the
blameless review. Practise it as a tabletop exercise with a friend playing the employee.

## Summary

* IR turns chaos into a repeatable process: prepare, detect and analyse, contain, eradicate, recover, learn.
* NIST SP 800-61 Rev. 3 (2025) maps these activities onto the CSF 2.0 functions (Govern, Identify, Protect,
  Detect, Respond, Recover).
* Triage by asset criticality, data sensitivity, spread and confidence; severity sets the response speed.
* Contain first and preserve evidence; eradicate and recover after you understand the scope.
* Build timelines in UTC, measure time to detect/contain, and run blameless reviews that fix systems, not people.
