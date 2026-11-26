---
id: dj-middleware
title: "Middleware: Code Around Every Request"
module: dj-middleware
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-authorization]
objectives:
  - Explain the "onion" model - requests pass down the MIDDLEWARE list, responses come back up.
  - Read Django's default MIDDLEWARE setting and explain why its order matters.
  - Write a function-based and a class-based middleware with the get_response pattern.
  - Short-circuit a request by returning a response without calling the view.
challenges: [dj-middleware-ch-chain-order]
quiz:
  - type: choice
    question: In which order does the response pass through MIDDLEWARE = [A, B, C] on its way back to the browser?
    options: ["A, B, C", "C, B, A", "Only C sees the response", "The order is random"]
    answer: 1
    explanation: The request goes A -> B -> C -> view; the response unwinds C -> B -> A, like layers of an onion.
  - type: choice
    question: Why must SessionMiddleware come before AuthenticationMiddleware?
    options:
      - "Alphabetical order is required"
      - "AuthenticationMiddleware reads the user id from request.session, which SessionMiddleware creates"
      - "SessionMiddleware is faster"
      - "It does not matter"
    answer: 1
    explanation: request.user is loaded lazily from the session. Without request.session, AuthenticationMiddleware raises ImproperlyConfigured saying it requires the session middleware.
  - type: output
    question: What does this print?
    code: |
      handler = lambda r: r + "V"
      for name in reversed(["A", "B"]):
          handler = (lambda inner, n: lambda r: inner(r + n) + n.lower())(handler, name)
      print(handler(""))
    answer: "ABVba"
    explanation: A adds "A" and calls B, B adds "B" and calls the view ("ABV"); on the way out B appends "b" and then A appends "a".
  - type: choice
    question: A middleware returns HttpResponseForbidden() before calling get_response(request). What runs next?
    options:
      - "The view still runs, but its response is replaced"
      - "The view and the middleware below it are skipped; the middleware above it still process the 403 response"
      - "Every middleware's response code is skipped"
      - "Django raises ImproperlyConfigured"
    answer: 1
    explanation: Returning early short-circuits the inner layers. The response travels back out through the layers that already ran.
  - type: choice
    question: When is the outer factory part of a middleware (def my_middleware(get_response) / __init__) executed?
    options: ["On every request", "Once, when the server starts and builds the chain", "Only on POST requests", "After every response"]
    answer: 1
    explanation: Django builds the chain once at start-up. Per-request work belongs in the inner function or __call__.
exercise:
  prompt: >
    Finish `block_ip_middleware`. If `request["ip"]` is in `BLOCKED`, return
    `{"status": 403, "headers": {}, "body": "Forbidden"}` **without** calling the view. Otherwise call the view and add
    the header `"X-Served-By": "campus"` to its response. The last line proves the view ran only once.
  language: python
  starter: |
    BLOCKED = {"10.0.0.66"}
    VIEW_CALLS = []

    def view(request):
        VIEW_CALLS.append(request["ip"])
        return {"status": 200, "headers": {}, "body": f"events for {request['ip']}"}

    def block_ip_middleware(get_response):
        def middleware(request):
            # TODO: short-circuit blocked IPs with a 403 response
            response = get_response(request)
            # TODO: add the X-Served-By header
            return response
        return middleware

    handler = block_ip_middleware(view)
    for ip in ["10.0.0.5", "10.0.0.66"]:
        r = handler({"ip": ip, "path": "/events/"})
        print(r["status"], r["body"], r["headers"])
    print("view calls:", len(VIEW_CALLS))
  expectedOutput: |
    200 events for 10.0.0.5 {'X-Served-By': 'campus'}
    403 Forbidden {}
    view calls: 1
  hint: Put an if at the very top of the inner function that returns the 403 dict; after get_response, set response["headers"]["X-Served-By"] = "campus".
  solution: |
    BLOCKED = {"10.0.0.66"}
    VIEW_CALLS = []

    def view(request):
        VIEW_CALLS.append(request["ip"])
        return {"status": 200, "headers": {}, "body": f"events for {request['ip']}"}

    def block_ip_middleware(get_response):
        def middleware(request):
            if request["ip"] in BLOCKED:
                return {"status": 403, "headers": {}, "body": "Forbidden"}
            response = get_response(request)
            response["headers"]["X-Served-By"] = "campus"
            return response
        return middleware

    handler = block_ip_middleware(view)
    for ip in ["10.0.0.5", "10.0.0.66"]:
        r = handler({"ip": ip, "path": "/events/"})
        print(r["status"], r["body"], r["headers"])
    print("view calls:", len(VIEW_CALLS))
---

## Why it matters

Some jobs must happen on **every** request, no matter which view handles it: loading the session, working out
`request.user`, checking the CSRF token, adding security headers, logging slow requests, blocking abusive clients.
Copying that code into every view would be impossible to maintain. Django's answer is **middleware**: small
layers wrapped around your views. You already depend on seven of them - every new project lists them in
`settings.py` - and sooner or later a "why is `request.user` missing?" or "why is my header gone?" bug will send
you to read that list carefully.

## The simple explanation

A middleware is a function that receives the *next* handler (`get_response`) and returns a new handler that does
something **before** and/or **after** calling it:

```text
            request                                     response
  browser ----------> SecurityMiddleware ---------------------> browser
                        SessionMiddleware                ^
                          CsrfViewMiddleware             |
                            AuthenticationMiddleware     |
                              your view  ---------------/
```

* On the way **in**, middleware run top to bottom in the order of `MIDDLEWARE`.
* On the way **out**, the response passes through them bottom to top.
* A middleware may return a response itself without calling `get_response` - the inner layers and the view never
  run. That is called **short-circuiting**; `CsrfViewMiddleware` does it when the token is missing.

The default list in a Django 5.2 project:

```python norun
# campus/settings.py
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
```

Order is not decoration: authentication needs the session, messages need the session, and anything that reads
`request.user` must sit below `AuthenticationMiddleware`. Django 5.1 added
`django.contrib.auth.middleware.LoginRequiredMiddleware`, which makes every view require login unless it is marked
with `@login_not_required`; it must come after `AuthenticationMiddleware`.

## Real-world analogy

Think of airport security. Your bag passes several stations in a fixed order: ticket check, passport control,
X-ray, gate. Each station can let you continue or send you back immediately (short-circuit) - the gate never sees
a passenger without a passport. On arrival you pass customs and baggage claim in the opposite direction. Put the
X-ray before the ticket check and you waste effort; put passport control after the gate and it is useless. The
same goes for middleware order.

## Code example

A real Campus Events middleware that measures how long each request takes:

```python norun
# events/middleware.py
import logging
import time

logger = logging.getLogger(__name__)


class RequestTimingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response          # runs once, when the server starts

    def __call__(self, request):
        start = time.perf_counter()               # before the view
        response = self.get_response(request)
        elapsed_ms = (time.perf_counter() - start) * 1000   # after the view
        response["X-Elapsed-ms"] = f"{elapsed_ms:.1f}"
        if elapsed_ms > 500:
            logger.warning("Slow request %s %s: %.0f ms", request.method, request.path, elapsed_ms)
        return response
```

Register it by its dotted path, near the top so it measures almost everything:

```python norun
MIDDLEWARE = [
    "events.middleware.RequestTimingMiddleware",
    "django.middleware.security.SecurityMiddleware",
    # ... the rest of the default list ...
]
```

The same pattern in plain Python - run it and watch the order of the lines:

```python
def view(request):
    print("    view handles", request["path"])
    return {"status": 200, "headers": {}}

def logging_middleware(get_response):
    print("setup: logging")
    def middleware(request):
        print("logging: request in")
        response = get_response(request)
        print("logging: response out", response["status"])
        return response
    return middleware

def auth_middleware(get_response):
    print("setup: auth")
    def middleware(request):
        request["user"] = "rina" if request.get("cookie") == "sid-1" else "anonymous"
        print("  auth: user is", request["user"])
        if request["path"].startswith("/events/new/") and request["user"] == "anonymous":
            print("  auth: short-circuit")
            return {"status": 302, "headers": {"Location": "/accounts/login/"}}
        return get_response(request)
    return middleware

def build_handler(view, middleware_list):
    handler = view
    for factory in reversed(middleware_list):   # innermost first, like Django
        handler = factory(handler)
    return handler

handler = build_handler(view, [logging_middleware, auth_middleware])
handler({"path": "/events/", "cookie": "sid-1"})
handler({"path": "/events/new/"})
```

## Step-by-step walkthrough

1. `build_handler` wraps the view from the inside out: first `auth_middleware(view)`, then
   `logging_middleware(...)` around that. This is why the setup lines print "auth" before "logging" - and why
   Django builds the chain by walking `MIDDLEWARE` in reverse.
2. The first request enters `logging`, then `auth`, then the view; on the way out only `logging` has code after the
   call, so it prints the status last.
3. The second request is anonymous and targets `/events/new/`. `auth` returns a 302 without calling the view - the
   view line never prints - but `logging` still sees the response, because it is an outer layer.
4. In `RequestTimingMiddleware`, `__init__` is the one-time setup and `__call__` is the per-request part. Keep
   per-request state in local variables, never on `self`: the same instance serves every request, possibly from
   several threads at once.
5. `response["X-Elapsed-ms"] = ...` sets an HTTP header on Django's `HttpResponse`.
6. Class-based middleware may also define hooks: `process_view(request, view_func, view_args, view_kwargs)` runs just
   before the view is called, and `process_exception(request, exception)` runs if the view raises.

## Common mistakes

* **Wrong position.** A middleware that reads `request.user` placed above `AuthenticationMiddleware` fails with
  *'WSGIRequest' object has no attribute 'user'*.
* **Forgetting to return the response.** If `__call__` ends without `return response`, Django complains that the
  middleware returned `None` instead of an `HttpResponse`.
* **Storing request data on `self`.** One middleware instance is shared; saving `self.user = request.user` leaks
  data between concurrent requests.
* **Doing heavy work for every request.** Middleware runs even for requests that do not need it. Database queries
  here multiply your traffic - filter by `request.path` first or move the logic into the views that need it.
* **Using middleware for one view's needs.** If only the event pages need a check, a decorator or mixin is clearer.

## Mini assignment

Add `RequestTimingMiddleware` to your project, open a few pages and look at the `X-Elapsed-ms` header in the
browser's developer tools (Network tab). Then write a `MaintenanceModeMiddleware` that returns a 503 page with the
text "Back soon" whenever `settings.MAINTENANCE_MODE` is `True`, except for paths starting with `/admin/`. Try it
at the top of the list and then at the bottom, and explain which other middleware still run in each position.

## Summary

* Middleware wraps every request: down the `MIDDLEWARE` list on the way in, back up on the way out.
* The pattern is a factory that receives `get_response` once and returns a per-request handler.
* Returning a response early short-circuits the view and inner middleware.
* Order matters: sessions before authentication, authentication before anything that uses `request.user`.
* Next: static files - how CSS, JavaScript and images reach the browser.
