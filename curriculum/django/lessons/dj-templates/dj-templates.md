---
id: dj-templates
title: Django Templates
module: dj-templates
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [dj-views]
objectives:
  - Explain how render() finds a template and fills it with a context dict.
  - Use variables, filters, {% for %}/{% empty %}, {% if %} and {% url %} in a template.
  - Share a layout across pages with {% extends %} and {% block %}.
  - Explain auto-escaping and when (rarely) to use |safe.
challenges: [dj-templates-ch-template-does-not-exist, dj-templates-ch-autoescape-render]
quiz:
  - type: choice
    question: Where should the template rendered by render(request, "events/event_list.html", ...) live in the events app?
    options:
      - "events/event_list.html"
      - "events/templates/event_list.html"
      - "events/templates/events/event_list.html"
      - "templates/event_list.html inside the venv"
    answer: 2
    explanation: With APP_DIRS = True Django appends the template name to each app's templates/ folder, so the extra events/ folder is part of the name and acts as a namespace.
  - type: output
    question: What does this print?
    code: |
      from string import Template
      page = Template("<h1>$title</h1><p>$venue</p>")
      print(page.safe_substitute(title="AI Meetup"))
    answer: "<h1>AI Meetup</h1><p>$venue</p>"
    explanation: safe_substitute leaves unknown placeholders untouched. Django is similar in spirit - a missing variable renders as an empty string instead of crashing.
  - type: choice
    question: An event title contains <b>Free pizza</b>. What does {{ event.title }} show in the browser by default?
    options:
      - "Free pizza in bold"
      - "The literal text <b>Free pizza</b>, because Django escapes < and >"
      - "Nothing - Django removes HTML tags"
      - "A TemplateSyntaxError"
    answer: 1
    explanation: Auto-escaping turns < into &lt; so user text can never become markup. Only |safe or {% autoescape off %} switch that off.
  - type: output
    question: What does this print?
    code: |
      FILTERS = {"upper": str.upper, "length": len}
      value = "robot race"
      for name in ["upper", "length"]:
          print(FILTERS[name](value))
    answer: |
      ROBOT RACE
      10
    explanation: A template filter is just a function applied to a value. {{ title|upper }} and {{ title|length }} work the same way.
  - type: choice
    question: In a child template, which tag must be the very first template tag?
    options: ["{% load static %}", "{% block content %}", "{% extends \"base.html\" %}", "{% csrf_token %}"]
    answer: 2
    explanation: "{% extends %} must come first; the child then only overrides {% block %} sections of the parent."
  - type: output
    question: What does this print?
    code: |
      events = []
      lines = [f"<li>{e}</li>" for e in events] or ["<li>No events yet.</li>"]
      print(len(lines), lines[0])
    answer: "1 <li>No events yet.</li>"
    explanation: An empty list is false, so the or picks the fallback line. In a template the empty branch of a for loop does the same job without any Python.
  - type: choice
    question: Your template shows nothing where {{ event.organiser }} should be, and there is no error. What is the most likely reason?
    options:
      - "The template engine is switched off"
      - "The name does not match anything in the context or on the object"
      - "Django forbids the dot syntax"
      - "The view returned status 200"
    answer: 1
    explanation: By default Django renders an unknown variable as an empty string. Check the spelling, the context keys and the attribute name on the model.
exercise:
  prompt: >
    The mini renderer supports `{{ name|filter }}` but only knows the `upper` filter. Add two Django-style filters:
    `default` (returns the text `TBA` when the value is empty) and `pluralize` (returns `s` unless the value is
    exactly 1). Then the program prints the expected card.
  language: python
  starter: |
    import re

    FILTERS = {
        "upper": lambda v: str(v).upper(),
        # TODO: "default" -> "TBA" when value is empty, "pluralize" -> "s" unless value == 1
    }

    def render(template, context):
        def replace(match):
            name, *filters = match.group(1).strip().split("|")
            value = context.get(name, "")
            for f in filters:
                value = FILTERS.get(f, lambda v: v)(value)
            return str(value)
        return re.sub(r"\{\{(.*?)\}\}", replace, template)

    card = "{{ title|upper }} at {{ venue|default }}: {{ seats }} seat{{ seats|pluralize }} left"
    print(render(card, {"title": "AI Meetup", "venue": "", "seats": 3}))
    print(render(card, {"title": "Chess Night", "venue": "Lab 2", "seats": 1}))
  expectedOutput: |
    AI MEETUP at TBA: 3 seats left
    CHESS NIGHT at Lab 2: 1 seat left
  hint: 'Each filter is a one-argument function. default can be `lambda v: v if v else "TBA"`; pluralize compares the value with 1.'
  solution: |
    import re

    FILTERS = {
        "upper": lambda v: str(v).upper(),
        "default": lambda v: v if v else "TBA",
        "pluralize": lambda v: "" if v == 1 else "s",
    }

    def render(template, context):
        def replace(match):
            name, *filters = match.group(1).strip().split("|")
            value = context.get(name, "")
            for f in filters:
                value = FILTERS.get(f, lambda v: v)(value)
            return str(value)
        return re.sub(r"\{\{(.*?)\}\}", replace, template)

    card = "{{ title|upper }} at {{ venue|default }}: {{ seats }} seat{{ seats|pluralize }} left"
    print(render(card, {"title": "AI Meetup", "venue": "", "seats": 3}))
    print(render(card, {"title": "Chess Night", "venue": "Lab 2", "seats": 1}))
---

## Why it matters

Views decide *what* to show; templates decide *how it looks*. If you build HTML with string concatenation inside
views, every design change means editing Python, and one forgotten escape turns a user's event title into a
security hole. Django's template language keeps HTML in `.html` files that a designer can read, shares one layout
across every page, and escapes user data automatically. Almost every page of Campus Events goes through it.

## The simple explanation

A **template** is an HTML file with holes in it. `render(request, "events/event_list.html", {"events": events})`
loads the file, fills the holes from the **context** dict and returns an `HttpResponse`.

The template language has only a few building blocks:

| Syntax | Meaning | Example |
|---|---|---|
| `{{ variable }}` | print a value (escaped) | `{{ event.title }}` |
| `{{ value\|filter }}` | transform a value | `{{ event.starts_at\|date:"D d M, H:i" }}` |
| `{% tag %}` | logic: loops, conditions, URLs | `{% for event in events %}` |
| `{# ... #}` | comment, not sent to the browser | `{# TODO: add poster #}` |

The dot in `event.title` is flexible: Django tries a dict key, then an attribute, then a list index. Methods
without arguments are called automatically (`{{ event.registrations.count }}`), but you can never pass arguments -
that is deliberate, to keep real logic in Python.

**Template inheritance** removes duplication: `templates/base.html` holds the `<html>`, navigation and footer and
declares named `{% block %}` holes. Each page `{% extends "base.html" %}` and fills only the blocks it needs.

## Real-world analogy

Think of the printed form letters the campus office sends: *"Dear ____, your registration for ____ on ____ is
confirmed."* The letterhead and footer are the same on every letter (the base template). The blanks are variables.
The clerk who fills them in writes exactly what is on the record card - if a student's name on file is
"<b>Rina</b>", the letter literally says "<b>Rina</b>"; it does not suddenly turn bold. That clerk is auto-escaping.

## Code example

The shared layout and the list page for Campus Events:

```html
<!-- templates/base.html -->
<!DOCTYPE html>
<html lang="en">
<head><title>{% block title %}Campus Events{% endblock %}</title></head>
<body>
  <nav><a href="{% url 'events:list' %}">All events</a></nav>
  <main>{% block content %}{% endblock %}</main>
</body>
</html>
```

```html
<!-- events/templates/events/event_list.html -->
{% extends "base.html" %}

{% block title %}Upcoming events | {{ block.super }}{% endblock %}

{% block content %}
<h1>Upcoming events</h1>
<ul>
  {% for event in events %}
    <li>
      <a href="{% url 'events:detail' event.slug %}">{{ event.title }}</a>
      - {{ event.venue.name }}, {{ event.starts_at|date:"D d M, H:i" }}
      {% if event.capacity < 20 %}<strong>Small group!</strong>{% endif %}
    </li>
  {% empty %}
    <li>No events yet.</li>
  {% endfor %}
</ul>
{% endblock %}
```

The settings that make Django find both files (generated by `startproject`, with `DIRS` added):

```python norun
# campus/settings.py
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],      # project-wide templates such as base.html
        "APP_DIRS": True,                      # also search <app>/templates/
        "OPTIONS": {"context_processors": [
            "django.template.context_processors.request",
            "django.contrib.auth.context_processors.auth",
            "django.contrib.messages.context_processors.messages",
        ]},
    },
]
```

A runnable miniature of the same ideas - blocks, variables and escaping:

```python
import html
import re

BASE = "<title>[block title]Campus Events[endblock]</title><main>[block content][endblock]</main>"

def extend(base, blocks):
    """Replace each [block name]default[endblock] with the child's version (or keep the default)."""
    def fill(m):
        return blocks.get(m.group(1), m.group(2))
    return re.sub(r"\[block (\w+)\](.*?)\[endblock\]", fill, base)

def render(text, context):
    return re.sub(r"\{\{ (\w+) \}\}", lambda m: html.escape(str(context.get(m.group(1), ""))), text)

child_blocks = {"content": "<h1>{{ title }}</h1><p>at {{ venue }}</p>"}
page = extend(BASE, child_blocks)
print(page)
print(render(page, {"title": "Pizza <b>& Python</b>", "venue": "Main Hall"}))
```

## Step-by-step walkthrough

1. The view calls `render()` with the name `events/event_list.html`. Django asks each loader in turn: first the
   `DIRS` folders, then every installed app's `templates/` folder. The first match wins.
2. `{% extends "base.html" %}` tells Django to render the parent instead, using the child's blocks wherever the
   parent declared a block with the same name. `{{ block.super }}` inserts the parent's default text.
3. `{% for event in events %}` loops over the queryset. The `{% empty %}` branch renders when the list has no
   items - no separate `{% if %}` needed.
4. `{% url 'events:detail' event.slug %}` reverses a URL by name, so links survive URL changes.
5. `{{ event.starts_at|date:"D d M, H:i" }}` formats a datetime. Other everyday filters: `default`, `length`,
   `truncatewords:20`, `linebreaks`, `pluralize`, `upper`.
6. In the runnable version, `extend()` plays the role of inheritance and `render()` escapes every value with
   `html.escape`, so `<b>` arrives in the output as `&lt;b&gt;` - exactly what Django's auto-escaping does.

## Another worked example

The first miniature showed inheritance and escaping. The other thing templates do all day is **looping over a
list**, numbering the rows, supplying a fallback for missing values and handling an empty list. Here is that logic
in plain Python, followed by the template that would express it.

```python
import html

def pluralize(number):
    return "" if number == 1 else "s"

def truncatewords(text, limit):
    words = text.split()
    return text if len(words) <= limit else " ".join(words[:limit]) + " …"

def render_list(events):
    if not events:                                  # {% empty %}
        return "<p>No events yet.</p>"
    rows = []
    for counter, event in enumerate(events, 1):     # forloop.counter
        title = html.escape(event["title"])
        venue = html.escape(event.get("venue") or "TBA")        # |default:"TBA"
        seats = event["seats"]
        about = html.escape(truncatewords(event["about"], 4))   # |truncatewords:4
        rows.append(f"{counter}. {title} @ {venue} - {seats} seat{pluralize(seats)} - {about}")
    return "\n".join(rows)

EVENTS = [
    {"title": "AI Meetup", "venue": "", "seats": 1, "about": "Talks on small models and agents"},
    {"title": "R&D Day", "venue": "Lab 2", "seats": 0, "about": "Open labs"},
]
print(render_list(EVENTS))
print(render_list([]))
```

The same thing written as a Django template:

```html
<ol>
{% for event in events %}
  <li>{{ forloop.counter }}. {{ event.title }} @ {{ event.venue|default:"TBA" }}
      - {{ event.seats }} seat{{ event.seats|pluralize }}
      - {{ event.about|truncatewords:4 }}</li>
{% empty %}
  <li>No events yet.</li>
{% endfor %}
</ol>
```

What is new here:

* `forloop.counter` numbers the rows starting at 1; `forloop.first` and `forloop.last` exist too. In Python
  `enumerate(events, 1)` does the job.
* `default` replaces any **falsy** value, including an empty string, so the first row reads
  `1. AI Meetup @ TBA - 1 seat - Talks on small models …`.
* `pluralize` adds `s` for every number except 1, so zero is plural: the second row is
  `2. R&amp;D Day @ Lab 2 - 0 seats - Open labs`. The `&` was escaped to `&amp;`.
* With an empty list the program prints `<p>No events yet.</p>`. In the template that is the `{% empty %}` branch.

## Common mistakes

* **Wrong folder.** Putting the file at `events/templates/event_list.html` gives `TemplateDoesNotExist` - read the
  *Template-loader postmortem* on the error page; it lists every path tried.
* **Logic in templates.** Templates cannot run `Event.objects.filter(...)`. Prepare data in the view and pass it in
  the context.
* **Silent typos.** `{{ evnt.title }}` renders as an empty string, not an error. If a value is mysteriously blank,
  check the spelling and the context keys.
* **Reaching for `|safe`.** Marking user input safe re-opens cross-site scripting. Use it only on HTML you
  generated yourself.
* **Forgetting `{% load static %}`** before `{% static %}` in each template that uses it (covered in Static Files).
* **Content outside blocks in a child.** Text in a child template that is not inside a `{% block %}` is ignored.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **A length filter.** With a `FILTERS` dictionary like the one in the quiz, print the result of `length` applied
   to `["a", "b", "c"]`. *Expected:* `3`.
2. **Escape a value.** Use `html.escape` to print the safe form of `<script>alert(1)</script>`.
   *Expected:* `&lt;script&gt;alert(1)&lt;/script&gt;`.
3. **A yes/no filter.** Write `yesno(value, choices)` where `choices` is a string such as `"open,full"`: return the
   first word when the value is truthy and the second otherwise. Print it for `5` and `0` on one line.
   *Expected:* `open full`.

If the output is blank where a value should be, print the context dictionary next to the placeholder names - they
must match exactly.

## Mini assignment

Create `templates/base.html` and `events/templates/events/event_list.html` as above, then add
`events/templates/events/event_detail.html` that extends the base, shows the title, venue, formatted start time
and description (`{{ event.description|linebreaks }}`), and shows "Be the first to register" when
`event.registrations.count` is 0. In the runnable example, add a `title` block to `child_blocks` and check that the
default "Campus Events" is replaced.

## Summary

* `render()` = find template + fill it with a context dict + return an `HttpResponse`.
* `{{ }}` prints (escaped), `|` applies filters, `{% %}` runs tags such as `for`, `if`, `url`, `extends`, `block`.
* Keep app templates under `<app>/templates/<app>/` so names never clash.
* One `base.html` plus `{% block %}` overrides gives every page the same layout.
* Auto-escaping protects you from XSS by default; `|safe` is the exception, not the habit.
* Next you will define the data those templates display: **models**.
