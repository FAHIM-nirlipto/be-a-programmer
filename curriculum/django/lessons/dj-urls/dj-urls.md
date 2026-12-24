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
    question: Which pattern captures `jazz-night` from /events/jazz-night/ as `slug`, but does not match /events/jazz night!/?
    options: ['path("<slug>/", ...)', 'path("<slug:slug>/", ...)', 'path("{slug}/", ...)', 'path(":slug/", ...)']
    answer: 1
    explanation: The syntax is <converter:name>. Without a converter (<slug>) Django uses str, which accepts any characters except /, so the second URL would match too.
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
  - type: output
    question: What does this print?
    code: |
      path = "events/jazz-night/register/"
      prefix = "events/"
      if path.startswith(prefix):
          print(repr(path[len(prefix):]))
    answer: "'jazz-night/register/'"
    explanation: include("events.urls") removes the part that already matched. Only the remainder is compared with the app's own patterns, so those patterns do not repeat "events/".
  - type: choice
    question: You rename the prefix in the root URLconf from "events/" to "whats-on/". Every template uses the url tag with route names. What happens to the links?
    options:
      - "All links break until the templates are edited"
      - "Links follow the new prefix automatically"
      - "Django raises NoReverseMatch for every link"
      - "Only the admin links change"
    answer: 1
    explanation: The url tag builds the path from the route name at render time, so a new prefix appears everywhere. External bookmarks to the old address still need a redirect.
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

## Another worked example

The first router kept every route in one list and used built-in converters. This one shows two other things:
`include()`, where each app owns its own routes, and a **custom converter**, the idea behind
`register_converter()`. The site needs `/archive/2026/`, but only four-digit years are acceptable.

```python
import re

class YearConverter:
    regex = r"[0-9]{4}"

    def to_python(self, value):
        return int(value)

CONVERTERS = {"year": YearConverter()}

ARCHIVE_URLS = [("", "archive_home"), ("<year:year>/", "archive_year")]
EVENT_URLS = [("", "event_list"), ("new/", "event_create")]
ROOT_URLS = [("events/", EVENT_URLS), ("archive/", ARCHIVE_URLS)]

def match(route, path):
    names = re.findall(r"<year:(\w+)>", route)
    pattern = re.sub(r"<year:(\w+)>", lambda m: f"(?P<{m[1]}>{CONVERTERS['year'].regex})", route)
    found = re.fullmatch(pattern, path)
    if found is None:
        return None
    return {name: CONVERTERS["year"].to_python(found[name]) for name in names}

def resolve(path):
    path = path.lstrip("/")
    for prefix, app_urls in ROOT_URLS:
        if not path.startswith(prefix):
            continue
        rest = path[len(prefix):]                 # what include() passes on
        for route, view in app_urls:
            kwargs = match(route, rest)
            if kwargs is not None:
                return f"{view} {kwargs}"
    return "404"

for url in ["/events/new/", "/archive/", "/archive/2026/", "/archive/26/"]:
    print(url, "->", resolve(url))
```

What is new here:

* The root list only knows prefixes. After a prefix matches, the **rest** of the path is compared with that app's
  list, so `events/` is written in one place only.
* A converter has two jobs: `regex` decides what is accepted, and `to_python` turns the text into the value the
  view receives. A real Django converter also has `to_url`, used when reversing.
* `/archive/26/` is rejected by the pattern itself and prints `/archive/26/ -> 404`; the view never has to check
  the length of the year.
* The other lines are `/events/new/ -> event_create {}`, `/archive/ -> archive_home {}` and
  `/archive/2026/ -> archive_year {'year': 2026}`. The year is an `int`, not a string.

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

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Resolve one more.** With the router of the code example, print `resolve("/events/career-fair/")`.
   *Expected:* `('event_detail', {'slug': 'career-fair'})`.
2. **Reverse with a number.** Print `reverse("venues:detail", pk=12)`. *Expected:* `/venues/12/`.
3. **Make a slug.** Write `slugify_title(title)` that lowercases a title and joins runs of letters and digits with
   single hyphens (use `re.findall(r"[a-z0-9]+", ...)`), and print it for `"Jazz Night: 2026 Edition!"`.
   *Expected:* `jazz-night-2026-edition`.

If a path gives 404 when you did not expect it, print the compiled pattern of each route next to the path - a
missing or extra `/` is the usual reason.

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
