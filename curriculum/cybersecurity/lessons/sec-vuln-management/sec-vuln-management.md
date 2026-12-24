---
id: sec-vuln-management
title: "Vulnerability Management: Scan, Score, Prioritise, Fix, Verify"
module: sec-vuln-management
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-threat-modeling]
objectives:
  - Describe the vulnerability management lifecycle from discovery to verified closure.
  - Read a CVSS v3.1 vector string and explain what each base metric means.
  - Explain what changed in CVSS v4.0 and why a base score alone is not a priority.
  - Use EPSS, the CISA KEV catalogue and asset exposure as context to order the fix list and set SLAs.
challenges: [sec-vuln-management-ch-cvss-calculator, sec-vuln-management-ch-fix-sla]
projects: []
quiz:
  - type: choice
    question: A scanner reports 400 findings. What is the FIRST useful step before anyone starts patching?
    options:
      - "Fix them in the order the scanner printed them"
      - "Triage: remove duplicates and false positives, confirm the affected assets and attach context such as exposure and known exploitation"
      - "Mark everything below CVSS 9.0 as accepted risk"
      - "Run the scanner again until the number goes down"
    answer: 1
    explanation: Raw scanner output contains duplicates, false positives and findings on assets that no longer exist. Triage turns noise into a list of real, owned problems.
  - type: choice
    question: In the CVSS v3.1 vector AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H, what does PR:N mean?
    options:
      - "The attacker needs no privileges on the system before attacking"
      - "The vulnerability has no patch yet"
      - "The attack does not use the network"
      - "No personal records are affected"
    answer: 0
    explanation: PR is Privileges Required. N (None) means an unauthenticated attacker can attempt it, which raises the score.
  - type: output
    question: What does this print?
    code: |
      import math
      def roundup(value):
          as_int = round(value * 100000)
          if as_int % 10000 == 0:
              return as_int / 100000.0
          return (math.floor(as_int / 10000) + 1) / 10.0
      print(roundup(4.02), roundup(4.00000000001), roundup(7.0))
    answer: "4.1 4.0 7.0"
    explanation: Roundup goes UP to the next tenth (4.02 -> 4.1), but tiny floating-point noise (4.00000000001) is ignored because the value is first rounded to five decimals.
  - type: choice
    question: Finding A has CVSS 9.8 on an internal test server nobody uses. Finding B has CVSS 7.5, an EPSS of 0.91 and is listed in CISA KEV on the public login server. Which should usually be fixed first?
    options:
      - "A, because 9.8 is bigger than 7.5"
      - "B, because it is known to be exploited in the wild and sits on an internet-facing asset"
      - "Neither, both are below 10"
      - "Whichever is easier"
    answer: 1
    explanation: CVSS base measures technical severity, not risk in your environment. Known exploitation plus internet exposure makes B the more urgent problem.
  - type: choice
    question: Which statement about CVSS v4.0 is correct?
    options:
      - "It removed the Scope metric and added Attack Requirements (AT)"
      - "It is the same formula as v3.1 with new names"
      - "It only applies to cloud systems"
      - "It replaced severity with a yes/no exploit flag"
    answer: 0
    explanation: v4.0 (FIRST, 2023) drops Scope, adds AT, and splits impact into the vulnerable system and subsequent systems. Its scores come from a lookup of metric groups, not the v3.1 equation.
  - type: output
    question: What does this print?
    code: |
      before = {"VULN-1", "VULN-2", "VULN-3"}
      after = {"VULN-2", "VULN-4"}
      print(sorted(before - after), sorted(after - before))
    answer: "['VULN-1', 'VULN-3'] ['VULN-4']"
    explanation: The first difference holds findings that were reported before and are gone now. The second holds findings that are new in the later scan.
  - type: choice
    question: A finding is missing from the rescan because the server was switched off while the scanner ran. What is its status?
    options:
      - "Fixed, because the scanner no longer reports it"
      - "Not verified - the server must be scanned again while it is running"
      - "A false positive"
      - "Accepted risk"
    answer: 1
    explanation: Silence from a machine that was never checked proves nothing. Closure needs evidence that the check ran and the weakness is gone.
exercise:
  prompt: >
    Complete `rating(score)` so it returns the CVSS qualitative severity for a score: 0.0 is NONE, 0.1-3.9 LOW,
    4.0-6.9 MEDIUM, 7.0-8.9 HIGH and 9.0-10.0 CRITICAL. The program prints one line per score.
  language: python
  starter: |
    def rating(score):
        # TODO: return NONE, LOW, MEDIUM, HIGH or CRITICAL
        return "UNKNOWN"

    for score in [0.0, 3.9, 4.0, 6.9, 7.0, 8.9, 9.0, 10.0]:
        print(score, rating(score))
  expectedOutput: |
    0.0 NONE
    3.9 LOW
    4.0 MEDIUM
    6.9 MEDIUM
    7.0 HIGH
    8.9 HIGH
    9.0 CRITICAL
    10.0 CRITICAL
  hint: "Check the special case 0.0 first, then compare with < 4.0, < 7.0 and < 9.0 in that order."
  solution: |
    def rating(score):
        if score == 0.0:
            return "NONE"
        if score < 4.0:
            return "LOW"
        if score < 7.0:
            return "MEDIUM"
        if score < 9.0:
            return "HIGH"
        return "CRITICAL"

    for score in [0.0, 3.9, 4.0, 6.9, 7.0, 8.9, 9.0, 10.0]:
        print(score, rating(score))
---

## Why it matters

Every organisation runs software with known weaknesses. New vulnerabilities are published every day - tens of
thousands of CVE records a year - and no team can fix all of them at once. Attackers do not need the newest or the
cleverest bug; they need the one you forgot. Most real breaches start with a weakness that was already public and
already had a fix. **Vulnerability management** is the boring, disciplined process that closes those doors: find the
weaknesses, decide which ones matter most, fix them, and prove they are fixed. Security teams, DevOps engineers and
auditors all speak this language, and "how do you prioritise vulnerabilities?" is one of the most common interview
questions for any security role.

## The simple explanation

Vulnerability management is a loop, not a one-time scan:

```text
   +--------+    +--------+    +------------+    +-------+    +--------+
   |  SCAN  | -> | TRIAGE | -> | PRIORITISE | -> |  FIX  | -> | VERIFY |
   +--------+    +--------+    +------------+    +-------+    +--------+
       ^                                                          |
       +---------------------- next cycle ------------------------+
```

1. **Scan / discover** - know your assets first (servers, containers, laptops, libraries), then find weaknesses with
   dependency scanners, OS package audits, configuration checks and reports from people.
2. **Triage** - remove duplicates and false positives, confirm the version really is affected, and give every finding
   an **owner**.
3. **Prioritise** - decide the order and a deadline (an **SLA**, for example "critical on the internet: 7 days").
4. **Fix** - patch, upgrade, change configuration, or apply a temporary **mitigation** (disable the feature, add a
   firewall rule). Rarely, the business formally **accepts** the risk, with a name and an expiry date.
5. **Verify** - rescan or retest. A ticket is closed when the evidence says the weakness is gone, not when someone
   says "I deployed it".

**CVSS** (Common Vulnerability Scoring System, maintained by FIRST) gives each vulnerability a 0.0-10.0 severity
score. Version **4.0** (2023) is current, but **3.1** is still the version you will see most often in advisories and
scanners, so you need to read both.

A v3.1 **vector string** lists eight base metrics:

| Metric | Question it answers | Values (worse -> better) |
|---|---|---|
| AV Attack Vector | From where can it be attacked? | N network, A adjacent, L local, P physical |
| AC Attack Complexity | Are special conditions needed? | L low, H high |
| PR Privileges Required | Must the attacker already have an account? | N none, L low, H high |
| UI User Interaction | Must a victim click something? | N none, R required |
| S Scope | Can it affect components beyond the vulnerable one? | C changed, U unchanged |
| C / I / A | Impact on confidentiality, integrity, availability | H high, L low, N none |

`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` scores **9.8 (Critical)**: anyone on the internet, no login, no victim
action, full impact. Change PR to L and it drops to 8.8; change AV to L as well and it is 7.8.

**CVSS v4.0** keeps the idea but changes the details: Scope is gone, impact is split into the **vulnerable system**
(VC/VI/VA) and **subsequent systems** (SC/SI/SA), a new **Attack Requirements** (AT) metric appears, User Interaction
becomes None/Passive/Active, and scores come from a lookup table rather than the v3.1 equation. v4.0 also names what
a score includes: CVSS-B (base only), CVSS-BT (base + threat), CVSS-BE and CVSS-BTE.

A base score is **severity**, not **risk**. Add context before deciding:

* **EPSS** (Exploit Prediction Scoring System, also from FIRST) - a probability from 0 to 1 that the vulnerability
  will be exploited in the next 30 days.
* **CISA KEV** (Known Exploited Vulnerabilities catalogue) - vulnerabilities with evidence of real exploitation.
  Being in KEV is a strong "fix now" signal.
* **Your environment** - is the asset internet-facing? Does it hold personal data? Is there a compensating control?

## Real-world analogy

Think of a school building inspector. The inspection (scan) finds 60 problems. Some are the same broken lock written
down twice, and one "missing fire exit" is actually behind a curtain (triage). A wobbly handrail on the main staircase
used by 800 students every morning is more urgent than a cracked tile in a locked storeroom, even if the tile "looks
worse" (prioritise with context). The caretaker repairs things (fix), and the inspector comes back to check the work
before signing it off (verify). CVSS is the inspector's severity scale; EPSS and KEV are the reports that say "this
exact kind of handrail has already collapsed in other schools".

## Code example

This program applies the official CVSS v3.1 rounding rule and then orders findings by risk, not by score alone. The
findings are invented examples for practice.

```python
import math

def roundup(value):
    """CVSS v3.1 Roundup: the smallest one-decimal number >= value, safe against float noise."""
    as_int = round(value * 100000)
    if as_int % 10000 == 0:
        return as_int / 100000.0
    return (math.floor(as_int / 10000) + 1) / 10.0

def rating(score):
    if score == 0.0:
        return "NONE"
    if score < 4.0:
        return "LOW"
    if score < 7.0:
        return "MEDIUM"
    if score < 9.0:
        return "HIGH"
    return "CRITICAL"

# Base score of AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H, step by step
iss = 1 - (1 - 0.56) * (1 - 0.56) * (1 - 0.56)          # impact sub-score
impact = 6.42 * iss                                     # Scope Unchanged
exploitability = 8.22 * 0.85 * 0.77 * 0.85 * 0.85       # AV:N AC:L PR:N UI:N
score = roundup(min(impact + exploitability, 10))
print(f"raw={impact + exploitability:.4f} score={score} {rating(score)}")

# (id, cvss, epss, in_kev, internet_facing)
findings = [
    ("VULN-1 report generator", 9.8, 0.02, False, False),
    ("VULN-2 login page library", 7.5, 0.91, True, True),
    ("VULN-3 image upload", 6.1, 0.15, False, True),
    ("VULN-4 admin tool", 8.8, 0.01, False, False),
]

def risk_key(finding):
    _, cvss, epss, in_kev, exposed = finding
    return (not in_kev, not exposed, -epss, -cvss)     # False sorts before True

for name, cvss, epss, in_kev, exposed in sorted(findings, key=risk_key):
    flags = ("KEV " if in_kev else "") + ("internet" if exposed else "internal")
    print(f"{name:28} CVSS {cvss:>4} {rating(cvss):8} EPSS {epss:.2f}  {flags}")
```

## Step-by-step walkthrough

1. `roundup` implements the rounding function from the CVSS v3.1 specification. Plain `math.ceil(x * 10) / 10` can
   give the wrong answer when a float like `4.000000000001` hides behind `4.0`; rounding to five decimals first
   removes that noise.
2. The base score needs the **impact sub-score** `ISS = 1 - (1-C)(1-I)(1-A)` with High = 0.56. With Scope
   Unchanged, impact is `6.42 x ISS`.
3. **Exploitability** is `8.22 x AV x AC x PR x UI` using the metric weights (N = 0.85, L = 0.77, ...).
4. The score is `roundup(min(impact + exploitability, 10))`, which prints `9.8 CRITICAL`. Scope Changed uses a
   different impact formula, higher PR weights and a 1.08 multiplier - you will implement it in the challenge.
5. `risk_key` returns a tuple. Python sorts tuples element by element, so KEV findings come first, then
   internet-facing ones, then higher EPSS, then higher CVSS.
6. The output puts VULN-2 (only 7.5, but exploited and public) at the top and the 9.8 internal finding below the
   exposed upload bug. That is the whole point: **context changes the order**.

## Another worked example

The first program chose what to fix first. This one does the last step of the loop, **verify**: it compares the scan
taken before the work with the scan taken after it. It also remembers which machines the second scan really reached.

```python
before = {
    ("web-1", "VULN-2"),
    ("web-1", "VULN-3"),
    ("files-1", "VULN-1"),
    ("db-1", "VULN-4"),
}
after = {
    ("web-1", "VULN-3"),
    ("web-1", "VULN-7"),
}
scanned_after = {"web-1", "files-1"}                 # db-1 was not reachable

def status(finding):
    host, _ = finding
    if host not in scanned_after:
        return "NOT VERIFIED"
    if finding not in before:
        return "NEW"
    return "STILL OPEN" if finding in after else "FIXED"

results = {finding: status(finding) for finding in before | after}

for (host, vuln), state in sorted(results.items()):
    print(f"{host:<8} {vuln}  {state}")

fixed = sum(state == "FIXED" for state in results.values())
print(f"verified as fixed: {fixed} of {len(before)}")
```

What is new here:

* A finding is a **pair** of host and weakness. The same weakness on two servers is two pieces of work.
* `before | after` joins the two sets, so new findings are not lost.
* The check for an unscanned host comes **first**. Without it, `db-1  VULN-4` would be reported as fixed only
  because nobody looked; the program prints `NOT VERIFIED` for it.
* The other rows are `files-1  VULN-1  FIXED`, `web-1    VULN-2  FIXED`, `web-1    VULN-3  STILL OPEN` and
  `web-1    VULN-7  NEW`.
* The last line is `verified as fixed: 2 of 4`, the honest number to report.

## Common mistakes

* **Treating the CVSS base score as the priority.** It ignores exploitation, exposure and business value.
* **Mixing versions.** A v3.1 9.8 and a v4.0 9.3 are not comparable numbers; record which version you used.
* **No asset inventory.** You cannot scan or patch servers nobody knows exist.
* **Closing tickets without verification.** "Deployed" is not "fixed" until a rescan or retest confirms it.
* **Accepting risk forever.** An exception needs an owner, a reason and an expiry date.
* **Hand-rounding scores** with normal rounding: CVSS always rounds **up** to one decimal.
* **Scanning without permission.** Only scan systems you own or are authorised in writing to test.

## Try it yourself

Three short drills. Run them on your own computer and compare with the expected result.

1. **Read a vector.** Split `AV:N/AC:L/PR:L/UI:R` into a dictionary and print the values of `PR` and `UI`.
   *Expected:* `L R`.
2. **Order by probability.** Sort `[("A", 0.02), ("B", 0.91), ("C", 0.15)]` by EPSS from highest to lowest and print
   the letters. *Expected:* `B C A`.
3. **Count by severity.** Use `rating` and `Counter` on the scores `9.8, 7.5, 6.1, 8.8`. *Expected:* one
   `CRITICAL`, two `HIGH` and one `MEDIUM`.

A number on its own is not a plan, so give every finding an owner and a date.

## Mini assignment

On your own machine, create a virtual environment and install two or three old library versions in a throw-away
practice project (for example an old `requests` or `Django` release). Run `python -m pip install pip-audit` and then
`pip-audit` inside that environment. For each finding, write one line in a small table: package, advisory id, CVSS
(and version), EPSS if you can find it, whether it is in CISA KEV, your priority (P1-P4) and the fix version. Upgrade,
rerun the audit, and paste the clean "before/after" output into your notes as verification evidence.

## Summary

* Vulnerability management is a loop: scan, triage, prioritise, fix, verify - then repeat.
* CVSS gives a 0.0-10.0 severity; v4.0 is current, v3.1 is still common, and the two are not interchangeable.
* A v3.1 vector has eight base metrics: AV, AC, PR, UI, S, C, I, A; scores always round **up** to one decimal.
* Severity is not risk: EPSS, CISA KEV and asset exposure decide what gets fixed first.
* Every finding needs an owner, an SLA and verification evidence before it is closed.
