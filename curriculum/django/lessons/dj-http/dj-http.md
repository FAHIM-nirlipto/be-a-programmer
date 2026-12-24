---
id: dj-http
title: HTTP Requests and Responses
module: dj-http
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [dj-web-fundamentals]
objectives:
  - Read a raw HTTP request and response line by line.
  - Choose the right method - GET, POST, PUT, PATCH, DELETE - for an action.
  - Explain headers, the blank line and the body, and what Content-Type and Location do.
  - Connect raw HTTP to Django's HttpRequest and HttpResponse objects.
challenges: [dj-http-ch-parse-request, dj-http-ch-csrf-failed]
quiz:
  - type: choice
    question: A student clicks "Register" for an event. Which method should the form use?
    options: ["GET", "POST", "HEAD", "OPTIONS"]
    answer: 1
    explanation: Registering changes data on the server. GET must be safe (no side effects) because browsers, crawlers and prefetchers repeat GET requests freely.
  - type: output
    question: What does this print?
    code: |
      raw = "GET /events/?page=2 HTTP/1.1\r\nHost: campus.test\r\n\r\n"
      first = raw.split("\r\n")[0]
      method, target, version = first.split(" ")
      print(method, target.split("?")[0], version)
    answer: "GET /events/ HTTP/1.1"
    explanation: The request line has three parts separated by spaces. Splitting the target on ? removes the query string.
  - type: choice
    question: What separates the headers from the body in an HTTP message?
    options: ["A semicolon", "An empty line", "The word BODY", "A Content-Length header"]
    answer: 1
    explanation: Headers end at the first empty line (CRLF CRLF). Everything after it is the body. Content-Length tells the reader how many body bytes to expect.
  - type: choice
    question: After a successful POST that creates an event, what should a Django view usually return?
    options:
      - "200 with the same form again"
      - "A redirect (302) to the new event's page"
      - "404 because the event did not exist before"
      - "500 so the browser reloads"
    answer: 1
    explanation: The Post/Redirect/Get pattern sends the browser to a GET page, so refreshing does not submit the form twice.
  - type: output
    question: What does this print?
    code: |
      headers = {"content-type": "text/html", "content-length": "120"}
      print(headers.get("Content-Type"), headers.get("content-type"))
    answer: "None text/html"
    explanation: A plain dict is case-sensitive. HTTP header names are case-insensitive, which is why Django offers request.headers, a case-insensitive mapping.
  - type: output
    question: What does this print?
    code: |
      body = "Café"
      print(len(body), len(body.encode("utf-8")))
    answer: "4 5"
    explanation: The string has 4 characters, but in UTF-8 the letter é takes 2 bytes, so the encoded body is 5 bytes long. Content-Length counts bytes, which is why it must be computed from the encoded body.
  - type: choice
    question: "A browser sends a POST and receives `302 Found` with the header `Location: /events/jazz-night/`. What does it do next?"
    options:
      - "It shows an empty page, because the response has no body"
      - "It sends the same POST again to /events/jazz-night/"
      - "It sends a new GET request to /events/jazz-night/ and shows that response"
      - "It asks the user to confirm the form submission"
    answer: 2
    explanation: A redirect is an instruction to make another request. After a 302 the browser fetches the Location with GET, so the page the user finally sees is the result of a GET and can be refreshed without sending the form again.
exercise:
  prompt: >
    Write `build_response(status, reason, body)` so that it returns a raw HTTP/1.1 response string with a
    `Content-Type: text/plain` header, a correct `Content-Length` header, a blank line and the body. Lines end
    with `\r\n`. The program prints the response with `repr()` so you can see every character. The starter
    forgets the headers.
  language: python
  starter: |
    def build_response(status, reason, body):
        return f"HTTP/1.1 {status} {reason}\r\n{body}"

    print(repr(build_response(200, "OK", "Jazz Night")))
    print(repr(build_response(404, "Not Found", "")))
  expectedOutput: |
    'HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: 10\r\n\r\nJazz Night'
    'HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nContent-Length: 0\r\n\r\n'
  hint: Build a list of lines - status line, two headers, then an empty string - join them with "\r\n", then add one more "\r\n" and the body. Content-Length is len(body.encode()).
  solution: |
    def build_response(status, reason, body):
        lines = [
            f"HTTP/1.1 {status} {reason}",
            "Content-Type: text/plain",
            f"Content-Length: {len(body.encode('utf-8'))}",
        ]
        return "\r\n".join(lines) + "\r\n\r\n" + body

    print(repr(build_response(200, "OK", "Jazz Night")))
    print(repr(build_response(404, "Not Found", "")))
---

## Why it matters

Django hides HTTP behind friendly objects: `request.method`, `request.GET`, `request.POST`, `HttpResponse`,
`redirect()`. That is wonderful - until something breaks. "CSRF verification failed", a form that submits twice,
a JSON client that gets HTML back, a redirect that loses data: every one of those bugs is explained by the raw
text of the request or the response. If you can read that text, you can read the bug.

## The simple explanation

An HTTP message is just **text with a strict layout**. A request looks like this:

```text
POST /events/jazz-night/register/ HTTP/1.1        <- request line: METHOD TARGET VERSION
Host: campus.example.edu                          <- headers: Name: value
Content-Type: application/x-www-form-urlencoded
Cookie: sessionid=abc123; csrftoken=xyz789
Content-Length: 34
                                                  <- empty line = end of headers
csrfmiddlewaretoken=xyz789&seats=2                <- body (optional)
```

And a response:

```text
HTTP/1.1 302 Found                                <- status line: VERSION CODE REASON
Location: /events/jazz-night/
Content-Length: 0

```

The **method** says what you want to do with the resource:

| Method | Meaning | Changes data? | Campus Events example |
|---|---|---|---|
| GET | read it | no (safe) | show the list of events |
| POST | submit / create | yes | register for an event |
| PUT | replace it entirely | yes (idempotent) | API: replace an event |
| PATCH | change part of it | yes | API: change only the title |
| DELETE | remove it | yes (idempotent) | API: cancel an event |

*Idempotent* means "doing it twice has the same effect as doing it once". HTML forms can only send GET and POST;
PUT, PATCH and DELETE appear when you build APIs with Django REST Framework later in the track.

**Headers** carry metadata. A few you will meet constantly:

* `Host` - which site is being asked (one server can host many). Django checks it against `ALLOWED_HOSTS`.
* `Content-Type` - the format of the body: `text/html`, `application/json`, `multipart/form-data` (file uploads).
* `Cookie` / `Set-Cookie` - how the browser and server keep state between stateless requests.
* `Location` - where a 3xx redirect points.

## Real-world analogy

An HTTP message is a posted letter. The **envelope** has the address and stamps (the request line and headers);
the post office reads only the envelope. Inside is the **letter** (the body), which only the recipient reads. A
blank fold separates them. A GET is a postcard asking "please send me your catalogue"; a POST is a parcel
containing a filled-in application form. A redirect is a reply saying "we moved - write to this other address".

## Code example

This program parses a raw request the way a web server does before handing it to Django, then builds a redirect
response - the Post/Redirect/Get pattern in plain text.

```python
from urllib.parse import parse_qs

RAW = (
    "POST /events/jazz-night/register/ HTTP/1.1\r\n"
    "Host: campus.example.edu\r\n"
    "Content-Type: application/x-www-form-urlencoded\r\n"
    "Cookie: sessionid=abc123\r\n"
    "\r\n"
    "seats=2&note=front+row"
)

def parse_request(raw):
    head, _, body = raw.partition("\r\n\r\n")
    lines = head.split("\r\n")
    method, target, version = lines[0].split(" ")
    path, _, query = target.partition("?")
    headers = {}
    for line in lines[1:]:
        name, _, value = line.partition(":")
        headers[name.strip().lower()] = value.strip()
    form = parse_qs(body) if headers.get("content-type") == "application/x-www-form-urlencoded" else {}
    return {"method": method, "path": path, "query": parse_qs(query),
            "headers": headers, "form": form}

req = parse_request(RAW)
print(req["method"], req["path"])
print("host:", req["headers"]["host"])
print("form:", req["form"])

if req["method"] == "POST":
    response = "HTTP/1.1 302 Found\r\nLocation: /events/jazz-night/\r\nContent-Length: 0\r\n\r\n"
    print(response.split("\r\n")[0], "->", response.split("\r\n")[1])
```

## Step-by-step walkthrough

1. `raw.partition("\r\n\r\n")` splits at the first blank line: everything before is the head, everything after is
   the body.
2. The first head line is the request line. Splitting on spaces gives the method, the target and the HTTP version.
3. The target may carry a query string; `partition("?")` separates path from query.
4. Each remaining line is `Name: value`. Names are stored in lowercase because header names are case-insensitive.
5. A form body uses the same `key=value&key=value` encoding as a query string, and `+` means a space, so
   `parse_qs` decodes `note=front+row` to `['front row']`.
6. Because the method is POST, the "server" answers with **302 Found** and a `Location` header. The browser then
   makes a fresh GET to that location.

In Django the same information is waiting for you, already parsed:

```python norun
# events/views.py
from django.shortcuts import redirect, render

def register(request, slug):
    print(request.method)                  # "POST"
    print(request.path)                    # "/events/jazz-night/register/"
    print(request.headers["Host"])         # case-insensitive header access
    print(request.POST.get("seats"))       # "2" - always a string
    print(request.COOKIES.get("sessionid"))
    if request.method == "POST":
        # ... save the registration ...
        return redirect("events:detail", slug=slug)   # HttpResponseRedirect, status 302
    return render(request, "events/register.html", {"slug": slug})
```

## Another worked example

The first example read a **request** the way a server does. Now switch sides: this program is a tiny "browser"
that reads raw **responses** and follows redirects until it reaches a real page. The pretend site knows four
URLs; everything else is a 404.

```python
SITE = {
    ("GET", "/events"): (301, {"Location": "/events/"}, ""),
    ("GET", "/events/"): (200, {"Content-Type": "text/html; charset=utf-8"}, "<h1>Events</h1>"),
    ("POST", "/events/jazz-night/register/"): (302, {"Location": "/events/jazz-night/"}, ""),
    ("GET", "/events/jazz-night/"): (200, {"Content-Type": "text/html; charset=utf-8"}, "<p>Café stage</p>"),
}
REASONS = {200: "OK", 301: "Moved Permanently", 302: "Found", 404: "Not Found"}

def serve(method, path):
    status, headers, body = SITE.get((method, path), (404, {"Content-Type": "text/plain"}, "Not Found"))
    lines = [f"HTTP/1.1 {status} {REASONS[status]}"]
    lines += [f"{name}: {value}" for name, value in headers.items()]
    lines.append(f"Content-Length: {len(body.encode('utf-8'))}")
    return "\r\n".join(lines) + "\r\n\r\n" + body

def browse(method, path):
    while True:
        head, _, body = serve(method, path).partition("\r\n\r\n")
        status_line, *header_lines = head.split("\r\n")
        headers = dict(line.split(": ", 1) for line in header_lines)
        print(method, path, "->", status_line[9:], "| length", headers["Content-Length"])
        if "Location" not in headers:
            return body
        method, path = "GET", headers["Location"]   # a redirect is always followed with GET here

browse("GET", "/events")
print(browse("POST", "/events/jazz-night/register/"))
browse("GET", "/nope/")
```

What is new here:

* `serve` builds a complete response for **any** status: status line, the headers of that page, a
  `Content-Length` and the blank line. A URL that is not in `SITE` falls back to a 404 with the body `Not Found`.
* `browse` parses a response instead of a request. The first head line is the status line (`status_line[9:]` cuts
  off `HTTP/1.1 `), the rest are headers. `line.split(": ", 1)` splits only at the **first** colon, so a value
  such as `text/html; charset=utf-8` stays in one piece.
* A response with a `Location` header is not the end: the loop makes a new request to that address. The first
  call prints `GET /events -> 301 Moved Permanently | length 0` and then `GET /events/ -> 200 OK | length 15` -
  exactly what Django's `APPEND_SLASH` redirect looks like on the wire.
* The second call is Post/Redirect/Get seen from the browser: `POST /events/jazz-night/register/ -> 302 Found |
  length 0`, then `GET /events/jazz-night/ -> 200 OK | length 18`, and finally the body `<p>Café stage</p>`. That
  body has 17 characters but 18 bytes, because `é` needs two bytes in UTF-8 - `Content-Length` counts **bytes**.
* The last call prints `GET /nope/ -> 404 Not Found | length 9`. There is no `Location`, so the browser stops and
  would show the error page.

## Common mistakes

* **Changing data on GET.** A "delete" link that works via GET can be triggered by a crawler, a prefetching
  browser or an `<img>` tag on another site. Use POST for anything with side effects.
* **Returning 200 after a successful POST.** Refreshing the page re-submits the form - two registrations. Redirect.
* **Forgetting the CSRF token.** Django's `CsrfViewMiddleware` rejects POSTs without a valid token with
  *403 Forbidden - CSRF verification failed. Request aborted.* Put `{% csrf_token %}` inside every POST form.
* **Treating form values as numbers.** `request.POST["seats"]` is the string `"2"`. Convert and validate it - or
  better, let a Django Form do it.
* **Looking for POST data in request.POST for JSON clients.** `request.POST` only holds form-encoded or multipart
  data. A JSON body lives in `request.body` (bytes) and must be decoded with `json.loads`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Read a status line.** Split `"HTTP/1.1 404 Not Found"` into its three parts (use `split(" ", 2)` so the
   reason stays together) and print the code as an `int` and the reason. *Expected:* `404 Not Found`.
2. **Count the headers.** Take the `RAW` request of the code example and print how many header lines it has and
   the value of its `Content-Type` header. *Expected:* `3` and `application/x-www-form-urlencoded`.
3. **Safe or not?** Write `is_safe(method)` that returns `True` only for `GET`, `HEAD` and `OPTIONS` (in any
   letter case), and print the result for `get`, `POST`, `DELETE` and `HEAD` on one line.
   *Expected:* `True False False True`.

If a result differs, print the raw text with `repr()` first - the `\r\n` characters you cannot normally see are
usually where the surprise is hiding.

## Mini assignment

Extend the code example so that `parse_request` also returns the cookies as a dict (split the `Cookie` header on
`; ` and then on `=`). Then write a second raw request - a GET to `/events/?page=3&tag=music&tag=free` - and print
how many tags it asks for. Finally, change the response builder so a GET returns `200 OK` with a short HTML body
and a correct `Content-Length`.

## Summary

* A request is: request line, headers, blank line, optional body. A response is: status line, headers, blank line,
  body.
* Use GET to read, POST to change; PUT/PATCH/DELETE belong to APIs.
* Headers such as `Host`, `Content-Type`, `Cookie` and `Location` carry the metadata that makes the web work.
* After a successful POST, redirect (Post/Redirect/Get).
* Django parses all of this into `HttpRequest` (`method`, `path`, `GET`, `POST`, `headers`, `COOKIES`, `body`)
  and turns your `HttpResponse` back into raw text.
