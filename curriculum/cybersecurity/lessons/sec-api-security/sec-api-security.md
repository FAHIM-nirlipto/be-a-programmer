---
id: sec-api-security
title: API Security
module: sec-api-security
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [sec-secure-coding]
objectives:
  - Explain why APIs need their own checks and name the main risks of the OWASP API Security Top 10 (2023).
  - Check access on three levels - the function, the object and the single property.
  - Prevent mass assignment and excessive data exposure with explicit lists of fields.
  - Limit requests, page sizes and body sizes, and return errors that help users but not attackers.
challenges: [sec-api-security-ch-appointment-patch, sec-api-security-ch-reset-review]
quiz:
  - type: choice
    question: "A logged-in customer changes `GET /orders/501` to `GET /orders/502` and sees a stranger's order. Which risk is this?"
    options:
      - "Broken Object Level Authorization (API1:2023)"
      - "Broken Authentication (API2:2023)"
      - "Security Misconfiguration (API8:2023)"
      - "Improper Inventory Management (API9:2023)"
    answer: 0
    explanation: The login worked, so authentication is fine. The server did not check whether this object belongs to this user. In the web world the same bug is often called IDOR.
  - type: output
    question: What does this print?
    code: |
      user = {"name": "Rina", "role": "customer"}
      body = {"name": "Rina A.", "role": "admin"}
      EDITABLE = {"name", "phone"}
      user.update({k: v for k, v in body.items() if k in EDITABLE})
      print(user)
    answer: "{'name': 'Rina A.', 'role': 'customer'}"
    explanation: Only listed fields are copied. The role in the request body has no effect. A plain user.update(body) would have made her an admin.
  - type: choice
    question: An endpoint returns the complete user record, and the mobile app shows only name and photo. Is that a problem?
    options:
      - "No, because the app hides the other fields"
      - "No, as long as the connection uses HTTPS"
      - "Yes, anyone can read the full response with ordinary developer tools"
      - "Only if the record contains a password hash"
    answer: 2
    explanation: Everything the server sends is in the user's hands. Filter on the server, with a list of fields that may go out.
  - type: choice
    question: Why does the safe handler answer 404 both for an order that does not exist and for an order of somebody else?
    options:
      - "Because 403 is not allowed in REST APIs"
      - "So that a stranger cannot find out which order numbers exist"
      - "Because it saves one database query"
      - "So that search engines do not list the order"
    answer: 1
    explanation: Two different answers would confirm that the object exists. The access is refused in both cases; the same answer only gives away less.
  - type: output
    question: What does this print?
    code: |
      def page_size(raw):
          try:
              n = int(raw)
          except (TypeError, ValueError):
              return 20
          return min(max(n, 1), 100)
      print(page_size("50"), page_size("1000000"), page_size("-5"), page_size(None))
    answer: "50 100 1 20"
    explanation: The value from the client is a wish. The server decides on the limits, so one request can never ask for the whole table.
  - type: choice
    question: A login endpoint allows 5 attempts per minute for each IP address. What does this not stop?
    options:
      - "One computer that tries 1,000 passwords for one account"
      - "Many computers that each try a few passwords for the same account"
      - "A script with an endless loop on one machine"
      - "A user who presses the button too often"
    answer: 1
    explanation: With many addresses each one stays below its limit. Count per account as well, and add MFA and alerts.
  - type: choice
    question: "`DELETE /users/7` is missing in the app for customers, but a customer can call it and it works. What was forgotten?"
    options:
      - "Hiding the address of the endpoint better"
      - "A check on the server whether this role may use this function"
      - "Validation of the number 7"
      - "A rate limit"
    answer: 1
    explanation: This is Broken Function Level Authorization (API5:2023). A button that is not shown protects nothing, because the API can be called without the app.
---

## Why it matters

A mobile app looks closed: a few buttons, a few screens. Behind it is an API, and the API does not know whether a request
comes from the app or from a script. The buttons are a suggestion; the API is the real door. Many data leaks through APIs
need no trick at all. Somebody changes a number in an address, adds one field to a JSON body, or asks for a million rows,
and the server politely does it.

You already know authentication, ownership checks and input validation. Now you put them together for one endpoint, so that
nothing is left open between them. As always: test only systems of your own, or with written permission.

## The simple explanation

OWASP publishes a separate list for APIs, the **API Security Top 10** (edition 2023). These entries concern the code that you
write every day:

| Risk | What goes wrong | The habit that prevents it |
|---|---|---|
| API1 Broken Object Level Authorization (BOLA) | any id is served to any user | ask "is it theirs?" for every object |
| API2 Broken Authentication | weak login, badly checked tokens | proven libraries, limits, MFA |
| API3 Broken Object Property Level Authorization | too many fields go in or out | a list of fields for each direction |
| API4 Unrestricted Resource Consumption | no limit on number, size or cost | limits on everything |
| API5 Broken Function Level Authorization | a normal user reaches an admin function | check the role on the server, deny by default |

The other five are access to sensitive business flows by machines (API6), server-side request forgery (API7), security
misconfiguration (API8), forgotten old versions and test endpoints (API9), and too much trust in the APIs of others (API10).

Three questions about access belong to **every** request:

1. **Function:** may this role call this operation at all?
2. **Object:** may this user touch this particular record?
3. **Property:** which fields may this user see, and which may they change?

**Mass assignment** is the usual failure of question 3 on the way in. The code copies the whole JSON body into the record, and a
curious user adds `"role": "admin"` or `"price": 1`. **Excessive data exposure** is the same failure on the way out: the
server returns the complete record and trusts the app to hide the rest.

**Limits** protect the machine and your bill: requests per minute, size of the body, rows per page, and codes or SMS per
account. A refused request gets status `429 Too Many Requests`, and a `Retry-After` header tells honest clients when to
come back.

**Errors** say what the caller can do differently, never how the system works inside.

## Real-world analogy

Think of a bank with safe-deposit boxes. The guard at the entrance checks your identity card (authentication). The door to the
vault opens only for customers with a box (function). Your key fits only your own box (object). And on the form you may
change your phone number, but the line "credit limit" is filled in by the bank (property). A bank that checks only the
card at the entrance has a friendly guard and no security.

## Visual explanation

```text
 PATCH /orders/502   token: rina   body: {"address": "...", "total": 1}
        |
        v
  [too many requests?] ------- yes --> 429 + Retry-After
        | no
  [valid token?] ------------- no ---> 401
        |
  [role may PATCH orders?] --- no ---> 403      API5  function
        |
  [order exists AND is hers?]  no ---> 404      API1  object
        |
  [only editable fields?] ---- no ---> 400      API3  property, way in
        |
     save, then answer with the PUBLIC fields   API3  property, way out
```

## Code example

A small model of an order API, without network or framework. First the version that many tutorials show, then the repaired one
for the same request.

```python
import copy

ORDERS = {
    501: {"id": 501, "owner": "rina", "address": "Mirpur", "total": 850, "status": "new", "risk_score": 12},
    502: {"id": 502, "owner": "karim", "address": "Uttara", "total": 4200, "status": "new", "risk_score": 71},
}
EDITABLE = {"address"}                              # what a customer may change
PUBLIC = ("id", "address", "total", "status")       # what a customer may see


def patch_order_unsafe(db, user, order_id, body):
    order = db[order_id]                            # any order
    order.update(body)                              # any field
    return 200, order                               # everything goes out


def patch_order(db, user, order_id, body):
    order = db.get(order_id)
    if order is None or order["owner"] != user:
        return 404, {"error": "order not found"}
    unknown = sorted(set(body) - EDITABLE)
    if unknown:
        return 400, {"error": f"cannot change: {', '.join(unknown)}"}
    address = body.get("address")
    if not isinstance(address, str) or not 3 <= len(address) <= 200:
        return 400, {"error": "address must have 3 to 200 characters"}
    order["address"] = address
    return 200, {field: order[field] for field in PUBLIC}


db = copy.deepcopy(ORDERS)
print("unsafe:", patch_order_unsafe(db, "rina", 502, {"total": 1}))

db = copy.deepcopy(ORDERS)
print("stranger:", patch_order(db, "rina", 502, {"address": "Dhanmondi"}))
print("price   :", patch_order(db, "rina", 501, {"address": "Dhanmondi", "total": 1}))
print("allowed :", patch_order(db, "rina", 501, {"address": "Dhanmondi 27"}))
print("unchanged total:", db[501]["total"], "| karim:", db[502]["address"])
```

## Step-by-step walkthrough

1. In `patch_order_unsafe` nothing looks dangerous, and it passes every test with an honest user. But Rina sets the total of
   Karim's order to 1 and also receives his address and the internal `risk_score`. Three failures in three lines.
2. `user` comes from the verified session or token, never from the body. Without a trustworthy user, every later check is
   worthless.
3. `order is None or order["owner"] != user` handles both cases with one answer. A stranger cannot tell a wrong number from
   somebody else's order.
4. `set(body) - EDITABLE` finds fields that a customer may not change. We refuse the request instead of silently ignoring the
   field: an honest developer sees the mistake at once, and an attack attempt can be logged.
5. All checks come **before** the first change. The third call contains a good address too, but nothing is saved.
6. The answer is built from `PUBLIC`. If somebody adds a column to the table next year, it stays inside until it is added to the
   list on purpose. A list of forbidden fields would fail in exactly this situation.
7. The last line proves it: Rina's total is still 850 and Karim's address is still Uttara. Security tests check not only the
   status code but also that nothing has changed.

## Another worked example

Correct access checks do not help if somebody tries ten thousand login codes in an hour. This limiter allows a number of
requests within a **sliding window**, separately for each key. The clock is passed in, so the example is the same in every run.

```python
from collections import defaultdict, deque


class RateLimiter:
    def __init__(self, limit, window):
        self.limit = limit
        self.window = window
        self.seen = defaultdict(deque)

    def check(self, key, now):
        """Return 0 if allowed, otherwise the seconds to wait."""
        times = self.seen[key]
        while times and times[0] <= now - self.window:
            times.popleft()
        if len(times) >= self.limit:
            return times[0] + self.window - now
        times.append(now)
        return 0


per_ip = RateLimiter(limit=20, window=60)
per_account = RateLimiter(limit=3, window=60)


def login(ip, account, code_ok, now):
    wait = max(per_ip.check(ip, now), per_account.check(account, now))
    if wait:
        return 429, {"error": "too many attempts"}, {"Retry-After": wait}
    if not code_ok:
        return 401, {"error": "wrong account or code"}, {}
    return 200, {"message": "welcome"}, {}


for now, ip in [(0, "10.0.0.1"), (10, "10.0.0.2"), (20, "10.0.0.3"), (30, "10.0.0.4")]:
    print(now, login(ip, "rina", False, now))
print(60, login("10.0.0.9", "rina", True, 60))
print(61, login("10.0.0.9", "sadia", False, 61))
```

What is new here:

* Four different addresses attack one account. No address reaches its own limit, but the limit **per account** stops the fourth
  attempt with `429` and `Retry-After: 30`.
* The window slides: at second 60 the attempt from second 0 no longer counts, and Rina can log in.
* A limit per account has a dark side. An attacker can lock Rina out on purpose. So keep the waiting time short and offer a
  second way, instead of blocking the account for good.
* The answer for a wrong code is `wrong account or code`. It does not reveal whether the account exists.
* This version lives in the memory of one process. With several servers the counters belong in a shared store such as Redis.

## Common mistakes

* **Checking the object only in `GET`.** `PATCH`, `DELETE`, file downloads and nested addresses (`/orders/502/invoice`) need the
  same check. Put it in one function that loads "the order of this user".
* **Trusting unguessable ids.** Random ids are useful, but they appear in links, logs and screenshots. They do not replace a check.
* **A list of forbidden fields.** It forgets the field that is added tomorrow. List what is allowed.
* **Believing headers from the client.** Anybody can write `X-Forwarded-For` or `X-User-Role`. Use the address only as your own
  proxy reports it, and the role only from the session.
* **No upper limit for `limit`.** `?limit=1000000` is an attack without any tools.
* **Forgotten doors.** `/api/v1` still runs without the new checks, and `/debug` is public. Keep a list of all endpoints and switch
  old ones off.
* **Exception text in the answer.** It names tables, files and libraries. Return a reference id and write the details to the log.

## Try it yourself

Three short drills. Continue with the code from this lesson in the Playground.

1. **The way out.** Write `get_order(db, user, order_id)` with the same rules as `patch_order`. Call it for Karim with 502 and
   print the sorted field names of the answer. *Expected:* `['address', 'id', 'status', 'total']`.
2. **Staff may do more.** Give `patch_order` a parameter `role`. Staff may change `status` as well and may open every order.
   *Expected:* `200` for staff with `{"status": "packed"}` on 502, and `400` for Karim with the same body.
3. **Limit test.** Create `RateLimiter(2, 10)` and call `check("a", t)` for t = 0, 4, 9, 10, 11. *Expected:* `0 0 1 0 3`.

After each drill, ask what the same request does with somebody else's id, one additional field, and an empty body.

## Mini assignment

Take an API that you built yourself, or design one for a small library. Make a table with one row for each endpoint and these
columns: who may call it, how the object is checked, which fields may come in, which go out, and which limit applies. Then write
three tests for one endpoint: a stranger's id, a forbidden field and a page size that is far too large. Each test must also
check that the data has not changed. Finish with a list of endpoints that nobody uses any more.

## Summary

* The API is the real door. Whatever the app hides is still reachable.
* Check three levels on the server for every request: function, object, property.
* Fields that come in and fields that go out each need a list of what is allowed.
* Limit requests per address **and** per account, and limit page and body sizes. Answer with `429` and `Retry-After`.
* Errors are short and equal for "does not exist" and "not yours"; details go to the log.
* Next: **dependencies and the supply chain** - the code in your API that you did not write.
