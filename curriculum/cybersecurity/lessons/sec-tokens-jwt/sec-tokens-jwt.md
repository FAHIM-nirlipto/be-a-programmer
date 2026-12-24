---
id: sec-tokens-jwt
title: "Tokens and JWT Security: Structure, HS256 Verification and Classic Mistakes"
module: sec-tokens-jwt
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [sec-authn-authz]
objectives:
  - Describe the three parts of a JWT and decode them with base64url.
  - Issue and verify an HS256 token with hmac and hashlib from the standard library.
  - Reject alg "none", unexpected algorithms, bad signatures and expired tokens in the right order.
  - Choose safe token lifetimes, storage and revocation strategies.
challenges: [sec-tokens-jwt-ch-verify-hs256, sec-tokens-jwt-ch-issue-token]
quiz:
  - type: output
    question: A JWT header is base64url-encoded JSON without padding. What does this print?
    code: |
      import base64
      part = "eyJhbGciOiJub25lIn0"
      padded = part + "=" * (-len(part) % 4)
      print(base64.urlsafe_b64decode(padded).decode())
    answer: '{"alg":"none"}'
    explanation: "JWTs strip the = padding, so you add it back before decoding. Anyone can read a JWT header and payload - they are encoded, not encrypted."
  - type: choice
    question: "A server reads the token's header, sees \"alg\": \"none\" and skips the signature check. What can an attacker do?"
    options:
      - "Nothing, the token still needs a valid signature"
      - "Write any payload they like (for example role admin), set alg to none, leave the signature empty, and be accepted"
      - "Only read their own token"
      - "Make the server run slower"
    answer: 1
    explanation: The server must decide which algorithm it accepts (here only HS256) and never let the token choose. Reject alg none outright.
  - type: choice
    question: Which claim must a resource server check so a stolen token stops working after a short time?
    options: ["typ", "exp", "kid", "alg"]
    answer: 1
    explanation: "exp is the expiry time (seconds since the Unix epoch). Short-lived access tokens limit the damage of a leak; check it on every request."
  - type: output
    question: What does this print?
    code: |
      token = "aaa.bbb.ccc"
      header, payload, signature = token.split(".")
      print(f"{header}.{payload}".encode())
    answer: "b'aaa.bbb'"
    explanation: The HS256 signature is computed over the ASCII bytes of base64url(header) + "." + base64url(payload) - the encoded text, not the decoded JSON.
  - type: choice
    question: A user's account is disabled, but their JWT access token is valid for 7 more days. What is the best design fix?
    options:
      - "Make tokens never expire so it does not matter"
      - "Use short-lived access tokens (minutes) plus refresh tokens checked against the server, so access can be revoked quickly"
      - "Encode the token twice with Base64"
      - "Put the password inside the token"
    answer: 1
    explanation: Self-contained tokens cannot be revoked easily. Short lifetimes, server-checked refresh tokens and (if needed) a deny list solve it.
  - type: output
    question: How many padding characters must be added back before decoding? What does this print?
    code: |
      for part in ("ab", "abc", "abcd"):
          print(-len(part) % 4)
    answer: "2\n1\n0"
    explanation: Base64 text must have a length that is a multiple of 4. The lengths 2, 3 and 4 need 2, 1 and 0 extra characters.
  - type: choice
    question: A school uses one HS256 secret and gives it to an outside app so the app can verify tokens. What is wrong?
    options:
      - "Nothing, verifying is harmless"
      - "The same secret also signs, so the outside app can create any token it likes; use RS256 or ES256 and share only the public key"
      - "HS256 tokens cannot be verified by another app"
      - "The secret should be put in the token payload instead"
    answer: 1
    explanation: With a shared secret, whoever can verify can also forge. A key pair separates the two powers.
exercise:
  prompt: >
    JWTs use base64url: '-' instead of '+', '_' instead of '/', and no '=' padding. Complete b64url_encode and
    b64url_decode so the program prints "-__-AQ" and then {"sub":"rina"}.
  language: python
  starter: |
    import base64

    def b64url_encode(data: bytes) -> str:
        # TODO: URL-safe alphabet and no padding
        return base64.b64encode(data).decode()

    def b64url_decode(text: str) -> bytes:
        # TODO: put the padding back first
        return base64.b64decode(text)

    print(b64url_encode(b"\xfb\xff\xfe\x01"))
    print(b64url_decode("eyJzdWIiOiJyaW5hIn0").decode())
  expectedOutput: |
    -__-AQ
    {"sub":"rina"}
  hint: "Use base64.urlsafe_b64encode(data).rstrip(b'=') to encode. To decode, add '=' * (-len(text) % 4) and call base64.urlsafe_b64decode."
  solution: |
    import base64

    def b64url_encode(data: bytes) -> str:
        return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

    def b64url_decode(text: str) -> bytes:
        return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

    print(b64url_encode(b"\xfb\xff\xfe\x01"))
    print(b64url_decode("eyJzdWIiOiJyaW5hIn0").decode())
---

## Why it matters

After login, most modern APIs hand the client a **token** and trust it on every later request. JSON Web Tokens
(JWT, RFC 7519) are the most common format: single-page apps, mobile apps and microservices pass them in the
`Authorization: Bearer <token>` header. If the verification code is wrong - it skips the signature, lets the token
pick its own algorithm, or ignores the expiry - an attacker can mint a token that says `"role": "admin"` and the API
will believe it. These bugs have appeared in real libraries and real products, and they are easy to find in code
review once you know what correct verification looks like.

## The simple explanation

A JWT is three base64url strings joined by dots:

```text
 eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 . eyJzdWIiOiJyaW5hIiwicm9sZSI6InN0dWRlbnQiLC4uLn0 . _gf300EeE2E0XF_K04iWetLo...
 |---------- HEADER ----------------|   |--------------- PAYLOAD (claims) ------------|   |------ SIGNATURE -------|
 {"alg":"HS256","typ":"JWT"}            {"sub":"rina","role":"student",                  HMAC-SHA256(secret,
                                         "iat":1766448000,"exp":1766451600}               "HEADER.PAYLOAD")
```

* The **header** says how the token is signed (`alg`).
* The **payload** holds **claims**: `sub` (subject, the user id), `iat` (issued at), `exp` (expires at), and often
  `iss` (issuer), `aud` (audience), roles or scopes. Times are seconds since the Unix epoch.
* The **signature** proves the first two parts were created by someone who knows the key and were not changed.

Very important: header and payload are only **encoded**, not encrypted. Anyone holding the token can read them.
Never put passwords, national ID numbers or other secrets in a JWT payload.

**HS256** means HMAC-SHA256 with a **shared secret**: the same key signs and verifies, so only use it when the
issuer and the verifier are the same service (or fully trust each other). **RS256** and **ES256** use a key pair:
the auth server signs with a private key and any service verifies with the public key.

Correct verification, in order:

1. Split into exactly three parts; decode the header; if anything fails, reject.
2. Check `alg` against **your own allow-list** (for example only `HS256`). Reject `none` and anything unexpected.
3. Recompute the signature over `header.payload` with **your** key and compare with `hmac.compare_digest`.
4. Only now trust the payload: require `exp` and check it against the current time; check `iss` / `aud` if used.

## Real-world analogy

A JWT is like a concert wristband with a tamper-evident seal. Anyone can read what is printed on it ("VIP, valid
Friday"), which is why you do not print your bank PIN on it. The seal is what matters: the guard checks it was
made by the organiser's machine and has not been cut and re-glued. A guard who accepts a wristband that says
"seal: none" lets anyone in who owns a marker pen. A wristband from last week's concert has a valid seal but the
wrong date - the guard must check the date too.

## Code example

```python
import base64
import hashlib
import hmac
import json

SECRET = b"classroom-demo-secret"       # in real code: a long random key from a secrets manager

def b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def b64url_decode(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

def issue(claims: dict) -> str:
    header = b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = b64url_encode(json.dumps(claims, separators=(",", ":")).encode())
    signature = hmac.new(SECRET, f"{header}.{payload}".encode(), hashlib.sha256).digest()
    return f"{header}.{payload}.{b64url_encode(signature)}"

def verify(token: str, now: int) -> str:
    parts = token.split(".")
    if len(parts) != 3:
        return "invalid: malformed"
    try:
        header = json.loads(b64url_decode(parts[0]))
        signature = b64url_decode(parts[2])
    except ValueError:                                    # broken base64 or JSON: reject, do not crash
        return "invalid: malformed"
    if not isinstance(header, dict) or header.get("alg") != "HS256":  # the SERVER decides, not the token
        return "invalid: alg not allowed"
    expected = hmac.new(SECRET, f"{parts[0]}.{parts[1]}".encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(expected, signature):
        return "invalid: bad signature"
    claims = json.loads(b64url_decode(parts[1]))
    if not isinstance(claims.get("exp"), int) or now >= claims["exp"]:
        return "invalid: expired or no exp"
    return f"valid sub={claims['sub']} role={claims.get('role')}"

token = issue({"sub": "rina", "role": "student", "iat": 1766448000, "exp": 1766451600})
print(token[:40], "...")
print(verify(token, now=1766449000))
print(verify(token, now=1766452000))

# Tampering: change the payload to role=admin but keep the old signature
h, p, s = token.split(".")
evil = b64url_encode(json.dumps({"sub": "rina", "role": "admin", "iat": 1766448000, "exp": 1766451600},
                                separators=(",", ":")).encode())
print(verify(f"{h}.{evil}.{s}", now=1766449000))

# alg "none": no signature at all
none_header = b64url_encode(b'{"alg":"none","typ":"JWT"}')
print(verify(f"{none_header}.{evil}.", now=1766449000))
```

## Step-by-step walkthrough

1. `b64url_encode` uses the URL-safe alphabet and strips `=` so tokens fit in headers and URLs; `b64url_decode`
   restores the padding (`-len(text) % 4` is 0 to 3 characters).
2. `issue` serialises header and claims compactly and signs the **encoded** text `header.payload` with HMAC-SHA256.
3. `verify` checks the shape first, then the algorithm against a fixed allow-list. The token's `alg` is
   attacker-controlled input - treat it as a claim to check, never as an instruction to follow.
4. The signature is recomputed with the server's key and compared in constant time. A modified payload (the
   `role: admin` forgery) gives a different HMAC, so it prints `invalid: bad signature`.
5. Only after the signature is valid does the code trust the claims. `exp` is required and compared with the current
   time; the second call happens after expiry and is rejected.
6. The `alg: none` token has an empty signature and is rejected by the allow-list before any signature logic runs.

In production, use a maintained library (PyJWT, `jjwt` in Java, Spring Security's resource server) and **pass the
allowed algorithms explicitly**, for example `jwt.decode(token, key, algorithms=["HS256"], audience="school-api")`.
Writing the verifier yourself, as here, is how you learn what those options protect against.

## Another worked example

A correct signature only says who **made** the token. It does not say the token is meant for you, or that it is still
wanted. This function runs after the signature check has passed, and decides whether the school API should accept the
claims.

```python
REVOKED = {"t-1002"}          # ids of tokens cancelled on the server (a deny list)
LEEWAY = 30                   # seconds of clock difference we tolerate

def check_claims(claims, now):
    if claims.get("iss") != "school-auth":
        return "reject: wrong issuer"
    if claims.get("aud") != "school-api":
        return "reject: not meant for this API"
    if now >= claims.get("exp", 0) + LEEWAY:
        return "reject: expired"
    if claims.get("jti") in REVOKED:
        return "reject: revoked"
    return "accept " + claims["sub"]

base = {"iss": "school-auth", "aud": "school-api", "exp": 5000, "jti": "t-1001", "sub": "rina"}
cases = [
    ("normal", base, 4000),
    ("library token", {**base, "aud": "library-api"}, 4000),
    ("10 s late", base, 5010),
    ("2 min late", base, 5120),
    ("logged out", {**base, "jti": "t-1002"}, 4000),
]
for label, claims, now in cases:
    print(f"{label}: {check_claims(claims, now)}")
```

What is new here:

* `iss` and `aud` stop a genuine token from one service being replayed against another.
* A small **leeway** forgives servers whose clocks differ by a few seconds. Keep it in seconds, not hours.
* `jti` is the token's unique id. A deny list makes logout work before `exp`, at the price of a server lookup.
* `{**base, "aud": "library-api"}` copies the dictionary and changes one entry.
* The output is `normal: accept rina`, `library token: reject: not meant for this API`, `10 s late: accept rina`,
  `2 min late: reject: expired` and `logged out: reject: revoked`.

## Common mistakes

* **Decoding instead of verifying** - reading the payload with base64 and trusting it, without checking the
  signature.
* **Letting the token choose the algorithm**: accepting `alg: none`, or the "algorithm confusion" bug where a server
  that expects RS256 accepts an HS256 token signed with its own *public* key used as an HMAC secret.
* **Not checking `exp`** (or `aud` / `iss`), or accepting tokens with no `exp` at all.
* **Weak HS256 secrets** such as `secret` or the app name. They can be brute-forced offline from a single token. Use
  at least 32 random bytes (`secrets.token_bytes(32)`).
* **Long-lived tokens with no revocation.** Keep access tokens short (minutes), use refresh tokens that the server
  can revoke, and rotate keys (the `kid` header names which key signed).
* **Secrets in the payload** - everyone holding the token can read it.
* **Storing tokens where scripts can read them** (`localStorage`) in apps with XSS risk; an `HttpOnly`, `Secure`,
  `SameSite` cookie is often safer for browser apps, combined with CSRF protection.
* **Comparing signatures with `==`** instead of `hmac.compare_digest`.

## Try it yourself

Three short drills. Write each one in the Playground, adding to the code example of this lesson.

1. **Read the header.** Split `token`, decode the first part with `b64url_decode` and print it as text.
   *Expected:* `{"alg":"HS256","typ":"JWT"}`.
2. **The exact second.** Call `verify(token, now=1766451600)`, which is exactly `exp`, and print the result.
   *Expected:* `invalid: expired or no exp`.
3. **Missing pieces.** Verify a token that `issue` made from `{"sub": "rina"}` only, then verify the text `"abc.def"`.
   *Expected:* `invalid: expired or no exp`, then `invalid: malformed`.

Keep these cases: they are the start of a test suite for your verifier.

## Mini assignment

Take a JWT issued by a practice app you own (or one you create with the `issue` function above) and decode its
header and payload by hand with `b64url_decode`. List every claim and say who should check it. Then write five unit
tests for `verify`: a valid token, a token whose payload you edited, an `alg: none` token, an expired token and a
token without `exp`. Finally, replace the hand-written verifier in your practice app with PyJWT and confirm the same
five tests still pass with `algorithms=["HS256"]`.

## Summary

* A JWT is `base64url(header).base64url(payload).signature`; header and payload are readable by anyone.
* HS256 = HMAC-SHA256 with a shared secret over the encoded `header.payload` text.
* Verify in order: shape, algorithm allow-list (never `none`), constant-time signature check, then `exp`, `iss`, `aud`.
* Use strong random keys, short lifetimes, refresh tokens and key rotation.
* Prefer a maintained library with explicit algorithms - and know what it checks for you.
