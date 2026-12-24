---
title: "Django Template"
objectives:
  - render() কীভাবে template খুঁজে বের করে context dict দিয়ে পূরণ করে তা ব্যাখ্যা করা।
  - template-এ variable, filter, {% for %}/{% empty %}, {% if %} ও {% url %} ব্যবহার করা।
  - "{% extends %} ও {% block %} দিয়ে সব পেজে একই layout ভাগ করা।"
  - auto-escaping এবং কখন (কদাচিৎ) |safe ব্যবহার করতে হয় তা ব্যাখ্যা করা।
quiz:
  - question: events app-এ render(request, "events/event_list.html", ...) দিয়ে render হওয়া template-টি কোথায় থাকা উচিত?
    options:
      - "events/event_list.html"
      - "events/templates/event_list.html"
      - "events/templates/events/event_list.html"
      - "venv-এর ভেতরে templates/event_list.html"
    explanation: APP_DIRS = True থাকলে Django প্রতিটি app-এর templates/ ফোল্ডারের সাথে template-এর নাম জোড়ে, তাই বাড়তি events/ ফোল্ডারটি নামেরই অংশ এবং namespace-এর কাজ করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: safe_substitute অচেনা placeholder যেমন আছে তেমনই রেখে দেয়। Django-র ভাবনাও কাছাকাছি - অনুপস্থিত variable crash না করে ফাঁকা স্ট্রিং হিসেবে render হয়।
  - question: একটি ইভেন্টের title-এ আছে <b>Free pizza</b>। ডিফল্টভাবে {{ event.title }} ব্রাউজারে কী দেখায়?
    options:
      - "বোল্ড অক্ষরে Free pizza"
      - "হুবহু লেখা <b>Free pizza</b>, কারণ Django < ও > escape করে"
      - "কিছুই না - Django HTML tag মুছে ফেলে"
      - "একটি TemplateSyntaxError"
    explanation: auto-escaping < কে &lt; বানায়, তাই ব্যবহারকারীর লেখা কখনো markup হতে পারে না। শুধু |safe বা {% autoescape off %} এটি বন্ধ করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: template filter হলো একটি মানের উপর প্রয়োগ করা সাধারণ ফাংশন। {{ title|upper }} ও {{ title|length }} একইভাবে কাজ করে।
  - question: child template-এ কোন tag-টি অবশ্যই সবার আগে থাকতে হবে?
    options: ["{% load static %}", "{% block content %}", "{% extends \"base.html\" %}", "{% csrf_token %}"]
    explanation: "{% extends %} সবার আগে আসতে হবে; এরপর child শুধু parent-এর {% block %} অংশগুলো override করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: ফাঁকা লিস্ট false, তাই or বিকল্প লাইনটি বেছে নেয়। template-এ for লুপের empty শাখা কোনো পাইথন ছাড়াই একই কাজ করে।
  - question: আপনার template-এ যেখানে {{ event.organiser }} দেখানোর কথা সেখানে কিছুই দেখাচ্ছে না, কোনো error-ও নেই। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "template engine বন্ধ আছে"
      - "নামটি context-এর বা অবজেক্টের কোনো কিছুর সাথে মিলছে না"
      - "Django dot syntax নিষিদ্ধ করে"
      - "view status 200 রিটার্ন করেছে"
    explanation: ডিফল্টভাবে Django অজানা variable-কে ফাঁকা স্ট্রিং হিসেবে render করে। বানান, context-এর key এবং model-এর attribute-এর নাম যাচাই করুন।
exercise:
  prompt: >
    খুদে renderer-টি `{{ name|filter }}` সমর্থন করে, কিন্তু চেনে শুধু `upper` filter। Django ধাঁচের আরও দুটি filter যোগ
    করুন: `default` (মান ফাঁকা হলে `TBA` লেখাটি ফেরত দেয়) এবং `pluralize` (মান ঠিক 1 না হলে `s` ফেরত দেয়)। তখন
    প্রোগ্রামটি প্রত্যাশিত card প্রিন্ট করবে।
  hint: 'প্রতিটি filter এক argument-এর ফাংশন। default হতে পারে `lambda v: v if v else "TBA"`; pluralize মানটিকে 1-এর সাথে তুলনা করে।'
---

## কেন এটা গুরুত্বপূর্ণ

view ঠিক করে *কী* দেখানো হবে; template ঠিক করে *কেমন* দেখাবে। view-এর ভেতরে স্ট্রিং জোড়া দিয়ে HTML বানালে প্রতিটি design
পরিবর্তনে পাইথন সম্পাদনা করতে হয়, আর একবার escape করতে ভুললেই ব্যবহারকারীর লেখা ইভেন্টের title হয়ে যায় security hole।
Django-র template language HTML-কে রাখে `.html` ফাইলে যা designer পড়তে পারেন, সব পেজে একই layout ভাগ করে, আর ব্যবহারকারীর
ডেটা নিজে থেকেই escape করে। Campus Events-এর প্রায় প্রতিটি পেজ এর ভেতর দিয়ে যায়।

## সহজ ব্যাখ্যা

**template** হলো ফাঁকা ঘরওয়ালা একটি HTML ফাইল। `render(request, "events/event_list.html", {"events": events})` ফাইলটি লোড
করে, **context** dict থেকে ঘরগুলো পূরণ করে এবং একটি `HttpResponse` রিটার্ন করে।

template language-এর building block মাত্র কয়েকটি:

| Syntax | অর্থ | উদাহরণ |
|---|---|---|
| `{{ variable }}` | একটি মান প্রিন্ট করা (escape সহ) | `{{ event.title }}` |
| `{{ value\|filter }}` | মান রূপান্তর করা | `{{ event.starts_at\|date:"D d M, H:i" }}` |
| `{% tag %}` | logic: লুপ, শর্ত, URL | `{% for event in events %}` |
| `{# ... #}` | comment, ব্রাউজারে যায় না | `{# TODO: add poster #}` |

`event.title`-এর dot বেশ নমনীয়: Django প্রথমে dict key, তারপর attribute, তারপর list index চেষ্টা করে। argument ছাড়া মেথড
নিজে থেকেই কল হয় (`{{ event.registrations.count }}`), তবে argument পাঠানো কখনোই যায় না - এটি ইচ্ছাকৃত, যাতে আসল logic
পাইথনেই থাকে।

**Template inheritance** পুনরাবৃত্তি দূর করে: `templates/base.html`-এ থাকে `<html>`, navigation ও footer, আর সেটি নামওয়ালা
`{% block %}` ঘর ঘোষণা করে। প্রতিটি পেজ `{% extends "base.html" %}` করে শুধু প্রয়োজনীয় block-গুলো পূরণ করে।

## বাস্তব জীবনের উপমা

ক্যাম্পাস অফিস থেকে পাঠানো ছাপানো ফর্ম-চিঠির কথা ভাবুন: *"প্রিয় ____, ____ তারিখে ____-এর জন্য আপনার রেজিস্ট্রেশন নিশ্চিত
হয়েছে।"* letterhead ও footer প্রতিটি চিঠিতে একই (base template)। ফাঁকা জায়গাগুলো variable। যে ক্লার্ক সেগুলো পূরণ করেন তিনি
রেকর্ড কার্ডে যা আছে হুবহু তাই লেখেন - ফাইলে ছাত্রের নাম "<b>Rina</b>" থাকলে চিঠিতে আক্ষরিকভাবেই "<b>Rina</b>" লেখা থাকবে;
হঠাৎ বোল্ড হয়ে যাবে না। সেই ক্লার্কটিই auto-escaping।

## কোড উদাহরণ

Campus Events-এর ভাগ করা layout এবং list পেজ:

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

যে settings-এর কারণে Django দুটি ফাইলই খুঁজে পায় (`startproject` তৈরি করে, সাথে `DIRS` যোগ করা):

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

একই ভাবনার একটি রান-যোগ্য ক্ষুদ্র সংস্করণ - block, variable ও escaping:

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

## ধাপে ধাপে বিশ্লেষণ

1. view `events/event_list.html` নাম দিয়ে `render()` কল করে। Django প্রতিটি loader-কে পালাক্রমে জিজ্ঞেস করে: প্রথমে `DIRS`
   ফোল্ডার, তারপর প্রতিটি install করা app-এর `templates/` ফোল্ডার। প্রথম মিলটিই জেতে।
2. `{% extends "base.html" %}` Django-কে বলে parent-টি render করতে, আর parent যেখানে একই নামের block ঘোষণা করেছে সেখানে child-এর
   block বসাতে। `{{ block.super }}` parent-এর ডিফল্ট লেখাটি বসায়।
3. `{% for event in events %}` queryset-এর উপর লুপ চালায়। লিস্টে কিছু না থাকলে `{% empty %}` শাখাটি render হয় - আলাদা
   `{% if %}` লাগে না।
4. `{% url 'events:detail' event.slug %}` নাম দিয়ে URL reverse করে, তাই URL বদলালেও লিংক টিকে থাকে।
5. `{{ event.starts_at|date:"D d M, H:i" }}` একটি datetime সাজায়। আরও রোজকার filter: `default`, `length`,
   `truncatewords:20`, `linebreaks`, `pluralize`, `upper`।
6. রান-যোগ্য version-এ `extend()` পালন করে inheritance-এর ভূমিকা, আর `render()` প্রতিটি মান `html.escape` দিয়ে escape করে,
   তাই আউটপুটে `<b>` পৌঁছায় `&lt;b&gt;` হয়ে - ঠিক Django-র auto-escaping যা করে।

## আরেকটি উদাহরণ

প্রথম ক্ষুদ্র সংস্করণটি inheritance ও escaping দেখিয়েছে। template সারাদিন আরেকটি কাজ করে - **একটি লিস্টের উপর লুপ চালানো**,
সারিতে নম্বর দেওয়া, অনুপস্থিত মানের বিকল্প দেওয়া এবং ফাঁকা লিস্ট সামলানো। এখানে সেই logic সাদা পাইথনে, তারপর একই জিনিস
প্রকাশ করা template।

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

একই জিনিস Django template হিসেবে:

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

এখানে নতুন যা আছে:

* `forloop.counter` সারিগুলোতে 1 থেকে নম্বর দেয়; `forloop.first` ও `forloop.last`-ও আছে। পাইথনে কাজটি করে
  `enumerate(events, 1)`।
* `default` যেকোনো **falsy** মান বদলে দেয়, ফাঁকা স্ট্রিংও, তাই প্রথম সারিটি হয়
  `1. AI Meetup @ TBA - 1 seat - Talks on small models …`।
* `pluralize` 1 ছাড়া প্রতিটি সংখ্যায় `s` যোগ করে, তাই শূন্যও বহুবচন: দ্বিতীয় সারি
  `2. R&amp;D Day @ Lab 2 - 0 seats - Open labs`। `&` escape হয়ে `&amp;` হয়েছে।
* লিস্ট ফাঁকা হলে প্রোগ্রাম প্রিন্ট করে `<p>No events yet.</p>`। template-এ সেটিই `{% empty %}` শাখা।

## সাধারণ ভুলগুলো

* **ভুল ফোল্ডার।** ফাইলটি `events/templates/event_list.html`-এ রাখলে আসে `TemplateDoesNotExist` - error পেজের
  *Template-loader postmortem* অংশটি পড়ুন; সেখানে চেষ্টা করা প্রতিটি path লেখা থাকে।
* **template-এ logic।** template `Event.objects.filter(...)` চালাতে পারে না। ডেটা view-তে প্রস্তুত করে context-এ পাঠান।
* **নীরব টাইপো।** `{{ evnt.title }}` error নয়, ফাঁকা স্ট্রিং হিসেবে render হয়। কোনো মান রহস্যজনকভাবে ফাঁকা থাকলে বানান আর
  context-এর key যাচাই করুন।
* **হুট করে `|safe` ব্যবহার।** ব্যবহারকারীর ইনপুটকে safe চিহ্নিত করলে cross-site scripting-এর দরজা আবার খুলে যায়। শুধু
  নিজের তৈরি করা HTML-এ এটি ব্যবহার করুন।
* **`{% load static %}` ভুলে যাওয়া** - যে template `{% static %}` ব্যবহার করে তার প্রতিটিতে আগে এটি লাগে (Static Files-এ আলোচনা
  আছে)।
* **child-এ block-এর বাইরের লেখা।** child template-এর যে লেখা কোনো `{% block %}`-এর ভেতরে নেই, তা উপেক্ষিত হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি length filter।** কুইজের মতো একটি `FILTERS` dictionary দিয়ে `["a", "b", "c"]`-এর উপর `length` প্রয়োগের ফলাফল প্রিন্ট
   করুন। *প্রত্যাশিত:* `3`।
2. **একটি মান escape করুন।** `html.escape` দিয়ে `<script>alert(1)</script>`-এর নিরাপদ রূপটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `&lt;script&gt;alert(1)&lt;/script&gt;`।
3. **একটি yes/no filter।** `yesno(value, choices)` লিখুন, যেখানে `choices` হলো `"open,full"` এর মতো একটি স্ট্রিং: মান truthy
   হলে প্রথম শব্দ, নইলে দ্বিতীয়টি রিটার্ন করুন। `5` ও `0`-এর জন্য এক লাইনে প্রিন্ট করুন।
   *প্রত্যাশিত:* `open full`।

যেখানে মান থাকার কথা সেখানে আউটপুট ফাঁকা থাকলে context dictionary-টি placeholder-এর নামগুলোর পাশে প্রিন্ট করুন - দুটো হুবহু
মিলতে হবে।

## ছোট অ্যাসাইনমেন্ট

উপরের মতো `templates/base.html` ও `events/templates/events/event_list.html` তৈরি করুন, তারপর
`events/templates/events/event_detail.html` যোগ করুন যা base-কে extend করে, title, venue, সাজানো শুরুর সময় ও বিবরণ
(`{{ event.description|linebreaks }}`) দেখায়, এবং `event.registrations.count` 0 হলে "Be the first to register" দেখায়।
রান-যোগ্য উদাহরণে `child_blocks`-এ একটি `title` block যোগ করে যাচাই করুন যে ডিফল্ট "Campus Events" বদলে গেছে।

## সারসংক্ষেপ

* `render()` = template খোঁজা + context dict দিয়ে পূরণ করা + একটি `HttpResponse` রিটার্ন করা।
* `{{ }}` প্রিন্ট করে (escape সহ), `|` filter প্রয়োগ করে, `{% %}` চালায় `for`, `if`, `url`, `extends`, `block` এর মতো tag।
* app-এর template রাখুন `<app>/templates/<app>/`-এ, যাতে নামে কখনো সংঘর্ষ না হয়।
* একটি `base.html` আর `{% block %}` override প্রতিটি পেজকে একই layout দেয়।
* auto-escaping ডিফল্টভাবে আপনাকে XSS থেকে রক্ষা করে; `|safe` ব্যতিক্রম, অভ্যাস নয়।
* এরপর সংজ্ঞায়িত করবেন সেই ডেটা যা এই template-গুলো দেখায়: **model**।
