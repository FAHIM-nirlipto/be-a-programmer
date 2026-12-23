---
id: dj-jwt
title: "JWT Authentication with Simple JWT"
module: dj-jwt
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [dj-permissions]
objectives:
  - Explain what a JSON Web Token is - header, payload, signature - and why it is signed, not encrypted.
  - Configure djangorestframework-simplejwt with access and refresh tokens and sensible lifetimes.
  - Obtain, use, refresh and blacklist tokens from a client's point of view.
  - Add custom claims and avoid the classic JWT security mistakes.
challenges: [dj-jwt-ch-sign-token, dj-permissions-ch-401-vs-403]
quiz:
  - type: choice
    question: Anyone who intercepts a JWT can base64-decode its payload. Why is that not a problem for the server?
    options:
      - "Because the payload is encrypted with AES"
      - "Because the signature lets the server detect any change - but you still must never put secrets in the payload"
      - "Because base64 cannot be decoded without the key"
      - "Because tokens only work from the same IP address"
    answer: 1
    explanation: A JWT is signed, not encrypted. Reading it is easy; changing it without the secret key is not. Keep passwords and personal data out of claims.
  - type: choice
    question: Why do access tokens have a short lifetime (for example 15 minutes) while refresh tokens live longer?
    options:
      - "Short access tokens are faster to verify"
      - "A stolen access token is useful only briefly; the refresh token is sent rarely, to one endpoint, and can be rotated and blacklisted"
      - "Simple JWT requires it"
      - "Refresh tokens are encrypted, access tokens are not"
    answer: 1
    explanation: Stateless access tokens cannot easily be revoked, so their damage window is kept small. Refresh tokens can be checked against a blacklist.
  - type: output
    question: What does this print?
    code: |
      import base64
      part = base64.urlsafe_b64encode(b'{"sub":"7"}').rstrip(b"=").decode()
      print(part, len(part))
    answer: "eyJzdWIiOiI3In0 15"
    explanation: JWT parts are base64url without padding. 11 bytes encode to 15 characters once the '=' padding is stripped.
  - type: choice
    question: Which header does a client send with each API call after logging in with Simple JWT's default settings?
    options:
      - "Authorization: Token <access>"
      - "Authorization: Bearer <access>"
      - "X-JWT: <refresh>"
      - "Cookie: jwt=<refresh>"
    answer: 1
    explanation: AUTH_HEADER_TYPES defaults to ("Bearer",). The access token goes in the Authorization header; the refresh token only goes to the refresh endpoint.
  - type: output
    question: A client received this token and knows nothing about the server's secret key. What does it print?
    code: |
      import base64, json

      def b64url_decode(text):
          return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

      token = "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyX2lkIjoiNyIsInJvbGUiOiJzdHVkZW50In0.c2lnbmF0dXJl"
      claims = json.loads(b64url_decode(token.split(".")[1]))
      print(len(token.split(".")), claims["role"])
    answer: "3 student"
    explanation: A JWT has three dot-separated parts, and the middle one is only base64url-encoded JSON. Anyone can decode it and read the role without the key - which is exactly why secrets do not belong in claims.
  - type: choice
    question: "ROTATE_REFRESH_TOKENS and BLACKLIST_AFTER_ROTATION are both True. An attacker steals a refresh token, but the real user refreshes first. What happens when the attacker then sends the stolen token to /api/token/refresh/?"
    options:
      - "The attacker gets a new token pair, because the signature is still valid"
      - "401 - the used refresh token is on the blacklist, even though its signature and exp are still fine"
      - "403 - the attacker is authenticated but not allowed"
      - "The real user's access token stops working immediately"
    answer: 1
    explanation: After rotation the old refresh token's jti is stored in the blacklist table, and the refresh endpoint checks that table. A valid signature is not enough any more. Access tokens that were already issued are not affected - they stay valid until exp.
exercise:
  prompt: >
    This program signs and verifies JWT-like tokens with HMAC-SHA256. The verifier checks the signature but
    forgets the `exp` claim, so an expired token is accepted. Make `verify` return `expired` when `exp <= now`
    (after the signature check).
  language: python
  starter: |
    import base64, hashlib, hmac, json

    SECRET = b"campus-secret"

    def b64url(data):
        return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

    def b64url_decode(text):
        return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

    def sign(payload):
        header = b64url(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
        body = b64url(json.dumps(payload, separators=(",", ":")).encode())
        sig = hmac.new(SECRET, f"{header}.{body}".encode(), hashlib.sha256).digest()
        return f"{header}.{body}.{b64url(sig)}"

    def verify(token, now):
        header, body, sig = token.split(".")
        expected = b64url(hmac.new(SECRET, f"{header}.{body}".encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, expected):
            return "invalid signature"
        payload = json.loads(b64url_decode(body))
        return "ok user=" + str(payload["user_id"])

    good = sign({"user_id": 7, "exp": 1000})
    header, _, signature = good.split(".")
    forged_body = b64url(json.dumps({"user_id": 1, "exp": 1000}, separators=(",", ":")).encode())
    tampered = f"{header}.{forged_body}.{signature}"

    print(verify(good, 500))
    print(verify(good, 1500))
    print(verify(tampered, 500))
  expectedOutput: |
    ok user=7
    expired
    invalid signature
  hint: After json.loads, compare payload["exp"] with now and return "expired" before the success line.
  solution: |
    import base64, hashlib, hmac, json

    SECRET = b"campus-secret"

    def b64url(data):
        return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

    def b64url_decode(text):
        return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

    def sign(payload):
        header = b64url(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
        body = b64url(json.dumps(payload, separators=(",", ":")).encode())
        sig = hmac.new(SECRET, f"{header}.{body}".encode(), hashlib.sha256).digest()
        return f"{header}.{body}.{b64url(sig)}"

    def verify(token, now):
        header, body, sig = token.split(".")
        expected = b64url(hmac.new(SECRET, f"{header}.{body}".encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, expected):
            return "invalid signature"
        payload = json.loads(b64url_decode(body))
        if payload["exp"] <= now:
            return "expired"
        return "ok user=" + str(payload["user_id"])

    good = sign({"user_id": 7, "exp": 1000})
    header, _, signature = good.split(".")
    forged_body = b64url(json.dumps({"user_id": 1, "exp": 1000}, separators=(",", ":")).encode())
    tampered = f"{header}.{forged_body}.{signature}"

    print(verify(good, 500))
    print(verify(good, 1500))
    print(verify(tampered, 500))
---

## Why it matters

Session cookies work beautifully for server-rendered Django pages in one browser. The Campus Events **mobile app**
and a React dashboard on another domain are different: cookies across domains bring CORS and CSRF complications,
and native apps have no browser cookie jar at all. These clients usually authenticate with a **token** in the
`Authorization` header, and the most common token format is the **JSON Web Token (JWT)**.

In the Django world the standard library for this is **djangorestframework-simplejwt** (Simple JWT). Knowing how to
configure it - and knowing what a JWT can and cannot protect - is expected of every DRF developer.

## The simple explanation

A JWT is three base64url strings joined by dots: `header.payload.signature`.

* **Header** - `{"alg": "HS256", "typ": "JWT"}`: how it was signed.
* **Payload (claims)** - `{"token_type": "access", "exp": 1767200000, "user_id": "7", "jti": "..."}`: who the
  token is for and when it expires.
* **Signature** - `HMAC-SHA256(secret_key, header + "." + payload)`. Only the server knows the key, so only the
  server can produce a valid signature. Change one character of the payload and the signature no longer matches.

Simple JWT issues **two** tokens at login:

| Token | Lifetime (typical) | Sent to | Purpose |
|---|---|---|---|
| access | 5-15 minutes | every API call | proves who you are |
| refresh | 1-7 days | only `/api/token/refresh/` | gets a new access token |

The server does **not** store access tokens. It verifies the signature and `exp` on every request - that is why
JWTs are called *stateless*.

## Real-world analogy

An access token is a **wristband at a festival**: printed with your name and today's date and stamped with a
hologram the organisers cannot easily fake. Guards glance at the hologram and the date; they do not phone the ticket
office for every gate. The refresh token is your **actual ticket** kept safely in your bag: when the wristband
expires you show the ticket at one desk and get a new band. If the ticket is reported stolen, the desk can refuse it
(blacklisting) - but a wristband already handed out stays valid until its date passes, which is why bands are
short-lived.

## Visual explanation

```text
 client                                   Campus Events API
   | POST /api/token/ {username, password}        |
   |--------------------------------------------->|  check password
   |<---------------- {access, refresh} ----------|
   |                                              |
   | GET /api/events/  Authorization: Bearer <access>
   |--------------------------------------------->|  verify signature + exp -> request.user
   |<---------------- 200 [...] ------------------|
   |        ... 15 minutes later: 401 token_not_valid ...
   | POST /api/token/refresh/ {refresh}           |
   |--------------------------------------------->|  verify, rotate, blacklist old refresh
   |<---------------- {access, refresh} ----------|
```

## Code example

```bash
pip install "djangorestframework-simplejwt>=5.5"
```

```python norun
# config/settings.py
from datetime import timedelta

INSTALLED_APPS += [
    "rest_framework_simplejwt.token_blacklist",   # only needed for blacklisting; run migrate
]

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
}
```

```python norun
# config/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenVerifyView

urlpatterns = [
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/token/verify/", TokenVerifyView.as_view(), name="token_verify"),
]
```

Custom claims, so the app can show the user's role without another request:

```python norun
# accounts/tokens.py
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView


class CampusTokenSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["username"] = user.username
        token["is_organizer"] = user.groups.filter(name="organizers").exists()
        return token


class CampusTokenView(TokenObtainPairView):
    serializer_class = CampusTokenSerializer
```

And here is the signing idea itself with only the standard library - press **Run**:

```python
import base64, hashlib, hmac, json

def b64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

secret = b"dev-only-secret"
header = b64url(b'{"alg":"HS256","typ":"JWT"}')
payload = b64url(json.dumps({"user_id": "7", "exp": 1767200000}, separators=(",", ":")).encode())
signature = b64url(hmac.new(secret, f"{header}.{payload}".encode(), hashlib.sha256).digest())
print(f"{header}.{payload}.{signature}")
```

## Step-by-step walkthrough

1. `JWTAuthentication` reads `Authorization: Bearer <token>`, verifies the signature with `SIGNING_KEY` (defaults
   to `SECRET_KEY`), checks `exp` and `token_type`, then loads the user from the `user_id` claim.
2. An invalid or expired token produces **401** with `{"code": "token_not_valid"}`; a missing header leaves the user
   anonymous, and `IsAuthenticated` then answers 401 as well.
3. `TokenObtainPairView` checks username and password and returns `{"access": ..., "refresh": ...}`.
4. `TokenRefreshView` accepts a refresh token and returns a new access token; with `ROTATE_REFRESH_TOKENS` it also
   returns a new refresh token, and with `BLACKLIST_AFTER_ROTATION` the old one is stored in the blacklist table.
5. `get_token` adds claims. They are readable by anyone holding the token, so add only harmless hints such as a
   username or role flag - and still re-check permissions on the server.
6. In the standard-library example, the signature covers `header.payload`; `hmac.compare_digest` (used when
   verifying) compares in constant time to avoid timing attacks.

## Another worked example

The first runnable example only **created** a token. This one models what happens afterwards, on both sides: a
client reads the claims of its token without any key, and the server's refresh endpoint decides whether a token
may be exchanged for a new access token - including rotation with a blacklist. Press **Run**:

```python
import base64, hashlib, hmac, json

SECRET = b"dev-only-secret"
blacklist = set()                      # jti of every refresh token that was already used

def b64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def sign(text):
    return b64url(hmac.new(SECRET, text.encode(), hashlib.sha256).digest())

def make_token(claims):
    unsigned = b64url(b'{"alg":"HS256","typ":"JWT"}') + "." + b64url(json.dumps(claims).encode())
    return unsigned + "." + sign(unsigned)

def read_claims(token):                # no secret needed - anyone can do this
    body = token.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))

def refresh(token, now):
    unsigned, signature = token.rsplit(".", 1)
    claims = read_claims(token)
    if not hmac.compare_digest(signature, sign(unsigned)) or claims["token_type"] != "refresh":
        return "401 token_not_valid"
    if claims["exp"] <= now or claims["jti"] in blacklist:
        return "401 token_not_valid"
    blacklist.add(claims["jti"])       # rotation: this refresh token is used up
    return "200 new access token for user " + claims["user_id"]

access = make_token({"token_type": "access", "exp": 900, "jti": "a1", "user_id": "7"})
refresh_token = make_token({"token_type": "refresh", "exp": 604800, "jti": "r1", "user_id": "7"})
print(read_claims(access))
print(refresh(access, 100))
print(refresh(refresh_token, 1000))
print(refresh(refresh_token, 1100))
```

What is new here:

* `read_claims` never touches `SECRET`. Decoding needs only base64 (the `"=" * (-len(body) % 4)` part puts back
  the padding that JWTs strip), so the first line printed is
  `{'token_type': 'access', 'exp': 900, 'jti': 'a1', 'user_id': '7'}`. This is how a mobile app reads a role claim.
* The `token_type` claim keeps the two tokens apart. The access token has a perfectly valid signature, but the
  refresh endpoint refuses it: `401 token_not_valid`. Simple JWT does the same check in the other direction, so a
  refresh token cannot be used as a `Bearer` token.
* `jti` ("JWT ID") is a unique id per token. It is what makes blacklisting possible: the server stores the `jti`
  of a used refresh token instead of the whole token.
* The first refresh succeeds - `200 new access token for user 7` - and puts `r1` on the blacklist. The second
  attempt with the same token is answered with `401 token_not_valid`, although its signature and `exp` are still
  fine. That is `ROTATE_REFRESH_TOKENS` + `BLACKLIST_AFTER_ROTATION` in miniature.
* The blacklist is **state** on the server (a database table in Simple JWT). Only the refresh endpoint pays for
  that lookup; ordinary API calls with the access token stay stateless.

## Common mistakes

* **Putting sensitive data in claims.** Base64 is an encoding, not encryption.
* **Very long access tokens** ("30 days, so users stay logged in"). Use refresh tokens for that.
* **Storing tokens in `localStorage` without thinking about XSS.** Any injected script can read them. Many SPAs keep
  the refresh token in an HttpOnly cookie and the access token in memory.
* **Expecting logout to kill an access token.** Logout blacklists the refresh token; the access token lives until
  `exp`. Keep it short.
* **Writing `Token` or `JWT` instead of `Bearer`** in the header - Simple JWT then ignores the header and you get
  401.
* **Rolling your own JWT code in production.** The exercise is for understanding; real projects use the maintained
  library, which also handles algorithm confusion and clock skew (`LEEWAY`).

## Try it yourself

Three short drills. Write each one in the Playground with only the standard library, run it, and compare with
the expected result.

1. **Decode a header.** Decode the JWT part `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9` with
   `base64.urlsafe_b64decode` and print it as text. *Expected:* `{"alg":"HS256","typ":"JWT"}`.
2. **Signature length.** Compute an HMAC-SHA256 signature of any message, encode it as base64url without the `=`
   padding and print its length. *Expected:* `43` - a SHA-256 digest is always 32 bytes, whatever the message is.
3. **Tamper with a token.** In the worked example above, build a second refresh token whose payload says
   `"user_id": "1"` but reuse the **signature** of `refresh_token`, then pass it to `refresh(...)`.
   *Expected:* `401 token_not_valid`.

If drill 3 prints `200`, your code compares the signature with something the attacker controls - the expected
signature must always be recomputed on the server from `header.payload` and the secret.

## Mini assignment

Configure Simple JWT in the Campus Events project. Using `curl` or the browsable API: obtain a token pair, call
`GET /api/registrations/` with and without the header, decode the access token's payload with Python's `base64`
module, wait for it to expire (set `ACCESS_TOKEN_LIFETIME` to one minute while testing), refresh it, and try to use
the old refresh token again to see the blacklist in action.

## Summary

* A JWT is `header.payload.signature`; the HMAC signature makes tampering detectable, not the payload secret.
* Simple JWT gives short-lived access tokens for every call and longer refresh tokens for one endpoint.
* Configure `JWTAuthentication`, `SIMPLE_JWT` lifetimes, rotation and the blacklist app.
* Missing or bad tokens give 401; authenticated-but-forbidden still gives 403.
* Next: **filtering**, so clients can ask for exactly the events they need.
