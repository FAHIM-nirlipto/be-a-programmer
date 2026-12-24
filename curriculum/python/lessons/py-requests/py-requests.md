---
id: py-requests
title: Calling APIs with requests
module: py-requests
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-http-apis, py-venv]
objectives:
  - Send GET and POST requests with requests, using params, json, headers and timeout.
  - Check results with status_code, ok and raise_for_status, and read JSON safely.
  - Reuse connections and settings with a Session, and handle network exceptions.
  - Structure API code as a small client class that can be tested without the network.
challenges: [py-requests-ch-build-query-url]
quiz:
  - type: choice
    question: 'What does `requests.get(url, params={"q": "red shoes", "page": 2})` send?'
    options:
      - "A JSON body with q and page"
      - "The URL with a correctly encoded query string, e.g. ?q=red+shoes&page=2"
      - "Two separate requests"
      - "Headers named q and page"
    answer: 1
    explanation: params is encoded into the query string, including escaping spaces and special characters.
  - type: choice
    question: What does response.raise_for_status() do?
    options:
      - "Always raises an exception"
      - "Raises requests.HTTPError if the status code is 4xx or 5xx, otherwise does nothing"
      - "Retries the request"
      - "Prints the status"
    answer: 1
    explanation: requests does not raise on error status codes by itself; raise_for_status turns them into exceptions.
  - type: choice
    question: Why should every requests call have a timeout?
    options:
      - "It makes requests faster"
      - "Without one, requests can wait forever on an unresponsive server and hang your program"
      - "It is required by HTTP"
      - "Timeouts are only for POST"
    answer: 1
    explanation: requests has no default timeout. Use e.g. timeout=10 or (connect, read) = (3.05, 10).
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import urlencode
      print(urlencode({"q": "a&b c", "page": 1}))
    answer: "q=a%26b+c&page=1"
    explanation: "& is escaped as %26 and the space becomes + so the value cannot be confused with a separator."
  - type: choice
    question: "What is the difference between `json=payload` and `data=payload` in requests.post?"
    options:
      - "No difference"
      - "json= serialises to JSON and sets Content-Type application/json; data= with a dict sends form-encoded fields"
      - "data= is for GET only"
      - "json= only accepts strings"
    answer: 1
    explanation: Most REST APIs expect json=. data= mimics an HTML form submission.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import urlencode
      print(urlencode({"tags": ["new", "open"], "page": 1}, doseq=True))
    answer: "tags=new&tags=open&page=1"
    explanation: With doseq=True each list item becomes its own key=value pair. requests encodes a list in params in the same way.
  - type: choice
    question: A test for your API client must not depend on the internet. What is the cleanest approach?
    options:
      - "Call the real service but with a very long timeout"
      - "Pass the client a fake session whose get() returns a prepared response"
      - "Skip testing code that uses requests"
      - "Set verify=False"
    answer: 1
    explanation: Because the session is injected, a fake can return any status or error on demand, so even rare failures are tested quickly and repeatably.
exercise:
  prompt: >
    API clients are easiest to test when the HTTP call is injected. Finish `get_city_temp(fetch, city)`: call
    `fetch(url)` with `https://api.example.com/weather?city=<encoded city>`, which returns `(status, body)`. On 200
    return `"<city>: <temp>C"` from the JSON field `temp`; otherwise return `"<city>: unavailable (<status>)"`.
  language: python
  starter: |
    import json
    from urllib.parse import urlencode


    def get_city_temp(fetch, city):
        return "TODO"


    def fake_fetch(url):
        print("GET", url)
        if "Dhaka" in url:
            return 200, '{"temp": 31.5}'
        return 404, '{"error": "unknown city"}'


    print(get_city_temp(fake_fetch, "Dhaka"))
    print(get_city_temp(fake_fetch, "New York"))
  expectedOutput: |
    GET https://api.example.com/weather?city=Dhaka
    Dhaka: 31.5C
    GET https://api.example.com/weather?city=New+York
    New York: unavailable (404)
  hint: 'Build the URL with "https://api.example.com/weather?" + urlencode({"city": city}), then status, body = fetch(url).'
  solution: |
    import json
    from urllib.parse import urlencode


    def get_city_temp(fetch, city):
        url = "https://api.example.com/weather?" + urlencode({"city": city})
        status, body = fetch(url)
        if status != 200:
            return f"{city}: unavailable ({status})"
        return f"{city}: {json.loads(body)['temp']}C"


    def fake_fetch(url):
        print("GET", url)
        if "Dhaka" in url:
            return 200, '{"temp": 31.5}'
        return 404, '{"error": "unknown city"}'


    print(get_city_temp(fake_fetch, "Dhaka"))
    print(get_city_temp(fake_fetch, "New York"))
---

## Why it matters

`urllib` works, but it is verbose: manual encoding, manual JSON, exceptions for every non-200 status. The third-party
**requests** package ("HTTP for Humans") made API calls short and readable, and it became one of the most downloaded
packages on PyPI. You will find it in scripts, data pipelines, test suites and backend services everywhere. (Newer
projects sometimes use **httpx**, which has an almost identical API plus async support - everything here transfers.)

Knowing requests well means more than `requests.get(url).json()`: production code needs timeouts, error handling,
sessions, authentication headers and code that can be tested without hitting the real internet.

## The simple explanation

* Install it in your venv: `python -m pip install requests`.
* `requests.get(url, params=..., headers=..., timeout=...)` sends a GET and returns a **Response**.
* `requests.post(url, json=payload, timeout=...)` sends JSON in the body.
* The Response gives you `status_code`, `ok` (True for codes below 400), `headers`, `text` (body as str) and
  `json()` (body parsed from JSON).
* `response.raise_for_status()` raises `requests.HTTPError` for 4xx/5xx.
* Network problems raise exceptions such as `requests.ConnectionError` and `requests.Timeout`; all inherit from
  `requests.RequestException`.
* A **Session** keeps a connection pool, cookies and default headers across many requests - faster and tidier.

## Real-world analogy

`urllib` is writing a formal letter by hand: you address the envelope, fold the paper, weigh it, buy the stamp. The
requests library is a courier service counter: you hand over the parcel and the address, tick "fragile" and "deliver
within 10 minutes" (timeout), and they handle packaging, routing and tracking. A Session is a business account with
the courier: your return address and payment details are saved, so every shipment is quicker.

## Code example

```python norun
# python -m pip install requests
import requests

BASE = "https://api.github.com"

# 1. A simple GET with query parameters and a timeout
resp = requests.get(
    f"{BASE}/search/repositories",
    params={"q": "language:python stars:>50000", "per_page": 3},
    headers={"Accept": "application/vnd.github+json"},
    timeout=10,
)
resp.raise_for_status()                       # stop here on 4xx/5xx
for repo in resp.json()["items"]:
    print(repo["full_name"], repo["stargazers_count"])

# 2. A POST with a JSON body (httpbin echoes what it receives)
r = requests.post("https://httpbin.org/post", json={"product_id": 7, "qty": 2}, timeout=10)
print(r.status_code, r.json()["json"])


# 3. A small, testable client with a Session and error handling
class WeatherClient:
    def __init__(self, base_url: str, api_key: str, session: requests.Session | None = None):
        self.base_url = base_url.rstrip("/")
        self.session = session or requests.Session()
        self.session.headers.update({"Authorization": f"Bearer {api_key}", "Accept": "application/json"})

    def current(self, city: str) -> dict:
        try:
            r = self.session.get(f"{self.base_url}/current", params={"city": city}, timeout=(3.05, 10))
            r.raise_for_status()
        except requests.Timeout:
            raise RuntimeError(f"weather service timed out for {city}") from None
        except requests.HTTPError as e:
            if e.response.status_code == 404:
                raise LookupError(f"unknown city {city!r}") from e
            raise
        return r.json()
```

The pure parts - building URLs and interpreting results - can be developed and tested offline:

```python
from urllib.parse import urlencode, urlsplit, parse_qs

base = "https://api.example.com/v1/search"
params = {"q": "café & bakery", "page": 2, "tags": ["new", "open"]}
url = f"{base}?{urlencode(params, doseq=True)}"
print(url)

parts = urlsplit(url)
print(parts.netloc, parts.path)
print(parse_qs(parts.query))
```

## Step-by-step walkthrough

1. `params=` lets requests build the query string: spaces, `>` and `:` are encoded for you. Never glue user input
   into a URL by hand.
2. `timeout=10` limits how long requests waits. A tuple `(3.05, 10)` sets separate connect and read timeouts.
3. `raise_for_status()` turns a 404 or 500 into an exception so you cannot accidentally parse an error page as data.
4. `resp.json()` parses the body; it raises a `JSONDecodeError` (a `ValueError` subclass) if the body is not JSON.
5. `json=` serialises the dict and sets `Content-Type: application/json` automatically.
6. `WeatherClient` puts the base URL, authentication and error translation in one place. The rest of the
   application calls `client.current("Dhaka")` and gets a dict or a clear Python exception
   (`LookupError`, `RuntimeError`) instead of HTTP details.
7. The `session` parameter is **dependency injection**: tests can pass a fake session (or use libraries such as
   `responses` / `requests-mock`) so the test suite never calls the real service.
8. In the offline example, `urlencode(..., doseq=True)` turns a list into repeated keys (`tags=new&tags=open`), and
   `urlsplit` / `parse_qs` take a URL apart again - useful when debugging what was really sent.

## Another worked example

Servers are sometimes busy for a moment. A good client **retries** such failures with a growing pause, but gives up at
once on mistakes that will never succeed. The HTTP call is injected as `fetch`, so the whole behaviour runs and can be
tested with no network.

```python
import time

RETRYABLE = {429, 500, 502, 503, 504}


def get_with_retry(fetch, url, attempts=4, sleep=time.sleep):
    delay = 1
    for attempt in range(1, attempts + 1):
        status, body = fetch(url)
        print(f"attempt {attempt}: {status}")
        if status not in RETRYABLE or attempt == attempts:
            return status, body
        sleep(delay)
        delay *= 2


def make_fake(*statuses):
    replies = iter(statuses)
    return lambda url: (next(replies), "ok")


waits = []
print(get_with_retry(make_fake(503, 503, 200), "/rates", sleep=waits.append))
print("waited:", waits)
print(get_with_retry(make_fake(404, 200), "/nothing", sleep=waits.append))
```

What is new here:

* Only the codes in `RETRYABLE` are tried again. `404` is returned immediately - asking again cannot help.
* The pause doubles each time (`1`, then `2`): this is **exponential backoff**, which gives a struggling server room
  to recover.
* `sleep` is a parameter too. The demo passes `waits.append`, so it records the pauses without really waiting.
* The output is `attempt 1: 503`, `attempt 2: 503`, `attempt 3: 200`, `(200, 'ok')`, `waited: [1, 2]`, then
  `attempt 1: 404` and `(404, 'ok')`. Use this pattern for safe requests such as GET, not blindly for POST.

## Common mistakes

* **No timeout.** requests waits forever by default.
* **Not checking the status** before calling `.json()`.
* **Catching bare `Exception`** around calls and hiding real bugs. Catch `requests.RequestException` (or more
  specific subclasses).
* **Creating a new Session or plain `requests.get` per call in a loop** of thousands of requests - no connection
  reuse. Use one Session.
* **Hard-coded API keys** in source code. Read them from environment variables.
* **`verify=False`** to silence an SSL error. It disables certificate checks and makes man-in-the-middle attacks
  easy - fix the certificate setup instead.
* **Retrying non-idempotent POSTs** blindly, creating duplicate orders. Use idempotency keys if the API supports
  them.

## Try it yourself

Three short drills. The first two run in the Playground; the third needs requests in a venv and internet access.

1. **Build the query.** Use `urlencode` to encode `{"q": "rice & dal", "limit": 5}`. *Expected:*
   `q=rice+%26+dal&limit=5`.
2. **A fake that fails.** Call `get_with_retry` from the example with a fake that always returns `503` and
   `attempts=3`. *Expected:* three attempt lines, the recorded waits `[1, 2]` and a final status of `503`.
3. **A real timeout.** Call `requests.get("https://httpbin.org/delay/5", timeout=1)` inside `try` and catch
   `requests.Timeout`. *Expected:* your own "timed out" message after about one second instead of a traceback.

Try each failure on purpose - error handling you have never seen run is only a guess.

## Mini assignment

In a venv, install requests and write `github_stats.py` that takes a GitHub username from the command line and
prints the user's public repo count and their three most-starred repositories (use the public
`/users/<name>` and `/users/<name>/repos` endpoints with `params={"per_page": 100}`). Handle: unknown user (404),
rate limiting (403/429 - print the `X-RateLimit-Reset` header), timeouts and no internet. Move the HTTP calls into
a client class that takes a session, and write one test that passes a fake session object.

## Summary

* `requests.get/post(url, params=..., json=..., headers=..., timeout=...)` returns a Response with `status_code`,
  `ok`, `headers`, `text` and `json()`.
* Always set a timeout and check the status (`raise_for_status()`); catch `requests.RequestException` subclasses.
* Use a `Session` for repeated calls, default headers and connection reuse.
* Wrap an API in a small client class with injectable dependencies so it is easy to test.
* Next: doing many network calls at the same time with **async Python**.
