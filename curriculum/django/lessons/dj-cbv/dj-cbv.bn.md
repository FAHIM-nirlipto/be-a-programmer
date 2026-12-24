---
title: "Class-Based View ও Generic View"
objectives:
  - as_view() ও dispatch() কীভাবে একটি ক্লাসকে view ফাংশনে বদলায় তা ব্যাখ্যা করা।
  - ListView, DetailView, CreateView, UpdateView ও DeleteView দিয়ে Campus Events-এর পেজগুলো নতুন করে লেখা।
  - get_queryset, get_context_data ও form_valid override করে generic view কাস্টমাইজ করা।
  - LoginRequiredMixin ও UserPassesTestMixin-এর মতো mixin সঠিক ক্রমে জোড়া।
quiz:
  - question: URL pattern-এ EventListView-এর বদলে EventListView.as_view() কেন লেখা হয়?
    options:
      - "as_view() শুধু admin-এর জন্য লাগে"
      - "path()-এর দরকার রিকোয়েস্ট নেয় এমন একটি callable; as_view() এমন একটি ফাংশন রিটার্ন করে যা প্রতি রিকোয়েস্টে নতুন instance বানিয়ে dispatch() কল করে"
      - "as_view() HTML cache করে রাখে"
      - "urls.py-তে ক্লাস import করা যায় না"
    explanation: Django-র URL resolver (request, **kwargs) দিয়ে একটি ফাংশন কল করে। as_view() সেই ফাংশনটি বানায়; প্রতিটি রিকোয়েস্ট নতুন instance পায়, তাই এক রিকোয়েস্টের attribute অন্য রিকোয়েস্টে চলে যায় না।
  - question: model = Event সহ একটি ListView ডিফল্টে কোন টেমপ্লেট খোঁজে?
    options: ["event_list.html", "events/event_list.html", "events/list.html", "templates/events.html"]
    explanation: ডিফল্ট হলো <app_label>/<model_name>_list.html। DetailView ব্যবহার করে _detail, CreateView ও UpdateView _form, আর DeleteView _confirm_delete।
  - question: এটি কী প্রিন্ট করে?
    explanation: পাইথনের method resolution order base ক্লাসগুলো বাম থেকে ডানে সাজায়, তাই view-এর আগে mixin-এর dispatch() পাওয়া যায়।
  - question: একটি CreateView-তে সেভ করার আগে event.organizer = request.user কোথায় সেট করবেন?
    options: ["get_context_data-তে", "form_valid-এ, form.instance.organizer = self.request.user লিখে তারপর return super().form_valid(form)", "get_queryset-এ", "টেমপ্লেটে"]
    explanation: form_valid চলে শুধু validation সফল হলে। super().form_valid()-এর আগে form.instance সেট করলে সেভ হওয়া অবজেক্টে organizer আগে থেকেই থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: আগে super() কল করলে parent যা দেয় সব থাকে, তারপর বাড়তি key যোগ হয় - generic view বাড়ানোর এটাই প্রচলিত নিয়ম।
  - question: এটি কী প্রিন্ট করে?
    explanation: dispatch HTTP verb-এর নামের সাথে মিলিয়ে method খোঁজে। Page-এ get() আছে কিন্তু delete() নেই, তাই দ্বিতীয় কলটি 405 দেয়।
  - question: লগইন করা কিন্তু organizer নন এমন একজন ব্যবহারকারী LoginRequiredMixin ও একটি UserPassesTestMixin ব্যবহার করা view-এর edit পেজ খুললেন। কী হবে?
    options:
      - "লগইন পেজে redirect"
      - "403 Forbidden রেসপন্স"
      - "edit form-টি read-only অবস্থায় দেখাবে"
      - "অবজেক্টটি লুকানো থাকায় 404"
    explanation: লগইনের যাচাই পার হয়, তারপর সাইন-ইন করা ব্যবহারকারীর জন্য test_func False রিটার্ন করে, ফলে PermissionDenied (403) ওঠে। শুধু anonymous ব্যবহারকারীকেই লগইনে পাঠানো হয়।
exercise:
  prompt: >
    এই ছোট framework-এর `View.dispatch` শেষ করুন। রিকোয়েস্ট method-কে lower-case করুন। সেটি "head" হলে এবং ক্লাসে `head`
    method না থাকলে "get" ব্যবহার করুন (Django-ও তাই করে)। method-টি `http_method_names`-এ না থাকলে বা ক্লাসে ওই নামের
    method না থাকলে `(405, "Method Not Allowed")` রিটার্ন করুন। নয়তো request আর URL kwargs দিয়ে handler কল করে তার ফল
    রিটার্ন করুন।
  hint: 'method = request["method"].lower(); head-এর fallback সামলান; তারপর handler = getattr(self, method, None) if method in self.http_method_names else None।'
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events-এর view গুলোর দিকে আবার তাকান: published ইভেন্টের তালিকা, একটি ইভেন্ট দেখানো বা 404, একটি form দেখিয়ে সেভ
করা, অবজেক্টটি ব্যবহারকারীর কি না যাচাই, সফল হলে redirect। প্রতিটি Django প্রজেক্ট বারবার এই একই ছাঁচ লেখে।
**Class-based view (CBV)** এগুলোকে reusable ক্লাসে মুড়ে দেয়। **generic view** দিয়ে একটি সাধারণ CRUD পেজ পাঁচ লাইনে হয়ে
যায়, আর "লগইন লাগবে" বা "শুধু organizer" এর মতো আচরণ যোগ হয় একটি ক্লাস mix করে। বেশিরভাগ পেশাদার codebase-এ আপনি CBV
পাবেন - আর Django REST Framework ঠিক এই একই ধারণার উপর বানানো - তাই এগুলো শুধু কপি করা নয়, আত্মবিশ্বাসের সাথে পড়তে
জানা দরকার।

## সহজ ব্যাখ্যা

function view হলো একটি ফাংশন যা সবকিছু সামলায়। class-based view এমন একটি ক্লাস যেখানে:

* `as_view()` (একটি class method) `urls.py`-এর জন্য একটি সাধারণ view ফাংশন রিটার্ন করে;
* প্রতিটি রিকোয়েস্ট একটি **নতুন instance** বানায় এবং `dispatch()` কল করে;
* `dispatch()` `request.method` দেখে ওই নামের method কল করে: `get()`, `post()`... আর না থাকলে **405** রিটার্ন করে।

**Generic view** হলো সাধারণ কাজগুলোর জন্য তৈরি subclass:

| Generic view | কাজ | ডিফল্ট টেমপ্লেট | প্রধান hook |
|---|---|---|---|
| `ListView` | অবজেক্টের তালিকা, চাইলে pagination | `events/event_list.html` | `get_queryset`, `paginate_by` |
| `DetailView` | `pk` বা `slug` দিয়ে একটি অবজেক্ট, না পেলে 404 | `events/event_detail.html` | `get_queryset`, `get_object` |
| `CreateView` | তৈরি করার form | `events/event_form.html` | `form_valid`, `get_success_url` |
| `UpdateView` | এডিট করার form | `events/event_form.html` | একই |
| `DeleteView` | নিশ্চিত করে মুছে ফেলা | `events/event_confirm_delete.html` | `success_url` |

attribute সেট করে (`model`, `paginate_by`) বা ছোট method override করে এগুলো কাস্টমাইজ করেন, সাধারণত আগে `super()` কল করে।
**Mixin** পাশ থেকে আচরণ যোগ করে: `LoginRequiredMixin`, `PermissionRequiredMixin`, `UserPassesTestMixin`। mixin থাকে view
ক্লাসের **বাম দিকে**, কারণ পাইথন বাম থেকে ডানে method খোঁজে (MRO) এবং view কাজ করার আগে mixin-এর `dispatch()` চলা দরকার।

## বাস্তব জীবনের উপমা

function view হলো হাতে লেখা চিঠি: পুরো স্বাধীনতা, কিন্তু প্রতিবার প্রতিটি লাইন আপনাকেই লিখতে হয়। generic view হলো
ক্যাম্পাস অফিসের ছাপানো ফর্ম - "ইভেন্টের নাম: ____, তারিখ: ____" - আপনি শুধু যেটুকু আলাদা সেটুকু পূরণ করেন। Mixin হলো
তার উপরে মারা সিল: "শুধু STAFF", "ORGANISER-এর স্বাক্ষর আবশ্যক"। কেউ ফর্মটি প্রক্রিয়া করার আগে সিল যাচাই করতে হয়, তাই
এটি সবার উপরে (সবচেয়ে বামে) থাকে।

## কোড উদাহরণ

```python norun
# events/models.py - CreateView/UpdateView redirect here after saving
from django.urls import reverse

class Event(models.Model):
    # ... fields ...
    def get_absolute_url(self):
        return reverse("events:detail", kwargs={"slug": self.slug})
```

```python norun
# events/views.py
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.urls import reverse_lazy
from django.views.generic import CreateView, DeleteView, DetailView, ListView, UpdateView

from .forms import EventForm
from .models import Event


class EventListView(ListView):
    model = Event
    paginate_by = 10                       # adds page_obj and is_paginated to the context

    def get_queryset(self):
        return Event.objects.filter(is_published=True).select_related("venue").order_by("starts_at")


class EventDetailView(DetailView):
    model = Event                          # slug_url_kwarg="slug" and slug_field="slug" are the defaults

    def get_queryset(self):
        return Event.objects.filter(is_published=True)


class EventCreateView(LoginRequiredMixin, CreateView):
    model = Event
    form_class = EventForm

    def form_valid(self, form):
        form.instance.organizer = self.request.user
        return super().form_valid(form)    # saves and redirects to get_absolute_url()


class OrganizerOnlyMixin(UserPassesTestMixin):
    def test_func(self):
        return self.get_object().organizer == self.request.user


class EventUpdateView(LoginRequiredMixin, OrganizerOnlyMixin, UpdateView):
    model = Event
    form_class = EventForm


class EventDeleteView(LoginRequiredMixin, OrganizerOnlyMixin, DeleteView):
    model = Event
    success_url = reverse_lazy("events:list")   # lazy: urls.py is not loaded yet at import time
```

```python norun
# events/urls.py
app_name = "events"
urlpatterns = [
    path("", views.EventListView.as_view(), name="list"),
    path("new/", views.EventCreateView.as_view(), name="create"),
    path("<slug:slug>/", views.EventDetailView.as_view(), name="detail"),
    path("<slug:slug>/edit/", views.EventUpdateView.as_view(), name="edit"),
    path("<slug:slug>/delete/", views.EventDeleteView.as_view(), name="delete"),
    path("<slug:slug>/register/", views.register, name="register"),    # FBVs and CBVs mix freely
]
```

যন্ত্রটা কীভাবে একসাথে কাজ করে, চালানো যায় এমন সাধারণ পাইথনে:

```python
EVENTS = [
    {"title": "AI Meetup", "organizer": "rina", "is_published": True},
    {"title": "Robot Race", "organizer": "karim", "is_published": True},
    {"title": "Draft Party", "organizer": "rina", "is_published": False},
]

class View:
    @classmethod
    def as_view(cls):
        def view(request, **kwargs):
            self = cls()                       # a fresh instance for every request
            self.request = request
            return self.dispatch(request, **kwargs)
        return view

    def dispatch(self, request, **kwargs):
        handler = getattr(self, request["method"].lower(), None)
        return handler(request, **kwargs) if handler else (405, "Method Not Allowed")

class LoginRequiredMixin:
    def dispatch(self, request, **kwargs):
        if not request.get("user"):
            return 302, "/accounts/login/?next=" + request["path"]
        return super().dispatch(request, **kwargs)

class ListView(View):
    rows = []

    def get_queryset(self):
        return list(self.rows)

    def get_context_data(self):
        return {"object_list": self.get_queryset()}

    def get(self, request):
        context = self.get_context_data()
        return 200, ", ".join(e["title"] for e in context["object_list"]) or "(empty)"

class EventListView(ListView):
    rows = EVENTS

    def get_queryset(self):
        return [e for e in super().get_queryset() if e["is_published"]]

class MyEventsView(LoginRequiredMixin, ListView):
    rows = EVENTS

    def get_queryset(self):
        return [e for e in super().get_queryset() if e["organizer"] == self.request["user"]]

event_list = EventListView.as_view()
my_events = MyEventsView.as_view()
print(event_list({"method": "GET", "path": "/events/"}))
print(event_list({"method": "POST", "path": "/events/"}))
print(my_events({"method": "GET", "path": "/events/mine/", "user": "rina"}))
print(my_events({"method": "GET", "path": "/events/mine/"}))
print([c.__name__ for c in MyEventsView.__mro__])
```

## ধাপে ধাপে বিশ্লেষণ

1. `as_view()` ভেতরের `view` ফাংশনটি রিটার্ন করে; `urls.py` শুধু ফাংশনই দেখে। প্রতি রিকোয়েস্টে নতুন instance মানে
   `self.request` ব্যবহার করা নিরাপদ।
2. `dispatch()` `GET`-কে `get()`-এ পাঠায়। `EventListView`-এ `post()` নেই, তাই POST পায় 405 - function view লেসনে
   `@require_GET` যা দিয়েছিল, এখানে তা বিনা খরচে।
3. `EventListView.get_queryset()` `super()` কল করে ফলাফল সংকুচিত করে। এই প্যাটার্নটা - একটি hook override, বাকিটা reuse -
   দিয়েই প্রতিটি generic view কাস্টমাইজ করা হয়।
4. `MyEventsView` আগে `LoginRequiredMixin` লিখেছে। প্রিন্ট হওয়া MRO দেখায় পাইথন `View.dispatch()`-এর আগে mixin-এর
   `dispatch()` পাবে; mixin ব্যবহারকারী যাচাই করে তারপর `super().dispatch()` দিয়ে চেইন এগিয়ে নেয়। anonymous রিকোয়েস্ট
   `?next=` সহ লগইন পেজে redirect হয়।
5. আসল কোডে `form_valid` সেভ করার আগে organizer সেট করে, `get_absolute_url` CreateView ও UpdateView-কে বলে দেয় পরে
   কোথায় যেতে হবে, আর `OrganizerOnlyMixin.test_func` লগইন করা কিন্তু মালিক নন এমন কাউকে 403 দেয়।
6. class attribute-এ `reverse_lazy` লাগে, কারণ সেগুলো মডিউল import হওয়ার সময়ই হিসাব হয়, URLconf তৈরি হওয়ার আগে।

## আরেকটি উদাহরণ

আয়োজকেরা তাদের ইভেন্টের তালিকা পেজে পেজে চান, প্রতি পেজে তিনটি করে, আর পেজ নম্বর পড়া হবে URL থেকে। এই স্ক্রিপ্টটি একই
override-করে-`super()`-কল প্যাটার্নে একটি list view-তে ছোট একটি `PaginationMixin` যোগ করে।

```python
class ListView:
    rows = []

    def __init__(self, query=None):
        self.query = query or {}

    def get_context_data(self):
        return {"object_list": list(self.rows)}

class PaginationMixin:
    paginate_by = 3

    def get_context_data(self):
        context = super().get_context_data()
        items = context["object_list"]
        pages = max(1, -(-len(items) // self.paginate_by))
        number = min(max(int(self.query.get("page", 1)), 1), pages)
        start = (number - 1) * self.paginate_by
        context["object_list"] = items[start:start + self.paginate_by]
        context["page"] = f"page {number} of {pages}"
        return context

class EventListView(PaginationMixin, ListView):
    rows = ["AI", "Robots", "Chess", "Music", "Drama", "Quiz", "Art"]

for query in [{}, {"page": "3"}, {"page": "99"}]:
    context = EventListView(query).get_context_data()
    print(context["page"], context["object_list"])
```

এখানে নতুন যা আছে:

* mixin শুধু `dispatch()`-এ প্রবেশ পাহারা দেয় না, context-ও বদলাতে পারে।
* `-(-a // b)` হলো উপরের দিকে round করা ভাগ, তাই 7টি আইটেম প্রতি পেজে 3টি করে হলে পেজ হয় 3টি।
* খুব বড় পেজ নম্বর শেষ পেজে আটকে দেওয়া হয়। Django-র আসল `ListView` বরং 404 দেয়।
* আউটপুট হলো `page 1 of 3 ['AI', 'Robots', 'Chess']`, তারপর `page 3 of 3 ['Art']`, আর পেজ `99`-এর জন্য আবার একই লাইন।

## সাধারণ ভুলগুলো

* **mixin ডান দিকে রাখা।** `class EventCreateView(CreateView, LoginRequiredMixin)` - `CreateView.dispatch` আগে পাওয়া যায়
  আর লগইন যাচাই কখনো চলেই না। mixin থাকবে বামে।
* **`.as_view()` ভুলে যাওয়া।** `path("", views.EventListView)` view ফাংশনের বদলে ক্লাসটাই দিয়ে দেয়। সাম্প্রতিক Django
  ভার্সন system check-এ এটি ধরে ফেলে (`urls.E009`, বলে দেয় `EventListView.as_view()` দিতে); নয়তো URL-এ রিকোয়েস্ট আসামাত্র
  `__init__()`-এর আর্গুমেন্ট নিয়ে `TypeError` পান।
* **override-এ `super()` কল না করা।** `super()` ছাড়া `get_context_data` override করলে টেমপ্লেট থেকে `object_list`,
  `page_obj` ইত্যাদি হারিয়ে যায়।
* **class attribute-এ `reverse()` ব্যবহার।** এটি import-এর সময় চলে এবং circular import-এ ব্যর্থ হতে পারে; `reverse_lazy`
  ব্যবহার করুন বা `get_success_url()` override করুন।
* **সবকিছু জোর করে CBV-তে ঢোকানো।** অস্বাভাবিক প্রবাহের একবারের view প্রায়ই ফাংশন হিসেবে বেশি পরিষ্কার। যেটা পড়তে ভালো
  সেই ধরনটা বেছে নিন।

## নিজে চেষ্টা করুন

এই লেসনের চালানো যায় এমন সাধারণ পাইথনের framework-টি ব্যবহার করুন।

1. `EventListView`-এ `(201, "created")` রিটার্ন করে এমন একটি `post` method যোগ করুন, তারপর `event_list`-এ POST পাঠান।
   *প্রত্যাশিত:* 405-এর বদলে `(201, 'created')`।
2. `"user": "karim"` দিয়ে `my_events` কল করুন।
   *প্রত্যাশিত:* `(200, 'Robot Race')`।
3. ক্লাসের লাইনটি `class MyEventsView(ListView, LoginRequiredMixin)` করুন, তারপর MRO প্রিন্ট করুন এবং anonymous কলটি আবার
   চালান।
   *প্রত্যাশিত:* MRO হবে `['MyEventsView', 'ListView', 'View', 'LoginRequiredMixin', 'object']`, তাই লগইন যাচাই কখনো চলে না
   এবং anonymous কলটি redirect না করে `KeyError: 'user'` দিয়ে ক্র্যাশ করে।

আগে আপনার অনুমান লিখে রাখুন, তারপর চালিয়ে যেকোনো অমিল ব্যাখ্যা করুন।

## ছোট অ্যাসাইনমেন্ট

Campus Events-এর list, detail ও create পেজ `ListView`, `DetailView` ও `CreateView`-এ রূপান্তর করুন, URL-এর নাম একই রাখুন যাতে
টেমপ্লেটে কিছু বদলাতে না হয়। `paginate_by = 5` যোগ করে `page_obj`-এর লিংকগুলো দেখান। তারপর organizer-only mixin সহ
`EventUpdateView` যোগ করুন এবং organizer হিসেবে, অন্য ব্যবহারকারী হিসেবে (403) আর লগআউট অবস্থায় (redirect) পরীক্ষা করুন।
শেষে একটি view-তে mixin-এর ক্রম উল্টে দেখুন কী বদলায় - তারপর আগের মতো করে দিন।

## সারসংক্ষেপ

* `as_view()` একটি ক্লাসকে view ফাংশনে বদলায়; `dispatch()` HTTP method অনুযায়ী পাঠায়, নয়তো 405 দেয়।
* Generic view (`ListView`, `DetailView`, `CreateView`, `UpdateView`, `DeleteView`) টেমপ্লেট ও context-এর নামের ডিফল্টসহ
  CRUD সামলায়।
* `get_queryset`, `get_context_data` ও `form_valid`-এর মতো hook override করে, `super()` কল করে কাস্টমাইজ করুন।
* Mixin সর্বত্র লাগে এমন নিয়ম যোগ করে এবং বাম দিকে বসে; class attribute-এ `reverse_lazy` ব্যবহার করুন।
* এখন Django core-এর পুরো toolkit আপনার হাতে; পরের ধাপে Django REST Framework দিয়ে এগুলো REST API-তে কাজে লাগবে।
