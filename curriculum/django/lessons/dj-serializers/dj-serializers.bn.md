---
title: "Serializer: API ডেটা রূপান্তর ও যাচাই"
objectives:
  - serializer-এর দুটি কাজ ব্যাখ্যা করা - আউটপুট (model থেকে JSON) এবং ইনপুট (JSON থেকে যাচাই করা ডেটা)।
  - read-only, write-only ও computed field সহ একটি ModelSerializer লেখা।
  - field-স্তরের (validate_<field>) ও object-স্তরের (validate) validation যোগ করা।
  - is_valid(), errors, validated_data ও save() সঠিক ক্রমে ব্যবহার করা।
quiz:
  - question: data= দিয়ে তৈরি serializer-এ is_valid() কল করার আগে serializer.data পড়লে বা serializer.save() কল করলে কী হয়?
    options:
      - "কাজ করে, validation ঐচ্ছিক"
      - "DRF AssertionError তুলে আগে is_valid() কল করতে বলে"
      - "validation ছাড়াই ডেটা সেভ হয়ে যায়"
      - "চুপচাপ একটি খালি dict রিটার্ন করে"
    explanation: ইনপুট serializer-এ save(), validated_data বা errors ব্যবহারের আগে is_valid() কল হয়েছে কি না DRF তা assert করে।
  - question: title আর capacity-র field validation ব্যর্থ হলো। আপনার validate(self, attrs) method কি চলবে?
    options:
      - "হ্যাঁ, সবসময়"
      - "না - প্রতিটি field নিজের validation পার হলে তবেই object-স্তরের validation চলে"
      - "শুধু raise_exception=True হলে"
      - "শুধু update-এ, create-এ নয়"
    explanation: DRF আগে প্রতিটি field যাচাই করে। সব field বৈধ হলে তবেই পরিষ্কার করা attrs দিয়ে validate() কল করে।
  - question: এটি serializer-এর error আউটপুট অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: দুটি field ব্যর্থ হয়েছে, প্রতিটি নিজের বার্তার লিস্ট পায় - serializer.errors-এর আকৃতি ঠিক এমনই।
  - question: '"ends_at অবশ্যই starts_at-এর পরে হতে হবে" - এমন নিয়ম কোথায় লিখবেন?'
    options:
      - "validate_ends_at-এ, কারণ এটি ends_at নিয়ে"
      - "validate(self, attrs)-এ, কারণ এতে একসাথে দুটি field লাগে"
      - "view-তে, save()-এর পরে"
      - "model-এর __str__-এ"
    explanation: একাধিক field তুলনা করা নিয়মের জায়গা হলো object-স্তরের validate()। error আসে non_field_errors-এর নিচে (অথবা আপনি যে field-এর নাম দেন)।
  - question: এটি validation-এর ক্রম অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: field-টি রূপান্তরেই ব্যর্থ হয়েছে, তাই object-স্তরের ধাপটি বাদ পড়ে, ঠিক যেমন কোনো field-এ error থাকলে DRF validate() চালায় না।
  - question: একটি API ক্লায়েন্ট নতুন ইভেন্টের JSON-এ "organizer" = "admin" পাঠাল। serializer-এ organizer একটি ReadOnlyField হিসেবে ঘোষণা করা। কী হবে?
    options:
      - "admin-কে organizer করে ইভেন্ট তৈরি হবে"
      - "মানটি উপেক্ষা করা হবে, আর organizer আসবে save(organizer=request.user) থেকে"
      - "সার্ভার 500 দেবে"
      - "is_valid() সবসময় False রিটার্ন করবে"
    explanation: read-only field ইনপুট থেকে নেওয়া হয় না। DRF মানটি চুপচাপ ফেলে দেয়, আর view বিশ্বস্ত মানটি save()-এ দেয়।
exercise:
  prompt: >
    হাতে লেখা এই "serializer" ইভেন্টের payload-কে DRF-এর মতো যাচাই করে। field-এর যাচাইগুলো কাজ করে, কিন্তু তৃতীয় payload-টি
    শুরুর আগেই শেষ হয়, অথচ ভুল করে বৈধ দেখানো হচ্ছে। object-স্তরের নিয়মটি যোগ করুন: কোনো field error না থাকলে তবেই
    `starts` আর `ends` তুলনা করুন এবং `non_field_errors`-এর নিচে `"End must be after start."` জানান।
  hint: একই ফরম্যাটের ISO date-time স্ট্রিং স্ট্রিং হিসেবেও ঠিকভাবে তুলনা হয়; অথবা datetime.fromisoformat ব্যবহার করুন। return-এর ঠিক আগে "if not errors" শর্তের ভেতরে যাচাইটি বসান।
---

## কেন এটা গুরুত্বপূর্ণ

আগের মডিউলে আপনি হাতে `event_to_dict()` লিখেছিলেন আর একটি `if` দিয়ে `title` যাচাই করেছিলেন। এবার ভাবুন `Event` model বেড়ে
পনেরোটি field হলো, তিনটি endpoint ইভেন্ট রিটার্ন করে, আর মোবাইল টিম আরেকটি field চাইল। আপনাকে পাঁচ জায়গা বদলাতে হবে এবং
একটা ভুলে যাবেন। আরও খারাপ, প্রতিটি বাদ পড়া validation হলো ঘটার অপেক্ষায় থাকা একটি বাগ - বা নিরাপত্তার ফাঁক: ঋণাত্মক
capacity, শুরুর আগেই শেষ হওয়া ইভেন্ট, ক্লায়েন্টের নিজে থেকে `id` বা `created_by` সেট করা।

**Serializer** হলো সেই একটিমাত্র জায়গা, যা বলে দেয় *তারের উপর একটি ইভেন্ট দেখতে কেমন* আর *কোনটা বৈধ ইনপুট*। যেকোনো DRF
প্রজেক্টে এটি সবচেয়ে গুরুত্বপূর্ণ ক্লাস, আর ইন্টারভিউয়াররা এর validation ধাপগুলো কোন ক্রমে চলে তা জিজ্ঞেস করতে খুব
ভালোবাসেন।

## সহজ ব্যাখ্যা

serializer-এর দুটি দিক:

* **আউটপুট (serialization):** `EventSerializer(event).data` একটি model instance-কে (বা `many=True` দিলে একটি queryset-কে)
  সাধারণ পাইথন dict বানায়, যা renderer JSON-এ বদলায়।
* **ইনপুট (deserialization):** `EventSerializer(data=request.data)` অবিশ্বস্ত ইনপুট নেয়। আপনি `is_valid()` কল করেন; এটি সব
  যাচাই চালিয়ে হয় `serializer.validated_data`, নয় `serializer.errors` পূরণ করে। তারপর `save()` কল করে `create()` বা
  `update()`।

`ModelSerializer` আপনার model পড়ে field আর মৌলিক validator (max length, required, unique, choices) নিজে বানিয়ে নেয়, তাই
আপনি শুধু বাড়তি নিয়মগুলো লেখেন।

validation চলে একটি নির্দিষ্ট ক্রমে:

1. প্রতিটি field নিজের মান রূপান্তর ও যাচাই করে (`to_internal_value`, field validator, `max_length`...)।
2. প্রথম ধাপ পার হওয়া field-গুলোর জন্য আপনার `validate_<field_name>(self, value)` method চলে।
3. **সব** field বৈধ হলে তবেই `UniqueTogetherValidator`-এর মতো serializer-স্তরের `validators` চলে।
4. সবশেষে একাধিক field জড়িত আপনার নিয়মগুলোর জন্য `validate(self, attrs)` চলে।

## বাস্তব জীবনের উপমা

serializer হলো **বিমানবন্দরের customs ডেস্ক**। বাইরে যাওয়ার সময় এটি আপনার স্যুটকেসে সিল মেরে মানসম্মত ফরম্যাটে প্যাক করে
(আউটপুট)। ভেতরে আসার সময় প্রতিটি ব্যাগ দেখে (field validation), পাসপোর্টের সাথে ভিসা মিলিয়ে নেয় (cross-field validation),
তবেই আপনাকে দেশে ঢুকতে দেয় (`save()`)। কিছু ভুল থাকলে আপনি একটি ফর্ম পান যাতে সব সমস্যা একসাথে লেখা, প্রতি যাত্রায় একটি
করে নয় - ঠিক `serializer.errors`-এর মতো।

## ছবিতে ব্যাখ্যা

```text
 request.data (অবিশ্বস্ত)                        serializer.errors  -> 400
        |                                                ^
        v                                                | যেকোনো ব্যর্থতা
 +---------------- is_valid() -----------------+         |
 | 1. field রূপান্তর + built-in validator       |---------+
 | 2. validate_title(), validate_capacity()    |---------+
 | 3. validate(attrs)  (1+2 পার হলে তবেই)       |---------+
 +---------------------------------------------+
        | সব ঠিক
        v
 serializer.validated_data --save()--> create()/update() --> Event row
                                                  |
                         serializer.data <--------+  (Response-এর আউটপুট)
```

## কোড উদাহরণ

```python norun
# events/serializers.py
from django.utils import timezone
from rest_framework import serializers

from .models import Event, Venue


class VenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = ["id", "name", "capacity"]


class EventSerializer(serializers.ModelSerializer):
    venue = VenueSerializer(read_only=True)                       # nested output
    venue_id = serializers.PrimaryKeyRelatedField(                # simple input
        queryset=Venue.objects.all(), source="venue", write_only=True)
    organizer = serializers.ReadOnlyField(source="organizer.username")
    seats_left = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ["id", "title", "starts_at", "ends_at", "capacity",
                  "venue", "venue_id", "organizer", "seats_left"]
        read_only_fields = ["id"]

    def get_seats_left(self, obj):
        return obj.capacity - obj.registrations.count()

    def validate_starts_at(self, value):
        if value < timezone.now():
            raise serializers.ValidationError("Events cannot start in the past.")
        return value

    def validate(self, attrs):
        if attrs["ends_at"] <= attrs["starts_at"]:
            raise serializers.ValidationError({"ends_at": "End must be after start."})
        venue = attrs.get("venue")
        if venue and attrs["capacity"] > venue.capacity:
            raise serializers.ValidationError({"capacity": f"{venue.name} holds only {venue.capacity} people."})
        return attrs
```

view-তে ব্যবহার:

```python norun
# events/views.py
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Event
from .serializers import EventSerializer


@api_view(["GET", "POST"])
def event_list(request):
    if request.method == "GET":
        serializer = EventSerializer(Event.objects.select_related("venue", "organizer"), many=True)
        return Response(serializer.data)
    serializer = EventSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)                 # 400 with serializer.errors on failure
    serializer.save(organizer=request.user)                   # extra kwargs go into validated_data
    return Response(serializer.data, status=status.HTTP_201_CREATED)
```

## ধাপে ধাপে বিশ্লেষণ

1. `Meta.fields` সহ `ModelSerializer` ঠিক ঠিক যা প্রকাশ পাবে তার তালিকা দেয়। সবসময় field স্পষ্টভাবে লিখুন; `"__all__"`
   পরে যোগ করা প্রতিটি নতুন কলাম ফাঁস করে দেয়।
2. `venue = VenueSerializer(read_only=True)` আউটপুটে venue-কে nest করে, আর `source="venue"` ও `write_only=True` সহ
   `venue_id` ইনপুটে একটি সাধারণ id নেয়। এই read-nested/write-id জোড়া একটি প্রচলিত, পরিচ্ছন্ন প্যাটার্ন।
3. `ReadOnlyField(source="organizer.username")` relation ধরে এগোয়; ক্লায়েন্ট কখনো এটি সেট করতে পারে না।
4. `SerializerMethodField` হিসাব করা মানের জন্য `get_seats_left(obj)` কল করে। সাবধান: প্রতি ইভেন্টে একটি করে কুয়েরি - Database
   Optimization লেসনে `annotate` দিয়ে এটি ঠিক করবেন।
5. `validate_starts_at` স্ট্রিং নয়, আগে থেকেই রূপান্তরিত `datetime` পায়। (চাইলে পরিষ্কার করে) মানটি রিটার্ন করুন অথবা
   `ValidationError` তুলুন।
6. `validate(attrs)` সব field একসাথে দেখে। dict দিয়ে raise করলে বার্তাটি নির্দিষ্ট field-এ যুক্ত হয়; স্ট্রিং দিয়ে করলে যায়
   `non_field_errors`-এর নিচে।
7. `is_valid(raise_exception=True)` `ValidationError` তোলে, DRF সেটিকে 400 রেসপন্সে বদলায় যার body হলো `serializer.errors`।
8. `save(organizer=request.user)` `create()`-এর আগে বিশ্বস্ত server-side মানগুলো `validated_data`-র সাথে মিশিয়ে দেয়।

## আরেকটি উদাহরণ

ছাত্ররা একটি spreadsheet থেকে ইভেন্ট import করে, তাই এক রিকোয়েস্টেই অনেকগুলো row-এর একটি লিস্ট আসে। আসল DRF serializer এটি
করে `many=True` দিয়ে, আর error-গুলো একই ক্রমে লিস্ট হয়ে ফেরে। সাধারণ পাইথনের এই ভার্সনটি ধারণাটি দেখায়, partial update সহ।

```python
def validate_row(data, partial=False):
    errors = {}
    if not partial or "title" in data:
        if not str(data.get("title", "")).strip():
            errors["title"] = ["This field is required."]
    if not partial or "capacity" in data:
        try:
            if int(data.get("capacity", "")) < 1:
                errors["capacity"] = ["Must be at least 1."]
        except ValueError:
            errors["capacity"] = ["A valid integer is required."]
    return errors

rows = [{"title": "Chess Night", "capacity": "30"}, {"title": " ", "capacity": "many"}, {"capacity": "5"}]
print([validate_row(row) for row in rows])
print("PATCH:", validate_row({"capacity": "0"}, partial=True))
```

এখানে নতুন যা আছে:

* প্রতিটি row নিজের error dict পায়, আর খালি dict মানে row-টি ঠিক আছে।
* `partial=True` (PATCH-এ ব্যবহৃত) শুধু পাঠানো field-গুলো যাচাই করে, তাই `title` না থাকাটা error নয়।
* ইনপুট প্রায়ই টেক্সট হয়ে আসে, আর সেটি রূপান্তর করাই validation-এর প্রথম ধাপ।
* আউটপুটের প্রথম লাইন
  `[{}, {'title': ['This field is required.'], 'capacity': ['A valid integer is required.']}, {'title': ['This field is required.']}]`
  এবং দ্বিতীয়টি `PATCH: {'capacity': ['Must be at least 1.']}`।

## সাধারণ ভুলগুলো

* **`is_valid()`-এর আগে `save()` কল করা।** DRF তোলে `AssertionError: You must call .is_valid() before calling
  .save()`।
* **`return value` / `return attrs` ভুলে যাওয়া।** কিছু রিটার্ন না করা `validate_<field>` চুপচাপ মানটিকে `None` বানিয়ে দেয়;
  কিছু রিটার্ন না করা `validate()` থাকলে `is_valid()` `AssertionError` দিয়ে ব্যর্থ হয়
  (*.validate() should return the validated data*)।
* **কোনো field ব্যর্থ হলেও `validate()` চলবে ভাবা।** চলে না; আগে field-এর error ঠিক করুন।
* **ক্লায়েন্টের পাঠানো মালিকানার field বিশ্বাস করা।** `organizer`-কে read-only রাখুন আর `save()`-এ দিন।
* **`is_staff` বা `password`-এর মতো ভেতরের কলাম থাকা model-এ `fields = "__all__"` ব্যবহার করা।**
* **`create()` ছাড়া writable nested serializer।** nested ডেটা কীভাবে সেভ হবে DRF তা অনুমান করতে রাজি নয়, তাই error তুলে
  বলে `create()`/`update()` নিজে লিখতে।

## নিজে চেষ্টা করুন

উপরের আরেকটি উদাহরণের সাধারণ পাইথনের `validate_row` ব্যবহার করুন।

1. `validate_row({"title": "Quiz", "capacity": "12"})` কল করুন।
   *প্রত্যাশিত:* `{}`।
2. `validate_row({}, partial=True)` কল করুন।
   *প্রত্যাশিত:* `{}`, কারণ কিছুই পাঠানো হয়নি, তাই কিছুই যাচাই হয় না।
3. একটি object-স্তরের নিয়ম যোগ করুন: কোনো field error নেই অথচ `capacity` 500-এর বেশি হলে
   `"Too large for any campus hall."` বার্তাসহ `non_field_errors` যোগ করুন। তারপর
   `{"title": "Fair", "capacity": "900"}` যাচাই করুন।
   *প্রত্যাশিত:* `{'non_field_errors': ['Too large for any campus hall.']}`।

প্রতিটি অনুশীলনে বলুন আপনার কোড DRF-এর ক্রমের কোন ধাপটি অনুকরণ করছে।

## ছোট অ্যাসাইনমেন্ট

`Registration(event, student, created_at)`-এর জন্য একটি `RegistrationSerializer` লিখুন। `id`, `event`, `student` (read-only
username) ও `created_at` (read-only) প্রকাশ করুন। এমন `validate_event` যোগ করুন যা ইতিমধ্যে শুরু হয়ে যাওয়া ইভেন্ট বাতিল করে,
আর এমন `validate` যা একই ইভেন্টে একই ছাত্রের দ্বিতীয় registration বাতিল করে। `python manage.py shell`-এ ভালো ও খারাপ ডেটা
দিয়ে পরীক্ষা করুন এবং প্রতিবার `serializer.errors` প্রিন্ট করুন।

## সারসংক্ষেপ

* Serializer model-কে JSON-এ (`.data`) আর অবিশ্বস্ত ইনপুটকে `validated_data`-য় বদলায়।
* ক্রম: field যাচাই, তারপর `validate_<field>`, তারপর প্রতিটি field পার হলে তবেই `validate(attrs)`।
* `save()`-এর আগে সবসময় `is_valid()` কল করুন; `raise_exception=True` দিলে নিজে থেকেই 400 পান।
* field স্পষ্টভাবে প্রকাশ করুন; মালিকানা ও id read-only রাখুন এবং `save(...)`-এ সেট করুন।
* এরপর: **ViewSet** আপনার view থেকে list/create/detail-এর পুনরাবৃত্ত কোড সরিয়ে দেয়।
