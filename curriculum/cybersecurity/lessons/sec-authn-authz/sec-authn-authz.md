---
id: sec-authn-authz
title: "Authentication and Authorisation: Sessions, MFA, TOTP and Access Control"
module: sec-authn-authz
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [sec-hashing-passwords]
objectives:
  - Tell authentication (who are you?) apart from authorisation (what may you do?).
  - Compare server-side sessions and tokens and name the main way each is attacked.
  - Explain MFA factors and implement TOTP (RFC 6238) with hmac and the standard library.
  - Design role-based access control with deny-by-default and object ownership checks that prevent IDOR.
challenges: [sec-authn-authz-ch-totp, sec-authn-authz-ch-invoice-access]
quiz:
  - type: choice
    question: A logged-in user changes the URL from /api/invoices/1041 to /api/invoices/1042 and sees another customer's invoice. What is this?
    options:
      - "An authentication failure - the login is broken"
      - "Broken access control (an IDOR): the server checked who the user is but not whether they own invoice 1042"
      - "Cross-site scripting"
      - "Normal behaviour for REST APIs"
    answer: 1
    explanation: Insecure Direct Object Reference - every request for an object must check that the current user may access that specific object, not just that they are logged in.
  - type: output
    question: TOTP divides Unix time into 30-second steps. What does this print?
    code: |
      for t in (0, 29, 30, 59, 1111111109):
          print(t // 30, end=" ")
    answer: "0 0 1 1 37037036"
    explanation: "Every 30-second window has one counter value; that counter is fed into HOTP. 1111111109 // 30 = 37037036."
  - type: output
    question: An HOTP code must always have 6 digits. What does this print?
    code: |
      code = 1234567890 % 10**6
      print(str(code).zfill(6), str(5924).zfill(6))
    answer: "567890 005924"
    explanation: Leading zeros are part of the code. Forgetting zfill is a classic bug that makes about 1 in 10 valid codes fail.
  - type: choice
    question: Which combination is real multi-factor authentication?
    options:
      - "Password and a security question"
      - "Password (something you know) and a TOTP code from an authenticator app on your phone (something you have)"
      - "Two different passwords"
      - "Username and password"
    answer: 1
    explanation: MFA needs factors of different kinds - know, have, are. A security question is just a second thing you know.
  - type: choice
    question: Where must authorisation checks run?
    options:
      - "Only in the frontend, by hiding buttons"
      - "On the server, for every request, defaulting to deny"
      - "Only on the login page"
      - "In the database backup script"
    answer: 1
    explanation: Anyone can call an API directly with curl or a script. Hidden buttons are a convenience, not security.
  - type: output
    question: A session expires after 900 idle seconds. What does this print?
    code: |
      last_seen = 1000
      for now in (1900, 1901):
          print("expired" if now - last_seen > 900 else "active")
    answer: "active\nexpired"
    explanation: At 1900 the session has been idle exactly 900 seconds, which is not more than the limit. One second later it is.
  - type: choice
    question: Why should the server issue a new session id when a user logs in?
    options:
      - "So the cookie takes less space"
      - "So an id that someone else knew before login is useless afterwards"
      - "So the password does not need to be hashed"
      - "So the user never has to log out"
    answer: 1
    explanation: Without rotation an attacker who planted or saw the earlier id would share the logged-in session. This attack is called session fixation.
exercise:
  prompt: >
    Complete `can(role, permission)` for the school portal's role-based access control. It must return True only
    when the role exists in PERMISSIONS and that role's set contains the permission. Unknown roles get nothing
    (deny by default).
  language: python
  starter: |
    PERMISSIONS = {
        "student": {"view_own_grades"},
        "teacher": {"view_own_grades", "enter_grades"},
        "admin": {"view_own_grades", "enter_grades", "manage_users"},
    }

    def can(role, permission):
        # TODO: deny by default
        return True

    print(can("teacher", "enter_grades"))
    print(can("student", "enter_grades"))
    print(can("guest", "view_own_grades"))
    print(can("admin", "manage_users"))
  expectedOutput: |
    True
    False
    False
    True
  hint: "PERMISSIONS.get(role, set()) returns an empty set for unknown roles; then use the in operator."
  solution: |
    PERMISSIONS = {
        "student": {"view_own_grades"},
        "teacher": {"view_own_grades", "enter_grades"},
        "admin": {"view_own_grades", "enter_grades", "manage_users"},
    }

    def can(role, permission):
        return permission in PERMISSIONS.get(role, set())

    print(can("teacher", "enter_grades"))
    print(can("student", "enter_grades"))
    print(can("guest", "view_own_grades"))
    print(can("admin", "manage_users"))
---

## Why it matters

Almost every application has two gates. **Authentication** (AuthN) answers "who are you?" - a password, a passkey,
a one-time code. **Authorisation** (AuthZ) answers "what are you allowed to do?" - read this invoice, change that
grade, delete users. Broken access control and authentication failures are both categories of the OWASP Top 10,
and broken access control is among the most common findings in real applications. Many serious breaches did not need any clever exploit: the attacker simply logged in with a
reused password, or changed a number in a URL and the server never checked who owned the record.

## The simple explanation

**Authentication factors** come in three kinds: something you **know** (password, PIN), something you **have**
(phone with an authenticator app, hardware security key), something you **are** (fingerprint, face).
**Multi-factor authentication (MFA)** combines different kinds, so a stolen password alone is not enough.
Phishing-resistant options such as passkeys and FIDO2 security keys are the strongest; TOTP codes are a big step up
from passwords alone; SMS codes are better than nothing but can be intercepted or SIM-swapped.

After login, the server must remember you on the next request:

| | Server-side session | Self-contained token (e.g. JWT) |
|---|---|---|
| What the browser holds | a random session id in a cookie | a signed token with claims inside |
| Where the truth lives | server store (memory, Redis, DB) | in the token itself, checked by signature |
| Logout / revoke | delete the session - instant | hard; needs short expiry or a deny list |
| Main risks | session theft, fixation, missing `HttpOnly`/`Secure` | bad verification, long lifetimes, leaked tokens |

**TOTP** (RFC 6238) is how authenticator apps make 6-digit codes. Phone and server share a secret once (the QR
code). Then both compute:

```text
  counter = floor(unix_time / 30)                  # same value for 30 seconds
  mac     = HMAC-SHA1(secret, counter as 8-byte big-endian)   # 20 bytes
  offset  = mac[19] & 0x0F                         # "dynamic truncation" (HOTP, RFC 4226)
  number  = 4 bytes at mac[offset] & 0x7FFFFFFF    # drop the sign bit
  code    = number % 10**6, padded with zeros to 6 digits
```

**Authorisation models**: in **RBAC** (role-based access control) users get roles and roles get permissions.
Roles alone are not enough: a "customer" may read invoices, but only **their own**. That second check, on the
specific object, is what stops **IDOR** (Insecure Direct Object Reference).

## Real-world analogy

At a hotel, the front desk checks your passport - that is authentication. The key card they give you is the
session token. The card opens **your** room and the gym, not every room on your floor - that is authorisation. A
hotel whose cards open any door as long as they are "valid hotel cards" has an IDOR problem. MFA is the desk asking
for your passport **and** the booking code sent to your phone.

## Code example

TOTP from scratch with `hmac`, checked against the official RFC 6238 test vectors (the SHA-1 test secret is the
ASCII string `12345678901234567890`), followed by an ownership-aware access check.

```python
import hashlib
import hmac
import struct

def hotp(secret: bytes, counter: int, digits: int = 6) -> str:
    mac = hmac.new(secret, struct.pack(">Q", counter), hashlib.sha1).digest()
    offset = mac[-1] & 0x0F
    number = struct.unpack(">I", mac[offset:offset + 4])[0] & 0x7FFFFFFF
    return str(number % 10 ** digits).zfill(digits)

def totp(secret: bytes, unix_time: int, digits: int = 6, step: int = 30) -> str:
    return hotp(secret, unix_time // step, digits)

SECRET = b"12345678901234567890"
RFC_VECTORS = {59: "94287082", 1111111109: "07081804", 1234567890: "89005924", 2000000000: "69279037"}
for t, expected in RFC_VECTORS.items():
    code = totp(SECRET, t, digits=8)
    print(t, code, "OK" if hmac.compare_digest(code, expected) else "MISMATCH")
print("6-digit code at t=59:", totp(SECRET, 59))

# Authorisation: role check AND ownership check, deny by default
INVOICES = {1041: "rina", 1042: "karim"}

def can_read_invoice(user: str, role: str, invoice_id: int) -> bool:
    owner = INVOICES.get(invoice_id)
    if owner is None:
        return False
    if role == "admin":
        return True
    return role == "customer" and owner == user

print(can_read_invoice("rina", "customer", 1041))   # her own invoice
print(can_read_invoice("rina", "customer", 1042))   # IDOR attempt -> blocked
print(can_read_invoice("ops", "admin", 1042))
```

## Step-by-step walkthrough

1. `struct.pack(">Q", counter)` writes the counter as 8 bytes, big-endian, exactly as RFC 4226 (HOTP) requires.
2. `hmac.new(secret, ..., hashlib.sha1)` produces 20 bytes. HMAC-SHA1 is still considered safe inside HMAC, even
   though plain SHA-1 is broken for collisions; RFC 6238 also allows SHA-256 and SHA-512.
3. Dynamic truncation picks 4 bytes at a position chosen by the last nibble of the MAC, masks the top bit, and keeps
   the last 6 (or 8) decimal digits. `zfill` keeps leading zeros: the RFC code for t=1111111109 is `07081804`.
4. `totp` only adds the time step. The program prints `OK` for every RFC vector - always test crypto code against
   published test vectors. In real apps the secret is random (at least 20 bytes from `secrets`) and shared as
   Base32 inside the QR code; `base64.b32decode` turns it into bytes.
5. When verifying a code, servers usually accept the previous and next step too (clock drift), compare with
   `hmac.compare_digest`, **rate-limit** attempts (only a million possible codes) and remember the last used
   counter so a code cannot be replayed.
6. `can_read_invoice` denies unknown invoices, lets admins through, and lets customers read only invoices they
   own. Every branch that is not explicitly allowed returns `False` - **deny by default**.

```text
 request: GET /api/invoices/1042   (session says user=rina, role=customer)
        |
        v
  [authenticated?] --no--> 401
        | yes
        v
  [invoice exists?] --no--> 404
        | yes
        v
  [admin, or owner == rina?] --no--> 403 (or 404 to hide existence)
        | yes
        v
      200 + invoice
```

## Another worked example

The first example covered codes and ownership. This one covers what happens **after** login: a small server-side
session store with a fresh id at every login, an idle timeout and a real logout. The clock is a plain number so the
result is the same every time you run it.

```python
import secrets

SESSIONS = {}            # session id -> {"user": ..., "last_seen": ...}
IDLE_LIMIT = 15 * 60     # seconds

def login(user, now, old_id=None):
    SESSIONS.pop(old_id, None)               # never reuse an id from before login
    session_id = secrets.token_urlsafe(32)
    SESSIONS[session_id] = {"user": user, "last_seen": now}
    return session_id

def current_user(session_id, now):
    session = SESSIONS.get(session_id)
    if session is None:
        return None
    if now - session["last_seen"] > IDLE_LIMIT:
        del SESSIONS[session_id]
        return None
    session["last_seen"] = now
    return session["user"]

first = login("rina", now=0)
second = login("rina", now=10, old_id=first)
print("old id:", current_user(first, 20))
print("new id:", current_user(second, 600))
print("after 14 more minutes:", current_user(second, 600 + 14 * 60))
print("after 16 idle minutes:", current_user(second, 600 + 30 * 60))
SESSIONS.pop(login("karim", now=0))          # logout
print("sessions left:", len(SESSIONS))
```

What is new here:

* The browser only holds a random id. Everything the server trusts stays in `SESSIONS`, so deleting the entry ends the
  session at once.
* Login throws away the previous id. That defeats **session fixation**, where an attacker plants an id and waits for
  the victim to log in with it.
* Every request moves `last_seen`, so only a quiet session expires.
* The output is `old id: None`, `new id: rina`, `after 14 more minutes: rina`, `after 16 idle minutes: None` and
  `sessions left: 0`.

## Common mistakes

* **Checking authorisation only in the UI.** Hiding the "Delete" button does nothing against a direct API call.
* **Trusting ids or roles from the client** - a `role=admin` form field, a user id in the request body. Take the
  user and role from the server-side session or a verified token.
* **Role checks without ownership checks** (IDOR): any logged-in customer can read any invoice.
* **Allow-by-default logic** such as `if role != "guest": allow`. New roles silently get access. Write explicit
  allow rules and deny everything else.
* **Not rotating the session id after login** (session fixation) and cookies without `HttpOnly`, `Secure` and
  `SameSite`.
* **TOTP without rate limiting or replay protection**, or comparing codes with `==` and dropping leading zeros.
* **Different error messages** for "no such user" and "wrong password" (account enumeration).

## Try it yourself

Three short drills. Write each one in the Playground.

1. **Which time step?** Print the TOTP counter for Unix time `90`.
   *Expected:* `3`.
2. **Ownership.** Call `can_read_invoice` for customer `karim` with invoice `1042`, then with invoice `9999`, and print
   both results. *Expected:* `True`, then `False`.
3. **No replay.** Write `accept(counter)` that returns `True` only when the counter is greater than the last accepted
   one, and remembers it. Call it with 5, 5, 4 and 6 and print each result.
   *Expected:* `True`, `False`, `False`, `True`.

For each check you write, ask: what happens with a value you did not expect?

## Mini assignment

In a small Flask or Django practice app that you own, list every endpoint that takes an object id (`/orders/<id>`,
`/users/<id>/profile`...). For each, write down which role may call it and whether ownership is checked. Write a
test that logs in as user A and requests user B's object, expecting 403 or 404. Then add TOTP to the login using the
`totp` function above (with a random secret) and verify it against an authenticator app on your own phone.

## Summary

* Authentication proves identity; authorisation decides what that identity may do - you need both, on the server.
* MFA combines different factor types; passkeys and security keys resist phishing best, TOTP is a strong upgrade
  over passwords alone.
* TOTP = HOTP (HMAC-SHA1 + dynamic truncation) over `floor(time / 30)`; test it against the RFC 6238 vectors.
* RBAC maps roles to permissions; object-level ownership checks stop IDOR.
* Deny by default, take identity from the server-side session or verified token, never from the client.
