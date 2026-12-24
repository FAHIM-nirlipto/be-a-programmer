---
id: dj-intro
title: Meet Django
module: dj-intro
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [dj-http]
objectives:
  - Explain what a web framework does for you and what "batteries included" means.
  - Describe the Model-View-Template (MVT) pattern and the path of a request through Django.
  - Install Django 5.2 LTS in a virtual environment and start the development server.
  - Know the difference between the 5.2 LTS and 6.x release lines.
challenges: [dj-intro-ch-mvt-roles]
quiz:
  - type: choice
    question: In Django's MVT pattern, which part decides WHAT data to show for a request?
    options: ["The model", "The view", "The template", "The URLconf"]
    answer: 1
    explanation: The view receives the request, asks models for data and chooses a template. The template only decides HOW the data looks.
  - type: choice
    question: Which command starts Django's development server on port 8000?
    options: ["django run", "python manage.py runserver", "python manage.py start", "django-admin serve"]
    answer: 1
    explanation: runserver starts the auto-reloading development server. It is for development only, never for production.
  - type: output
    question: This is a tiny MVT simulation. What does it print?
    code: |
      events = [{"title": "Jazz Night", "published": True}, {"title": "Draft", "published": False}]
      def view():
          return [e["title"] for e in events if e["published"]]
      template = "Upcoming: {}"
      print(template.format(", ".join(view())))
    answer: "Upcoming: Jazz Night"
    explanation: The "view" filters the "model" data, and the "template" only formats what it receives.
  - type: choice
    question: Why do many companies choose an LTS release such as Django 5.2?
    options:
      - "It is the only version that supports PostgreSQL"
      - "It receives security fixes for about three years, so upgrades can be planned"
      - "It is faster than every other release"
      - "It does not need Python"
    answer: 1
    explanation: Long-term support releases get security and data-loss fixes for roughly three years, which suits teams that upgrade on a schedule.
  - type: output
    question: What does this print?
    code: |
      ROUTES = {"/events/": "event_list", "/about/": "about"}
      for path in ["/about/", "/events", "/events/"]:
          print(ROUTES.get(path, "404"), end=" ")
    answer: "about 404 event_list"
    explanation: The "URLconf" here is an exact dictionary lookup, so /events without the final slash matches nothing. Real Django would redirect it to /events/ by default (APPEND_SLASH).
  - type: choice
    question: A designer wants the list of events shown as cards instead of bullet points. Which layer should change?
    options: ["The model", "The view", "The template", "The URLconf"]
    answer: 2
    explanation: Only the presentation changes. The data, the rule about which events are public and the path all stay the same, so only the template is edited.
exercise:
  prompt: >
    Complete the tiny MVT program. `MODEL` holds events. Write the view `upcoming_view(min_seats)` so that it
    returns a context dict `{"events": [...]}` with only the **published** events that have at least `min_seats`
    free seats, then render each with `TEMPLATE`. The input line is the minimum number of seats.
  language: python
  input: "10\n"
  starter: |
    MODEL = [
        {"title": "Jazz Night", "published": True, "free": 40},
        {"title": "Robotics Demo", "published": True, "free": 5},
        {"title": "Secret Draft", "published": False, "free": 100},
        {"title": "Career Fair", "published": True, "free": 12},
    ]
    TEMPLATE = "- {title} ({free} seats left)"

    def upcoming_view(min_seats):
        return {"events": MODEL}

    context = upcoming_view(int(input()))
    for event in context["events"]:
        print(TEMPLATE.format(**event))
  expectedOutput: |
    - Jazz Night (40 seats left)
    - Career Fair (12 seats left)
  hint: Use a list comprehension with two conditions joined by `and`.
  solution: |
    MODEL = [
        {"title": "Jazz Night", "published": True, "free": 40},
        {"title": "Robotics Demo", "published": True, "free": 5},
        {"title": "Secret Draft", "published": False, "free": 100},
        {"title": "Career Fair", "published": True, "free": 12},
    ]
    TEMPLATE = "- {title} ({free} seats left)"

    def upcoming_view(min_seats):
        chosen = [e for e in MODEL if e["published"] and e["free"] >= min_seats]
        return {"events": chosen}

    context = upcoming_view(int(input()))
    for event in context["events"]:
        print(TEMPLATE.format(**event))
---

## Why it matters

You could write a website with nothing but Python's standard library: open a socket, parse HTTP text, build HTML
strings, talk to a database, hash passwords, protect against forgery... and you would spend months re-solving
problems that were solved twenty years ago, probably with security holes. A **web framework** gives you those
solutions ready-made so you can spend your time on what makes your site special.

Django is one of the most widely used Python web frameworks. Instagram's early backend, Mozilla's sites, many
newsrooms and countless internal company tools run on it. Knowing Django well is a direct path to backend jobs.

## The simple explanation

Django calls itself **"batteries included"**. Out of the box you get:

* an **ORM** - write Python classes, get database tables and queries;
* **migrations** - versioned changes to the database schema;
* a **template engine** for HTML;
* **forms** with validation;
* **authentication** - users, passwords, sessions, permissions;
* an automatic **admin** site;
* security defaults - CSRF protection, escaping in templates, safe password hashing.

Django organises code with the **Model-View-Template (MVT)** pattern:

* **Model** - the data and its rules (an `Event`, a `Venue`). Lives in `models.py`.
* **View** - a Python function or class that receives a request and returns a response. Lives in `views.py`.
* **Template** - HTML with placeholders that turns data into a page. Lives in `templates/`.

There is also a fourth piece people forget to name: the **URLconf** (`urls.py`), which maps paths to views. If you
know MVC from other frameworks: Django's *view* plays the role of a controller and Django's *template* is the
MVC view.

### Versions

This track targets **Django 5.2**, a **long-term support (LTS)** release published in April 2025 and supported with
security fixes until April 2028. It supports Python 3.10 to 3.14. **Django 6.0** (December 2025) requires
Python 3.12 or newer and adds features such as template partials and a built-in background tasks framework. Almost
everything you learn here works the same in both; where they differ, the lesson says so.

## Real-world analogy

Picture a campus help desk. The **receptionist** (URLconf) reads your request slip and sends you to the right
office. The **officer** in that office (view) understands what you want, pulls the right file from the **archive
room** (model and database), and hands it to the **print shop** (template), which lays it out on official
letterhead. You leave with a printed answer (the HTTP response). Nobody in the building needs to know how the
others do their job - they only pass well-defined things along.

## Visual explanation

```text
 Browser --- GET /events/ ---> Django
                                 |
                       1. middleware (security, sessions, auth)
                                 |
                       2. URLconf: campus/urls.py -> events/urls.py
                                 |   "/events/" matches -> views.event_list
                                 v
                       3. View: event_list(request)
                                 |   Event.objects.filter(...)  ---> Model ---> database
                                 |   render(request, "events/event_list.html", context)
                                 v
                       4. Template fills in the HTML
                                 |
 Browser <-- 200 OK + HTML ------+  (back out through middleware)
```

## Code example

First, the real setup on your own machine (Windows PowerShell shown; on macOS/Linux use `source .venv/bin/activate`):

```bash norun
mkdir campus-events
cd campus-events
python -m venv .venv
.venv\Scripts\activate
python -m pip install "django>=5.2,<5.3"
python -m django --version          # 5.2.x
django-admin startproject campus .
python manage.py runserver          # open http://127.0.0.1:8000/
```

The rocket page you see means Django is running. Now the idea of MVT in plain Python, with no Django at all -
press **Run**:

```python
# "Model": the data and a rule about it
EVENTS = [
    {"slug": "jazz-night", "title": "Jazz Night", "published": True},
    {"slug": "budget-meeting", "title": "Budget Meeting", "published": False},
    {"slug": "career-fair", "title": "Career Fair", "published": True},
]

def published_events():
    return [e for e in EVENTS if e["published"]]

# "Template": presentation only
LIST_TEMPLATE = "<h1>Campus Events</h1>\n<ul>\n{items}\n</ul>"
ITEM_TEMPLATE = "  <li><a href=\"/events/{slug}/\">{title}</a></li>"

def render(context):
    items = "\n".join(ITEM_TEMPLATE.format(**e) for e in context["events"])
    return LIST_TEMPLATE.format(items=items)

# "View": request in, response out
def event_list(request):
    context = {"events": published_events()}
    return 200, render(context)

# "URLconf": path -> view
ROUTES = {"/events/": event_list}

def handle(path):
    view = ROUTES.get(path)
    if view is None:
        return 404, "Not Found"
    return view({"path": path})

status, body = handle("/events/")
print(status)
print(body)
print(handle("/nope/"))
```

## Step-by-step walkthrough

1. `EVENTS` and `published_events()` are the model layer: the data plus a business rule ("only published events
   are public"). In Django this becomes an `Event` model and a queryset such as
   `Event.objects.filter(is_published=True)`.
2. `LIST_TEMPLATE` and `ITEM_TEMPLATE` know nothing about where data comes from - only how it looks. Django
   templates use `{{ event.title }}` instead of `{title}`, and escape HTML automatically.
3. `event_list(request)` is the view: it gathers data into a **context** dict and renders a template. It returns
   a status and body - Django's version returns an `HttpResponse`.
4. `ROUTES` is the URLconf. `handle()` plays the role of Django's request handler: find the view for the path, or
   answer 404.
5. Each layer can change without touching the others: a designer edits templates, a data change touches only the
   model.

## Another worked example

The first example listed events. A real site also has a page for **one** event, and that page has two new
problems: the event may not exist (or may still be a draft), and a title typed by a user may contain characters
that mean something in HTML.

```python
from html import escape

EVENTS = {
    "jazz-night": {"title": "Jazz Night", "published": True},
    "quiz-bowl": {"title": "Quiz <Bowl> & Friends", "published": True},
    "budget-meeting": {"title": "Budget Meeting", "published": False},
}

def find_published(slug):            # "model": data plus the visibility rule
    event = EVENTS.get(slug)
    if event and event["published"]:
        return event
    return None

def render(context):                 # "template": escape, then place in HTML
    return "<h1>{}</h1>".format(escape(context["title"]))

def event_detail(slug):              # "view": choose the status and the data
    event = find_published(slug)
    if event is None:
        return 404, "<h1>Not Found</h1>"
    return 200, render(event)

for slug in ["jazz-night", "quiz-bowl", "budget-meeting", "no-such-event"]:
    status, body = event_detail(slug)
    print(status, slug, body)
```

What is new here:

* The view decides the **status code**, not only the content. A missing event is answered with 404. Django has a
  shortcut for this, `get_object_or_404`.
* A draft and a non-existent event give the same answer, so a visitor cannot find out that `budget-meeting`
  exists. The two lines print `404 budget-meeting <h1>Not Found</h1>` and
  `404 no-such-event <h1>Not Found</h1>`.
* `escape` turns `<`, `>` and `&` into harmless entities, so the second line is
  `200 quiz-bowl <h1>Quiz &lt;Bowl&gt; &amp; Friends</h1>`. Django templates do this for every `{{ variable }}`
  automatically; it is the basic defence against cross-site scripting (XSS).
* The first line is `200 jazz-night <h1>Jazz Night</h1>`. The model knows nothing about HTML and the template
  knows nothing about drafts - each rule lives in one place.

## Common mistakes

* **Putting everything in the view.** Long views that build HTML strings and run raw SQL are hard to test. Keep
  presentation in templates and data rules in models.
* **Installing Django globally.** Always use a virtual environment per project, or two projects needing different
  versions will fight.
* **Using `runserver` in production.** It is single-purpose, unhardened and not designed for real traffic. Production
  uses Gunicorn/uWSGI or an ASGI server behind a web server.
* **Mixing up "project" and "app".** The project (`campus`) is the whole site's configuration; apps (`events`) are
  feature packages inside it. The next lesson covers this.
* **Unpinned versions.** `pip install django` today and next year gives different versions. Pin a range such as
  `django>=5.2,<5.3` in `requirements.txt`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **One more rule.** In the first code example add a fourth, published event and print `len(published_events())`.
   *Expected:* `3`.
2. **A second route.** Add a view `about(request)` that returns `200` and the text `About us`, register it under
   `/about/`, then print `handle("/about/")`. *Expected:* `(200, 'About us')`.
3. **Count the requests.** Write `handle_and_count(path)` that calls `handle(path)` and counts in a dictionary how
   many times each status code was returned. Call it for `/events/`, `/nope/` and `/events/`, then print the
   dictionary. *Expected:* `{200: 2, 404: 1}`.

If a result differs, print the value of each layer separately - first the data, then the rendered text, then what
the route table returns - and the broken layer will show itself.

## Mini assignment

Install Django 5.2 in a fresh virtual environment, create the `campus` project and get the rocket page on
`http://127.0.0.1:8000/`. Stop the server with Ctrl+C. Then, in the plain-Python example above, add a second route
`/events/drafts/` whose view lists only **unpublished** events, reusing the same templates. Notice you did not
touch the template at all.

## Summary

* A web framework solves routing, HTML, databases, forms, security and auth so you do not have to.
* Django follows **Model-View-Template**: models hold data, views decide what to do, templates decide how it looks;
  `urls.py` connects paths to views.
* Use a virtual environment and pin `django>=5.2,<5.3` for this track.
* Django 5.2 is LTS (security fixes to April 2028); Django 6.x needs Python 3.12+.
* Next: what all those generated files in a Django project actually do.
