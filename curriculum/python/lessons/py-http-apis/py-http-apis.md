---
id: py-http-apis
title: HTTP and APIs
module: py-http-apis
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-json-csv, py-dicts]
objectives:
  - Describe an HTTP request and response - method, URL, headers, body and status code.
  - Explain REST conventions and choose the right method and status code for an operation.
  - Parse and validate JSON responses with the json module and handle error responses.
  - Understand what a library like urllib or requests does on your behalf.
challenges: [py-http-apis-ch-parse-json-response]
quiz:
  - type: choice
    question: Which HTTP method should create a new resource in a REST API?
    options: ["GET", "POST", "DELETE", "HEAD"]
    answer: 1
    explanation: POST to a collection (POST /api/orders) creates a new item. GET reads, PUT/PATCH update, DELETE removes.
  - type: choice
    question: An API returns status 404. What does it mean?
    options:
      - "The server crashed"
      - "The requested resource was not found"
      - "You are not logged in"
      - "The request succeeded but there is no body"
    answer: 1
    explanation: 4xx means the client asked for something wrong; 404 specifically means not found. 401 is unauthenticated, 5xx are server errors, 204 is success without body.
  - type: output
    question: What does this print?
    code: |
      import json
      body = '{"id": 7, "tags": ["new", "sale"], "price": null, "active": true}'
      data = json.loads(body)
      print(data["price"], data["active"], len(data["tags"]))
    answer: "None True 2"
    explanation: JSON null becomes None, true becomes True, arrays become lists.
  - type: choice
    question: Which status code range means "the server failed even though the request may have been fine"?
    options: ["2xx", "3xx", "4xx", "5xx"]
    answer: 3
    explanation: 5xx (500, 502, 503, 504) are server-side errors; these are often worth retrying later, unlike most 4xx errors.
  - type: choice
    question: What is the purpose of the Content-Type header in a POST request?
    options:
      - "It tells the server which format the request body is in, e.g. application/json"
      - "It sets the response language"
      - "It encrypts the body"
      - "It is required only for GET"
    answer: 0
    explanation: The server uses Content-Type to decide how to parse the body. Accept tells it which format you want back.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import urlencode
      print(urlencode({"q": "tea & milk", "page": 2}))
    answer: "q=tea+%26+milk&page=2"
    explanation: urlencode turns spaces into + and escapes & as %26, so the value cannot be mistaken for a second parameter.
  - type: choice
    question: A client sends POST /v1/orders and the network times out before any response arrives. Why is blindly repeating the request risky?
    options:
      - "POST requests can never be sent twice"
      - "The server may already have created the order, so a retry can create a duplicate"
      - "The second request will always return 404"
      - "Timeouts permanently block the client"
    answer: 1
    explanation: A timeout does not say whether the server did the work. GET is safe to repeat; for POST, APIs often offer an idempotency key so the server can recognise a repeat.
exercise:
  prompt: >
    The string `raw` is a typical API response body. Parse it with `json.loads`, print the number of users, then
    each active user's name in upper case, then `page 1 of 3`.
  language: python
  starter: |
    import json

    raw = """
    {
      "data": [
        {"id": 1, "name": "rina", "active": true},
        {"id": 2, "name": "tamim", "active": false},
        {"id": 3, "name": "nadia", "active": true}
      ],
      "meta": {"page": 1, "pages": 3}
    }
    """

    print(raw)
  expectedOutput: |
    3 users
    RINA
    NADIA
    page 1 of 3
  hint: data = json.loads(raw). The list is data["data"]; pagination is in data["meta"].
  solution: |
    import json

    raw = """
    {
      "data": [
        {"id": 1, "name": "rina", "active": true},
        {"id": 2, "name": "tamim", "active": false},
        {"id": 3, "name": "nadia", "active": true}
      ],
      "meta": {"page": 1, "pages": 3}
    }
    """

    data = json.loads(raw)
    users = data["data"]
    print(f"{len(users)} users")
    for user in users:
        if user["active"]:
            print(user["name"].upper())
    meta = data["meta"]
    print(f"page {meta['page']} of {meta['pages']}")
---

## Why it matters

Modern software is a network of programs talking to each other. Your weather app asks a weather service; an online
shop asks a payment provider; a Django backend answers a React frontend; a data script pulls exchange rates every
morning. Nearly all of this talk uses **HTTP**, and the programs expose **APIs** (Application Programming
Interfaces) that usually exchange **JSON**.

As a Python developer you will both **consume** APIs (call someone else's service) and **build** them (Django REST
Framework, FastAPI, Flask). Either way you must understand requests, responses, status codes and JSON well enough
to read API documentation and debug a failing call.

## The simple explanation

An HTTP conversation is always **one request, one response**.

**Request** (client -> server):

* **Method** - what you want to do: `GET` (read), `POST` (create), `PUT` (replace), `PATCH` (partly update),
  `DELETE` (remove).
* **URL** - which resource: `https://api.example.com/v1/orders/42?expand=items`. The part after `?` is the
  **query string** (key=value pairs).
* **Headers** - metadata: `Accept: application/json`, `Content-Type: application/json`,
  `Authorization: Bearer <token>`.
* **Body** (optional) - data, usually JSON, for POST/PUT/PATCH.

**Response** (server -> client):

* **Status code** - the outcome as a number:

| Range | Meaning | Common codes |
|---|---|---|
| 2xx | success | 200 OK, 201 Created, 204 No Content |
| 3xx | go elsewhere | 301/302 redirect, 304 Not Modified |
| 4xx | client mistake | 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable, 429 Too Many Requests |
| 5xx | server failure | 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Timeout |

* **Headers** - `Content-Type`, `Location` (where a created resource lives), `Retry-After`...
* **Body** - the data or an error description.

**REST** is a widely used style: URLs name *things* (`/orders`, `/orders/42`), methods say *what to do*.

## Real-world analogy

Ordering in a restaurant. You (the client) give the waiter (HTTP) an order slip: what you want (method + URL),
notes like "no onions, I pay by card" (headers) and maybe extra details (body). The kitchen (server) sends back a
plate plus a word from the waiter: "Here you go" (200), "We added your new reservation" (201), "We don't have that
dish" (404), "Kitchen is on fire, come back later" (503). The **menu** is the API documentation.

## Visual explanation

```text
 POST /v1/orders HTTP/1.1                         HTTP/1.1 201 Created
 Host: api.shop.example                           Content-Type: application/json
 Content-Type: application/json                   Location: /v1/orders/42
 Authorization: Bearer eyJhbGciOi...
                                          ---->   {"id": 42, "status": "pending",
 {"product_id": 7, "qty": 2}              <----    "total": 1300}
```

## Code example

The networking part needs internet access, so it is shown without running. `urllib.request` is in the standard
library; the next lesson uses the friendlier `requests` package.

```python norun
import json
import urllib.request

req = urllib.request.Request(
    "https://api.github.com/repos/python/cpython",
    headers={"Accept": "application/json", "User-Agent": "be-a-programmer-demo"},
)
with urllib.request.urlopen(req, timeout=10) as resp:     # raises HTTPError for 4xx/5xx
    print(resp.status, resp.headers["Content-Type"])
    data = json.load(resp)
print(data["full_name"], data["stargazers_count"])
```

The part you will write most often - turning a response into safe Python data - runs anywhere:

```python
import json
from http import HTTPStatus

responses = [
    (200, '{"id": 42, "status": "paid", "items": [{"sku": "PEN", "qty": 2}]}'),
    (404, '{"error": "order not found"}'),
    (500, "<html>Internal Server Error</html>"),
]

for status, body in responses:
    reason = HTTPStatus(status).phrase
    if 200 <= status < 300:
        order = json.loads(body)
        qty = sum(item["qty"] for item in order.get("items", []))
        print(f"{status} {reason}: order {order['id']} is {order['status']} ({qty} items)")
    else:
        try:
            message = json.loads(body).get("error", "unknown error")
        except json.JSONDecodeError:
            message = "non-JSON error body"
        kind = "client error" if status < 500 else "server error - retry later"
        print(f"{status} {reason}: {message} [{kind}]")

payload = {"product_id": 7, "qty": 2, "note": None}
print(json.dumps(payload))             # what you would send as the request body
```

## Step-by-step walkthrough

1. In the `urllib` example, `Request` bundles URL and headers. `urlopen` sends a GET (the default when there is no
   body) and returns a response object usable in `with`. Always set a **timeout** - without one, a hanging server
   can freeze your program forever.
2. `json.load(resp)` parses the body stream into dicts and lists.
3. In the runnable part, each tuple simulates a response: status code and body text.
4. `HTTPStatus(status).phrase` turns `404` into `Not Found` - the standard library knows every official code.
5. For 2xx we parse JSON and read fields. `order.get("items", [])` tolerates a missing key instead of crashing.
6. For errors we *try* to parse JSON, because many APIs return `{"error": ...}`, but a proxy or crashed server might
   return HTML. Catching `json.JSONDecodeError` keeps the program alive and the message useful.
7. We separate 4xx (fix your request - retrying will not help) from 5xx (server trouble - retry with backoff).
8. `json.dumps` converts Python to JSON for request bodies: `None` becomes `null`, `True` becomes `true`.

## Another worked example

The first example was the **client** side. Now look from the **server** side: given a method and a path, which status
code and body should an API return? This tiny in-memory "orders API" uses no network at all, so you can run it and
see REST conventions as plain Python.

```python
import json

orders = {1: {"id": 1, "item": "tea"}}


def handle(method, path, body=None):
    parts = path.strip("/").split("/")
    if parts[0] != "orders":
        return 404, {"error": "unknown resource"}
    if len(parts) == 1 and method == "POST":
        data = json.loads(body or "{}")
        if "item" not in data:
            return 422, {"error": "item is required"}
        new_id = max(orders, default=0) + 1
        orders[new_id] = {"id": new_id, "item": data["item"]}
        return 201, orders[new_id]
    if len(parts) == 2 and method in ("GET", "DELETE"):
        order_id = int(parts[1])
        if order_id not in orders:
            return 404, {"error": "order not found"}
        if method == "GET":
            return 200, orders[order_id]
        del orders[order_id]
        return 204, None
    return 405, {"error": "method not allowed"}


print(handle("POST", "/orders", '{"item": "rice"}'))
print(handle("POST", "/orders", "{}"))
print(handle("GET", "/orders/2"))
print(handle("DELETE", "/orders/2"))
print(handle("GET", "/orders/2"))
print(handle("PUT", "/orders"))
```

What is new here:

* The **URL picks the resource** (`/orders` or `/orders/2`) and the **method picks the action**.
* Creating answers `201` with the new object; deleting answers `204` with no body.
* A well-formed request with a missing field gets `422`; a method that the URL does not support gets `405`.
* The output is `(201, {'id': 2, 'item': 'rice'})`, `(422, {'error': 'item is required'})`,
  `(200, {'id': 2, 'item': 'rice'})`, `(204, None)`, `(404, {'error': 'order not found'})` and
  `(405, {'error': 'method not allowed'})`.

## Common mistakes

* **Assuming every response is 200** and parsing the body blindly. Check the status first.
* **No timeout** on network calls.
* **Trusting the shape of external JSON.** Keys can be missing or `null`; validate before use.
* **Putting secrets in the URL** (`?api_key=...`) where they end up in logs. Use headers.
* **Building query strings by hand** with `+` - spaces and `&` in values break them. Use `urllib.parse.urlencode`.
* **Retrying everything**, including 400 and 401 errors that will never succeed, or retrying POST requests that may
  create duplicates.
* **Confusing 401 and 403**: 401 means "who are you?" (missing/invalid credentials), 403 means "I know you, but you
  are not allowed".

## Try it yourself

Three short drills. All of them run in the Playground without internet access.

1. **Name the status.** Use `HTTPStatus(code).phrase` to print the phrases for `201`, `401` and `503`. *Expected:*
   `Created`, `Unauthorized`, `Service Unavailable`.
2. **Take a URL apart.** Use `urlsplit` and `parse_qs` from `urllib.parse` on
   `https://api.example.com/v1/orders?status=paid&page=3` and print the path and the query. *Expected:*
   `/v1/orders` and `{'status': ['paid'], 'page': ['3']}`.
3. **Retry or not?** Write `should_retry(method, status)` that returns `True` only for a `GET` with status `429` or
   any `5xx`. *Expected:* `("GET", 503)` gives `True`, `("GET", 404)` gives `False`, `("POST", 503)` gives `False`.

Read real API documentation with the same three questions: which method, which URL, which status codes?

## Mini assignment

Pick a public API without authentication (for example a public holidays or exchange-rate API) and read its
documentation. Write down for two endpoints: method, URL, query parameters, an example response and the possible
error codes. Then write a pure function `summarise(status: int, body: str) -> str` that handles success, a JSON error,
and a non-JSON error exactly as in the example, and test it with three hand-written response strings.

## Summary

* HTTP = request (method, URL, headers, optional body) + response (status, headers, body).
* REST: nouns in URLs, verbs as methods; 2xx success, 4xx client error, 5xx server error.
* JSON maps to Python dicts, lists, str, int/float, `True`/`False` and `None` via `json.loads`/`json.dumps`.
* Check the status, set timeouts, validate the JSON shape and handle non-JSON error bodies.
* Next: doing all this comfortably with the **requests** library.
