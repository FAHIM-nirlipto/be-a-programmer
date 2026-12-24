---
title: "Django Admin: কয়েক মিনিটে একটি Back Office"
objectives:
  - superuser তৈরি করা এবং admin.py-তে model register করা।
  - list_display, list_filter, search_fields ও ordering দিয়ে change list সাজানো।
  - inline দিয়ে সম্পর্কিত row এডিট করা এবং prepopulated_fields ও autocomplete_fields দিয়ে form দ্রুত করা।
  - একটি admin action লেখা এবং admin দিয়ে কী করা উচিত আর কী উচিত নয় তা জানা।
quiz:
  - question: admin সাইটে আদৌ লগইন করতে একজন ব্যবহারকারীর কোন flag থাকতে হবে?
    options: ["is_superuser", "is_staff (and is_active)", "is_authenticated", "has_perm('admin.login')"]
    explanation: is_staff একজন active ব্যবহারকারীকে admin-এ ঢুকতে দেয়। ভেতরে সে কী দেখবে তা ঠিক হয় permission দিয়ে (superuser সবকিছু পায়)।
  - question: 'search_fields = ["title", "venue__name"] থাকলে একজন admin "ai hall" টাইপ করলেন। কোন ইভেন্টগুলো মিলবে?'
    options:
      - "যেসব ইভেন্টের title-এ হুবহু 'ai hall' লেখাটি আছে"
      - "যেসব ইভেন্টে প্রতিটি শব্দ ('ai' ও 'hall') অন্তত একটি search field-এ পাওয়া যায়"
      - "যেসব ইভেন্টে শুধু title-এ যেকোনো একটি শব্দ আছে"
      - "relation পেরিয়ে search কাজ করে না"
    explanation: admin কুয়েরিকে শব্দে ভাগ করে; প্রতিটি শব্দকে অন্তত একটি field-এ মিলতে হয় (case-insensitive contains)। venue__name foreign key ধরে এগোয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: '"meetup" আছে title-এ আর "main" আছে venue-তে, তাই প্রতিটি শব্দ কোনো না কোনো field-এ মেলে।'
  - question: 'prepopulated_fields = {"slug": ("title",)} কেন কাজের?'
    options:
      - "এটি ডেটাবেসে slug-কে unique করে"
      - "admin form-এ আপনি টাইপ করার সাথে সাথে JavaScript দিয়ে title থেকে slug field পূরণ করে"
      - "title এডিট করলে আগের slug গুলো বদলে দেয়"
      - "SlugField-এর জন্য এটি বাধ্যতামূলক"
    explanation: এটি শুধু add form-এ টাইপ করতে সাহায্য করে। uniqueness আসে model-এর unique=True থেকেই।
  - question: এটি কী প্রিন্ট করে?
    explanation: BooleanField-এর উপর list_filter সাইডবারও একইভাবে মান অনুযায়ী row গুলো ভাগ করে - "Yes" ও "No" এবং তার সাথে মিলে যাওয়া row।
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু দুটি unpublished row বদলায় এবং গোনা হয়। আসল queryset.update() মিলে যাওয়া প্রতিটি row-এর সংখ্যা জানায়, তাই শুধু সত্যিকারের পরিবর্তন গুনতে চাইলে আগে filter করুন।
  - question: একটি action-এ প্রতিটি published ইভেন্টের জন্য Event.save() থেকে ইমেইল পাঠাতে হবে। queryset.update(is_published=True) কেন যথেষ্ট নয়?
    options:
      - "update() boolean field বদলাতে পারে না"
      - "update() একটিমাত্র SQL UPDATE চালায়, save() কল করে না বা model signal পাঠায় না"
      - "update() শুধু superuser-এর জন্য কাজ করে"
      - "update() আগে row গুলো মুছে ফেলে"
    explanation: update() সরাসরি ডেটাবেসে কাজ করে। save()-এর লজিক বা signal চালাতে হলে queryset-এর উপর লুপ চালিয়ে প্রতিটি অবজেক্টে save() কল করুন।
exercise:
  prompt: >
    admin-এর নিয়মে `search(rows, fields, query)` লিখুন: কুয়েরিকে whitespace ধরে শব্দে ভাগ করুন; একটি row তখনই মেলে যখন
    **প্রতিটি** শব্দ (case-insensitive ভাবে, substring হিসেবে) **অন্তত একটি** field-এ পাওয়া যায়। খালি কুয়েরি সব row
    রিটার্ন করে। starter কোডটি শুধু পুরো কুয়েরিটি title-এ খোঁজে।
  hint: "terms = query.lower().split(); row রাখুন যদি all(any(term in row[f].lower() for f in fields) for term in terms)। খালি লিস্টের all() হলো True, তাই খালি কুয়েরিও ঠিকমতো সামলানো হয়।"
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events-এ আয়োজকদের জন্য একটিও public পেজ হওয়ার আগেই কাউকে venue তৈরি করতে হবে, ইভেন্টের title-এর বানান ঠিক
করতে হবে, বা ডুপ্লিকেট registration সরাতে হবে। এই স্ক্রিনগুলো হাতে বানাতে কয়েক দিন লাগত। Django-র **admin** এগুলো
আপনার model থেকেই বানিয়ে দেয়: search ও filter সহ তালিকার পেজ, validation সহ add/edit form, সম্পর্কিত row দেখানো
delete নিশ্চিতকরণ, আর একটি history log - সবই permission মেনে। অনেক কোম্পানি বছরের পর বছর তাদের ভেতরের back office
এটি দিয়েই চালায়। admin ভালোভাবে সাজাতে জানা Django-তে productivity বাড়ানোর সবচেয়ে বড় উপায়গুলোর একটি।

## সহজ ব্যাখ্যা

admin একটি app (`django.contrib.admin`), যা নতুন প্রজেক্টে আগে থেকেই `INSTALLED_APPS`-এ থাকে এবং `/admin/`-এ route করা
থাকে। এটি ব্যবহার করতে:

1. লগইন করতে পারে এমন একটি account বানান: `python manage.py createsuperuser`।
2. app-এর `admin.py`-তে প্রতিটি model **register** করুন, চাইলে একটি `ModelAdmin` ক্লাস দিয়ে বলে দিন সেটি কেমন দেখাবে।

সবচেয়ে কাজের `ModelAdmin` অপশনগুলো:

| অপশন | admin-এ প্রভাব |
|---|---|
| `list_display` | change list-এর কলাম (field, method, method দিয়ে সম্পর্কিত তথ্য) |
| `list_filter` | filter সাইডবার (boolean, তারিখ, foreign key, choices) |
| `search_fields` | search বক্স; `venue__name` relation ধরে খোঁজে |
| `ordering` / `date_hierarchy` | ডিফল্ট সাজানো / তারিখ ধরে ভেতরে যাওয়ার বার |
| `prepopulated_fields` | টাইপ করার সময় `title` থেকে `slug` পূরণ |
| `autocomplete_fields` | অনেক row-ওয়ালা foreign key-র জন্য searchable dropdown |
| `list_select_related` | কলামে দেখানো foreign key-র জন্য JOIN ব্যবহার |
| `inlines` | parent-এর পেজেই child row (registration) এডিট |
| `actions` | বাছাই করা row-গুলোর উপর একসাথে কাজ |

কে লগইন করতে পারবে তা ঠিক করে `is_staff` (সাথে `is_active`); ভেতরে কী করতে পারবে তা ঠিক করে Authorization লেসনের
`view`, `add`, `change` ও `delete` permission।

## বাস্তব জীবনের উপমা

public সাইটটা হলো দোকানের সামনের অংশ - ক্রেতার জন্য যত্ন করে সাজানো। admin হলো "staff only" দরজার পেছনের গুদাম:
সাদামাটা তাক, লেবেল আর একটা clipboard, সৌন্দর্যের চেয়ে গতির জন্য বানানো। ঢুকতে staff-এর চাবি লাগে (is_staff), আর
কিছু তাক কিছু staff-এর জন্য তালাবদ্ধ (permission)। কেনাকাটা করতে ক্রেতাকে আপনি গুদামে পাঠাবেন না - একইভাবে admin
আপনার public পেজের বিকল্প নয়।

## কোড উদাহরণ

```python norun
# events/admin.py
from django.contrib import admin

from .models import Event, Registration, Venue


@admin.register(Venue)
class VenueAdmin(admin.ModelAdmin):
    list_display = ["name", "building", "capacity"]
    search_fields = ["name", "building"]          # required for autocomplete_fields below


class RegistrationInline(admin.TabularInline):
    model = Registration
    extra = 0
    autocomplete_fields = ["user"]
    readonly_fields = ["registered_at"]


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["title", "venue", "starts_at", "is_published", "registration_count"]
    list_filter = ["is_published", "venue", "starts_at"]
    search_fields = ["title", "venue__name", "organizer__username"]
    ordering = ["-starts_at"]
    date_hierarchy = "starts_at"
    prepopulated_fields = {"slug": ("title",)}
    autocomplete_fields = ["venue", "organizer"]
    list_select_related = ["venue"]
    inlines = [RegistrationInline]
    actions = ["publish"]

    @admin.display(description="Registrations")
    def registration_count(self, obj):
        return obj.registrations.count()

    @admin.action(description="Publish selected events")
    def publish(self, request, queryset):
        updated = queryset.update(is_published=True)
        self.message_user(request, f"{updated} event(s) published.")


admin.site.site_header = "Campus Events administration"
```

`autocomplete_fields = ["user"]` কাজ করে কারণ Django-র built-in `UserAdmin`-এ আগে থেকেই `search_fields` দেওয়া আছে।
(`registration_count` প্রতিটি row-এর জন্য একটি করে COUNT চালায়; বড় তালিকায় ORM লেসনের মতো `get_queryset` override করে
`annotate()` ব্যবহার করুন।)

এই অপশনগুলো দিয়ে change list কী করে, চালানো যায় এমন পাইথনে:

```python
EVENTS = [
    {"title": "AI Meetup", "venue": "Main Hall", "starts_at": "2026-12-03", "is_published": True},
    {"title": "Robot Race", "venue": "Lab 2", "starts_at": "2026-11-28", "is_published": True},
    {"title": "Chai and Code", "venue": "Cafe", "starts_at": "2026-12-10", "is_published": False},
]
list_display = ["title", "venue", "starts_at", "is_published"]
ordering = "-starts_at"

def changelist(rows, filters):
    rows = [r for r in rows if all(r[k] == v for k, v in filters.items())]
    key = ordering.lstrip("-")
    rows = sorted(rows, key=lambda r: r[key], reverse=ordering.startswith("-"))
    print(" | ".join(f"{c:<12}" for c in list_display))
    for r in rows:
        print(" | ".join(f"{str(r[c]):<12}" for c in list_display))
    print(f"{len(rows)} event(s)\n")

def sidebar(rows, field):
    values = sorted({r[field] for r in rows}, key=str)
    for v in values:
        print(f"By {field}: {v} ({sum(1 for r in rows if r[field] == v)})")

changelist(EVENTS, {})
changelist(EVENTS, {"is_published": True})
sidebar(EVENTS, "is_published")
```

## ধাপে ধাপে বিশ্লেষণ

1. `@admin.register(Event)` আর `admin.site.register(Event, EventAdmin)` একই জিনিস - ডিফল্ট admin সাইটকে বলে
   `EventAdmin` ব্যবহার করে `Event`-এর পেজগুলো বানাতে।
2. `list_display`-এ field-এর নাম আর method-এর নাম দুটোই থাকতে পারে। `@admin.display(description=...)` কলামের শিরোনাম
   ঠিক করে। চালানো যায় এমন ভার্সনে প্রতিটি নাম একটি করে কলাম হয়।
3. `list_filter` সাইডবার বানায়; admin একটি ক্লিককে `?is_published__exact=1`-এর মতো query-string filter-এ বদলায়, যেটি
   সাধারণ পাইথনের `changelist(EVENTS, {"is_published": True})` অনুকরণ করে।
4. `ordering = ["-starts_at"]`: সামনের minus মানে বড় থেকে ছোট, ঠিক `order_by("-starts_at")`-এর মতো।
5. `search_fields` field-গুলোর মধ্যে OR আর শব্দগুলোর মধ্যে AND দিয়ে জোড়া হয় (exercise-এ আপনি এই নিয়মটাই লিখবেন)।
6. `RegistrationInline` একটি ইভেন্টের edit পেজের ভেতরেই তার registration-গুলো row আকারে দেখায়; `extra = 0` ফাঁকা
   অতিরিক্ত row এড়ায়।
7. `publish` action "Action" dropdown-এ দেখা যায়। `queryset.update()` বাছাই করা সব row-এর জন্য একটিই UPDATE চালায়
   (মনে রাখুন: এটি `save()` কল করে না, model signal-ও পাঠায় না)।

## আরেকটি উদাহরণ

আয়োজকেরা venue ছাড়া কোনো ইভেন্ট publish করতে পারবেন না, আর বাছাই করা ইভেন্টের একটি CSV তালিকা চান। এই স্ক্রিপ্টটি
দুটি admin action অনুকরণ করে - একটি খারাপ row বাদ দিয়ে সেগুলো জানায়, অন্যটি একটি ফাইল বানায়।

```python
import csv
import io

events = [
    {"title": "AI Meetup", "venue": "Main Hall", "is_published": False},
    {"title": "Robot Race", "venue": None, "is_published": False},
    {"title": "Chai and Code", "venue": "Cafe", "is_published": False},
]

def publish(selected):
    ready = [e for e in selected if e["venue"]]
    for event in ready:
        event["is_published"] = True
    print(f"{len(ready)} event(s) published.")
    for event in selected:
        if not event["venue"]:
            print(f"Skipped (no venue): {event['title']}")

def export_csv(selected):
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(["title", "venue", "published"])
    for e in selected:
        writer.writerow([e["title"], e["venue"] or "-", e["is_published"]])
    return buffer.getvalue()

publish(events)
print(export_csv(events), end="")
```

এখানে নতুন যা আছে:

* একটি action বাছাই যাচাই করতে পারে এবং কী বাদ পড়ল তা admin-কে জানাতে পারে; আসল কোডে `self.message_user` দিয়ে।
* আসল action `content_type="text/csv"` সহ একটি `HttpResponse` রিটার্ন করতে পারে, আর ব্রাউজার ফাইলটি ডাউনলোড করে।
* `csv` মডিউল মানের ভেতরের comma আর quote সামলায়, তাই নিজে স্ট্রিং জোড়া দিয়ে কখনো CSV বানাবেন না।
* আউটপুট হলো `2 event(s) published.`, `Skipped (no venue): Robot Race`, তারপর header `title,venue,published` এবং
  row-গুলো `AI Meetup,Main Hall,True`, `Robot Race,-,False` ও `Chai and Code,Cafe,True`।

## সাধারণ ভুলগুলো

* **model admin-এ দেখা যাচ্ছে না।** হয় register করা হয়নি, নয় লগইন করা ব্যবহারকারীর সেটির `view`/`change`
  permission নেই।
* **চালুর সময় `autocomplete_fields` error।** সম্পর্কিত model-এর admin-এ `search_fields` থাকতে হবে; না থাকলে Django-র
  system check `admin.E040` জানায় (আর সম্পর্কিত model register-ই না করা থাকলে `admin.E039`)।
* **ধীর change list।** `list_display`-তে কোনো foreign key বা method প্রতি row-এ একটি করে কুয়েরি চালাতে পারে।
  `list_select_related` আর annotation ব্যবহার করুন।
* **admin দিয়েই public UI বানানো।** এটি বিশ্বস্ত staff-এর জন্য। সাধারণ ব্যবহারকারীর জন্য একে খুব বেশি বদলাতে গেলে
  framework-এর সাথে লড়াই করতে হয়।
* **দুর্বল admin নিরাপত্তা।** শক্ত password ব্যবহার করুন, staff-কে শুধু দরকারি permission দিন, আর production-এ admin-কে
  সহজে অনুমানযোগ্য `/admin/` path থেকে সরানোর কথা ভাবুন।

## নিজে চেষ্টা করুন

এই লেসনের চালানো যায় এমন `changelist` কোড নিয়ে কাজ করুন।

1. `ordering = "title"` করে filter ছাড়া তালিকা প্রিন্ট করুন।
   *প্রত্যাশিত:* `AI Meetup`, `Chai and Code`, `Robot Race`।
2. `changelist(EVENTS, {"venue": "Lab 2", "is_published": True})` কল করুন।
   *প্রত্যাশিত:* একটি row, `Robot Race`, আর `1 event(s)`।
3. `sidebar(EVENTS, "venue")` কল করুন।
   *প্রত্যাশিত:* বর্ণানুক্রমে তিনটি লাইন (`Cafe`, `Lab 2`, `Main Hall`), প্রতিটিতে `(1)`।

তারপর আপনার আসল `EventAdmin`-এ একই পরিবর্তন করে admin কী দেখায় তা মিলিয়ে নিন।

## ছোট অ্যাসাইনমেন্ট

`createsuperuser` চালান, উপরের `ModelAdmin` ক্লাসগুলো দিয়ে `Venue`, `Event` ও `Registration` register করুন, এবং admin দিয়ে
তিনটি venue আর পাঁচটি ইভেন্ট যোগ করুন। দুই শব্দ দিয়ে search বক্স পরীক্ষা করুন, filter-গুলো ক্লিক করুন, আর **Publish**
action চালান। তারপর শুধু Moderators group-এ থাকা একজন staff ব্যবহারকারী বানিয়ে তার হয়ে লগইন করুন: কোন model আর বাটন
দেখা যাচ্ছে না? শেষে `EventAdmin`-এ `readonly_fields = ["created_at"]` যোগ করে দেখুন সেটি কোথায় দেখা যায়।

## সারসংক্ষেপ

* admin আপনার model থেকে CRUD স্ক্রিন বানায়; `admin.py`-তে সেগুলো register করুন।
* `ModelAdmin`-এর অপশন তালিকা (`list_display`, `list_filter`, `search_fields`, `ordering`) ও form
  (`prepopulated_fields`, `autocomplete_fields`, `inlines`, `readonly_fields`) সাজায়।
* action একসাথে অনেক কাজ করে; `queryset.update()` `save()` ও signal এড়িয়ে যায়।
* ঢুকতে `is_staff` লাগে; ভেতরের সবকিছু model permission মেনে চলে।
* এরপর: class-based view - একই reuse-এর ধারণা এবার আপনার public পেজে।
