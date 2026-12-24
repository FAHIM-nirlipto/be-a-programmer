---
id: dj-views
title: Function-Based Views
module: dj-views
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [dj-urls]
objectives:
  - Write function-based views that take an HttpRequest and return an HttpResponse.
  - Use render, redirect and get_object_or_404 from django.shortcuts.
  - Handle GET and POST in one view and apply the Post/Redirect/Get pattern.
  - Return the right status code for "not found", "not allowed" and JSON responses.
challenges: [dj-views-ch-get-or-404]
quiz:
  - type: choice
    question: What must every Django view return?
    options: ["A string of HTML", "A dict (the context)", "An HttpResponse (or subclass) object", "None"]
    answer: 2
    explanation: Returning None makes Django raise "The view ... didn't return an HttpResponse object", and returning a plain str fails with an AttributeError. render, redirect and JsonResponse all return HttpResponse objects.
  - type: choice
    question: What does get_object_or_404(Event, slug=slug, is_published=True) do when no row matches?
    options:
      - "Returns None"
      - "Raises Event.DoesNotExist, which shows a 500 page"
      - "Raises Http404, which Django turns into a 404 response"
      - "Creates a new Event"
    answer: 2
    explanation: It wraps .get() and converts DoesNotExist into Http404, so a bad slug gives a proper 404 instead of a server error.
  - type: output
    question: What does this print?
    code: |
      def view(request):
          if request["method"] != "GET":
              return 405, "Method Not Allowed"
          return 200, "ok"
      print(view({"method": "POST"})[0], view({"method": "GET"})[0])
    answer: "405 200"
    explanation: The view guards the method first. Django's @require_GET / @require_http_methods decorators do the same and return HttpResponseNotAllowed (405).
  - type: choice
    question: Why does a form-handling view redirect after a successful POST?
    options:
      - "Because POST responses cannot contain HTML"
      - "So refreshing the page does not submit the form again"
      - "Because Django forbids status 200 on POST"
      - "To clear the CSRF cookie"
    answer: 1
    explanation: After a redirect, the browser's last request is a GET, so refresh repeats the harmless GET (Post/Redirect/Get).
  - type: output
    question: What does this print?
    code: |
      def view(request):
          if request["method"] == "POST":
              "redirect"
          return "form"
      print(view({"method": "POST"}))
    answer: "form"
    explanation: The "redirect" value is created and thrown away because there is no return in front of it, so the function falls through. The same happens with redirect(...) without return in Django.
  - type: choice
    question: A visitor asks for an event that exists but is still a draft. Why is 404 often a better answer than 403?
    options:
      - "404 is faster to generate"
      - "403 can only be used for POST requests"
      - "404 does not reveal that the draft exists"
      - "Django cannot send 403"
    answer: 2
    explanation: 403 says "this exists, but not for you", which leaks information. A 404 makes a hidden event look exactly like a missing one.
exercise:
  prompt: >
    Implement `event_detail(request, slug)` for the simulated framework. It must return `(404, "Event not found")`
    when the slug is unknown OR the event is not published, `(405, "Method Not Allowed")` for any method other than
    GET, and otherwise `(200, "<title> @ <venue>")`. Check the method first. The starter returns 200 for everything.
  language: python
  starter: |
    EVENTS = {
        "jazz-night": {"title": "Jazz Night", "venue": "Main Hall", "published": True},
        "budget-meeting": {"title": "Budget Meeting", "venue": "Room 2", "published": False},
    }

    def event_detail(request, slug):
        event = EVENTS.get(slug, {"title": "?", "venue": "?"})
        return 200, f"{event['title']} @ {event['venue']}"

    print(event_detail({"method": "GET"}, "jazz-night"))
    print(event_detail({"method": "GET"}, "budget-meeting"))
    print(event_detail({"method": "GET"}, "nope"))
    print(event_detail({"method": "DELETE"}, "jazz-night"))
  expectedOutput: |
    (200, 'Jazz Night @ Main Hall')
    (404, 'Event not found')
    (404, 'Event not found')
    (405, 'Method Not Allowed')
  hint: Guard clauses - check the method and return early, then look the event up with .get() and return 404 if it is None or not published.
  solution: |
    EVENTS = {
        "jazz-night": {"title": "Jazz Night", "venue": "Main Hall", "published": True},
        "budget-meeting": {"title": "Budget Meeting", "venue": "Room 2", "published": False},
    }

    def event_detail(request, slug):
        if request["method"] != "GET":
            return 405, "Method Not Allowed"
        event = EVENTS.get(slug)
        if event is None or not event["published"]:
            return 404, "Event not found"
        return 200, f"{event['title']} @ {event['venue']}"

    print(event_detail({"method": "GET"}, "jazz-night"))
    print(event_detail({"method": "GET"}, "budget-meeting"))
    print(event_detail({"method": "GET"}, "nope"))
    print(event_detail({"method": "DELETE"}, "jazz-night"))
---

## Why it matters

The view is where your application actually *does* something. URL routing picks the view; models and templates are
tools the view uses. Every feature of Campus Events - listing events, showing one event, creating an event,
registering - is a view. Writing clear, small views that return the right status code is what separates a site
that "mostly works" from one that behaves correctly when users type wrong URLs, double-click buttons or hit refresh.

## The simple explanation

A **function-based view (FBV)** is an ordinary Python function:

* its first parameter is the **request** (an `HttpRequest`);
* extra parameters are the values captured by the URL pattern (`slug`, `pk`...);
* it must **return an `HttpResponse`**.

Django's `django.shortcuts` module provides helpers so you rarely build responses by hand:

| Helper | What it does |
|---|---|
| `render(request, template, context)` | renders a template into an `HttpResponse` (status 200) |
| `redirect(to, *args, **kwargs)` | returns a 302 redirect; `to` can be a route name, a URL or a model |
| `get_object_or_404(Model, **lookup)` | `.get()` that raises `Http404` instead of `DoesNotExist` |
| `get_list_or_404(Model, **lookup)` | `.filter()` that raises `Http404` if the list is empty |

Other useful responses: `JsonResponse(data)` for JSON, `HttpResponseNotAllowed`, and raising `Http404` yourself.

## Real-world analogy

A view is a counter clerk at the campus office. A student walks up (the request) with a slip naming an event (the
URL argument). The clerk checks the slip is the right kind ("this counter only answers questions, it does not
accept forms" - method check), looks the event up in the records (model), and either hands back a printed info
sheet (render, 200), says "no such event" (404), or - after accepting a registration form - says "done, please go
to the next window for your ticket" (redirect). The clerk never leaves the student without *some* answer.

## Code example

The real Campus Events views:

```python norun
# events/views.py
from django.contrib import messages
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_GET, require_http_methods

from .models import Event, Registration


@require_GET
def event_list(request):
    events = Event.objects.filter(is_published=True).order_by("starts_at")
    return render(request, "events/event_list.html", {"events": events})


@require_GET
def event_detail(request, slug):
    event = get_object_or_404(Event, slug=slug, is_published=True)
    return render(request, "events/event_detail.html", {"event": event})


@require_http_methods(["GET", "POST"])
def register(request, slug):
    event = get_object_or_404(Event, slug=slug, is_published=True)
    if request.method == "POST":
        Registration.objects.get_or_create(event=event, user=request.user)
        messages.success(request, f"You are registered for {event.title}.")
        return redirect("events:detail", slug=event.slug)          # Post/Redirect/Get
    return render(request, "events/register_confirm.html", {"event": event})


@require_GET
def event_list_json(request):
    data = list(Event.objects.filter(is_published=True).values("slug", "title"))
    return JsonResponse({"events": data})
```

(`register` assumes a logged-in user - the Authentication module adds `@login_required`.) The same request flow in
plain Python, so you can run it:

```python
EVENTS = {
    "jazz-night": {"title": "Jazz Night", "published": True, "registered": []},
    "secret-draft": {"title": "Secret Draft", "published": False, "registered": []},
}

class Http404(Exception):
    pass

def get_object_or_404(slug):
    event = EVENTS.get(slug)
    if event is None or not event["published"]:
        raise Http404(f"No event matches '{slug}'")
    return event

def redirect(path):
    return 302, f"Location: {path}"

def render(text):
    return 200, text

def register(request, slug):
    if request["method"] not in ("GET", "POST"):
        return 405, "Method Not Allowed"
    event = get_object_or_404(slug)
    if request["method"] == "POST":
        if request["user"] not in event["registered"]:
            event["registered"].append(request["user"])
        return redirect(f"/events/{slug}/")
    return render(f"Confirm registration for {event['title']}?")

def handle(view, request, **kwargs):
    try:
        return view(request, **kwargs)
    except Http404 as exc:
        return 404, str(exc)

print(handle(register, {"method": "GET", "user": "rina"}, slug="jazz-night"))
print(handle(register, {"method": "POST", "user": "rina"}, slug="jazz-night"))
print(handle(register, {"method": "POST", "user": "rina"}, slug="jazz-night"))
print(handle(register, {"method": "GET", "user": "rina"}, slug="secret-draft"))
print(handle(register, {"method": "PUT", "user": "rina"}, slug="jazz-night"))
print("registered:", EVENTS["jazz-night"]["registered"])
```

## Step-by-step walkthrough

1. `@require_GET` and `@require_http_methods([...])` reject other methods with **405 Method Not Allowed** before your
   code runs. The plain-Python version does the same check at the top of `register`.
2. `get_object_or_404(Event, slug=slug, is_published=True)` adds `is_published=True` to the lookup, so a draft is
   indistinguishable from a missing event. Hiding drafts with 404 (not 403) does not even reveal they exist.
3. Raising `Http404` anywhere in a view - or in a helper it calls - is caught by Django's handler and turned into a
   404 response, just like `handle()` catches it above. With `DEBUG = True` you see a yellow debug page listing the
   URL patterns tried; with `DEBUG = False`, your `404.html` template.
4. On POST, `get_or_create` makes registering twice harmless (the second POST in the output changes nothing), and
   the view **redirects**. The browser then GETs the event page; refreshing it does not re-submit.
5. `render()` combines a template with a **context** dict. The keys (`event`, `events`) become variable names in the
   template - the topic of the next lesson.
6. `JsonResponse` serialises a dict to JSON and sets `Content-Type: application/json`. A list at top level needs
   `safe=False`, a guard from older browser security issues.

## Another worked example

The first program registered a student for an existing event. Creating a new event is different: the input comes
from the user and may be wrong. A good view then shows the form again **with the errors** instead of redirecting.

```python
EVENTS = {"jazz-night": "Jazz Night"}

def validate(data):
    errors = []
    title = data.get("title", "").strip()
    slug = data.get("slug", "").strip()
    if not title:
        errors.append("title is required")
    if not slug:
        errors.append("slug is required")
    elif slug in EVENTS:
        errors.append("slug is already used")
    return title, slug, errors

def event_create(request):
    if request["method"] == "GET":
        return 200, "empty form"
    if request["method"] != "POST":
        return 405, "Method Not Allowed"
    title, slug, errors = validate(request.get("POST", {}))
    if errors:
        return 200, "form with errors: " + "; ".join(errors)
    EVENTS[slug] = title
    return 302, f"Location: /events/{slug}/"

print(event_create({"method": "GET"}))
print(event_create({"method": "POST", "POST": {"title": "  ", "slug": "jazz-night"}}))
print(event_create({"method": "POST", "POST": {"title": "Career Fair", "slug": "career-fair"}}))
print(event_create({"method": "PATCH"}))
print(len(EVENTS), "events stored")
```

What is new here:

* One view has three paths: show the form (GET), reject bad input, or save and redirect. Nothing is stored until
  every check has passed.
* All errors are collected in a list, so the user can fix them in one go. The second call prints
  `(200, 'form with errors: title is required; slug is already used')`.
* A failed form answers **200** with the form again, which is what Django's usual form pattern does. Only a
  successful POST redirects: `(302, 'Location: /events/career-fair/')`.
* `.strip()` makes a title of spaces count as empty. The other output lines are `(200, 'empty form')`,
  `(405, 'Method Not Allowed')` and `2 events stored`. Django Forms will do this validation for you later.

## Common mistakes

* **Returning a string or nothing.** `return "hello"` fails with an `AttributeError` such as *'str' object has no
  attribute 'status_code'*. A view that returns nothing gives *The view events.views.event_list didn't return an
  HttpResponse object. It returned None instead.* Wrap text in a response: `HttpResponse("hello")`.
* **Using `.get()` directly on user input.** `Event.objects.get(slug=slug)` raises `Event.DoesNotExist` for a typo
  in the URL, which becomes a **500** error. Use `get_object_or_404`.
* **Forgetting to return the redirect.** Calling `redirect(...)` without `return` creates the response and throws it
  away - the view then falls through and renders the form again.
* **Fat views.** Business rules such as "an event cannot exceed its capacity" belong in a model method or a service
  function, so they can be tested and reused by the admin and the API.
* **Missing argument names.** The URL `<slug:slug>` requires a parameter called exactly `slug`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **A list view.** With the first program's `EVENTS`, write `event_list(request)` that returns `200` and a list of
   the published slugs, then print the result. *Expected:* `(200, ['jazz-night'])`.
2. **A JSON view.** Write `event_json(slug)` that uses `json.dumps` to return `{"slug": ..., "title": ...}` for a
   published event, and print it for `jazz-night`. *Expected:* `{"slug": "jazz-night", "title": "Jazz Night"}`.
3. **A decorator.** Write `require_post(view)` that returns `(405, "Method Not Allowed")` unless the method is
   `POST`, decorate a view that returns `(200, "saved")`, and print the result of a GET and of a POST.
   *Expected:* `(405, 'Method Not Allowed')` and `(200, 'saved')`.

If a view behaves oddly, print `request["method"]` and the value returned on each branch - a missing `return` shows
up immediately.

## Mini assignment

In your project, write `event_list` and `event_detail` and wire them in `events/urls.py`. Temporarily make
`event_detail` return `"hi"` as a plain string and read the error. Then, in the plain-Python version, add a
capacity rule: if `len(event["registered"])` reaches a `capacity` key, a POST returns `(409, "Event is full")`
instead of registering. Test it with three users and capacity 2.

## Summary

* A function-based view takes `request` plus URL arguments and returns an `HttpResponse`.
* `render`, `redirect` and `get_object_or_404` cover most needs; `JsonResponse` returns JSON.
* Restrict methods with `require_GET` / `require_http_methods`; unknown objects give 404, not 500.
* After a successful POST, return a redirect (Post/Redirect/Get).
* Keep views thin: fetch, decide, respond. Next you will make the HTML side beautiful with templates.
