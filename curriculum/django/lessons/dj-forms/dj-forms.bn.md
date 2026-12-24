---
title: "Form ও Validation"
objectives:
  - bound/unbound form-এর জীবনচক্র এবং is_valid() ও cleaned_data কী করে তা ব্যাখ্যা করা।
  - Event-এর জন্য একটি ModelForm বানিয়ে view-তে Post/Redirect/Get সহ সামলানো।
  - field ও একাধিক field-এর validation-এর জন্য clean_<field>() ও clean() মেথড লেখা।
  - template-এ error ও {% csrf_token %} সহ form render করা।
quiz:
  - question: form.cleaned_data কখন পাওয়া যায়?
    options:
      - "EventForm(request.POST) লেখার সাথে সাথেই"
      - "is_valid() কল করার পর (এতে থাকে validation পাস করা field-গুলো)"
      - "শুধু template-এ"
      - "শুধু ModelForm-এর বেলায়"
    explanation: is_valid() পূর্ণ validation চালায়; এরপর cleaned_data-তে থাকে বৈধ field-গুলোর রূপান্তরিত পাইথন মান (int, date, model instance...)।
  - question: এটি কী প্রিন্ট করে?
    explanation: request.POST-এর সবকিছুই লেখা। cleaning সেটিকে সঠিক পাইথন type-এ রূপান্তর করে, এজন্যই validation-এর পর request.POST নয়, cleaned_data পড়তে হয়।
  - question: ends_at যে starts_at-এর পরে তা কোথায় যাচাই করবেন?
    options: ["clean_starts_at()", "শুধু clean_ends_at()", "clean() - এটি সব cleaned field দেখতে পায়", "template-এ"]
    explanation: দুটি field তুলনা করা নিয়মের জায়গা clean()-এ, যা সব clean_<field>() মেথডের পরে চলে।
  - question: ModelForm-এ form.save(commit=False) কী রিটার্ন করে?
    options:
      - "কিছুই না; এটি শুধু validate করে"
      - "save না করা একটি model instance, যাতে save() কল করার আগে বাড়তি field (যেমন organizer) বসানো যায়"
      - "cleaned data-র একটি dict"
      - "পরের transaction-এর জন্য commit বন্ধ রাখা একটি save হওয়া instance"
    explanation: form-এ নেই এমন field পূরণ করতে এটি ব্যবহার করুন, যেমন event.organizer = request.user, তারপর event.save()।
  - question: এটি কী প্রিন্ট করে?
    explanation: Django-র CharField ডিফল্টভাবে whitespace ছেঁটে ফেলে, তাই শুধু স্পেসের title ফাঁকা গণ্য হয় এবং ঠিক এই message পায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: আদৌ ডেটা পাঠানো হলেই form bound হয়, ফাঁকা dictionary হলেও। ফাঁকা POST সহ EventForm(request.POST) bound এবং "required" error দেখায়, আর EventForm() দেখায় পরিষ্কার ফাঁকা form।
  - question: একটি ModelForm-এ title ও capacity তালিকাভুক্ত। একজন attacker POST body-তে is_published=true যোগ করল। কী হবে?
    options:
      - "ইভেন্টটি publish হয়ে যাবে"
      - "বাড়তি মানটি উপেক্ষিত হবে, কারণ শুধু তালিকাভুক্ত field-ই পড়া ও save হয়"
      - "Django 500 দেবে"
      - "form সবসময় অবৈধ হবে"
    explanation: form কেবল নিজের field-ই process করে। এজন্যই field স্পষ্টভাবে তালিকাভুক্ত করা একটি security ব্যবস্থা, আর fields = "__all__" ঝুঁকিপূর্ণ।
exercise:
  prompt: >
    Django-র form validation যে field-এর `clean_<fieldname>()` মেথড আছে তার সবগুলোতে সেটি কল করে, প্রতিটি `ValidationError`
    `errors[field]`-এ জমা করে, আর রিটার্ন করা মান রাখে `cleaned_data`-তে। `MiniForm`-এ `is_valid()` লিখুন, যাতে প্রোগ্রামটি
    প্রত্যাশিত আউটপুট প্রিন্ট করে। `getattr(self, "clean_" + name, None)` ব্যবহার করুন; cleaner নেই এমন field যেমন আছে তেমনই
    কপি হবে।
  hint: self.fields-এর উপর লুপ চালান। cleaner থাকলে try/except ValidationError-এর ভেতরে কল করে str(exc) errors[name]-এর লিস্টে রাখুন; নইলে self.data.get(name) কপি করুন। শেষে not self.errors রিটার্ন করুন।
---

## কেন এটা গুরুত্বপূর্ণ

ব্যবহারকারী যখনই কিছু টাইপ করেন - ইভেন্ট তৈরি, রেজিস্ট্রেশন, লগইন - আপনার সাইট পায় অবিশ্বস্ত লেখা। মানুষ field ফাঁকা রাখে,
সংখ্যার ঘরে "fifty" লেখে, 10,000 অক্ষর paste করে, অথবা এমন script থেকে form সাবমিট করে যা আপনার HTML-ই এড়িয়ে যায়। Django
**form** পুরো কাজটি এক জায়গায় সামলায়: HTML input render করে, লেখাকে পাইথন মানে রূপান্তর করে, validate করে, বোধগম্য error message
জড়ো করে এবং ব্যবহারকারী যা লিখেছিলেন সেটিসহ form আবার দেখায়। ModelForm তো আপনার model থেকে নিজেকেই বানায় এবং ফলাফল save করে।

## সহজ ব্যাখ্যা

form-এর একটি ছোট জীবনচক্র আছে:

1. **Unbound** form - `EventForm()` - কোনো ডেটা নেই; GET-এ ফাঁকা form দেখাতে ব্যবহৃত হয়।
2. **Bound** form - `EventForm(request.POST)` - সাবমিট করা লেখা ধারণ করে।
3. **`is_valid()`** - ক্রম অনুযায়ী validation চালায়: প্রতিটি field-এর নিজস্ব যাচাই (required, max_length, type রূপান্তর), তারপর
   আপনার `clean_<field>()` মেথড, তারপর কয়েকটি field জড়িত নিয়মের জন্য `clean()`।
4. বৈধ হলে: **`form.cleaned_data`** পড়ুন (সঠিক পাইথন type) অথবা ModelForm-এ **`form.save()`** কল করুন।
5. অবৈধ হলে: **`form.errors`** field-এর নাম থেকে message দেয়; একই template আবার render করুন, আর Django সেগুলো input-এর পাশে
   দেখায়, ব্যবহারকারীর লেখাও রেখে দেয়।

**ModelForm** ঘোষণা করে `class Meta: model = Event; fields = [...]` এবং model থেকে তার field, label, widget ও মৌলিক validation
(`unique` সহ) পায়। সবসময় `fields` স্পষ্টভাবে তালিকাভুক্ত করুন, যাতে model-এর কোনো নতুন field ভুল করেও সম্পাদনাযোগ্য না হয়ে যায়।

প্রতিটি POST form-এ `{% csrf_token %}`-ও লাগে; না থাকলে `CsrfViewMiddleware` উত্তর দেয় *403 CSRF verification failed*।

## বাস্তব জীবনের উপমা

form হলো ইভেন্ট রেজিস্ট্রেশন ডেস্কের সেই ক্লার্ক, যার হাতে একটি checklist। আপনি একটি কাগজের স্লিপ দিলেন (কাঁচা POST ডেটা)।
ক্লার্ক ক্রমান্বয়ে প্রতিটি ঘর যাচাই করেন: নাম লেখা আছে তো, সংখ্যাটি আসলেই সংখ্যা তো, তারিখটি ভবিষ্যতের তো? তারপর ঘরগুলো মিলিয়ে
শেষ একটি যাচাই: "শেষের সময় শুরুর সময়ের আগে হতে পারে না।" কিছু ভুল হলে স্লিপটি ভুল ঘরগুলোর পাশে লাল নোটসহ ফেরত আসে - আর ঠিক
পূরণ করা সবকিছু সেখানেই থেকে যায়। লাল নোটহীন স্লিপই কেবল ফাইল ক্যাবিনেটে ঢোকে (`save()`)।

## কোড উদাহরণ

```python norun
# events/forms.py
from django import forms
from django.utils import timezone

from .models import Event


class EventForm(forms.ModelForm):
    class Meta:
        model = Event
        fields = ["title", "slug", "description", "venue", "starts_at", "capacity"]
        widgets = {"starts_at": forms.DateTimeInput(attrs={"type": "datetime-local"})}

    def clean_starts_at(self):
        starts_at = self.cleaned_data["starts_at"]
        if starts_at < timezone.now():
            raise forms.ValidationError("An event cannot start in the past.")
        return starts_at

    def clean(self):
        cleaned = super().clean()
        venue, capacity = cleaned.get("venue"), cleaned.get("capacity")
        if venue and capacity and capacity > venue.capacity:
            self.add_error("capacity", f"{venue.name} only holds {venue.capacity} people.")
        return cleaned
```

```python norun
# events/views.py
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render

from .forms import EventForm


@login_required
def event_create(request):
    if request.method == "POST":
        form = EventForm(request.POST)
        if form.is_valid():
            event = form.save(commit=False)
            event.organizer = request.user          # not a form field
            event.save()
            return redirect(event)                  # uses get_absolute_url()
    else:
        form = EventForm()
    return render(request, "events/event_form.html", {"form": form})
```

```html
<!-- events/templates/events/event_form.html -->
{% extends "base.html" %}
{% block content %}
<h1>New event</h1>
<form method="post" novalidate>
  {% csrf_token %}
  {{ form.as_div }}
  <button type="submit">Create</button>
</form>
{% endblock %}
```

`form.as_div` এসেছে Django 4.1-এ এবং Django 5.0 থেকে এটিই ডিফল্ট render-ধরন; `{{ form }}` একইভাবে render করে। সাদা পাইথনে
validation pipeline-টি:

```python
from datetime import datetime

class ValidationError(Exception):
    pass

VENUE_CAPACITY = {"Main Hall": 300, "Lab 2": 40}

def clean_event(data):
    cleaned, errors = {}, {}

    def field(name, func):
        try:
            cleaned[name] = func(data.get(name, ""))
        except ValidationError as exc:
            errors.setdefault(name, []).append(str(exc))

    def title(v):
        v = v.strip()
        if not v:
            raise ValidationError("This field is required.")
        if len(v) > 200:
            raise ValidationError("Ensure this value has at most 200 characters.")
        return v

    def capacity(v):
        if not v.strip().isdigit():
            raise ValidationError("Enter a whole number.")
        return int(v)

    def venue(v):
        if v not in VENUE_CAPACITY:
            raise ValidationError("Select a valid choice.")
        return v

    def starts_at(v):
        try:
            return datetime.fromisoformat(v)
        except ValueError:
            raise ValidationError("Enter a valid date/time.")

    field("title", title)
    field("capacity", capacity)
    field("venue", venue)
    field("starts_at", starts_at)

    # clean(): cross-field rule, only when both fields are valid
    if "venue" in cleaned and "capacity" in cleaned and cleaned["capacity"] > VENUE_CAPACITY[cleaned["venue"]]:
        errors.setdefault("capacity", []).append(f"{cleaned['venue']} only holds {VENUE_CAPACITY[cleaned['venue']]} people.")
    return cleaned, errors

print(clean_event({"title": " Robot Race ", "capacity": "30", "venue": "Lab 2", "starts_at": "2026-12-01T18:00"}))
print(clean_event({"title": "", "capacity": "80", "venue": "Lab 2", "starts_at": "tomorrow"})[1])
```

## ধাপে ধাপে বিশ্লেষণ

1. GET-এ view একটি unbound `EventForm()` বানায় এবং ফাঁকা input render করে।
2. POST-এ `EventForm(request.POST)` bound হয়। `is_valid()` প্রথমে model থেকে পাওয়া প্রতিটি field চালায়: required যাচাই,
   `max_length=200`, `"30"` কে `30`-এ রূপান্তর, venue id থেকে `Venue` অবজেক্ট বানানো।
3. `clean_starts_at()` চলে কেবল `starts_at` নিজের যাচাইগুলো পাস করলে, এবং অবশ্যই মানটি **রিটার্ন** করতে হবে।
4. `clean()` চলে সবার শেষে। এটি `.get()` ব্যবহার করে, কারণ আগে ব্যর্থ হওয়া field `cleaned_data`-তে থাকে না; `add_error()`
   message-টি নির্দিষ্ট field-এ জুড়ে দেয়। রান-যোগ্য version একই ক্রম দেখায়: capacity-র নিয়মটি চলে কেবল `venue` ও `capacity` দুটোই
   বৈধ হলে।
5. `save(commit=False)` দেয় save না করা একটি `Event`; view `organizer` বসিয়ে save করে, তারপর redirect করে (PRG)।
6. অবৈধ হলে view নিচে নেমে bound form-সহ `render()` করে, তাই error ও টাইপ করা মানগুলো আবার দেখা যায়।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি ডেটা validate করে error রিটার্ন করেছিল। এটি ব্যবহারকারী যে পুরো চক্রটি দেখেন তা সম্পূর্ণ করে: GET-এ ফাঁকা form,
আর ভুল POST-এর পর টাইপ করা মান ও সঠিক input-এর পাশে message-সহ **একই form আবার**।

```python
from html import escape

FIELDS = ["name", "seats"]

def validate(data):
    errors = {}
    if not data.get("name", "").strip():
        errors["name"] = "This field is required."
    if not data.get("seats", "").isdigit():
        errors["seats"] = "Enter a whole number."
    return errors

def render(data=None):
    bound = data is not None
    errors = validate(data) if bound else {}
    lines = []
    for name in FIELDS:
        value = escape(data.get(name, "")) if bound else ""
        line = f'<input name="{name}" value="{value}">'
        if name in errors:
            line += f" <em>{errors[name]}</em>"
        lines.append(line)
    return "\n".join(lines)

print(render())
print("---")
print(render({"name": 'Rina "R" <3', "seats": "two"}))
print("---")
print(render({}))
```

এখানে নতুন যা আছে:

* argument ছাড়া `render()` হলো **unbound** form: field বাধ্যতামূলক হলেও ফাঁকা input এবং কোনো message নেই।
* bound form ব্যবহারকারীর লেখা `value`-তে ফিরিয়ে বসায়। দ্বিতীয় অংশের প্রথম input হলো
  `<input name="name" value="Rina &quot;R&quot; &lt;3">`; `escape` ছাড়া উদ্ধৃতি চিহ্নটি attribute ভেঙে বেরিয়ে যেত।
* নামটি ঠিক থাকায় সেই input-এ কোনো message নেই। দ্বিতীয়টি হলো `<input name="seats" value="two"> <em>Enter a whole number.</em>`,
  তাই ব্যবহারকারী ঠিক বোঝেন কী শুধরাতে হবে।
* `render({})` bound কিন্তু ফাঁকা, তাই দুই field-ই error দেখায়। "bound কি না" Django-ও একইভাবে ঠিক করে: ডেটা পাঠানো হয়েছে কিনা
  তা দিয়ে, তাতে কিছু আছে কিনা তা দিয়ে নয়।

## সাধারণ ভুলগুলো

* **`cleaned_data`-র বদলে `request.POST` পড়া।** আপনি পান validate না করা স্ট্রিং।
* **`clean_<field>()` থেকে মান রিটার্ন করতে ভুলে যাওয়া।** field-টি চুপচাপ `None` হয়ে যায়।
* **ModelForm-এ `fields = "__all__"` বা `exclude`** - `is_published` এর মতো model-এর নতুন field সম্পাদনাযোগ্য হয়ে যায়।
* **`{% csrf_token %}` বাদ পড়া** - 403 *CSRF verification failed. Request aborted.*
* **অবৈধ POST-এর পর নতুন unbound form বানানো** - ব্যবহারকারী সবকিছু হারান এবং কোনো error দেখেন না।
* **শুধু HTML-এ validate করা** (`required`, `maxlength`)। ব্রাউজার ও script তা এড়িয়ে যেতে পারে; আসল যাচাই হলো server-side
  validation।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নতুন একটি cleaner।** exercise-এর `EventForm`-এ মানকে lowercase করে এমন `clean_slug()` যোগ করুন, এবং
   `{"title": "A", "capacity": "5", "slug": "My-Slug"}` দিয়ে বানানো form-এর `is_valid()`-এর পর `slug` প্রিন্ট করুন।
   *প্রত্যাশিত:* `my-slug`।
2. **দুই field-এর নিয়ম।** `check(data)` লিখুন, যা `data["end"]` `data["start"]`-এর চেয়ে বড় না হলে
   `"End must be after start"` রিটার্ন করে (দুটোই `HH:MM` স্ট্রিং), নইলে `"ok"`। 10:00-09:00 ও 10:00-11:30-এর জন্য প্রিন্ট করুন।
   *প্রত্যাশিত:* `End must be after start` এবং `ok`।
3. **সব error জড়ো করুন।** কোড উদাহরণের `clean_event` ফাঁকা dictionary দিয়ে কল করে কয়টি field-এ error আছে প্রিন্ট করুন।
   *প্রত্যাশিত:* `4`।

`cleaned_data` থেকে কোনো মান উধাও হলে দুটি জিনিস দেখুন: field-টিতে error ছিল কি, আর আপনার `clean_<field>()` মেথড কি `return`
দিয়ে শেষ হয়?

## ছোট অ্যাসাইনমেন্ট

উপরের মতো template-সহ `EventForm` ও `event_create` বানান, তারপর ফাঁকা form, অতীতের তারিখ এবং venue-র চেয়ে বড় capacity সাবমিট
করে দেখুন। তারপর register পেজের জন্য `confirm` checkbox (`BooleanField(required=True)`) সহ একটি `RegistrationForm(forms.Form)`
যোগ করুন। রান-যোগ্য উদাহরণে একটি `ends_at` field এবং "starts_at-এর পরে হতে হবে" নামের cross-field নিয়ম যোগ করুন।

## সারসংক্ষেপ

* form অবিশ্বস্ত ইনপুট রূপান্তর ও validate করে: unbound -> bound -> `is_valid()` -> `cleaned_data` অথবা `errors`।
* `ModelForm` model থেকে field বানায় এবং `save()` করতে পারে; `fields` স্পষ্টভাবে তালিকাভুক্ত করুন।
* validation-এর ক্রম: field-এর যাচাই, `clean_<field>()`, তারপর cross-field নিয়মের জন্য `clean()`।
* error হলে bound form আবার render করুন; সফল হলে redirect করুন।
* প্রতিটি POST form-এ `{% csrf_token %}` লাগে।
* এরপর Django-র **authentication** system দিয়ে ব্যবহারকারীদের লগইন করাবেন।
