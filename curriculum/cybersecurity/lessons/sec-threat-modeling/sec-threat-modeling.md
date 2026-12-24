---
id: sec-threat-modeling
title: "Threat Modelling with Data-Flow Diagrams and STRIDE"
module: sec-threat-modeling
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [sec-forensics]
objectives:
  - Draw a data-flow diagram (DFD) with external entities, processes, data stores, data flows and trust boundaries.
  - Apply STRIDE per element to generate the right threat questions for each part of a design.
  - Map each STRIDE category to the security property it violates and to typical mitigations.
  - Prioritise threats on flows that cross trust boundaries and record decisions in a threat model.
challenges: [sec-threat-modeling-ch-stride-checks, sec-threat-modeling-ch-classify-findings]
quiz:
  - type: choice
    question: "An API trusts an X-User-Id header sent by the browser to decide who the caller is. Which STRIDE category is this?"
    options:
      - "Tampering"
      - "Spoofing"
      - "Denial of service"
      - "Repudiation"
    answer: 1
    explanation: Anyone can send any header, so any caller can claim to be any user. Pretending to be someone else is Spoofing; the fix is real authentication (a verified session or signed token).
  - type: choice
    question: Where does a trust boundary belong in a data-flow diagram?
    options:
      - "Around every function in the code"
      - "Wherever data moves between parts with different levels of trust or control - for example browser to server, or app to a third-party API"
      - "Only around the database"
      - "Trust boundaries are not drawn in DFDs"
    answer: 1
    explanation: A trust boundary marks where the assumptions change. Data crossing it must be authenticated, validated and often encrypted - that is where most threats live.
  - type: output
    question: "Using STRIDE per element (entity = S R, process = all six, flow = T I D), what does this print?"
    code: |
      APPLIES = {"entity": "SR", "process": "STRIDE", "store": "TID", "flow": "TID"}
      elements = ["entity", "process", "flow", "flow"]
      print(sum(len(APPLIES[k]) for k in elements))
    answer: "14"
    explanation: 2 + 6 + 3 + 3 = 14 threat questions to work through for this small diagram.
  - type: choice
    question: Which mitigation best addresses Repudiation?
    options:
      - "Encrypting the database"
      - "Tamper-resistant audit logs that record who did what and when, tied to authenticated identities"
      - "Rate limiting"
      - "A bigger server"
    answer: 1
    explanation: Repudiation means someone can deny an action because nothing proves it. Reliable audit trails (and signatures for high-value actions) provide that proof.
  - type: choice
    question: When is the best time to do a first threat model?
    options:
      - "After the penetration test finds problems"
      - "During design, before most code is written - and again when the design changes"
      - "Only once the system is in production"
      - "Never; scanners find design flaws automatically"
    answer: 1
    explanation: Design flaws are cheapest to fix on a whiteboard. Scanners find coding bugs, but rarely missing authorisation or a wrongly placed trust boundary.
  - type: output
    question: Each flow is written with a flag that says whether it crosses a trust boundary. What does this print?
    code: |
      flows = [("browser -> api", True), ("api -> db", False), ("api -> sms provider", True)]
      print([name for name, crosses in flows if crosses])
    answer: "['browser -> api', 'api -> sms provider']"
    explanation: The two flows that leave one area of trust for another are the ones to review first. The call to the outside SMS provider is as much a boundary as the browser.
  - type: choice
    question: The team decides to live with a low-impact threat for now. What should the threat model say?
    options:
      - "Nothing - delete the threat so the list stays short"
      - "Accepted, with the reason, the person who accepted it and when it will be looked at again"
      - "Mitigated, so the report looks complete"
      - "Only the STRIDE letter"
    answer: 1
    explanation: Accepting a risk is a real decision. Written down with an owner and a review date, it can be questioned later, when the system or the threat has changed.
exercise:
  prompt: >
    Each STRIDE category violates one security property: Spoofing - authenticity, Tampering - integrity,
    Repudiation - non-repudiation, Information disclosure - confidentiality, Denial of service - availability,
    Elevation of privilege - authorisation. The PROPERTY table below is mixed up. Fix it so the program prints the
    correct property for every finding.
  language: python
  starter: |
    PROPERTY = {
        "S": "authenticity",
        "T": "confidentiality",
        "R": "availability",
        "I": "integrity",
        "D": "non-repudiation",
        "E": "authorisation",
    }

    findings = [
        ("S", "attacker reuses a stolen session cookie"),
        ("T", "price changed in a hidden form field"),
        ("R", "admin says 'I never deleted that exam' and there is no log"),
        ("I", "error page shows the SQL query and table names"),
        ("D", "one client sends 10,000 uploads per minute"),
        ("E", "a student can call /api/admin/grades"),
    ]
    for letter, text in findings:
        print(f"{letter} violates {PROPERTY[letter]}: {text}")
  expectedOutput: |
    S violates authenticity: attacker reuses a stolen session cookie
    T violates integrity: price changed in a hidden form field
    R violates non-repudiation: admin says 'I never deleted that exam' and there is no log
    I violates confidentiality: error page shows the SQL query and table names
    D violates availability: one client sends 10,000 uploads per minute
    E violates authorisation: a student can call /api/admin/grades
  hint: "Only the T, R, I and D entries are wrong. Tampering breaks integrity, information disclosure breaks confidentiality."
  solution: |
    PROPERTY = {
        "S": "authenticity",
        "T": "integrity",
        "R": "non-repudiation",
        "I": "confidentiality",
        "D": "availability",
        "E": "authorisation",
    }

    findings = [
        ("S", "attacker reuses a stolen session cookie"),
        ("T", "price changed in a hidden form field"),
        ("R", "admin says 'I never deleted that exam' and there is no log"),
        ("I", "error page shows the SQL query and table names"),
        ("D", "one client sends 10,000 uploads per minute"),
        ("E", "a student can call /api/admin/grades"),
    ]
    for letter, text in findings:
        print(f"{letter} violates {PROPERTY[letter]}: {text}")
---

## Why it matters

Most security work you have seen so far reacts to problems: a scanner finds a CVE, a log shows a brute-force attack,
an incident needs a response. **Threat modelling** is the opposite - it finds problems *before they exist in code*.
You look at a design and ask, systematically, "what can go wrong here?"

Some of the worst bugs are not coding mistakes at all but **design flaws**: an API that trusts the client to say who
it is, an admin panel reachable from the internet, a payment flow with no record of who approved a refund. No
linter finds those. A one-hour threat-modelling session on a whiteboard can, and fixing a box on a diagram costs
almost nothing compared with re-architecting a live system. This is why "Insecure Design" is its own category in
the OWASP Top 10, and why many companies require a threat model before a new service goes live.

## The simple explanation

Threat modelling answers four questions (a framing popularised by Adam Shostack):

1. **What are we working on?** - draw it.
2. **What can go wrong?** - use STRIDE.
3. **What are we going to do about it?** - mitigate, accept, transfer or avoid each threat.
4. **Did we do a good job?** - review, test, update when the design changes.

**Step 1: a data-flow diagram (DFD)** with five kinds of shapes:

* **External entity** - a person or system outside your control (a student's browser, a payment provider).
* **Process** - code you run (the Exam API, a worker).
* **Data store** - where data rests (a database, a file bucket, a log).
* **Data flow** - data moving between the others (an HTTPS request, a SQL query).
* **Trust boundary** - a dashed line where the level of trust changes (internet to server, app to third party).

```text
                     :  trust boundary (internet | our servers)
  +-----------------+ :                         +-----------------+
  | Student browser |==:===== HTTPS =========>  |   (Exam API)    |
  |  external entity| :  answers, session cookie|     process     |
  +-----------------+ :                         +--------+--------+
                     :                                   | SQL
                     :                                   v
                     :                          ===================
                     :                            Answers DB (store)
                     :                          ===================
```

**Step 2: STRIDE** - six categories of threat, each the opposite of a security property:

| Letter | Threat | Property violated | Typical mitigation |
|---|---|---|---|
| S | Spoofing - pretending to be someone/something else | Authenticity | Strong authentication, MFA, signed tokens, TLS certificates |
| T | Tampering - changing data or code | Integrity | Validation, server-side checks, HMAC/signatures, access control |
| R | Repudiation - denying an action | Non-repudiation | Audit logs tied to identities, signatures |
| I | Information disclosure - leaking data | Confidentiality | Encryption, least privilege, generic error messages |
| D | Denial of service - making it unavailable | Availability | Rate limits, quotas, timeouts, size limits |
| E | Elevation of privilege - gaining rights | Authorisation | Server-side authorisation checks, least privilege |

**STRIDE per element** says which letters apply to which shape: external entities can be spoofed and can deny
actions (S, R); processes are exposed to all six; data stores to T, I, D (plus R when the store *is* an audit log);
data flows to T, I, D. Flows that **cross a trust boundary** get reviewed first.

## Real-world analogy

Before opening a new bank branch, the security team walks through the floor plan - not the finished building. Who
enters through which door (entities)? Where are cash and documents handled (processes)? Where is the vault (store)?
Which corridors carry cash, and which of them pass through public areas (flows across a boundary)? At each spot they
ask the same checklist: could someone impersonate staff, swap the contents, deny a withdrawal, see what they should
not, block the entrance, or get into the vault room? Moving a door on paper is free; moving it after the concrete
sets is not.

## Code example

Treat the DFD as data and let a program generate the checklist, so no element is forgotten.

```python
STRIDE = {
    "S": ("Spoofing", "Can someone pretend to be this?"),
    "T": ("Tampering", "Can someone change it without permission?"),
    "R": ("Repudiation", "Can someone deny doing it, because nothing proves it?"),
    "I": ("Information disclosure", "Can data leak to someone who should not see it?"),
    "D": ("Denial of service", "Can someone make it unavailable?"),
    "E": ("Elevation of privilege", "Can someone gain rights they should not have?"),
}
APPLIES = {                      # STRIDE-per-element
    "entity": "SR",
    "process": "STRIDE",
    "store": "TID",
    "flow": "TID",
}

# The DFD of a small online exam system, written as data
dfd = [
    ("entity", "Student browser", False),
    ("process", "Exam API", False),
    ("store", "Answers DB", False),
    ("flow", "Student browser -> Exam API", True),     # crosses the internet/server boundary
    ("flow", "Exam API -> Answers DB", False),
]

total = 0
for kind, name, crosses in dfd:
    letters = APPLIES[kind]
    total += len(letters)
    mark = "  <-- crosses trust boundary, review first" if crosses else ""
    print(f"{kind:<7} {name}: {' '.join(letters)}{mark}")

print("threats to consider:", total)
letter = "R"
print(f"{letter} = {STRIDE[letter][0]}: {STRIDE[letter][1]}")
```

Output:

```text
entity  Student browser: S R
process Exam API: S T R I D E
store   Answers DB: T I D
flow    Student browser -> Exam API: T I D  <-- crosses trust boundary, review first
flow    Exam API -> Answers DB: T I D
threats to consider: 17
R = Repudiation: Can someone deny doing it, because nothing proves it?
```

## Step-by-step walkthrough

1. `STRIDE` stores each category with a plain-language question - the question is what you actually ask in the
   meeting, element by element.
2. `APPLIES` encodes STRIDE per element. Strings work nicely here: `"TID"` is three letters, `len("TID")` is 3.
3. The DFD is a list of `(kind, name, crosses_boundary)`. Writing the diagram as data means it can live in the
   repository next to the code and be reviewed in pull requests.
4. The loop prints the letters per element and counts them: 17 questions for five elements. Some answers will be
   "already mitigated" - write that down too, with the reason.
5. The browser-to-API flow is flagged because it crosses the trust boundary: here you check TLS (I), server-side
   validation of answers and the deadline (T), and rate limiting (D) first.
6. For each real threat you then record a decision: **mitigate** (add a control), **accept** (document why),
   **transfer** (e.g. to a provider) or **avoid** (remove the feature).

## Another worked example

The program above produces questions. After the meeting, somebody has to make sure that every answer ended in a
decision. This checker reads a small **threat register** and lists the rows that are not finished.

```python
DECISIONS = {"mitigate", "accept", "transfer", "avoid"}

register = [
    {"id": "TM-1", "threat": "student changes the deadline field", "decision": "mitigate",
     "owner": "Rina", "note": "server checks its own clock"},
    {"id": "TM-2", "threat": "student denies submitting", "decision": "mitigate",
     "owner": "", "note": "audit log"},
    {"id": "TM-3", "threat": "flood of uploads", "decision": "later",
     "owner": "Tamim", "note": ""},
    {"id": "TM-4", "threat": "SMS provider sees phone numbers", "decision": "accept",
     "owner": "Nadia", "note": ""},
]

def problems(row):
    found = []
    if row["decision"] not in DECISIONS:
        found.append(f"unknown decision '{row['decision']}'")
    if not row["owner"]:
        found.append("no owner")
    if row["decision"] == "accept" and not row["note"]:
        found.append("accepted without a reason")
    return found

open_rows = 0
for row in register:
    issues = problems(row)
    if issues:
        open_rows += 1
        print(f"{row['id']} {row['threat']}: {'; '.join(issues)}")
print(f"{open_rows} of {len(register)} rows need work")
```

What is new here:

* This is question four, **"did we do a good job?"**, partly automated: the program cannot judge a mitigation, but
  it can find the rows nobody finished.
* `TM-1` is complete and is not printed.
* The output lines are `TM-2 ... : no owner`, `TM-3 ... : unknown decision 'later'` and
  `TM-4 ... : accepted without a reason`, followed by `3 of 4 rows need work`.
* `later` is not a decision. Allowing only the four known words stops a threat from being parked for ever.
* Because the register is data, the same check can run whenever the model changes in a pull request.

## Common mistakes

* **Modelling too late** - after release, when changes are expensive.
* **A diagram without trust boundaries.** Without them you cannot see where untrusted data enters.
* **Listing threats without decisions.** Every threat needs an owner and a mitigate/accept/transfer/avoid outcome.
* **Trusting the client.** Hidden fields, headers and JavaScript checks are all under the attacker's control.
* **Forgetting the boring stores** - logs, backups and caches hold the same sensitive data as the main database.
* **One-off models.** The model must change when the design changes (new third party, new data, new role).

## Try it yourself

Three short drills. Pen and paper is enough for the first and the third.

1. **Which letters?** Write the STRIDE letters that STRIDE per element gives to a data store that is not an audit
   log. *Expected:* `T I D`.
2. **Count the questions.** A diagram has 1 external entity, 2 processes, 1 data store and 3 data flows. Work out
   the number of questions, then check it with the `APPLIES` table. *Expected:* `26`.
3. **Name the threat.** Give the STRIDE category for each: a user edits the price inside a request; nothing records
   who approved a refund; a script creates 10,000 accounts a minute. *Expected:* Tampering, Repudiation, Denial of
   service.

When two letters seem to fit, ask which security property is broken first.

## Mini assignment

Draw the DFD of an app you know, such as a school results portal: parents' browsers, a results API, an admin panel,
a database, a backup bucket and an SMS provider. Mark the trust boundaries. Run the example program on your diagram,
then for the three boundary-crossing flows write one concrete threat per applicable STRIDE letter and one
mitigation each. Finish with a table of threat, decision (mitigate/accept/transfer/avoid) and owner.

## Summary

* Threat modelling finds design flaws early by asking "what can go wrong?" systematically.
* A DFD shows entities, processes, stores, flows and the trust boundaries between them.
* STRIDE = Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege -
  each the opposite of authenticity, integrity, non-repudiation, confidentiality, availability and authorisation.
* STRIDE per element tells you which questions to ask where; boundary-crossing flows come first.
* Every threat ends in a recorded decision, and the model is updated whenever the design changes.
