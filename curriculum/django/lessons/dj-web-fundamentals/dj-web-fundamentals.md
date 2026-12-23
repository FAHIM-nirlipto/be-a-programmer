---
id: dj-web-fundamentals
title: How the Web Works
module: dj-web-fundamentals
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: []
objectives:
  - Describe what happens between typing a URL and seeing a page.
  - Name the parts of a URL - scheme, host, port, path, query string and fragment.
  - Explain the roles of client, server, DNS and a web framework such as Django.
  - Read HTTP status code classes (2xx, 3xx, 4xx, 5xx) and know who is to blame for each.
challenges: [dj-web-fundamentals-ch-status-classes]
quiz:
  - type: choice
    question: In the URL https://campus.example.edu/events/?page=2#top, which part is never sent to the server?
    options: ["/events/", "page=2", "#top", "campus.example.edu"]
    answer: 2
    explanation: The fragment (everything after #) stays inside the browser. It is used to jump to a place on the page.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import urlsplit
      parts = urlsplit("http://localhost:8000/events/?q=jazz")
      print(parts.port, parts.path, parts.query)
    answer: "8000 /events/ q=jazz"
    explanation: urlsplit breaks the URL into named pieces. The port is converted to an int, the path keeps its slashes, and the query has no leading question mark.
  - type: choice
    question: A page returns status 500. Whose problem is it most likely to be?
    options: ["The user typed a wrong URL", "The server code crashed", "The browser cache is old", "The user is not logged in"]
    answer: 1
    explanation: 5xx codes mean the server failed while handling a valid request - usually a bug or an outage on the server side.
  - type: choice
    question: What job does DNS do?
    options:
      - "It renders HTML into pixels"
      - "It turns a host name like campus.example.edu into an IP address"
      - "It stores the database for Django"
      - "It encrypts the request"
    answer: 1
    explanation: DNS is the phone book of the internet. The browser must know the IP address before it can open a connection.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import parse_qs
      params = parse_qs("tag=music&tag=free&page=2")
      print(len(params["tag"]), params["page"][0])
    answer: "2 2"
    explanation: parse_qs collects every value of a key into a list. tag appears twice, so its list has 2 items; page appears once, so its list is ['2'] and item 0 is the string 2.
  - type: choice
    question: The HTML of an event page mentions 2 stylesheets, 1 script and 3 images, all on the same server. How many HTTP requests does the browser make to show the complete page (nothing is cached)?
    options: ["1", "6", "7", "It depends on how many DNS lookups are needed"]
    answer: 2
    explanation: One request fetches the HTML, and then the browser makes one more request for every file the HTML mentions - 1 + 2 + 1 + 3 = 7. Each of them is a separate request/response round trip.
exercise:
  prompt: >
    The program reads one URL from stdin and should print four lines - `scheme`, `host`, `path` and the value
    of the `page` query parameter (print `1` if it is missing). Right now it prints the whole URL. Use
    `urllib.parse.urlsplit` and `parse_qs` to fix it.
  language: python
  input: "https://campus.example.edu/events/?page=3&sort=date\n"
  starter: |
    from urllib.parse import urlsplit, parse_qs

    url = input().strip()
    print(url)
  expectedOutput: |
    https
    campus.example.edu
    /events/
    3
  hint: urlsplit(url) gives .scheme, .hostname, .path and .query. parse_qs(query) returns a dict of lists, so use .get("page", ["1"])[0].
  solution: |
    from urllib.parse import urlsplit, parse_qs

    url = input().strip()
    parts = urlsplit(url)
    params = parse_qs(parts.query)
    print(parts.scheme)
    print(parts.hostname)
    print(parts.path)
    print(params.get("page", ["1"])[0])
---

## Why it matters

Django is a tool for answering questions that browsers ask. Before you can write a good answer you need to know
what the question looks like, who is asking it and how the answer travels back. Developers who skip this step end
up guessing: they do not know why a form "does nothing", why a page is cached, or why a redirect loops forever.
Developers who understand the round trip debug those problems in minutes.

Throughout this track you will build **Campus Events**, a site where students browse events, register for them and
organisers manage venues. Every feature in that site is, underneath, one more round trip between a browser and a
server. This lesson draws the map you will use for the rest of the track.

## The simple explanation

The web is a conversation between two programs:

* The **client** - usually a browser, sometimes a mobile app or a script - *asks* for something.
* The **server** - a program running on a computer somewhere - *answers*.

The conversation follows a fixed set of rules called **HTTP** (HyperText Transfer Protocol). The client sends a
**request**; the server sends back exactly one **response**. Then the conversation is over. HTTP is *stateless*:
the server does not automatically remember the previous request. (Cookies and sessions, which you will meet in the
Authentication module, are the trick used to add memory on top.)

Every request starts with a **URL**:

```text
 https://campus.example.edu:443/events/?page=2&sort=date#top
 \___/   \________________/\__/\______/\_______________/\__/
 scheme        host        port  path     query string  fragment
```

* **scheme** - which protocol: `http` or `https` (HTTP wrapped in encryption).
* **host** - the name of the server. DNS turns it into an IP address.
* **port** - which "door" on that machine. 443 is the default for https, 80 for http. Django's development
  server uses 8000.
* **path** - which resource you want. Django's URL routing looks almost only at this part.
* **query string** - extra key=value options, such as filters or page numbers.
* **fragment** - a bookmark inside the page. The browser keeps it; the server never sees it.

The server answers with a **status code**, some **headers** and usually a **body** (HTML, JSON, an image...).
Status codes are grouped by their first digit:

| Class | Meaning | Typical examples |
|---|---|---|
| 2xx | success | 200 OK, 201 Created |
| 3xx | go somewhere else | 301 Moved Permanently, 302 Found |
| 4xx | the client asked badly | 400 Bad Request, 403 Forbidden, 404 Not Found |
| 5xx | the server failed | 500 Internal Server Error, 503 Service Unavailable |

## Real-world analogy

Think of a restaurant. You (the client) read the menu and give the waiter an order slip: *table 7, one biryani,
no onions*. The slip has a fixed format so the kitchen understands it - that is HTTP. The restaurant's address is
the host; the table number is like the path. The kitchen (the server) cooks and sends back a plate with a note:
"here you go" (200), "we moved, go to our new branch" (301), "that dish is not on the menu" (404), or "the oven
caught fire" (500). The waiter forgets you the moment the plate lands - unless you show your loyalty card
(a cookie) each time you order.

## Visual explanation

```text
  Browser                          DNS                      Server (Django)
     |  "where is campus.example.edu?"                         |
     |--------------------------->|                            |
     |<-------- 203.0.113.10 -----|                            |
     |                                                         |
     |  GET /events/?page=2 HTTP/1.1                           |
     |  Host: campus.example.edu                               |
     |-------------------------------------------------------->|
     |                                  web server -> Django   |
     |                                  URL routing -> view    |
     |                                  view -> database       |
     |  HTTP/1.1 200 OK                                        |
     |  Content-Type: text/html                                |
     |  <html>...list of events...</html>                      |
     |<--------------------------------------------------------|
     |  browser renders HTML, then requests CSS, JS, images    |
```

A single page view is often dozens of requests: one for the HTML, then one for every stylesheet, script and image
the HTML mentions.

## Code example

Python's standard library can take URLs apart for you. This program shows what a server "sees" when a browser
asks for a few Campus Events pages, and how it classifies status codes.

```python
from urllib.parse import urlsplit, parse_qs

def describe(url):
    p = urlsplit(url)
    port = p.port or (443 if p.scheme == "https" else 80)
    print(f"host={p.hostname} port={port} path={p.path}")
    if p.query:
        print("  query:", parse_qs(p.query))
    if p.fragment:
        print("  fragment (browser only):", p.fragment)

def status_class(code):
    if 200 <= code < 300:
        return "success"
    if 300 <= code < 400:
        return "redirect"
    if 400 <= code < 500:
        return "client error"
    if 500 <= code < 600:
        return "server error"
    return "unknown"

describe("https://campus.example.edu/events/?page=2&sort=date#top")
describe("http://localhost:8000/events/jazz-night/")

for code in (200, 302, 404, 500):
    print(code, status_class(code))
```

## Step-by-step walkthrough

1. `urlsplit(url)` returns a small object with `scheme`, `hostname`, `port`, `path`, `query` and `fragment`.
2. `p.port` is `None` when the URL does not mention a port, so the code falls back to the default for the scheme:
   443 for https, 80 for http. The local URL names port 8000 explicitly - the port Django's `runserver` uses.
3. `parse_qs("page=2&sort=date")` returns `{'page': ['2'], 'sort': ['date']}`. Values are lists because a key may
   repeat (`?tag=music&tag=free`). Django's `request.GET` handles the same situation with a `QueryDict`.
4. The fragment `top` is printed with a warning, because a real server would never receive it.
5. `status_class` uses the first digit of the code. When you debug, the class alone tells you where to look:
   4xx - check what the client sent; 5xx - check the server logs.

## Another worked example

The first example took URLs **apart**. A web application also has to **build** them: the "next page" link of the
Campus Events list must keep the filters the student already chose, a search box sends text that contains spaces,
and every link inside a page is written relative to the page it sits on. This program does all three.

```python
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit, urlunsplit

BASE = "https://campus.example.edu/events/"

def page_link(url, page):
    p = urlsplit(url)
    params = parse_qs(p.query)
    params["page"] = [str(page)]
    query = urlencode(params, doseq=True)
    return urlunsplit((p.scheme, p.netloc, p.path, query, ""))

current = BASE + "?tag=music&tag=free&page=2#top"
print(page_link(current, 3))
print(page_link(BASE, 2))

# values typed by a user must be encoded before they go into a URL
print(BASE + "?" + urlencode({"q": "jazz night", "venue": "Hall A&B"}))

# relative links are resolved against the URL of the current page
for href in ("jazz-night/", "../venues/", "/about/", "?page=5"):
    print(f"{href:12} -> {urljoin(BASE, href)}")
```

What is new here:

* `page_link` changes **one** query parameter and keeps the rest. `parse_qs` gives a dict of lists, we replace
  `page`, and `urlencode(..., doseq=True)` writes every list item back as its own `key=value` pair. The first two
  lines of output are `https://campus.example.edu/events/?tag=music&tag=free&page=3` and
  `https://campus.example.edu/events/?page=2` - both `tag` values survive, and a URL without any query simply
  gets one.
* `urlunsplit` is the opposite of `urlsplit`. We pass an empty fragment, so `#top` is dropped - it would never
  reach the server anyway.
* `urlencode` makes user text safe for a URL. A space becomes `+` and the `&` inside `Hall A&B` becomes `%26`, so
  the third line is `https://campus.example.edu/events/?q=jazz+night&venue=Hall+A%26B`. Without encoding, the
  server would read `B` as the start of a third parameter.
* `urljoin` does what a browser does with the `href` of a link. On the page `/events/`, `jazz-night/` leads to
  `/events/jazz-night/`, `../venues/` climbs one level to `/venues/`, `/about/` starts again from the root of the
  host, and `?page=5` keeps the path and only replaces the query: `https://campus.example.edu/events/?page=5`.

## Common mistakes

* **Thinking the server remembers you.** Each HTTP request stands alone. If a page "forgets" the logged-in user,
  the cookie was not sent or the session expired.
* **Confusing path and query.** `/events/jazz/` and `/events/?name=jazz` are different requests. URL routing in
  Django matches the path; the query string arrives separately in `request.GET`.
* **Expecting the fragment on the server.** You cannot read `#section` in a Django view.
* **Treating every error as a 500.** Returning 500 for "event not found" hides the real meaning. A missing thing is
  404, a forbidden thing is 403, invalid input is 400.
* **Forgetting the trailing slash.** By default Django redirects `/events` to `/events/` (setting `APPEND_SLASH`),
  which only works for GET requests. A POST to the slash-less URL fails in development with a RuntimeError
  explaining this.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Default port.** Use `urlsplit` on `http://campus.example.edu/events/` and print the port the browser will
   really connect to (remember that `.port` is `None` when the URL does not name one). *Expected:* `80`.
2. **Count the tags.** Take the query string of `https://campus.example.edu/events/?tag=music&tag=free&tag=outdoor&page=2`
   and print how many `tag` values it has, then the values joined with `, `. *Expected:* `3` and
   `music, free, outdoor`.
3. **Who is to blame?** Write `blame(code)` that returns `client` for 4xx codes, `server` for 5xx codes and
   `nobody` for everything else, then print the result for 200, 301, 403, 404, 500 and 503 on one line.
   *Expected:* `nobody nobody client client server server`.

If a result differs, print the object that `urlsplit` returns and read its fields one by one - the mistake is
almost always in which piece of the URL you used.

## Mini assignment

Open your browser's developer tools (F12), go to the **Network** tab and load any website. Pick three requests and
write down for each: the method, the full URL split into its parts, the status code and its class, and the
`Content-Type` response header. Then load a page that does not exist on that site and note the status code. Finally,
extend the code example so that `describe()` also prints how many query parameters the URL has.

## Summary

* The web is a request/response conversation between a client and a server, following HTTP.
* A URL has a scheme, host, port, path, query string and fragment; only the fragment stays in the browser.
* DNS turns host names into IP addresses before any HTTP is spoken.
* Status code classes: 2xx success, 3xx redirect, 4xx client error, 5xx server error.
* Django lives on the server side: it receives the request, picks code to run based on the path and builds a
  response. Next you will look at the raw text of requests and responses.
