---
id: sec-owasp-top10
title: "The OWASP Top 10:2025 in Everyday Code"
module: sec-owasp-top10
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-tokens-jwt]
objectives:
  - Name the ten OWASP Top 10:2025 categories and explain each one in a plain sentence.
  - Recognise a typical code smell for each category in a code review.
  - Explain why some categories (access control, insecure design) cannot be found by pattern matching alone.
  - Fix a "fail-open" error handler so it fails closed.
challenges: [sec-owasp-top10-ch-classify-findings, sec-owasp-top10-ch-read-invoice-view, sec-owasp-top10-ch-supply-chain-incident]
quiz:
  - type: choice
    question: "A logged-in user changes the URL /invoices/1041 to /invoices/1042 and sees another customer's invoice. Which 2025 category is this?"
    options: ["A05 Injection", "A01 Broken Access Control", "A07 Authentication Failures", "A02 Security Misconfiguration"]
    answer: 1
    explanation: The user IS authenticated (so it is not A07); the server simply never checks that the invoice belongs to them. That missing ownership check (often called IDOR) is Broken Access Control.
  - type: output
    question: What does this print?
    code: |
      def can_delete(user, doc):
          try:
              return user["id"] == doc["owner_id"]
          except KeyError:
              return True
      print(can_delete({"id": 7}, {"title": "draft"}))
    answer: "True"
    explanation: The document has no owner_id, so a KeyError is raised and the handler returns True - anyone may delete it. This "fail-open" handling is A10 Mishandling of Exceptional Conditions; the safe default is return False.
  - type: choice
    question: Which category is NEW in the 2025 list and is about failing safely when something unexpected happens?
    options: ["A10 Mishandling of Exceptional Conditions", "A04 Cryptographic Failures", "A06 Insecure Design", "A09 Security Logging and Alerting Failures"]
    answer: 0
    explanation: A10 is new in 2025. It covers fail-open logic, missing parameters, unhandled errors and error messages that leak internal details.
  - type: choice
    question: "A build script installs the newest version of a library every time, and the library's maintainer account is taken over. Which category fits best?"
    options: ["A03 Software Supply Chain Failures", "A05 Injection", "A01 Broken Access Control", "A07 Authentication Failures"]
    answer: 0
    explanation: Unpinned, unverified third-party code is a supply-chain risk. A03 grew out of the 2021 "Vulnerable and Outdated Components" category and now covers the whole chain - dependencies, build systems and distribution.
  - type: output
    question: What does this print?
    code: |
      ranks = {"Injection": 5, "Broken Access Control": 1, "Cryptographic Failures": 4}
      print(min(ranks, key=ranks.get))
    answer: "Broken Access Control"
    explanation: min with key=ranks.get compares the values (5, 1, 4) and returns the key with the smallest one - position 1, Broken Access Control, the top risk in 2025.
  - type: output
    question: The server has its own price list. What does this print?
    code: |
      prices = {"pen": 20}
      request = {"item": "pen", "price": 0, "qty": 3}
      print(request["price"] * request["qty"], prices[request["item"]] * request["qty"])
    answer: "0 60"
    explanation: Trusting the price from the request gives 0 taka for three pens. Reading the price from the server's own list gives 60.
  - type: choice
    question: Someone tried 5,000 passwords on one account last night. The login rejected them all, but nobody knows it happened. Which category describes the missing piece?
    options:
      - "A04 Cryptographic Failures"
      - "A09 Security Logging and Alerting Failures"
      - "A05 Injection"
      - "A03 Software Supply Chain Failures"
    answer: 1
    explanation: The failed attempts should be logged and should raise an alert. A missing rate limit would also belong to A07, but not noticing the attack is A09.
exercise:
  prompt: >
    `is_admin` reads a token (here just a JSON string) and decides whether the caller is an admin. It "fails open":
    when the token is broken or has no role, it says yes. Make it fail closed so only a valid token with role admin
    returns True.
  language: python
  starter: |
    import json

    def is_admin(token):
        try:
            claims = json.loads(token)
            return claims["role"] == "admin"
        except (ValueError, KeyError, TypeError):
            return True

    for t in ['{"role": "admin"}', '{"role": "student"}', 'not-json', '{"name": "rafi"}', '[1, 2]']:
        print(is_admin(t))
  expectedOutput: |
    True
    False
    False
    False
    False
  hint: When you cannot prove the caller is allowed, the answer must be "no". What should the except branch return?
  solution: |
    import json

    def is_admin(token):
        try:
            claims = json.loads(token)
            return claims["role"] == "admin"
        except (ValueError, KeyError, TypeError):
            return False

    for t in ['{"role": "admin"}', '{"role": "student"}', 'not-json', '{"name": "rafi"}', '[1, 2]']:
        print(is_admin(t))
---

## Why it matters

The **OWASP Top 10** is the most widely used list of web application security risks. OWASP (the Open Worldwide
Application Security Project) is a non-profit community; it builds the list from data contributed by security
companies plus a survey of practitioners. Job descriptions, security policies, code-review checklists and audit
reports all refer to it ("this is an A01 finding"). If you can map a bug to its category and explain the fix, you can
talk to security teams in their own language.

The current edition is **OWASP Top 10:2025**. This module gives you the map; the next four modules go deep on the
categories developers fix most often in code.

A reminder that applies to the whole track: only test systems you own or have **written** permission to test.
Unauthorised access is a crime in Bangladesh (under the Cyber Security Act 2026 - check the current text) and in
most countries (for example the US CFAA and the UK Computer Misuse Act).

## The simple explanation

Each category is a *family* of weaknesses, not a single bug. Here is the 2025 list, as published at
`owasp.org/Top10/2025`, with one sentence, one code smell and one fix each.

| # | Category | In one sentence | Code smell | Fix |
|---|---|---|---|---|
| A01 | Broken Access Control | Users can do or see things they should not. | `get_invoice(id)` with no owner check; SSRF and path traversal also live here | Check ownership/role on the server for every request; deny by default |
| A02 | Security Misconfiguration | The software is fine but set up unsafely. | `DEBUG = True` in production, default passwords, open admin consoles | Hardened, reviewed configuration per environment |
| A03 | Software Supply Chain Failures | Code you did not write (or your build) is the weak link. | Unpinned versions, unknown packages, no updates | Lock files, SBOM, advisories, trusted sources |
| A04 | Cryptographic Failures | Sensitive data is not protected properly. | MD5 password hashes, plain HTTP, hard-coded keys | Modern algorithms (TLS, scrypt/Argon2id), managed keys |
| A05 | Injection | Untrusted input is treated as code. | `execute(f"... '{name}'")`, HTML built from raw input | Parameterised queries, output encoding |
| A06 | Insecure Design | The plan itself is unsafe, however well it is coded. | Price sent from the browser and trusted; no limits on a business action | Threat modelling, secure design patterns |
| A07 | Authentication Failures | Proving *who you are* can be bypassed or guessed. | No rate limit on login, weak password rules, session not renewed | MFA, rate limits, strong session handling |
| A08 | Software or Data Integrity Failures | Code or data is trusted without checking it was not changed. | Unsigned updates, `pickle.loads` on user data | Signatures, integrity checks, safe formats like JSON |
| A09 | Security Logging and Alerting Failures | Attacks happen and nobody notices. | Failed logins not logged; logs nobody watches | Log security events and alert on them |
| A10 | Mishandling of Exceptional Conditions | The code behaves unsafely when something unexpected happens. | `except: return True`, stack traces shown to users | Fail closed, generic error messages, clean up on errors |

Two of these are new in 2025: **A03** (which grew from the 2021 "Vulnerable and Outdated Components") and **A10**.
Server-side request forgery (SSRF), a separate item in 2021, is now part of A01. Cross-site scripting (XSS) has been
counted under Injection since 2021.

## Real-world analogy

Think of a bank branch. A01 is a teller who hands over any account's money to anyone who says an account number.
A02 is the vault door left on the factory code `0000`. A03 is a cleaning company with a master key that nobody
vetted. A04 is cash moved in a cardboard box. A05 is a teller who follows any instruction written on a deposit slip.
A06 is a branch designed with no vault at all. A07 is accepting a photocopy as ID. A08 is accepting a delivery of
"new banknotes" without checking where they came from. A09 is CCTV with no one watching. A10 is the alarm system
that, when it crashes, unlocks every door.

## Code example

Security teams use static analysis tools to spot some smells automatically. This tiny scanner shows the idea - and
its limits.

```python
import re

SNIPPET = '''DEBUG = True
def login(db, user, pw):
    row = db.execute(f"SELECT * FROM users WHERE name = '{user}'").fetchone()
    return row and row["pw"] == hashlib.md5(pw.encode()).hexdigest()
def get_invoice(db, invoice_id):
    return db.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
def is_admin(token):
    try:
        return verify(token)["role"] == "admin"
    except Exception:
        return True
'''

RULES = [
    (re.compile(r"^\s*DEBUG\s*=\s*True"), "A02 Security Misconfiguration", "debug mode on"),
    (re.compile(r"execute\(\s*f[\"']"), "A05 Injection", "SQL built with an f-string"),
    (re.compile(r"hashlib\.(md5|sha1)\("), "A04 Cryptographic Failures", "fast, broken hash for passwords"),
]

lines = SNIPPET.splitlines()
for number, line in enumerate(lines, start=1):
    for pattern, category, why in RULES:
        if pattern.search(line):
            print(f"line {number}: {category} - {why}")
    previous = lines[number - 2].strip() if number > 1 else ""
    if previous.startswith("except") and line.strip() == "return True":
        print(f"line {number}: A10 Mishandling of Exceptional Conditions - fails open")

print("not found by any rule: get_invoice never checks the invoice owner (A01)")
```

Output:

```text
line 1: A02 Security Misconfiguration - debug mode on
line 3: A05 Injection - SQL built with an f-string
line 4: A04 Cryptographic Failures - fast, broken hash for passwords
line 11: A10 Mishandling of Exceptional Conditions - fails open
not found by any rule: get_invoice never checks the invoice owner (A01)
```

## Step-by-step walkthrough

1. `SNIPPET` is code under review, kept as a string - the scanner reads it, never runs it.
2. Each rule is a regular expression plus the category and a human reason. Real tools (Bandit, Semgrep, CodeQL) work
   the same way at a much larger scale, using the code's syntax tree instead of raw text.
3. The loop numbers each line and reports every rule that matches it.
4. The fail-open check needs *context*: `return True` is harmless on its own; it is dangerous right after `except`.
5. The last line is the most important lesson. `get_invoice` uses a perfect parameterised query, so nothing looks
   wrong - but it returns **any** invoice to **any** caller. Missing checks (A01) and unsafe designs (A06) are about
   what the code *does not* do, so pattern matching cannot see them. That is why code review and threat modelling
   still matter.

```text
         what tools find well           what humans must find
   +------------------------------+  +------------------------------+
   | f-string SQL, md5, DEBUG,    |  | missing owner checks (A01)   |
   | old dependency versions      |  | trusting client prices (A06) |
   | (A05, A04, A02, A03)         |  | no alert on attacks (A09)    |
   +------------------------------+  +------------------------------+
```

## Another worked example

No scanner rule finds a trusted price, so here is that flaw in a model shop of our own, next to its fix. The request
is just a dictionary, standing in for what a browser would send.

```python
CATALOGUE = {"pen": 20, "bag": 900}
events = []

def checkout_flawed(request):                 # A06: believes the client
    return request["price"] * request["qty"]

def checkout_fixed(user, request):
    item = request.get("item")
    qty = request.get("qty")
    if item not in CATALOGUE or type(qty) is not int or not 1 <= qty <= 10:
        events.append(f"rejected order from {user}: item={item!r} qty={qty!r}")
        return "order rejected"
    return CATALOGUE[item] * qty              # the price comes from the server

honest = {"item": "bag", "price": 900, "qty": 1}
edited = {"item": "bag", "price": 1, "qty": 1}
negative = {"item": "pen", "price": 20, "qty": -5}

for label, request in [("honest", honest), ("edited", edited), ("negative", negative)]:
    print(f"{label:<8} flawed={checkout_flawed(request)} fixed={checkout_fixed('rafi', request)}")
print(events)
```

What is new here:

* The flawed function has no bug that a tool can point to. Its **design** lets the buyer choose the price (A06).
* The fix ignores `request["price"]` completely. The server already knows what a bag costs.
* The quantity is checked for type, lower limit and upper limit: a negative quantity would otherwise create a refund.
* Rejected orders are recorded, so someone can notice repeated attempts (A09).
* The output is `honest   flawed=900 fixed=900`, `edited   flawed=1 fixed=900`,
  `negative flawed=-100 fixed=order rejected` and
  `["rejected order from rafi: item='pen' qty=-5"]`.

## Common mistakes

* **Treating the list as a complete checklist.** It is an awareness document of the most common risks, not a
  standard. For detailed requirements, teams use OWASP ASVS.
* **Confusing authentication with authorisation.** "Who are you?" is A07; "are you allowed to do this?" is A01.
* **Hiding a button instead of checking on the server.** Attackers call your API directly.
* **Quoting old numbers.** In 2021 Injection was A03 and Cryptographic Failures was A02. Always name the edition:
  "A05:2025 Injection".
* **Believing a clean scanner report means secure code.** As the example shows, the scariest bug produced no warning.

## Try it yourself

Three short drills. Write each one in the Playground, on your own practice code only.

1. **Close the door.** Change `can_delete` from the quiz so that a `KeyError` returns `False`, then call it with the
   same arguments and print the result. *Expected:* `False`.
2. **Limits.** Call `checkout_fixed("rafi", {"item": "pen", "qty": 11})` and print the result.
   *Expected:* `order rejected`.
3. **One more rule.** Add a rule to the scanner for the text `pickle.loads(` with the category
   `A08 Software or Data Integrity Failures` and the reason `unsafe deserialisation`. Scan a `SNIPPET` whose only line
   is `data = pickle.loads(body)`. The scanner only reads this text; it never runs it.
   *Expected:* the first line of output is `line 1: A08 Software or Data Integrity Failures - unsafe deserialisation`.

After each drill, say the category number out loud and why it fits.

## Mini assignment

Take a small web project you wrote (or a starter project in this academy). For each of the ten categories write one
line: either "not applicable because ..." or a concrete place in your code where it could happen, plus the fix.
Then find one thing that only a human reviewer would catch, like a missing ownership check, and write a test that
proves your fix works.

## Summary

* OWASP Top 10:2025 lists A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain
  Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software
  or Data Integrity Failures, A09 Security Logging and Alerting Failures and A10 Mishandling of Exceptional Conditions.
* A03 and A10 are new in 2025; SSRF moved into A01; XSS is part of Injection.
* Every category has typical code smells and well-known fixes - learn to spot them in review.
* Tools find patterns; humans find missing checks and bad designs. You need both.
* When unsure, fail closed and deny by default.
