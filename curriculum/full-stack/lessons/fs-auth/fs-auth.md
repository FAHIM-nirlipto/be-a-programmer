---
id: fs-auth
title: "Authentication: Sessions vs JWT, Cookies and CORS"
module: fs-auth
order: 1
difficulty: intermediate
minutes: 55
language: javascript
prerequisites: [fs-rest]
objectives:
  - Distinguish authentication from authorisation and 401 from 403.
  - Compare server-side sessions with JWT access tokens, including their trade-offs.
  - Set cookies safely with HttpOnly, Secure, SameSite and an expiry.
  - Explain CORS - what it protects, what it does not, and how to configure it.
challenges: [fs-auth-ch-verify-jwt]
projects: [fs-student-portal, fs-social-platform, fs-ecommerce]
quiz:
  - type: choice
    question: What is the difference between authentication and authorisation?
    options:
      - "They are the same thing"
      - "Authentication proves who you are; authorisation decides what you are allowed to do"
      - "Authentication is for admins only"
      - "Authorisation happens in the browser"
    answer: 1
    explanation: Login is authentication. Checking that a USER cannot delete students is authorisation.
  - type: choice
    question: Which cookie attribute stops JavaScript on the page (including injected scripts) from reading the session cookie?
    options: ["Secure", "HttpOnly", "SameSite=Lax", "Path=/"]
    answer: 1
    explanation: HttpOnly hides the cookie from document.cookie, limiting the damage of an XSS bug. Secure only sends it over HTTPS.
  - type: output
    question: A JWT's middle part is base64url-encoded JSON. What does this print?
    code: |
      const payload = "eyJzdWIiOiJyaW5hIiwicm9sZSI6IlVTRVIifQ";
      const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
      console.log(data.sub, data.role);
    answer: "rina USER"
    explanation: Anyone can decode a JWT payload - it is encoded, not encrypted. Never put secrets in it, and always verify the signature before trusting it.
  - type: choice
    question: Your React app on http://localhost:5173 calls an API on http://localhost:8000 and the browser reports a CORS error. Where is the fix?
    options:
      - "In the React code - add a no-cors mode"
      - "On the API server - allow the origin http://localhost:5173 in its CORS configuration"
      - "In the browser settings"
      - "Switch from fetch to axios"
    answer: 1
    explanation: CORS is the server telling the browser which other origins may read its responses. The server must send the Access-Control-Allow-Origin header.
  - type: choice
    question: What is a main drawback of long-lived stateless JWTs compared to server sessions?
    options:
      - "They cannot carry a user id"
      - "They are hard to revoke before they expire, because the server does not look them up"
      - "They only work with Java"
      - "They are always larger than 1 MB"
    answer: 1
    explanation: A session can be deleted on the server instantly. A JWT stays valid until exp unless you add a denylist or keep access tokens short-lived with refresh tokens.
exercise:
  prompt: >
    Complete `sessionCookie(id, maxAgeSeconds)` so it returns a safe Set-Cookie header value:
    `sid=<id>; Path=/; Max-Age=<seconds>; HttpOnly; Secure; SameSite=Lax`.
  language: javascript
  starter: |
    function sessionCookie(id, maxAgeSeconds) {
      // TODO: add Path, Max-Age, HttpOnly, Secure and SameSite=Lax
      return `sid=${id}`;
    }

    console.log(sessionCookie("a8f3c2e1", 3600));
  expectedOutput: "sid=a8f3c2e1; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax"
  hint: Join the parts with "; " in the order shown in the prompt.
  solution: |
    function sessionCookie(id, maxAgeSeconds) {
      return [`sid=${id}`, "Path=/", `Max-Age=${maxAgeSeconds}`, "HttpOnly", "Secure", "SameSite=Lax"].join("; ");
    }

    console.log(sessionCookie("a8f3c2e1", 3600));
---

## Why it matters

Almost every real application has users, and the moment it does, two questions appear on every request: *who is this?*
(**authentication**) and *may they do this?* (**authorisation**). Getting them wrong is not a cosmetic bug - it is a
data breach. Full stack developers sit exactly where the risks meet: the browser stores credentials, the frontend
sends them, the backend checks them. You must understand sessions, tokens, cookies and CORS well enough to choose a
design and to explain it in an interview.

## The simple explanation

**Login** checks a username and password against a stored **password hash** (bcrypt or Argon2 - never plain text).
After that, the server must recognise the user on later requests. Two main designs:

**1. Server-side sessions (stateful)**

```text
 browser                          server
   | POST /login (user+password) -> | verify hash, create session {id: a8f3, user: 7}
   | <- Set-Cookie: sid=a8f3; HttpOnly; Secure; SameSite=Lax
   | GET /api/orders  Cookie: sid=a8f3 -> | look up session a8f3 -> user 7
```

The cookie holds only a random id; the data stays on the server (memory, database, Redis). Logout or "log out
everywhere" simply deletes the session. Simple and secure for a web app served from one site.

**2. Tokens / JWT (stateless)**

```text
   | POST /api/auth/login -> | verify hash, sign JWT {sub: 7, role: USER, exp: ...}
   | <- { accessToken: "eyJhbGci..." }
   | GET /api/students  Authorization: Bearer eyJhbGci... -> | verify signature + exp, no lookup
```

A **JWT** has three base64url parts: `header.payload.signature`. The signature (for example HMAC-SHA256 with a server
secret) proves the server issued the token and nobody changed it. The payload is **readable by anyone** - encoded,
not encrypted. JWTs suit APIs used by mobile apps and other services. Their weakness is revocation: a stolen token
works until it expires, so keep access tokens short-lived (minutes) and use refresh tokens.

**Cookies** are sent by the browser automatically. Harden them:

* `HttpOnly` - JavaScript cannot read it (limits XSS damage).
* `Secure` - only sent over HTTPS.
* `SameSite=Lax` (or `Strict`) - not sent on most cross-site requests (main defence against CSRF).
* `Max-Age`/`Expires` - limit the lifetime.

Storing JWTs in `localStorage` is common in tutorials but exposes them to any injected script; an HttpOnly cookie is
safer for browser apps.

**CORS** (Cross-Origin Resource Sharing): an *origin* is scheme + host + port. By default a page from
`http://localhost:5173` may *send* a request to `http://localhost:8000`, but the browser will not let the page *read*
the response unless the API replies with `Access-Control-Allow-Origin: http://localhost:5173`. For non-simple requests
(JSON bodies, `Authorization` headers) the browser first sends an `OPTIONS` **preflight**. CORS is enforced by
browsers to protect *users*; it does not protect your API from curl or other servers - authentication does that.

## Real-world analogy

A session is a cloakroom ticket: you get a numbered stub, the coats stay behind the counter, and the attendant can
cancel your ticket at any time. A JWT is a signed visitor badge: it lists your name and access level and carries a
hologram (the signature) so guards can trust it without phoning reception - but if someone steals it, it works
until the printed expiry date. CORS is the building's rule about which other companies' couriers may collect
documents from reception on your behalf.

## Code example

Signing and verifying an HS256 JWT with Node's built-in `crypto` - to understand what libraries do for you. (Use a
maintained library such as `jose` in production.)

```javascript
const crypto = require("crypto");

const b64url = obj => Buffer.from(JSON.stringify(obj)).toString("base64url");

function sign(payload, secret) {
  const data = b64url({ alg: "HS256", typ: "JWT" }) + "." + b64url(payload);
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return data + "." + sig;
}

function verify(token, secret, nowSeconds) {
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "malformed" };
  const [h, p, s] = parts;
  const header = JSON.parse(Buffer.from(h, "base64url").toString());
  if (header.alg !== "HS256") return { ok: false, reason: "unexpected algorithm" };
  const expected = crypto.createHmac("sha256", secret).update(h + "." + p).digest();
  const given = Buffer.from(s, "base64url");
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return { ok: false, reason: "bad signature" };
  }
  const payload = JSON.parse(Buffer.from(p, "base64url").toString());
  if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) return { ok: false, reason: "expired" };
  return { ok: true, payload };
}

const SECRET = "change-me-to-a-long-random-value";
const now = 1_800_000_000;
const token = sign({ sub: "7", role: "USER", exp: now + 900 }, SECRET);
console.log(token.split(".").length, "parts");
console.log(verify(token, SECRET, now));

const [h, , s] = token.split(".");
const forged = h + "." + b64url({ sub: "7", role: "ADMIN", exp: now + 900 }) + "." + s;
console.log(verify(forged, SECRET, now));
console.log(verify(token, SECRET, now + 901));
```

Server-side CORS configuration looks like this in an Express app (other frameworks have equivalents):

```javascript norun
app.use(cors({
  origin: ["http://localhost:5173", "https://portal.example.org"],  // never "*" together with credentials
  credentials: true,                                                // allow cookies
  methods: ["GET", "POST", "PUT", "DELETE"],
}));
```

## Step-by-step walkthrough

1. `sign` builds `header.payload` and computes an HMAC-SHA256 over it with the server secret.
2. `verify` checks the structure, then refuses any algorithm other than the one it expects - accepting `alg: none`
   from the token itself is a famous vulnerability.
3. It recomputes the signature and compares with `timingSafeEqual`, which takes the same time whether the first or the
   last byte differs, so attackers cannot guess signatures byte by byte from response times.
4. Only after the signature is valid does it trust the payload and check `exp`.
5. The forged token reuses a valid signature with a changed payload (`role: ADMIN`) - verification fails.
6. The last call is one second past expiry and fails too. Note the payload was readable all along: anyone can see a
   JWT's claims, so never put passwords or personal data in it.

## Common mistakes

* **Decoding instead of verifying.** `JSON.parse(atob(payload))` tells you what the token *claims*, not whether it is
  genuine.
* **Weak or committed secrets.** A short secret can be brute-forced; a secret in Git is public. Use long random values
  from environment variables.
* **Tokens in localStorage without XSS protection.** Any injected script can steal them.
* **`Access-Control-Allow-Origin: *` with credentials**, or reflecting any origin. Allow an explicit list.
* **Thinking CORS secures the API.** It only restricts browsers; every endpoint still needs authentication and
  authorisation checks.
* **Authorising in the frontend only.** Hiding the Delete button is UX; the server must still return 403.
* **Leaking details at login.** "Wrong password" vs "no such user" lets attackers enumerate accounts. Say
  "invalid username or password", and rate-limit attempts.

## Mini assignment

Run one of the academy's starter backends and log in with the seeded `student` account using `curl`. Decode the
returned access token's payload by hand (split on `.`, base64url-decode the middle part) and list its claims. Call
`GET /api/students` with and without the `Authorization` header and note the status codes, then try a `DELETE` as the
student (expect 403). Finally, write one paragraph choosing sessions or JWT for the student portal project and
justify it.

## Summary

* Authentication = who you are; authorisation = what you may do; 401 vs 403.
* Sessions keep state on the server and are easy to revoke; JWTs are self-contained, signed and hard to revoke.
* Always verify a JWT's signature, algorithm and expiry; its payload is readable by anyone.
* Harden cookies with HttpOnly, Secure, SameSite and an expiry.
* CORS lets a server opt in to cross-origin reads by browsers; it is not access control.
