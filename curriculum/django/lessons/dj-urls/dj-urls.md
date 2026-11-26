---
id: dj-urls
title: URL Routing
module: dj-urls
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [dj-project-structure]
objectives:
  - Map URL paths to views with path() and include().
  - Capture values with path converters (int, slug, str, uuid, path).
  - Name routes, namespace them with app_name, and build URLs with reverse() and the url tag.
  - Order patterns so specific routes are not swallowed by general ones.
challenges: [dj-urls-ch-path-converters, dj-urls-ch-noreversematch, dj-urls-ch-route-order-mission]
quiz:
  - type: choice
    question: Which pattern captures `jazz-night` from /events/jazz-night/ and passes it to the view as `slug`?
    options: ['path("<slug>/", ...)', 'path("<slug:slug>/", ...)', 'path("{slug}/", ...)', 'path(":slug/", ...)']
    answer: 1
    explanation: The syntax is <converter:name>. Without a converter (<slug>) Django uses str and names the argument slug - it would also work but accepts any characters except /.
  - type: choice
    question: In events/urls.py, path("<slug:slug>/") is listed BEFORE path("new/"). What happens on GET /events/new/?
    options:
      - "Django picks the most specific pattern automatically"
      - "event_detail runs with slug='new'"
      - "Django raises an error at start-up"
      - "event_create runs"
    answer: 1
    explanation: Django tries patterns top to bottom and stops at the first match. "new" is a valid slug, so the detail view wins.
  - type: output
    question: What does this print?
    code: |
      import re
      slug = re.compile(r"^[-a-zA-Z0-9_]+$")
      for text in ["jazz-night", "jazz night", "2026"]:
          print(bool(slug.match(text)), end=" ")
    answer: "True False True"
    explanation: Slugs contain letters, digits, hyphens and underscores. A space is not allowed; digits alone are fine.
  - type: choice
    question: '{% url "events:detail" slug=event.slug %} raises NoReverseMatch. Which is NOT a possible cause?'
    options:
      - "events/urls.py has no app_name = \"events\""
      - "The route is named event_detail, not detail"
      - "event.slug is an empty string"
      - "The detail view function has a docstring"
    answer: 3
    explanation: Reversing depends only on the namespace, the route name and arguments that fit the converters. Docstrings are irrelevant.
exercise:
  prompt: >
    Finish the tiny router. `ROUTES` uses Django-style patterns. Write `to_regex(pattern)` that turns
    `<int:name>` into `(?P<name>[0-9]+)` and `<slug:name>` into `(?P<name>[-a-zA-Z0-9_]+)` and anchors the
    result with `^` and `$`. Each input line is a path; print the view name and captured kwargs, or `404`.
    Remember int values must be converted to int.
  language: python
  input: "/events/\n/events/jazz-night/\n/venues/12/\n/venues/abc/\n"
  starter: |
    import re, sys

    ROUTES = [
        ("events/", "event_list"),
        ("events/<slug:slug>/", "event_detail"),
        ("venues/<int:pk>/", "venue_detail"),
    ]

    def to_regex(pattern):
        return "^" + pattern + "$"

    def resolve(path):
        path = path.lstrip("/")
        for pattern, view in ROUTES:
            m = re.match(to_regex(pattern), path)
            if m:
                kwargs = {k: int(v) if v.isdigit() else v for k, v in m.groupdict().items()}
                return f"{view} {kwargs}"
        return "404"

    for line in sys.stdin.read().split():
        print(resolve(line))
  expectedOutput: |
    event_list {}
    event_detail {'slug': 'jazz-night'}
    venue_detail {'pk': 12}
    404
  hint: Use re.sub with a pattern like r"<int:(\w+)>" and a replacement r"(?P<\1>[0-9]+)". Do the same for slug.
  solution: |
    import re, sys

    ROUTES = [
        ("events/", "event_list"),
        ("events/<slug:slug>/", "event_detail"),
        ("venues/<int:pk>/", "venue_detail"),
    ]

    def to_regex(pattern):
        pattern = re.sub(r"<int:(\w+)>", r"(?P<\1>[0-9]+)", pattern)
        pattern = re.sub(r"<slug:(\w+)>", r"(?P<\1>[-a-zA-Z0-9_]+)", pattern)
        return "^" + pattern + "$"

    def resolve(path):
        path = path.lstrip("/")
        for pattern, view in ROUTES:
            m = re.match(to_regex(pattern), path)
            if m:
                kwargs = {k: int(v) if v.isdigit() else v for k, v in m.groupdict().items()}
                return f"{view} {kwargs}"
        return "404"

    for line in sys.stdin.read().split():
        print(resolve(line))
---

## Why it matters

URLs are the public face of your site. People bookmark them, share them, and search engines index them. A clean,
predictable URL like `/events/jazz-night/` is better for users and SEO than `/page.php?id=8812&mode=v`. Inside
Django, the URL map is also the table of contents of your application: a new developer opens `urls.py` first to
learn what the site can do. Getting routing right - including names, so links never break - is a daily skill.

## The simple explanation

When a request arrives, Django takes the **path** (without the domain and without the query string), strips the
leading `/`, and walks through the list `urlpatterns` in the **root URLconf** (`campus/urls.py`) **from top to
bottom**. The first pattern that matches wins, and its view is called. If none match, the response is 404.

```python norun
# campus/urls.py
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("events/", include("events.urls")),   # hand the rest of the path to events/urls.py
]
```

`include()` cuts off the part that matched (`events/`) and continues matching the remainder in the app's URLconf:

```python norun
# events/urls.py
from django.urls import path
from . import views

app_name = "events"            # namespace: names below become "events:list", "events:detail"...

urlpatterns = [
    path("", views.event_list, name="list"),                           # /events/
    path("new/", views.event_create, name="create"),                   # /events/new/
    path("<slug:slug>/", views.event_detail, name="detail"),           # /events/jazz-night/
    path("<slug:slug>/register/", views.register, name="register"),    # /events/jazz-night/register/
]
```

The angle brackets are **path converters**. `<slug:slug>` means "match a slug and pass it to the view as the
keyword argument `slug`". Built-in converters:

| Converter | Matches | Python value |
|---|---|---|
| `str` (default) | any non-empty text without `/` | `str` |
| `int` | `0` or a positive whole number | `int` |
| `slug` | letters, digits, `-` and `_` | `str` |
| `uuid` | a formatted UUID | `uuid.UUID` |
| `path` | any non-empty text, **including** `/` | `str` |

If you need something unusual, `re_path()` accepts a raw regular expression, and you can register your own
converter class with `register_converter()`.

## Real-world analogy

URL routing is a building's lobby directory. You walk in looking for "Events Office, room for Jazz Night". The
directory (root URLconf) says "Events - 3rd floor" (`include`). On the 3rd floor a second directory lists the
rooms. A sign that says "Any room name - Room Lookup Desk" will catch you before you reach the sign "New Event
Registration Desk" if it is posted first. And because everyone refers to rooms by their **name** rather than by
"third door on the left", renumbering the doors does not break anyone's directions - that is `reverse()`.

## Code example

A tiny router that behaves like Django's: converters become regular expressions, the first match wins, and
`reverse()` builds a URL from a route name. Press **Run**:

```python
import re

CONVERTERS = {"int": r"[0-9]+", "slug": r"[-a-zA-Z0-9_]+", "str": r"[^/]+"}

def compile_route(route):
    def repl(m):
        conv, name = m.group(1) or "str", m.group(2)
        return f"(?P<{name}>{CONVERTERS[conv]})"
    return re.compile("^" + re.sub(r"<(?:(\w+):)?(\w+)>", repl, route) + "$")

URLPATTERNS = [
    ("events/", "event_list", "events:list"),
    ("events/new/", "event_create", "events:create"),
    ("events/<slug:slug>/", "event_detail", "events:detail"),
    ("venues/<int:pk>/", "venue_detail", "venues:detail"),
]

def resolve(path):
    path = path.lstrip("/")
    for route, view, _ in URLPATTERNS:
        m = compile_route(route).match(path)
        if m:
            kwargs = m.groupdict()
            if "<int:" in route:
                kwargs = {k: int(v) for k, v in kwargs.items()}
            return view, kwargs
    return None, "404 Not Found"

def reverse(name, **kwargs):
    for route, _, route_name in URLPATTERNS:
        if route_name == name:
            url = route
            for key, value in kwargs.items():
                url = re.sub(rf"<(?:\w+:)?{key}>", str(value), url)
            if "<" not in url:
                return "/" + url
    raise LookupError(f"NoReverseMatch: Reverse for '{name}' not found.")

for p in ["/events/", "/events/new/", "/events/jazz-night/", "/venues/7/", "/venues/seven/"]:
    print(p, "->", resolve(p))

print(reverse("events:detail", slug="career-fair"))
try:
    reverse("events:edit", slug="career-fair")
except LookupError as exc:
    print(exc)
```

## Step-by-step walkthrough

1. `compile_route` replaces each `<conv:name>` with a **named group** such as `(?P<slug>[-a-zA-Z0-9_]+)` and
   anchors the whole pattern with `^...$`. Django does essentially the same internally.
2. `resolve()` tries the patterns in list order. `/events/new/` matches `events/new/` before reaching the slug
   pattern - because we listed it first. Swap those two lines and `new` would be captured as a slug.
3. `/venues/seven/` returns 404: `seven` is not digits, so the `int` converter refuses it. Converters are
   validation at the door - your view never receives garbage.
4. The `int` value is converted to a real `int`, just like Django passes `pk=7`, not `"7"`.
5. `reverse()` is routing backwards: name + arguments in, path out. In Django you call
   `reverse("events:detail", kwargs={"slug": "career-fair"})` in Python, or in templates write
   `{% url "events:detail" slug=event.slug %}`. If the name does not exist, or the arguments do not fit, Django
   raises **NoReverseMatch**, for example: *Reverse for 'edit' not found. 'edit' is not a valid view function or
   pattern name.*

## Common mistakes

* **General before specific.** `<slug:slug>/` above `new/` means the create page can never be reached. Put fixed
  paths first.
* **Leading slashes in routes.** Write `path("events/", ...)`, not `path("/events/", ...)`. Django warns about this
  in `manage.py check` (urls.W002).
* **Hard-coding URLs in templates.** `<a href="/events/{{ event.slug }}/">` breaks when you rename the prefix.
  Use `{% url "events:detail" slug=event.slug %}`.
* **Forgetting the namespace.** With `app_name = "events"`, the name is `events:detail`; `{% url "detail" %}` gives
  NoReverseMatch.
* **Empty slug when reversing.** A slug converter needs at least one character. An event saved with `slug=""`
  makes `{% url %}` crash the whole page with NoReverseMatch - make slugs required.
* **Mismatched view arguments.** `<slug:slug>` passes `slug=`; a view defined as `def event_detail(request, id)`
  fails with *TypeError: got an unexpected keyword argument 'slug'*.

## Mini assignment

Add a `venues/<int:pk>/events/` route to the tiny router that maps to `venue_events`, and a matching name. Make
`reverse("venues:events", pk=3)` return `/venues/3/events/`. Then move `events/new/` below the slug route and
predict, before running, what `/events/new/` resolves to. In your real project, write the complete
`events/urls.py` shown above and check that `python manage.py check` reports no issues.

## Summary

* Django matches the request path against `urlpatterns` **top to bottom**; the first match wins.
* `include()` delegates the rest of the path to an app's URLconf.
* Path converters (`int`, `slug`, `str`, `uuid`, `path`) capture and validate parts of the path and pass them to
  the view as keyword arguments.
* Name every route and set `app_name`; build links with `reverse()` and `{% url %}`.
* `NoReverseMatch` means wrong name, missing namespace or arguments that do not fit the converter.
