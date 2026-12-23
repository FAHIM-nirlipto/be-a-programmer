---
id: secure-coding-cheatsheet
title: Secure Coding Cheat Sheet
category: cheatsheet
tracks: [cybersecurity]
languages: [python, sql]
summary: The everyday secure-coding rules on one page - input validation, injection, XSS/CSRF, passwords, tokens, access control, files, secrets, errors, logging and dependencies - with a wrong/right Python example for each.
---
# Secure Coding Cheat Sheet

One page of rules you can apply in any language. Examples use Python 3.12 and the standard library. Practise only on
your own code and lab systems - testing other people's systems without written permission is illegal.

## The ten rules

| # | Rule | One-line reason |
|---|---|---|
| 1 | Validate input with **allow-lists** on the server | the client can send anything |
| 2 | Keep data and code apart: **parameters**, never string-built queries or commands | stops injection |
| 3 | **Encode output** for its context (HTML, attribute, URL, JS) | stops XSS |
| 4 | Check **authorisation on every request**, per object, deny by default | stops broken access control |
| 5 | Store passwords with **Argon2id / scrypt / bcrypt** | stolen hashes stay hard to crack |
| 6 | Compare secrets in **constant time** | no timing leaks |
| 7 | Use **`secrets`**, not `random`, for tokens | unpredictable values |
| 8 | Keep **secrets out of code** and Git | leaks are permanent |
| 9 | **Fail safely**: generic errors to users, details to logs | no information leaks |
| 10 | **Pin, audit and update** dependencies | most code you ship is not yours |

## Input validation

```python norun
import re

USERNAME = re.compile(r"[a-z0-9_]{3,20}")        # allow-list: what IS allowed

def valid_username(value: str) -> bool:
    return USERNAME.fullmatch(value) is not None   # fullmatch, not match/search
```

* Validate type, length, range and format; reject, do not "clean up" silently.
* Validate on the **server**. Browser checks are only for user convenience.
* Canonicalise first (decode URL encoding, normalise Unicode), then validate.

## Injection (SQL, OS commands)

```python norun
# WRONG - input becomes part of the SQL text
cur.execute(f"SELECT * FROM users WHERE email = '{email}'")

# RIGHT - placeholder; the driver sends the value separately
cur.execute("SELECT * FROM users WHERE email = ?", (email,))
```

* Table/column names cannot be parameters - choose them from an allow-list dict.
* Prefer library calls over shell commands. If you must run a program, pass an argument **list** and never
  `shell=True` with user input.

## XSS and browser security

```python norun
import html

safe = html.escape(user_comment)       # & < > " ' become entities
page = f"<p>{safe}</p>"
```

* Use auto-escaping templates (Django, Jinja2) and never mark user input as "safe".
* Add a **Content-Security-Policy** header, e.g. `default-src 'self'`, as a second layer.
* Cookies: `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`).
* CSRF: a per-session token on every state-changing form; never change state with GET.

## Passwords and secrets

```python norun
import hashlib, hmac, secrets

salt = secrets.token_bytes(16)
digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)   # stdlib slow hash

def check(password: str, salt: bytes, stored: bytes) -> bool:
    candidate = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return hmac.compare_digest(candidate, stored)                          # constant time

reset_token = secrets.token_urlsafe(32)                                    # not random.random()
```

* Never MD5/SHA-1 (or plain SHA-256) for passwords; never encrypt passwords - hash them.
* Production: a maintained Argon2id or bcrypt library with the current recommended parameters.

## Tokens (JWT)

* Fix the expected algorithm on the server; reject `alg: none` and unexpected algorithms.
* Verify the signature **before** reading claims; check `exp`, `iss`, `aud`.
* Short-lived access tokens; keep refresh tokens server-side revocable.

## Access control

```python norun
def get_invoice(user, invoice_id):
    invoice = repo.find(invoice_id)
    if invoice is None or (invoice.owner_id != user.id and not user.is_admin):
        raise PermissionError("not found")      # same answer for "missing" and "not yours"
    return invoice
```

* Check on the server, in one shared place, for every request and every object.
* Hiding a button is not access control.

## Files and paths

```python norun
from pathlib import Path

BASE = Path("uploads").resolve()

def safe_path(name: str) -> Path:
    target = (BASE / name).resolve()
    if not target.is_relative_to(BASE):         # blocks ../../etc/passwd
        raise ValueError("path traversal")
    return target
```

* Generate stored file names yourself (`secrets.token_hex(16)`); keep the original name only as data.
* Check size and type on upload; never execute or serve uploads from a code directory.

## Errors and logging

* Users see a generic message and a reference id; logs get the details.
* Log security events: logins (success and failure), permission denials, admin actions, password changes.
* Never log passwords, tokens, full card numbers or session ids. Use UTC timestamps.

## Dependencies and supply chain

* Pin versions with a lock file; review new packages (name, maintainer, popularity) before adding them.
* Run `pip-audit` / `npm audit` in CI; watch for typosquatted package names.
* Generate an SBOM for releases and update regularly, not only after an incident.

## Quick review checklist for a pull request

- [ ] All new input validated server-side with an allow-list
- [ ] No string-built SQL, shell commands or HTML
- [ ] Authorisation checked for every new endpoint and object
- [ ] No secrets, keys or tokens in the diff
- [ ] Errors do not leak stack traces; security events are logged without secrets
- [ ] New dependencies pinned and audited
