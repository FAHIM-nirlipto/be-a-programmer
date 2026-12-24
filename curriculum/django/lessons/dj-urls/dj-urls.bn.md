---
title: "URL Routing"
objectives:
  - path() ও include() দিয়ে URL path-কে view-এর সাথে যুক্ত করা।
  - path converter (int, slug, str, uuid, path) দিয়ে মান ধরা।
  - route-এর নাম দেওয়া, app_name দিয়ে namespace করা, এবং reverse() ও url tag দিয়ে URL বানানো।
  - pattern এমন ক্রমে সাজানো, যাতে সাধারণ route নির্দিষ্ট route-কে গিলে না ফেলে।
quiz:
  - question: কোন pattern /events/jazz-night/ থেকে `jazz-night`-কে `slug` হিসেবে ধরে, কিন্তু /events/jazz night!/-এর সাথে মেলে না?
    options: ['path("<slug>/", ...)', 'path("<slug:slug>/", ...)', 'path("{slug}/", ...)', 'path(":slug/", ...)']
    explanation: syntax হলো <converter:name>। converter ছাড়া (<slug>) লিখলে Django str ব্যবহার করে, যা / ছাড়া যেকোনো অক্ষরই মেনে নেয়, তাই দ্বিতীয় URL-টিও মিলে যেত।
  - question: events/urls.py-তে path("<slug:slug>/") আছে path("new/")-এর আগে। GET /events/new/ করলে কী হয়?
    options:
      - "Django নিজেই সবচেয়ে নির্দিষ্ট pattern-টি বেছে নেয়"
      - "slug='new' দিয়ে event_detail চলে"
      - "Django start-up এর সময় error দেয়"
      - "event_create চলে"
    explanation: Django উপর থেকে নিচে pattern মেলায় এবং প্রথম মিলেই থেমে যায়। "new" একটি বৈধ slug, তাই detail view জিতে যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: slug-এ থাকে অক্ষর, সংখ্যা, hyphen ও underscore। স্পেস চলে না; শুধু সংখ্যা থাকলে সমস্যা নেই।
  - question: '{% url "events:detail" slug=event.slug %} দিচ্ছে NoReverseMatch। নিচের কোনটি সম্ভাব্য কারণ নয়?'
    options:
      - "events/urls.py-তে app_name = \"events\" নেই"
      - "route-টির নাম detail নয়, event_detail"
      - "event.slug একটি ফাঁকা স্ট্রিং"
      - "detail view ফাংশনে একটি docstring আছে"
    explanation: reverse করা নির্ভর করে শুধু namespace, route-এর নাম এবং converter-এ খাপ খায় এমন argument-এর উপর। docstring এখানে অপ্রাসঙ্গিক।
  - question: এটি কী প্রিন্ট করে?
    explanation: include("events.urls") যেটুকু ইতিমধ্যে মিলে গেছে তা কেটে ফেলে। শুধু বাকি অংশটি app-এর নিজের pattern-এর সাথে মেলানো হয়, তাই সেই pattern-গুলোতে "events/" আবার লিখতে হয় না।
  - question: আপনি root URLconf-এর prefix "events/" বদলে "whats-on/" করলেন। সব template route-এর নাম দিয়ে url tag ব্যবহার করে। লিংকগুলোর কী হবে?
    options:
      - "template না বদলানো পর্যন্ত সব লিংক ভাঙা থাকবে"
      - "লিংকগুলো আপনা-আপনি নতুন prefix অনুসরণ করবে"
      - "প্রতিটি লিংকে Django NoReverseMatch দেবে"
      - "শুধু admin-এর লিংক বদলাবে"
    explanation: url tag render করার সময় route-এর নাম থেকে path বানায়, তাই নতুন prefix সবখানেই চলে আসে। বাইরে রাখা পুরোনো ঠিকানার bookmark-এর জন্য অবশ্য redirect লাগবে।
exercise:
  prompt: >
    খুদে router-টি শেষ করুন। `ROUTES` Django ধাঁচের pattern ব্যবহার করে। `to_regex(pattern)` লিখুন, যা `<int:name>`-কে
    `(?P<name>[0-9]+)`-এ এবং `<slug:name>`-কে `(?P<name>[-a-zA-Z0-9_]+)`-এ রূপান্তর করে এবং ফলাফলকে `^` ও `$` দিয়ে
    anchor করে। ইনপুটের প্রতিটি লাইন একটি path; view-এর নাম ও ধরা kwargs প্রিন্ট করুন, অথবা `404`। মনে রাখবেন int মানকে
    int-এ রূপান্তর করতে হবে।
  hint: r"<int:(\w+)>" এর মতো একটি pattern ও r"(?P<\1>[0-9]+)" replacement দিয়ে re.sub ব্যবহার করুন। slug-এর জন্যও একই কাজ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

URL হলো আপনার সাইটের বাইরের চেহারা। মানুষ এগুলো bookmark করে, share করে, আর search engine এগুলো index করে।
`/events/jazz-night/` এর মতো পরিষ্কার, অনুমানযোগ্য URL ব্যবহারকারী ও SEO দুটোর জন্যই `/page.php?id=8812&mode=v` এর চেয়ে
ভালো। Django-র ভেতরে URL map আপনার application-এর সূচিপত্রও বটে: সাইট কী কী পারে জানতে নতুন developer আগে খোলেন `urls.py`।
routing ঠিকভাবে করা - নামসহ, যাতে লিংক কখনো না ভাঙে - একটি দৈনন্দিন দক্ষতা।

## সহজ ব্যাখ্যা

রিকোয়েস্ট এলে Django **path**-টি নেয় (domain ও query string বাদে), শুরুর `/` ছেঁটে ফেলে, এবং **root URLconf**
(`campus/urls.py`)-এর `urlpatterns` লিস্টটি **উপর থেকে নিচে** ঘুরে দেখে। প্রথম যে pattern মেলে সেটিই জেতে, তার view-টি কল হয়।
কোনোটিই না মিললে রেসপন্স 404।

```python norun
# campus/urls.py
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("events/", include("events.urls")),   # hand the rest of the path to events/urls.py
]
```

`include()` মিলে যাওয়া অংশটুকু (`events/`) কেটে ফেলে এবং বাকিটা app-এর URLconf-এ মেলাতে থাকে:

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

কোণ-বন্ধনীগুলো হলো **path converter**। `<slug:slug>` মানে "একটি slug মেলাও এবং `slug` নামের keyword argument হিসেবে view-কে
দাও"। বিল্ট-ইন converter-গুলো:

| Converter | কী মেলে | পাইথনের মান |
|---|---|---|
| `str` (ডিফল্ট) | `/` ছাড়া যেকোনো অ-ফাঁকা লেখা | `str` |
| `int` | `0` বা ধনাত্মক পূর্ণসংখ্যা | `int` |
| `slug` | অক্ষর, সংখ্যা, `-` ও `_` | `str` |
| `uuid` | বিন্যাস মানা একটি UUID | `uuid.UUID` |
| `path` | যেকোনো অ-ফাঁকা লেখা, `/` **সহ** | `str` |

অস্বাভাবিক কিছু দরকার হলে `re_path()` সরাসরি regular expression নেয়, আর `register_converter()` দিয়ে নিজের converter ক্লাস
register করা যায়।

## বাস্তব জীবনের উপমা

URL routing হলো একটি ভবনের লবির নির্দেশিকা। আপনি ঢুকলেন "Events Office, Jazz Night-এর কক্ষ" খুঁজতে। নির্দেশিকা
(root URLconf) বলল "Events - ৩য় তলা" (`include`)। ৩য় তলায় দ্বিতীয় একটি নির্দেশিকায় কক্ষগুলোর তালিকা। "যেকোনো কক্ষের নাম -
Room Lookup Desk" লেখা সাইনটি যদি আগে টাঙানো থাকে, তাহলে "New Event Registration Desk" সাইনে পৌঁছানোর আগেই সেটি আপনাকে
আটকে ফেলবে। আর সবাই যেহেতু "বাঁ দিকের তৃতীয় দরজা" না বলে কক্ষকে তার **নামে** চেনে, দরজার নম্বর বদলালেও কারও দিকনির্দেশ
ভাঙে না - এটাই `reverse()`।

## কোড উদাহরণ

Django-র মতো আচরণ করা একটি খুদে router: converter-গুলো হয়ে যায় regular expression, প্রথম মিলটি জেতে, আর `reverse()`
route-এর নাম থেকে URL বানায়। **Run** চাপুন:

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

## ধাপে ধাপে বিশ্লেষণ

1. `compile_route` প্রতিটি `<conv:name>`-কে `(?P<slug>[-a-zA-Z0-9_]+)` এর মতো একটি **named group** দিয়ে বদলায় এবং পুরো
   pattern-কে `^...$` দিয়ে anchor করে। Django ভেতরে মূলত একই কাজ করে।
2. `resolve()` লিস্টের ক্রমে pattern পরীক্ষা করে। `/events/new/` slug pattern-এ পৌঁছানোর আগেই `events/new/`-এর সাথে মিলে যায় -
   কারণ আমরা সেটি আগে রেখেছি। লাইন দুটি অদলবদল করলে `new` ধরা পড়ত slug হিসেবে।
3. `/venues/seven/` দেয় 404: `seven` সংখ্যা নয়, তাই `int` converter সেটি ফিরিয়ে দেয়। converter হলো দরজাতেই validation - আপনার
   view কখনো আবর্জনা পায় না।
4. `int` মানটি আসল `int`-এ রূপান্তরিত হয়, ঠিক যেমন Django `"7"` নয়, `pk=7` পাঠায়।
5. `reverse()` হলো উল্টো দিকের routing: নাম ও argument ঢোকে, path বেরোয়। Django-তে পাইথনে লেখেন
   `reverse("events:detail", kwargs={"slug": "career-fair"})`, আর template-এ
   `{% url "events:detail" slug=event.slug %}`। নামটি না থাকলে বা argument খাপ না খেলে Django **NoReverseMatch** তোলে, যেমন:
   *Reverse for 'edit' not found. 'edit' is not a valid view function or pattern name.*

## আরেকটি উদাহরণ

প্রথম router-টি সব route একটি লিস্টে রেখেছিল এবং বিল্ট-ইন converter ব্যবহার করেছিল। এটি দেখায় আরও দুটি জিনিস: `include()`,
যেখানে প্রতিটি app নিজের route নিজে রাখে, আর একটি **custom converter**, যা `register_converter()`-এর পেছনের ধারণা। সাইটে
`/archive/2026/` লাগবে, তবে শুধু চার অঙ্কের সাল গ্রহণযোগ্য।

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

এখানে নতুন যা আছে:

* root লিস্টটি শুধু prefix চেনে। একটি prefix মিললে path-এর **বাকি অংশ** সেই app-এর লিস্টের সাথে মেলানো হয়, তাই `events/` লেখা
  থাকে মাত্র এক জায়গায়।
* একটি converter-এর দুটি কাজ: `regex` ঠিক করে কী গ্রহণ করা হবে, আর `to_python` লেখাটিকে view যে মান পাবে তাতে রূপান্তর করে।
  আসল Django converter-এ `to_url`-ও থাকে, যা reverse করার সময় লাগে।
* `/archive/26/` pattern নিজেই বাতিল করে এবং প্রিন্ট হয় `/archive/26/ -> 404`; সালের দৈর্ঘ্য view-কে কখনো যাচাই করতে হয় না।
* বাকি লাইনগুলো হলো `/events/new/ -> event_create {}`, `/archive/ -> archive_home {}` এবং
  `/archive/2026/ -> archive_year {'year': 2026}`। সালটি একটি `int`, স্ট্রিং নয়।

## সাধারণ ভুলগুলো

* **নির্দিষ্টের আগে সাধারণ।** `new/`-এর উপরে `<slug:slug>/` রাখলে create পেজে কখনো পৌঁছানোই যাবে না। স্থির path আগে রাখুন।
* **route-এর শুরুতে slash।** লিখুন `path("events/", ...)`, `path("/events/", ...)` নয়। `manage.py check`-এ Django এ নিয়ে সতর্ক
  করে (urls.W002)।
* **template-এ URL হাতে লেখা।** prefix বদলালে `<a href="/events/{{ event.slug }}/">` ভেঙে যায়। ব্যবহার করুন
  `{% url "events:detail" slug=event.slug %}`।
* **namespace ভুলে যাওয়া।** `app_name = "events"` থাকলে নামটি `events:detail`; `{% url "detail" %}` দেয় NoReverseMatch।
* **reverse করার সময় ফাঁকা slug।** slug converter-এর অন্তত একটি অক্ষর লাগে। `slug=""` দিয়ে save হওয়া একটি ইভেন্টের কারণে
  `{% url %}` NoReverseMatch দিয়ে পুরো পেজটি crash করায় - slug বাধ্যতামূলক করুন।
* **view-এর argument না মেলা।** `<slug:slug>` পাঠায় `slug=`; `def event_detail(request, id)` হিসেবে লেখা view ব্যর্থ হবে
  *TypeError: got an unexpected keyword argument 'slug'* দিয়ে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **আরও একটি resolve।** কোড উদাহরণের router দিয়ে `resolve("/events/career-fair/")` প্রিন্ট করুন।
   *প্রত্যাশিত:* `('event_detail', {'slug': 'career-fair'})`।
2. **সংখ্যা দিয়ে reverse।** `reverse("venues:detail", pk=12)` প্রিন্ট করুন। *প্রত্যাশিত:* `/venues/12/`।
3. **একটি slug বানান।** `slugify_title(title)` লিখুন, যা title-কে lowercase করে এবং অক্ষর ও সংখ্যার টুকরোগুলো একটি করে hyphen
   দিয়ে জোড়ে (`re.findall(r"[a-z0-9]+", ...)` ব্যবহার করুন), তারপর `"Jazz Night: 2026 Edition!"`-এর জন্য প্রিন্ট করুন।
   *প্রত্যাশিত:* `jazz-night-2026-edition`।

কোনো path অপ্রত্যাশিতভাবে 404 দিলে প্রতিটি route-এর compile হওয়া pattern path-টির পাশে প্রিন্ট করুন - সাধারণত কারণ হলো একটি
`/` কম বা বেশি।

## ছোট অ্যাসাইনমেন্ট

খুদে router-এ `venue_events`-এ যুক্ত একটি `venues/<int:pk>/events/` route এবং মানানসই একটি নাম যোগ করুন।
`reverse("venues:events", pk=3)` যেন `/venues/3/events/` রিটার্ন করে। তারপর `events/new/` লাইনটি slug route-এর নিচে সরান এবং
রান করার আগেই অনুমান করুন `/events/new/` কোথায় resolve হবে। আপনার আসল project-এ উপরে দেখানো পুরো `events/urls.py` লিখুন এবং
যাচাই করুন যে `python manage.py check` কোনো সমস্যা দেখায় না।

## সারসংক্ষেপ

* Django রিকোয়েস্টের path-কে `urlpatterns`-এর সাথে **উপর থেকে নিচে** মেলায়; প্রথম মিলটিই জেতে।
* `include()` path-এর বাকি অংশ একটি app-এর URLconf-এর হাতে তুলে দেয়।
* path converter (`int`, `slug`, `str`, `uuid`, `path`) path-এর অংশ ধরে, যাচাই করে এবং keyword argument হিসেবে view-কে দেয়।
* প্রতিটি route-এর নাম দিন এবং `app_name` সেট করুন; লিংক বানান `reverse()` ও `{% url %}` দিয়ে।
* `NoReverseMatch` মানে ভুল নাম, বাদ পড়া namespace, অথবা converter-এ খাপ না খাওয়া argument।
