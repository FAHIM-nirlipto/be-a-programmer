---
title: "Function-Based View"
objectives:
  - HttpRequest নিয়ে HttpResponse ফেরত দেয় এমন function-based view লেখা।
  - django.shortcuts থেকে render, redirect ও get_object_or_404 ব্যবহার করা।
  - একটি view-তে GET ও POST সামলানো এবং Post/Redirect/Get প্যাটার্ন প্রয়োগ করা।
  - not found, not allowed ও JSON রেসপন্সের জন্য সঠিক status code ফেরত দেওয়া।
quiz:
  - question: প্রতিটি Django view-কে অবশ্যই কী রিটার্ন করতে হয়?
    options: ["HTML-এর একটি স্ট্রিং", "একটি dict (context)", "একটি HttpResponse (বা তার subclass) অবজেক্ট", "None"]
    explanation: None রিটার্ন করলে Django "The view ... didn't return an HttpResponse object" error তোলে, আর সাধারণ str রিটার্ন করলে AttributeError হয়। render, redirect ও JsonResponse সবই HttpResponse অবজেক্ট রিটার্ন করে।
  - question: কোনো row না মিললে get_object_or_404(Event, slug=slug, is_published=True) কী করে?
    options:
      - "None রিটার্ন করে"
      - "Event.DoesNotExist তোলে, যা 500 পেজ দেখায়"
      - "Http404 তোলে, যাকে Django 404 রেসপন্সে পরিণত করে"
      - "একটি নতুন Event তৈরি করে"
    explanation: এটি .get()-কে মুড়ে রাখে এবং DoesNotExist-কে Http404-এ রূপান্তর করে, তাই ভুল slug দিলে server error নয়, যথাযথ 404 আসে।
  - question: এটি কী প্রিন্ট করে?
    explanation: view-টি আগেই মেথড পাহারা দেয়। Django-র @require_GET / @require_http_methods decorator-ও একই কাজ করে এবং HttpResponseNotAllowed (405) রিটার্ন করে।
  - question: ফর্ম সামলানো view সফল POST-এর পর redirect করে কেন?
    options:
      - "কারণ POST রেসপন্সে HTML থাকতে পারে না"
      - "যাতে পেজ রিফ্রেশ করলে ফর্ম আবার সাবমিট না হয়"
      - "কারণ Django-তে POST-এ status 200 নিষিদ্ধ"
      - "CSRF cookie মুছে ফেলার জন্য"
    explanation: redirect-এর পর ব্রাউজারের শেষ রিকোয়েস্ট হয় একটি GET, তাই রিফ্রেশ করলে সেই নিরীহ GET-টিই আবার চলে (Post/Redirect/Get)।
  - question: এটি কী প্রিন্ট করে?
    explanation: '"redirect" মানটি তৈরি হয়ে ফেলে দেওয়া হয়, কারণ তার আগে কোনো return নেই, তাই ফাংশনটি নিচে চলে যায়। Django-তে return ছাড়া redirect(...) লিখলেও ঠিক তাই হয়।'
  - question: একজন দর্শক এমন একটি ইভেন্ট চাইল যা আছে, কিন্তু এখনো draft। এখানে 403-এর চেয়ে 404 প্রায়ই ভালো উত্তর কেন?
    options:
      - "404 দ্রুত তৈরি হয়"
      - "403 শুধু POST রিকোয়েস্টে ব্যবহার করা যায়"
      - "404 প্রকাশ করে না যে draft-টি আছে"
      - "Django 403 পাঠাতে পারে না"
    explanation: 403 বলে "জিনিসটি আছে, কিন্তু আপনার জন্য নয়", এতে তথ্য ফাঁস হয়। 404 দিলে লুকানো ইভেন্টকে অস্তিত্বহীন ইভেন্টের মতোই দেখায়।
exercise:
  prompt: >
    simulated framework-টির জন্য `event_detail(request, slug)` লিখুন। slug অজানা হলে **অথবা** ইভেন্টটি published না হলে
    এটি `(404, "Event not found")` রিটার্ন করবে, GET ছাড়া অন্য যেকোনো মেথডে `(405, "Method Not Allowed")`, আর নইলে
    `(200, "<title> @ <venue>")`। আগে মেথড যাচাই করুন। starter কোড সবকিছুতেই 200 রিটার্ন করে।
  hint: guard clause ব্যবহার করুন - আগে মেথড যাচাই করে তাড়াতাড়ি return করুন, তারপর .get() দিয়ে ইভেন্ট খুঁজুন এবং সেটি None বা unpublished হলে 404 রিটার্ন করুন।
---

## কেন এটা গুরুত্বপূর্ণ

আপনার application আসলে যেখানে কিছু *করে*, সেটাই view। URL routing view বেছে নেয়; model আর template হলো view-এর হাতিয়ার।
Campus Events-এর প্রতিটি ফিচার - ইভেন্টের লিস্ট, একটি ইভেন্ট দেখানো, ইভেন্ট তৈরি, রেজিস্ট্রেশন - একেকটি view। সঠিক status
code ফেরত দেওয়া পরিষ্কার, ছোট view লিখতে পারাটাই "মোটামুটি চলে" ধরনের সাইট আর এমন সাইটের পার্থক্য, যা ব্যবহারকারী ভুল URL
লিখলে, বোতামে দুবার ক্লিক করলে বা রিফ্রেশ চাপলেও ঠিকঠাক আচরণ করে।

## সহজ ব্যাখ্যা

**function-based view (FBV)** হলো সাধারণ একটি পাইথন ফাংশন:

* তার প্রথম parameter হলো **request** (একটি `HttpRequest`);
* বাড়তি parameter-গুলো URL pattern-এ ধরা মান (`slug`, `pk`...);
* তাকে অবশ্যই **একটি `HttpResponse` রিটার্ন** করতে হবে।

Django-র `django.shortcuts` module কিছু helper দেয়, তাই হাতে রেসপন্স বানাতে প্রায় হয়ই না:

| Helper | কী করে |
|---|---|
| `render(request, template, context)` | একটি template render করে `HttpResponse` বানায় (status 200) |
| `redirect(to, *args, **kwargs)` | 302 redirect রিটার্ন করে; `to` হতে পারে route-এর নাম, URL বা model |
| `get_object_or_404(Model, **lookup)` | এমন `.get()` যা `DoesNotExist`-এর বদলে `Http404` তোলে |
| `get_list_or_404(Model, **lookup)` | এমন `.filter()` যা লিস্ট ফাঁকা হলে `Http404` তোলে |

আরও কাজের রেসপন্স: JSON-এর জন্য `JsonResponse(data)`, `HttpResponseNotAllowed`, আর নিজে `Http404` raise করা।

## বাস্তব জীবনের উপমা

view হলো ক্যাম্পাস অফিসের কাউন্টার ক্লার্ক। একজন ছাত্র একটি ইভেন্টের নাম লেখা স্লিপ (URL argument) নিয়ে সামনে এল
(রিকোয়েস্ট)। ক্লার্ক দেখেন স্লিপটি সঠিক ধরনের কিনা ("এই কাউন্টার শুধু প্রশ্নের উত্তর দেয়, ফর্ম জমা নেয় না" - মেথড যাচাই),
রেকর্ডে ইভেন্টটি খোঁজেন (model), তারপর হয় ছাপানো তথ্যপত্র ধরিয়ে দেন (render, 200), নয় বলেন "এমন কোনো ইভেন্ট নেই" (404),
অথবা - রেজিস্ট্রেশন ফর্ম নেওয়ার পর - বলেন "হয়ে গেছে, টিকিটের জন্য পাশের জানালায় যান" (redirect)। ক্লার্ক কখনোই ছাত্রকে
*কোনো* উত্তর না দিয়ে বিদায় করেন না।

## কোড উদাহরণ

Campus Events-এর আসল view-গুলো:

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

(`register` ধরে নেয় ব্যবহারকারী লগইন করা - Authentication module-এ `@login_required` যোগ হবে।) একই request flow সাদা
পাইথনে, যাতে আপনি রান করতে পারেন:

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

## ধাপে ধাপে বিশ্লেষণ

1. `@require_GET` ও `@require_http_methods([...])` আপনার কোড চলার আগেই অন্য মেথডকে **405 Method Not Allowed** দিয়ে ফিরিয়ে
   দেয়। সাদা পাইথনের version-টি একই যাচাই করে `register`-এর শুরুতে।
2. `get_object_or_404(Event, slug=slug, is_published=True)` lookup-এ `is_published=True` যোগ করে, তাই draft আর অস্তিত্বহীন
   ইভেন্টের মধ্যে কোনো পার্থক্য থাকে না। draft-কে 403 নয়, 404 দিয়ে লুকালে সেটি যে আছে তা-ও প্রকাশ পায় না।
3. view-এর যেকোনো জায়গায় - বা তার ডাকা কোনো helper-এ - `Http404` raise করলে Django-র handler সেটি ধরে 404 রেসপন্স বানায়,
   ঠিক যেমন উপরের `handle()` ধরে। `DEBUG = True` থাকলে দেখবেন হলুদ debug পেজ, যাতে চেষ্টা করা URL pattern-গুলোর তালিকা থাকে;
   `DEBUG = False` থাকলে আপনার `404.html` template।
4. POST-এ `get_or_create` দুবার রেজিস্টার করাকে নিরীহ বানায় (আউটপুটের দ্বিতীয় POST কিছুই বদলায় না), এবং view **redirect**
   করে। ব্রাউজার তখন ইভেন্ট পেজটি GET করে; রিফ্রেশ করলে আর সাবমিট হয় না।
5. `render()` একটি template-কে একটি **context** dict-এর সাথে মেলায়। key-গুলো (`event`, `events`) template-এ variable-এর নাম
   হয়ে যায় - পরের লেসনের বিষয়।
6. `JsonResponse` একটি dict-কে JSON-এ serialise করে এবং `Content-Type: application/json` সেট করে। top level-এ লিস্ট দিতে হলে
   `safe=False` লাগে, যা ব্রাউজারের পুরোনো security সমস্যা থেকে আসা একটি পাহারা।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি বিদ্যমান একটি ইভেন্টে ছাত্রকে রেজিস্টার করেছে। নতুন ইভেন্ট তৈরি করা আলাদা ব্যাপার: ইনপুট আসে ব্যবহারকারীর
কাছ থেকে এবং তা ভুল হতে পারে। ভালো view তখন redirect না করে **error সহ** ফর্মটি আবার দেখায়।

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

এখানে নতুন যা আছে:

* একটি view-এর তিনটি পথ: ফর্ম দেখানো (GET), ভুল ইনপুট ফিরিয়ে দেওয়া, অথবা save করে redirect করা। সব যাচাই পাস না করা পর্যন্ত
  কিছুই জমা হয় না।
* সব error একটি লিস্টে জড়ো করা হয়, যাতে ব্যবহারকারী একবারেই সব ঠিক করতে পারে। দ্বিতীয় কলটি প্রিন্ট করে
  `(200, 'form with errors: title is required; slug is already used')`।
* ব্যর্থ ফর্মের উত্তর হয় ফর্মসহ **200**, Django-র প্রচলিত form প্যাটার্নও তাই করে। শুধু সফল POST-ই redirect করে:
  `(302, 'Location: /events/career-fair/')`।
* `.strip()` থাকায় শুধু স্পেস দেওয়া title ফাঁকা গণ্য হয়। বাকি আউটপুট লাইনগুলো `(200, 'empty form')`,
  `(405, 'Method Not Allowed')` এবং `2 events stored`। পরে Django Forms এই validation আপনার হয়ে করে দেবে।

## সাধারণ ভুলগুলো

* **স্ট্রিং বা কিছুই রিটার্ন না করা।** `return "hello"` ব্যর্থ হয় *'str' object has no attribute 'status_code'* এর মতো একটি
  `AttributeError` দিয়ে। কিছুই রিটার্ন না করা view দেয় *The view events.views.event_list didn't return an HttpResponse
  object. It returned None instead.* লেখাকে রেসপন্সে মুড়ে দিন: `HttpResponse("hello")`।
* **ব্যবহারকারীর ইনপুটে সরাসরি `.get()`।** URL-এ টাইপো থাকলে `Event.objects.get(slug=slug)` `Event.DoesNotExist` তোলে, যা হয়ে
  যায় **500** error। `get_object_or_404` ব্যবহার করুন।
* **redirect রিটার্ন করতে ভুলে যাওয়া।** `return` ছাড়া `redirect(...)` ডাকলে রেসপন্সটি তৈরি হয়ে ফেলে দেওয়া হয় - view তখন নিচে
  নেমে আবার ফর্মটি render করে।
* **মোটা view।** "ইভেন্টে capacity-র বেশি লোক নেওয়া যাবে না" এর মতো business rule থাকা উচিত model-এর মেথডে বা service ফাংশনে,
  যাতে সেটি টেস্ট করা যায় এবং admin ও API আবার ব্যবহার করতে পারে।
* **argument-এর নাম না মেলা।** `<slug:slug>` URL-এর জন্য ঠিক `slug` নামের parameter-ই লাগে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি list view।** প্রথম প্রোগ্রামের `EVENTS` দিয়ে `event_list(request)` লিখুন, যা `200` ও published slug-গুলোর লিস্ট
   রিটার্ন করে, তারপর ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `(200, ['jazz-night'])`।
2. **একটি JSON view।** `event_json(slug)` লিখুন, যা `json.dumps` দিয়ে published ইভেন্টের `{"slug": ..., "title": ...}` রিটার্ন
   করে, এবং `jazz-night`-এর জন্য প্রিন্ট করুন। *প্রত্যাশিত:* `{"slug": "jazz-night", "title": "Jazz Night"}`।
3. **একটি decorator।** `require_post(view)` লিখুন, যা মেথড `POST` না হলে `(405, "Method Not Allowed")` রিটার্ন করে;
   `(200, "saved")` রিটার্ন করা একটি view-কে সেটি দিয়ে decorate করে একটি GET ও একটি POST-এর ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `(405, 'Method Not Allowed')` এবং `(200, 'saved')`।

কোনো view অদ্ভুত আচরণ করলে `request["method"]` এবং প্রতিটি শাখার রিটার্ন করা মান প্রিন্ট করুন - বাদ পড়া `return` সাথে সাথেই
ধরা পড়ে।

## ছোট অ্যাসাইনমেন্ট

আপনার project-এ `event_list` ও `event_detail` লিখে `events/urls.py`-তে যুক্ত করুন। সাময়িকভাবে `event_detail` থেকে `"hi"`
সাধারণ স্ট্রিং হিসেবে রিটার্ন করিয়ে error-টি পড়ুন। তারপর সাদা পাইথনের version-এ একটি capacity নিয়ম যোগ করুন:
`len(event["registered"])` যদি `capacity` key-র মানে পৌঁছে যায়, তাহলে POST রেজিস্টার না করে `(409, "Event is full")` রিটার্ন
করবে। তিনজন ব্যবহারকারী ও capacity 2 দিয়ে টেস্ট করুন।

## সারসংক্ষেপ

* function-based view `request` ও URL argument নেয় এবং একটি `HttpResponse` রিটার্ন করে।
* বেশিরভাগ প্রয়োজন মেটায় `render`, `redirect` ও `get_object_or_404`; JSON রিটার্ন করে `JsonResponse`।
* `require_GET` / `require_http_methods` দিয়ে মেথড সীমিত করুন; অজানা অবজেক্টে 500 নয়, 404 দিন।
* সফল POST-এর পর redirect রিটার্ন করুন (Post/Redirect/Get)।
* view হালকা রাখুন: আনুন, সিদ্ধান্ত নিন, উত্তর দিন। এরপর template দিয়ে HTML দিকটা সুন্দর করবেন।
