---
id: fund-http-json
title: HTTP, HTTPS and JSON
module: fund-http-json
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-how-software-works]
objectives:
  - Describe an HTTP request and response, including method, path, headers, body and status code.
  - Choose the right HTTP method (GET, POST, PUT, PATCH, DELETE) for an action.
  - Explain what HTTPS adds on top of HTTP.
  - Read and write JSON and convert it to and from Python data with the json module.
challenges: [fund-http-json-ch-read-json]
quiz:
  - type: choice
    question: A mobile app wants to create a new order on the server. Which HTTP method fits best?
    options: ["GET", "POST", "DELETE", "HEAD"]
    answer: 1
    explanation: POST sends data to the server to create something new. GET only reads, DELETE removes.
  - type: choice
    question: The server answers with status 404. What does that mean?
    options:
      - "Everything worked"
      - "The server crashed"
      - "The requested resource was not found"
      - "You must log in first"
    answer: 2
    explanation: 4xx codes mean the client asked for something wrong; 404 is "Not Found". A crash is 500, a missing login is 401.
  - type: output
    question: What does this print?
    code: |
      import json
      text = '{"name": "Rina", "age": 21}'
      data = json.loads(text)
      print(data["age"] + 1)
    answer: "22"
    explanation: json.loads turns the JSON text into a Python dict, and the age arrives as a real number, so 21 + 1 = 22.
  - type: output
    question: What does this print?
    code: |
      import json
      print(json.dumps({"ok": True, "items": []}))
    answer: '{"ok": true, "items": []}'
    explanation: json.dumps writes Python True as JSON true (lower case) and an empty list as [].
  - type: choice
    question: What does the S in HTTPS add?
    options:
      - "Speed - pages load twice as fast"
      - "Encryption and a check that you are talking to the real server"
      - "Support for JSON"
      - "Nothing, it is just a newer name"
    answer: 1
    explanation: HTTPS wraps HTTP in TLS, which encrypts the traffic and uses a certificate to prove the server's identity.
  - type: output
    question: What does this print?
    code: |
      import json
      data = json.loads('{"items": [{"price": 20}, {"price": 35}], "coupon": null}')
      print(len(data["items"]), data["items"][1]["price"], data["coupon"])
    answer: "2 35 None"
    explanation: The array becomes a list with two dicts, index 1 is the second item, and JSON null becomes Python None.
  - type: choice
    question: A client sends a POST request whose body is broken JSON. Which status code should a good API return?
    options: ["200 OK", "400 Bad Request", "404 Not Found", "301 Moved Permanently"]
    answer: 1
    explanation: The mistake is in what the client sent, so it is a 4xx error, and 400 means the request itself is bad.
---

## Why it matters

Almost every program a professional developer writes talks to another program over a network. A banking app asks a
server for your balance, a weather widget asks an API for today's forecast, and a backend you build will answer
thousands of such questions per minute. The language they almost all use is **HTTP**, and the data they most often
exchange is **JSON**. If you understand these two, you can read any API documentation, debug "why is my page
empty?" problems in the browser's Network tab, and build your own backend in Java, Python or JavaScript later in
your career path.

## The simple explanation

**HTTP** (HyperText Transfer Protocol) is a set of rules for a conversation with exactly two turns:

1. The **client** (a browser, a mobile app, a script) sends a **request**.
2. The **server** sends back a **response**.

Then the conversation is over. HTTP is *stateless*: the server does not automatically remember you between
requests. Logins work by sending a token or cookie with every request.

A **request** has:

* a **method** - the verb, what you want to do (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
* a **URL / path** - the noun, which thing you mean (`/api/students/7`)
* **headers** - extra labels such as `Content-Type: application/json` or `Authorization: Bearer abc123`
* an optional **body** - the data you send, usually with POST, PUT and PATCH

A **response** has:

* a **status code** - a three-digit number that says how it went
* **headers** - for example `Content-Type` again
* a **body** - the data, often JSON or HTML

| Method | Meaning | Example |
|---|---|---|
| `GET` | read something | `GET /api/students` |
| `POST` | create something new | `POST /api/students` with the new student in the body |
| `PUT` | replace something completely | `PUT /api/students/7` |
| `PATCH` | change part of something | `PATCH /api/students/7` with `{"phone": "..."}` |
| `DELETE` | remove something | `DELETE /api/students/7` |

Status codes come in families: **2xx** success (`200 OK`, `201 Created`, `204 No Content`), **3xx** redirect
(`301 Moved Permanently`), **4xx** the client made a mistake (`400 Bad Request`, `401 Unauthorized`,
`403 Forbidden`, `404 Not Found`), **5xx** the server failed (`500 Internal Server Error`, `503 Service
Unavailable`).

**HTTPS** is HTTP sent through an encrypted tunnel called **TLS**. Anyone in between (the café Wi-Fi, your
internet provider) sees only scrambled bytes, and the server shows a **certificate** that proves it really is
`yourbank.com`. Today every real website should use HTTPS.

**JSON** (JavaScript Object Notation) is a plain-text format for structured data. It has only six kinds of value:
objects `{ }`, arrays `[ ]`, strings in double quotes, numbers, `true`/`false`, and `null`.

## Real-world analogy

Think of ordering at a restaurant counter. You (the client) hand the cashier a written order slip: the
*method* is "I want to order" (POST), the *path* is "the burger menu", the *headers* are notes like "takeaway" and
"paying by card", and the *body* is the list of items. The kitchen (the server) hands back a tray with a receipt:
the receipt's status line says "Order ready" (200) or "We are out of that item" (404), and the tray itself is the
body. The cashier does not remember you after you leave - next time you need to show your loyalty card again. That
is statelessness. HTTPS is the same exchange done inside a sealed envelope that only you and the kitchen can open.

## Visual explanation

```text
  CLIENT (browser / app)                         SERVER (api.school.example)
  +----------------------------+                 +-----------------------------+
  | GET /api/students/7 HTTP/1.1|  ---request-->  | find student 7 in database  |
  | Host: api.school.example    |                 |                             |
  | Accept: application/json    |                 |                             |
  +----------------------------+                 +-----------------------------+
                                  <--response---
  +--------------------------------------------------------------+
  | HTTP/1.1 200 OK                                              |
  | Content-Type: application/json                               |
  |                                                              |
  | {"id": 7, "name": "Rina", "courses": ["Math", "Physics"]}    |
  +--------------------------------------------------------------+
```

## Code example

Python's standard library has a `json` module. The program below plays both sides: it builds the JSON body a
client would send, then "receives" a response body and reads it.

```python
import json

# 1. A client prepares a POST body: Python dict -> JSON text
new_student = {"name": "Karim", "age": 19, "active": True, "phone": None}
body = json.dumps(new_student)
print("Request body:", body)

# 2. The server answers with JSON text
response_text = '''
{
  "id": 42,
  "name": "Karim",
  "courses": ["Math", "Physics"],
  "address": {"city": "Dhaka", "zip": "1207"}
}
'''

# 3. The client turns the JSON text back into Python data
student = json.loads(response_text)
print("Type after loads:", type(student).__name__)
print("Id:", student["id"])
print("First course:", student["courses"][0])
print("City:", student["address"]["city"])
print("Number of courses:", len(student["courses"]))

# 4. Pretty-print for humans (useful when debugging)
print(json.dumps(student["address"], indent=2))
```

And this is what the same idea looks like when you really call a server. It needs the network, so it is not
runnable here:

```python norun
import json
import urllib.request

with urllib.request.urlopen("https://api.example.com/students/42") as resp:
    print(resp.status)                       # e.g. 200
    print(resp.headers["Content-Type"])      # e.g. application/json
    student = json.loads(resp.read().decode("utf-8"))
    print(student["name"])
```

## Step-by-step walkthrough

1. `json.dumps(new_student)` ("dump string") converts the dictionary to JSON text. Notice in the output that
   Python's `True` becomes `true` and `None` becomes `null` - JSON has its own spelling.
2. `response_text` is just a string. Until we parse it, Python cannot know that `"id"` is a key - it is only
   characters.
3. `json.loads(response_text)` ("load string") parses the text. A JSON object becomes a `dict`, an array becomes a
   `list`, numbers become `int` or `float`.
4. `student["courses"][0]` walks into the structure: first the `courses` key, then the first element of that list.
5. `student["address"]["city"]` reads a nested object - JSON objects can contain other objects.
6. `json.dumps(..., indent=2)` adds line breaks and spaces. Servers send compact JSON to save bytes; humans read the
   indented version.
7. In the `norun` example, `urlopen` sends a real `GET` request. `resp.status` is the status code and
   `resp.read()` returns the body as bytes, which we decode to text and then parse.

## Another worked example

You are writing the server side of a small to-do API. It must choose the right status code for good requests and for
bad ones, including a body that is not valid JSON.

```python
import json

todos = {1: "Buy milk"}

def handle(method, path, body=""):
    if path == "/api/todos" and method == "POST":
        try:
            data = json.loads(body)
        except json.JSONDecodeError:
            return 400, {"error": "body is not valid JSON"}
        if "title" not in data:
            return 400, {"error": "title is required"}
        new_id = max(todos, default=0) + 1
        todos[new_id] = data["title"]
        return 201, {"id": new_id, "title": data["title"]}
    if path == "/api/todos/1" and method == "DELETE":
        if todos.pop(1, None) is None:
            return 404, {"error": "not found"}
        return 204, None
    return 404, {"error": "not found"}

requests = [
    ("POST", "/api/todos", '{"title": "Call mum"}'),
    ("POST", "/api/todos", "{title: oops}"),
    ("DELETE", "/api/todos/1", ""),
    ("DELETE", "/api/todos/1", ""),
]
for method, path, body in requests:
    status, answer = handle(method, path, body)
    print(method, status, json.dumps(answer))
```

What is new here:

* `try` / `except json.JSONDecodeError` catches bad input, so the server answers with `400` instead of crashing.
* `201 Created` reports that something new now exists, and the body returns its id.
* `204 No Content` means "done, and there is nothing to send back".
* Deleting the same thing twice gives `404` the second time, because it is already gone.
* The output is `POST 201 {"id": 2, "title": "Call mum"}`, `POST 400 {"error": "body is not valid JSON"}`,
  `DELETE 204 null` and `DELETE 404 {"error": "not found"}`.

## Common mistakes

* **Single quotes in JSON.** `{'name': 'Rina'}` is valid Python but **invalid JSON**. JSON strings and keys always
  use double quotes.
* **Trailing commas.** `[1, 2, 3,]` is rejected by `json.loads` with a `JSONDecodeError`.
* **Treating JSON text as a dict.** `response_text["id"]` fails because a string is not a dictionary. Parse it
  first with `json.loads`.
* **Using GET to change data.** A GET request should never delete or modify anything. Browsers, caches and search
  engine crawlers repeat GET requests freely.
* **Ignoring the status code.** Many beginners read the body without checking if the status was 200. A 500 page
  often has a body too - an error message, not your data.
* **Confusing 401 and 403.** 401 means "I do not know who you are - log in". 403 means "I know who you are, and you
  are not allowed".
* **Sending passwords over plain HTTP.** Without HTTPS anyone on the same network can read them.

```python norun
import json
json.loads("{'name': 'Rina'}")   # json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes
```

## Try it yourself

Extend the worked example and check the status codes.

1. Send a `POST` with the body `{"name": "x"}`.
   *Expected:* `400` with `title is required`.
2. Send `GET /api/todos`, before adding any code for it.
   *Expected:* `404`.
3. Add a branch so that `GET /api/todos` returns `200` and all the to-dos, then send that request first.
   *Expected:* `GET 200 {"1": "Buy milk"}` (JSON keys are always strings).

Decide the status code first, then write the code that produces it.

## Mini assignment

Open any website in Chrome, Edge or Firefox, press **F12**, choose the **Network** tab and reload the page. Click
three different rows and for each write down: the method, the URL, the status code and the `Content-Type` of the
response. Find at least one response whose type is `application/json` and look at its body in the *Preview* tab.

Then write a small Python program that stores a JSON description of your favourite book (title, author, year,
a list of three genres, and an `available` flag) as a string, parses it with `json.loads`, and prints
"<title> by <author> (<year>)" followed by the number of genres.

## Summary

* HTTP is a request/response conversation: method + path + headers + body in, status code + headers + body out.
* GET reads, POST creates, PUT replaces, PATCH updates part, DELETE removes.
* Status families: 2xx success, 3xx redirect, 4xx client mistake, 5xx server failure.
* HTTPS = HTTP inside TLS: encrypted, and the server proves its identity with a certificate.
* JSON is text with objects, arrays, strings, numbers, booleans and null; in Python use `json.loads` and
  `json.dumps`.
* Next you will look one layer lower: how the request even finds the server, with IP addresses, DNS and ports.
