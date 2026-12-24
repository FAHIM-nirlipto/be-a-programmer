---
id: sec-secure-coding
title: "Secure Coding: Allow-Lists, Path Traversal, Limits, Secrets and Errors"
module: sec-secure-coding
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [sec-xss-csrf]
objectives:
  - Validate input with allow-lists (fullmatch regular expressions, fixed sets, ranges) instead of block-lists.
  - Prevent path traversal by normalising a path and proving it stays inside a base directory.
  - Enforce size and integer limits so input cannot exhaust memory or break business rules.
  - Keep secrets out of source code and show users safe, generic error messages.
challenges: [sec-secure-coding-ch-safe-path-join, sec-secure-coding-ch-signup-validator, sec-secure-coding-ch-error-and-secrets]
quiz:
  - type: output
    question: What does this print?
    code: |
      import posixpath
      print(posixpath.normpath("/srv/uploads/../../etc/passwd"))
    answer: "/etc/passwd"
    explanation: Each .. removes one directory. Starting from /srv/uploads, two steps up reach /, so the "upload" is really the system password file - path traversal.
  - type: output
    question: What does this print?
    code: |
      import re
      print(bool(re.match(r"[a-z]{3,8}", "bob<script>")))
    answer: "True"
    explanation: re.match only requires the pattern to match at the START. "bob" matches and the rest is ignored. Use re.fullmatch for validation.
  - type: output
    question: What does this print?
    code: |
      print("²".isdigit(), "٣".isdigit())
    answer: "True True"
    explanation: str.isdigit accepts many Unicode digit characters (here a superscript two and an Arabic-Indic three). For strict ASCII numbers, validate with re.fullmatch(r"[0-9]+") and a length limit.
  - type: choice
    question: "Why is posixpath.commonpath safer than full_path.startswith(base) for checking a path stays in /srv/uploads?"
    options:
      - "startswith is slower"
      - "startswith would accept /srv/uploads-old/secret.txt, which shares the text prefix but is a different directory"
      - "commonpath also checks file permissions"
      - "There is no difference"
    answer: 1
    explanation: A text prefix is not a directory boundary. commonpath compares whole path components, so /srv/uploads-old is correctly seen as outside /srv/uploads.
  - type: choice
    question: A login fails because the username does not exist. What should the HTTP response say?
    options:
      - "User 'rafi' not found in table users (SQL: SELECT ...)"
      - "Invalid username or password"
      - "The full Python traceback, to help the user"
      - "Username exists but password is wrong"
    answer: 1
    explanation: A generic message avoids telling attackers which usernames exist and never reveals internals. Details go to the server log, not to the user.
  - type: output
    question: What does this print?
    code: |
      import re
      print(bool(re.match(r"[a-z]+$", "bob\n")), bool(re.fullmatch(r"[a-z]+", "bob\n")))
    answer: "True False"
    explanation: "$ also matches just before a newline at the very end of a string, so the first check lets a trailing newline through. fullmatch requires the pattern to cover every character."
  - type: choice
    question: You notice that an API key was committed to the repository last month. You have just deleted the line in a new commit. What else must you do?
    options:
      - "Nothing - the line is gone from the code"
      - "Rotate the key: create a new one, revoke the old one, and keep the new one outside the code"
      - "Rename the variable so nobody recognises it"
      - "Add the source file to .gitignore"
    answer: 1
    explanation: The old commit still contains the key, and anyone with a copy of the repository may already have it. Only revoking it makes the leaked value useless.
exercise:
  prompt: >
    `parse_quantity` accepts an order quantity from a form. Business rule - whole number from 1 to 100, plain ASCII
    digits, no spaces or signs. The current version trusts int(), so it accepts 101, huge numbers and " 7". Make it
    strict: return the int when valid, otherwise the string "rejected".
  language: python
  starter: |
    import re

    def parse_quantity(text):
        try:
            value = int(text)
        except ValueError:
            return "rejected"
        return value if value > 0 else "rejected"

    for text in ["3", "0", "-5", "100", "101", "99999999999999999999", "²", " 7", "abc"]:
        print(repr(text), "->", parse_quantity(text))
  expectedOutput: |
    '3' -> 3
    '0' -> rejected
    '-5' -> rejected
    '100' -> 100
    '101' -> rejected
    '99999999999999999999' -> rejected
    '²' -> rejected
    ' 7' -> rejected
    'abc' -> rejected
  hint: "Check the shape before converting: re.fullmatch(r\"[0-9]{1,3}\", text) limits the length too. Then convert and check 1 <= value <= 100."
  solution: |
    import re

    def parse_quantity(text):
        if not re.fullmatch(r"[0-9]{1,3}", text):
            return "rejected"
        value = int(text)
        return value if 1 <= value <= 100 else "rejected"

    for text in ["3", "0", "-5", "100", "101", "99999999999999999999", "²", " 7", "abc"]:
        print(repr(text), "->", parse_quantity(text))
---

## Why it matters

Injection and XSS are famous, but a lot of real damage comes from quieter mistakes: a download endpoint that serves
any file on the server, a quantity field that accepts minus five, an API key committed to a public repository, an
error page that prints the database password. None of them needs a clever attacker - only someone who sends input
you did not expect. Secure coding is the habit of deciding **exactly** what you accept, and failing safely for
everything else.

Practise these techniques only on your own code and systems, or with written permission.

## The simple explanation

**1. Allow-list, do not block-list.** A block-list ("reject `<script>`, `../`, `DROP`") tries to name every bad input
- impossible. An allow-list names the *good* inputs and rejects the rest: a username is 3-20 characters of
`a-z`, `0-9` or `_`; a sort order is `asc` or `desc`; an age is 13-120. In Python, use `re.fullmatch` (not
`re.match`, which only checks the start), fixed sets, and range checks. Validate on the **server**; browser checks
are only for convenience.

**2. Path traversal.** If users choose a file name, `../` lets them climb out of the intended folder. The safe
pattern: join the base and the user path, **normalise** it (resolve `.` and `..`), then prove the result is still
inside the base, comparing whole path components. Also reject absolute paths, backslashes and NUL characters.
Better still, do not use user-supplied names at all: store files under random ids and keep the original name in the
database.

```text
base      /srv/app/uploads
input     reports/../../../etc/passwd
joined    /srv/app/uploads/reports/../../../etc/passwd
normpath  /etc/passwd             <- outside base -> REJECT
```

**3. Limits.** Every input needs a maximum: string length, number of items, file size, numeric range. Python ints
never overflow, but other systems (databases, Java services, C libraries) do, and a 10 MB "name" can still exhaust
memory or fill your logs.

**4. Secrets.** Passwords, API keys and signing keys do not belong in source code - Git remembers them forever.
Read them from environment variables or a secret manager, and rotate any key that was ever committed.

**5. Errors.** Users get a short, generic message (plus a reference id); the details - stack trace, query, input -
go to the server log. Detailed errors help attackers map your system (A10 in the 2025 OWASP list), and messages like
"user exists but password is wrong" reveal valid accounts.

## Real-world analogy

A security guard at an office door has a list of today's expected visitors (an allow-list). They do not keep a list
of every criminal in the country (a block-list). When a visitor asks for "room 5 - no, actually, the room behind room
5, through the wall", the guard checks the final destination on the floor plan, not just the first word. And if
something goes wrong, the guard tells visitors "please wait at reception" - not where the master keys are kept.

## Code example

```python
import os
import posixpath
import re
import secrets

USERNAME = re.compile(r"[a-z0-9_]{3,20}")

def valid_username(name):
    return USERNAME.fullmatch(name) is not None

def safe_join(base, user_path):
    base = posixpath.normpath(base)
    if "\x00" in user_path or "\\" in user_path or user_path.startswith("/"):
        return None
    full = posixpath.normpath(posixpath.join(base, user_path))
    if full == base or posixpath.commonpath([base, full]) != base:
        return None
    return full

SERVER_LOG = []

def handle_request(action):
    try:
        if action == "crash":
            raise RuntimeError("db password=hunter2 rejected by 10.0.0.5")
        return "200 OK"
    except Exception as exc:
        ref = secrets.token_hex(4)
        SERVER_LOG.append(f"ref={ref} {exc!r}")          # full detail stays on the server
        return f"500 Something went wrong. Reference: {ref}"

for name in ["rafi_01", "Rafi", "bob<script>", "ab"]:
    print("username", repr(name), valid_username(name))

for path in ["reports/q1.pdf", "../../etc/passwd", "a/../../uploads-old/x", "/etc/passwd"]:
    print("path", repr(path), "->", safe_join("/srv/app/uploads", path))

print(handle_request("ok"))
print(handle_request("crash").startswith("500 Something went wrong"), "| log entries:", len(SERVER_LOG))

api_key = os.environ.get("PAYMENT_API_KEY")       # never: api_key = "sk_live_..."
print("payment key configured:", api_key is not None)
```

## Step-by-step walkthrough

1. `valid_username` uses `fullmatch`, so `bob<script>` fails (with `re.match` it would pass) and so does `Rafi`
   (upper case is not in the allow-list). `{3,20}` is the length limit.
2. `safe_join` normalises the base too, so a trailing slash in configuration does not break the check.
3. Absolute paths, backslashes (Windows-style separators) and NUL bytes are rejected before any path logic.
4. `posixpath.join` + `normpath` resolve the `..` parts as pure string logic - no file is touched.
5. `commonpath([base, full]) != base` catches both `../../etc/passwd` and the sneaky `a/../../uploads-old/x`, which
   becomes `/srv/app/uploads-old/x`: it starts with the same *letters* as the base but is a different directory.
6. `handle_request` shows the error pattern: the user sees a generic message with a random reference id; the
   exception text (which here contains a password and an internal IP) is only written to the server log.
7. The API key is read from the environment. If it is missing, the app should refuse to start - fail closed.

On a real server you would also resolve symbolic links (`os.path.realpath` on the final path) before the check,
because a link inside the upload folder could point elsewhere.

## Another worked example

The first example validated one value at a time. A real endpoint receives a whole set of parameters, such as a
product search with a sort field, a direction and a page size. This validator checks the complete set: unknown names
are refused, each known name has its own rule, and missing ones get a safe default.

```python
import re

SORT_FIELDS = {"name", "price", "created_at"}
ORDERS = {"asc", "desc"}
ALLOWED = {"sort", "order", "size"}

def parse_search(params):
    unknown = set(params) - ALLOWED
    if unknown:
        return None, "unknown parameter: " + ", ".join(sorted(unknown))
    sort = params.get("sort", "name")
    if sort not in SORT_FIELDS:
        return None, "invalid sort"
    order = params.get("order", "asc")
    if order not in ORDERS:
        return None, "invalid order"
    size = params.get("size", "20")
    if not re.fullmatch(r"[0-9]{1,3}", size) or not 1 <= int(size) <= 100:
        return None, "invalid size"
    return {"sort": sort, "order": order, "size": int(size)}, None

requests = [
    {},
    {"sort": "price", "order": "desc", "size": "50"},
    {"sort": "price; DROP TABLE products"},
    {"size": "100000"},
    {"sort": "name", "is_admin": "true"},
]
for params in requests:
    value, error = parse_search(params)
    print(value if error is None else "400 " + error)
```

What is new here:

* A **sort field** cannot be sent to a database as a query parameter, so developers are tempted to paste it into the
  SQL text. A fixed set closes that hole: only three known words can ever get through.
* **Unknown parameters are refused**, not ignored. An extra `is_admin` can never reach code that copies every
  parameter into an object.
* **Defaults are safe values**, so an empty request still has a limit. The first line printed is
  `{'sort': 'name', 'order': 'asc', 'size': 20}`, followed by `{'sort': 'price', 'order': 'desc', 'size': 50}`.
* The three bad requests print `400 invalid sort`, `400 invalid size` and `400 unknown parameter: is_admin`. Each
  message says what was wrong without showing any SQL, path or stack trace.

## Common mistakes

* **Validating with `re.match` or `re.search`** without anchoring the whole string.
* **Checking `startswith(base)`** instead of comparing path components.
* **Decoding after validating.** If a path arrives URL-encoded (`..%2F`), decode first, then validate.
* **Trusting `str.isdigit()`** for numbers - it accepts superscripts and non-ASCII digits.
* **"Temporary" secrets in code or `.env` files committed to Git.** Add them to `.gitignore` and use a secret scanner.
* **Returning `str(exception)` to the client.** It can contain SQL, file paths, hostnames or secrets.

## Try it yourself

Three short drills. Run each one on your own computer and compare with the expected result.

1. **Fixed set.** Write `valid_order(text)` that accepts only `asc` and `desc`. Print the result for `"asc"`,
   `"ASC"` and `"desc; drop"` on one line. *Expected:* `True False False`.
2. **Probe your own path check.** Copy `safe_join` from the code example and call it with the base
   `/srv/app/uploads` and the paths `a/./b/../c.txt` and `.`. *Expected:* `/srv/app/uploads/a/c.txt`, then `None`.
3. **Strict age.** Write `valid_age(text)` for a whole number from 13 to 120 in ASCII digits only. Print the results
   for `"13"`, `"120"`, `"121"`, `"١٣"` (Arabic-Indic digits) and `"13\n"`. *Expected:*
   `True True False False False`.

For every rule you write, test one value just inside the limit and one just outside it.

## Mini assignment

Pick one form or API endpoint in your own project. Write down an allow-list rule (type, length, characters, range)
for every field, implement it on the server, and add tests for the boundaries (shortest, longest, one too many) and
for at least one malicious value. Then search the repository history for committed secrets (`git log -p | findstr
/i "password key secret"` on Windows) and move any you find to environment variables.

## Summary

* Allow-lists with `re.fullmatch`, fixed sets and ranges beat block-lists every time.
* Prevent path traversal: reject absolute paths and odd characters, normalise, then check with `commonpath`.
* Put a limit on every input: length, count, size and numeric range.
* Secrets come from the environment or a secret manager, never from source code.
* Show users generic errors with a reference id; keep the details in server logs.
