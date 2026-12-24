---
title: "Django-র সাথে পরিচয়"
objectives:
  - একটি web framework আপনার হয়ে কী কী করে এবং "batteries included" মানে কী তা ব্যাখ্যা করা।
  - Model-View-Template (MVT) প্যাটার্ন এবং Django-র ভেতর দিয়ে একটি রিকোয়েস্টের পথ বর্ণনা করা।
  - একটি virtual environment-এ Django 5.2 LTS ইনস্টল করে development server চালু করা।
  - 5.2 LTS এবং 6.x release line-এর পার্থক্য জানা।
quiz:
  - question: Django-র MVT প্যাটার্নে কোন অংশটি ঠিক করে একটি রিকোয়েস্টের জন্য কোন ডেটা (WHAT) দেখানো হবে?
    options: ["মডেল", "view", "template", "URLconf"]
    explanation: view রিকোয়েস্টটি নেয়, মডেলের কাছে ডেটা চায় এবং একটি template বেছে নেয়। template শুধু ঠিক করে ডেটা কেমন দেখাবে (HOW)।
  - question: কোন কমান্ডটি port 8000 এ Django-র development server চালু করে?
    options: ["django run", "python manage.py runserver", "python manage.py start", "django-admin serve"]
    explanation: runserver চালু করে auto-reload করা development server। এটি শুধু development-এর জন্য, production-এর জন্য কখনোই নয়।
  - question: এটি MVT-র একটি খুদে simulation। এটি কী প্রিন্ট করে?
    explanation: এখানে view অংশটি model-এর ডেটা filter করে, আর template যা পায় শুধু তাকেই সাজায়।
  - question: অনেক কোম্পানি Django 5.2 এর মতো LTS release কেন বেছে নেয়?
    options:
      - "একমাত্র এই version-ই PostgreSQL সাপোর্ট করে"
      - "এটি প্রায় তিন বছর security fix পায়, তাই upgrade আগে থেকে পরিকল্পনা করা যায়"
      - "এটি অন্য সব release-এর চেয়ে দ্রুত"
      - "এর পাইথন লাগে না"
    explanation: long-term support release প্রায় তিন বছর ধরে security ও data-loss সংক্রান্ত fix পায়, যা নির্দিষ্ট সূচি মেনে upgrade করা টিমের জন্য মানানসই।
  - question: এটি কী প্রিন্ট করে?
    explanation: এখানকার "URLconf" হলো হুবহু মিল খোঁজা একটি dictionary lookup, তাই শেষের slash ছাড়া /events কিছুর সাথেই মেলে না। আসল Django ডিফল্টভাবে একে /events/ এ redirect করত (APPEND_SLASH)।
  - question: একজন designer চান ইভেন্টের লিস্টটি bullet point-এর বদলে card আকারে দেখানো হোক। কোন স্তরটি বদলাতে হবে?
    options: ["মডেল", "view", "template", "URLconf"]
    explanation: শুধু উপস্থাপনা বদলাচ্ছে। ডেটা, কোন ইভেন্ট public সেই নিয়ম এবং path সবই আগের মতো, তাই শুধু template বদলাতে হয়।
exercise:
  prompt: >
    খুদে MVT প্রোগ্রামটি সম্পূর্ণ করুন। `MODEL`-এ ইভেন্টগুলো আছে। `upcoming_view(min_seats)` view-টি এমনভাবে লিখুন যাতে
    সেটি `{"events": [...]}` context dict রিটার্ন করে, যেখানে শুধু সেই **published** ইভেন্টগুলো থাকবে যাদের অন্তত
    `min_seats`টি সিট খালি আছে। তারপর প্রতিটিকে `TEMPLATE` দিয়ে render করুন। ইনপুট লাইনটি হলো ন্যূনতম সিট সংখ্যা।
  hint: "`and` দিয়ে জোড়া দুটি শর্তসহ একটি list comprehension ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

শুধু পাইথনের standard library দিয়েও আপনি একটি ওয়েবসাইট লিখতে পারেন: একটি socket খোলা, HTTP লেখা parse করা, HTML স্ট্রিং
বানানো, ডেটাবেসের সাথে কথা বলা, password hash করা, জালিয়াতি থেকে সুরক্ষা দেওয়া... আর মাসের পর মাস এমন সব সমস্যা নতুন করে
সমাধান করবেন যা বিশ বছর আগেই সমাধান হয়ে গেছে - সম্ভবত security hole সহ। একটি **web framework** সেই সমাধানগুলো তৈরি
অবস্থায় হাতে দেয়, যাতে আপনি সময় দিতে পারেন আপনার সাইটকে যা আলাদা করে তার পেছনে।

Django পাইথনের সবচেয়ে বহুল ব্যবহৃত web framework-গুলোর একটি। Instagram-এর শুরুর দিকের backend, Mozilla-র সাইট, বহু
সংবাদমাধ্যম এবং অসংখ্য কোম্পানির নিজস্ব internal tool এর উপর চলে। Django ভালোভাবে জানা মানে backend চাকরির সোজা রাস্তা।

## সহজ ব্যাখ্যা

Django নিজেকে বলে **"batteries included"**। বাক্স খুলেই আপনি পান:

* একটি **ORM** - পাইথন ক্লাস লিখুন, পেয়ে যান ডেটাবেস টেবিল ও কুয়েরি;
* **migrations** - ডেটাবেস schema-র version করা পরিবর্তন;
* HTML-এর জন্য একটি **template engine**;
* validation সহ **forms**;
* **authentication** - user, password, session, permission;
* একটি স্বয়ংক্রিয় **admin** সাইট;
* নিরাপত্তার ডিফল্ট ব্যবস্থা - CSRF সুরক্ষা, template-এ escaping, নিরাপদ password hashing।

Django কোড সাজায় **Model-View-Template (MVT)** প্যাটার্নে:

* **Model** - ডেটা ও তার নিয়ম (একটি `Event`, একটি `Venue`)। থাকে `models.py`-তে।
* **View** - একটি পাইথন ফাংশন বা ক্লাস, যা রিকোয়েস্ট নিয়ে রেসপন্স ফেরত দেয়। থাকে `views.py`-তে।
* **Template** - placeholder বসানো HTML, যা ডেটাকে পেজে পরিণত করে। থাকে `templates/`-এ।

চতুর্থ একটি অংশ আছে যার নাম বলতে সবাই ভুলে যায়: **URLconf** (`urls.py`), যা path-কে view-এর সাথে যুক্ত করে। অন্য
framework থেকে MVC জানা থাকলে: Django-র *view* পালন করে controller-এর ভূমিকা, আর Django-র *template* হলো MVC-র view।

### ভার্সন

এই track ধরে নেয় **Django 5.2**, একটি **long-term support (LTS)** release, যা প্রকাশিত হয় 2025 সালের এপ্রিলে এবং 2028
সালের এপ্রিল পর্যন্ত security fix পাবে। এটি পাইথন 3.10 থেকে 3.14 সাপোর্ট করে। **Django 6.0** (ডিসেম্বর 2025) চায় পাইথন
3.12 বা তার নতুন version, এবং যোগ করেছে template partial ও বিল্ট-ইন background tasks framework-এর মতো ফিচার। এখানে যা
শিখবেন তার প্রায় সবই দুটিতে একইভাবে কাজ করে; যেখানে পার্থক্য আছে, লেসনে তা বলা থাকবে।

## বাস্তব জীবনের উপমা

ক্যাম্পাসের একটি help desk কল্পনা করুন। **রিসেপশনিস্ট** (URLconf) আপনার আবেদনের স্লিপ পড়ে আপনাকে সঠিক অফিসে পাঠান। সেই
অফিসের **অফিসার** (view) বোঝেন আপনি কী চান, **archive room** (model ও ডেটাবেস) থেকে সঠিক ফাইলটি আনেন, তারপর দেন
**প্রিন্ট শপে** (template), যারা সেটি অফিসিয়াল letterhead-এ সাজিয়ে দেয়। আপনি বেরিয়ে যান ছাপানো উত্তর (HTTP রেসপন্স)
হাতে নিয়ে। ভবনের কারও জানার দরকার নেই অন্যরা কীভাবে কাজ করেন - তারা শুধু সুনির্দিষ্ট জিনিস একে অন্যের হাতে তুলে দেন।

## ছবিতে ব্যাখ্যা

```text
 ব্রাউজার --- GET /events/ ---> Django
                                 |
                       1. middleware (security, sessions, auth)
                                 |
                       2. URLconf: campus/urls.py -> events/urls.py
                                 |   "/events/" মিলে গেল -> views.event_list
                                 v
                       3. View: event_list(request)
                                 |   Event.objects.filter(...)  ---> Model ---> ডেটাবেস
                                 |   render(request, "events/event_list.html", context)
                                 v
                       4. Template HTML পূরণ করে
                                 |
 ব্রাউজার <-- 200 OK + HTML -----+  (middleware হয়ে ফিরে যায়)
```

## কোড উদাহরণ

শুরুতে আপনার নিজের কম্পিউটারে আসল setup (এখানে Windows PowerShell দেখানো হলো; macOS/Linux-এ
`source .venv/bin/activate` ব্যবহার করুন):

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

যে রকেটওয়ালা পেজটি দেখবেন তার মানে Django চলছে। এবার কোনো Django ছাড়া, সাদামাটা পাইথনে MVT-র ধারণাটি দেখুন -
**Run** চাপুন:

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

## ধাপে ধাপে বিশ্লেষণ

1. `EVENTS` ও `published_events()` হলো model স্তর: ডেটা এবং সাথে একটি business rule ("শুধু published ইভেন্টই public")।
   Django-তে এটি হয়ে যায় একটি `Event` মডেল আর `Event.objects.filter(is_published=True)` এর মতো একটি queryset।
2. `LIST_TEMPLATE` ও `ITEM_TEMPLATE` জানে না ডেটা কোথা থেকে আসে - জানে শুধু দেখতে কেমন হবে। Django template `{title}`-এর
   বদলে `{{ event.title }}` ব্যবহার করে, এবং HTML নিজে থেকেই escape করে।
3. `event_list(request)` হলো view: এটি ডেটা জড়ো করে একটি **context** dict-এ রাখে এবং template render করে। এটি রিটার্ন করে
   status ও body - Django-র version রিটার্ন করে একটি `HttpResponse`।
4. `ROUTES` হলো URLconf। `handle()` পালন করে Django-র request handler-এর ভূমিকা: path-এর জন্য view খুঁজে বের করে, না পেলে
   404 দেয়।
5. প্রতিটি স্তর অন্যগুলোতে হাত না দিয়েই বদলানো যায়: designer শুধু template সম্পাদনা করেন, আর ডেটার পরিবর্তন ছোঁয় শুধু
   মডেল।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ইভেন্টের লিস্ট দেখিয়েছে। আসল সাইটে **একটি** ইভেন্টের জন্যও আলাদা পেজ থাকে, আর সেই পেজে দুটি নতুন সমস্যা আসে:
ইভেন্টটি না-ও থাকতে পারে (কিংবা এখনো draft), এবং ব্যবহারকারীর লেখা title-এ এমন অক্ষর থাকতে পারে যার HTML-এ বিশেষ অর্থ আছে।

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

এখানে নতুন যা আছে:

* view শুধু content নয়, **status code**-ও ঠিক করে। না থাকা ইভেন্টের উত্তর 404। এর জন্য Django-তে একটি shortcut আছে,
  `get_object_or_404`।
* draft ইভেন্ট আর অস্তিত্বহীন ইভেন্ট একই উত্তর পায়, তাই কোনো দর্শক বুঝতেই পারে না যে `budget-meeting` আছে। লাইন দুটি প্রিন্ট
  করে `404 budget-meeting <h1>Not Found</h1>` এবং `404 no-such-event <h1>Not Found</h1>`।
* `escape` `<`, `>` ও `&` কে নিরীহ entity-তে বদলে দেয়, তাই দ্বিতীয় লাইনটি হলো
  `200 quiz-bowl <h1>Quiz &lt;Bowl&gt; &amp; Friends</h1>`। Django template প্রতিটি `{{ variable }}`-এর জন্য এটি নিজে থেকেই
  করে; cross-site scripting (XSS) ঠেকানোর মূল প্রতিরক্ষা এটিই।
* প্রথম লাইনটি হলো `200 jazz-night <h1>Jazz Night</h1>`। মডেল HTML সম্পর্কে কিছু জানে না, template draft সম্পর্কে কিছু জানে
  না - প্রতিটি নিয়ম থাকে একটিমাত্র জায়গায়।

## সাধারণ ভুলগুলো

* **সবকিছু view-তে ঠেসে দেওয়া।** HTML স্ট্রিং বানানো আর raw SQL চালানো লম্বা view টেস্ট করা কঠিন। উপস্থাপনা রাখুন
  template-এ, ডেটার নিয়ম মডেলে।
* **Django globally ইনস্টল করা।** প্রতিটি প্রজেক্টের জন্য সবসময় আলাদা virtual environment ব্যবহার করুন, নইলে ভিন্ন version
  চাওয়া দুটি প্রজেক্টে ঝগড়া লাগবে।
* **Production-এ `runserver` ব্যবহার।** এটি একটিমাত্র কাজের জন্য বানানো, hardened নয় এবং আসল traffic-এর জন্য তৈরি হয়নি।
  Production-এ থাকে web server-এর পেছনে Gunicorn/uWSGI বা কোনো ASGI server।
* **"project" আর "app" গুলিয়ে ফেলা।** project (`campus`) হলো পুরো সাইটের configuration; app (`events`) হলো তার ভেতরের
  ফিচার-প্যাকেজ। পরের লেসনে এটি আলোচনা করা হয়েছে।
* **version pin না করা।** `pip install django` আজ আর আগামী বছর আলাদা version দেবে। `requirements.txt`-এ
  `django>=5.2,<5.3` এর মতো একটি range pin করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **আরও একটি ইভেন্ট।** প্রথম কোড উদাহরণে চতুর্থ একটি published ইভেন্ট যোগ করে `len(published_events())` প্রিন্ট করুন।
   *প্রত্যাশিত:* `3`।
2. **দ্বিতীয় route।** `about(request)` নামে একটি view যোগ করুন যা `200` ও `About us` লেখাটি রিটার্ন করে, সেটি `/about/`-এ
   register করুন, তারপর `handle("/about/")` প্রিন্ট করুন। *প্রত্যাশিত:* `(200, 'About us')`।
3. **রিকোয়েস্ট গুনুন।** `handle_and_count(path)` লিখুন, যা `handle(path)` কল করে এবং প্রতিটি status code কতবার রিটার্ন হলো তা
   একটি dictionary-তে গোনে। `/events/`, `/nope/` ও `/events/` এর জন্য কল করে dictionary-টি প্রিন্ট করুন।
   *প্রত্যাশিত:* `{200: 2, 404: 1}`।

ফলাফল না মিললে প্রতিটি স্তরের মান আলাদা করে প্রিন্ট করুন - প্রথমে ডেটা, তারপর render হওয়া লেখা, তারপর route table কী
রিটার্ন করছে - ভাঙা স্তরটি নিজেই ধরা দেবে।

## ছোট অ্যাসাইনমেন্ট

একটি নতুন virtual environment-এ Django 5.2 ইনস্টল করুন, `campus` project তৈরি করুন এবং `http://127.0.0.1:8000/`-এ
রকেটওয়ালা পেজটি আনুন। Ctrl+C দিয়ে সার্ভার বন্ধ করুন। তারপর উপরের সাদা পাইথনের উদাহরণে `/events/drafts/` নামে দ্বিতীয় একটি
route যোগ করুন, যার view একই template ব্যবহার করে শুধু **unpublished** ইভেন্টগুলো দেখায়। লক্ষ করুন, template-এ আপনাকে
হাতই দিতে হয়নি।

## সারসংক্ষেপ

* web framework routing, HTML, ডেটাবেস, form, security ও auth-এর সমাধান দিয়ে দেয়, যাতে আপনাকে করতে না হয়।
* Django মেনে চলে **Model-View-Template**: model ডেটা রাখে, view ঠিক করে কী করতে হবে, template ঠিক করে কেমন দেখাবে;
  `urls.py` path-কে view-এর সাথে জোড়ে।
* virtual environment ব্যবহার করুন এবং এই track-এর জন্য `django>=5.2,<5.3` pin করুন।
* Django 5.2 হলো LTS (2028 সালের এপ্রিল পর্যন্ত security fix); Django 6.x-এর জন্য পাইথন 3.12+ লাগে।
* এরপর: Django project-এ তৈরি হওয়া ফাইলগুলো আসলে কোনটি কী করে।
