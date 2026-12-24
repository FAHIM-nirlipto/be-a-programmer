---
title: "API ডকুমেন্টেশন ও Versioning: client না ভেঙে OpenAPI"
objectives:
  - drf-spectacular দিয়ে একটি DRF প্রজেক্টের OpenAPI schema ও Swagger UI তৈরি করা।
  - schema-র যে অংশ generator অনুমান করতে পারে না, extend_schema ও type hint দিয়ে তা ঠিক করা।
  - API-র কোনো পরিবর্তন breaking কি না, রিকোয়েস্ট ও রেসপন্স দুই দিক থেকেই তা বিচার করা।
  - DRF-এর URLPathVersioning দিয়ে দুটি API version পাশাপাশি চালানো এবং পুরোনোটিকে ভদ্রভাবে বিদায় দেওয়া।
quiz:
  - question: drf-spectacular যে OpenAPI schema তৈরি করে, সেটি আসলে কী?
    options:
      - "একটি ওয়েব পেজ, যেখানে ডেভেলপাররা ক্লিক করে API ঘুরে দেখেন"
      - "path, parameter, request body ও রেসপন্সের একটি machine-readable বর্ণনা (YAML বা JSON)"
      - "Django মডেলগুলোর একটি ডেটাবেস ডায়াগ্রাম"
      - "যেসব migration চালানো হয়েছে তার তালিকা"
    explanation: schema হলো একটি ডেটা ফাইল। Swagger UI ও Redoc হলো ওয়েব পেজ, যা এই ফাইলটি পড়ে; অন্য টুল একই ফাইল থেকে client কোড তৈরি করে বা দুটি version-এর তুলনা করে।
  - question: চালু একটি endpoint-এর কোন পরিবর্তনটি production-এ থাকা client-কে ভেঙে দিতে পারে?
    options:
      - "রেসপন্সে seats_left নামে নতুন ফিল্ড যোগ করা"
      - "একটি ঐচ্ছিক query parameter ?category= যোগ করা"
      - "রিকোয়েস্টের phone ফিল্ডটি আবশ্যিক করা"
      - "সম্পূর্ণ নতুন একটি endpoint যোগ করা"
    explanation: পুরোনো client phone পাঠায় না, তাই তাদের রিকোয়েস্ট হঠাৎ 400 পেতে শুরু করে। বাকি তিনটি শুধু এমন কিছু যোগ করে যা পুরোনো client উপেক্ষা করতে পারে।
  - question: একটি view কীভাবে রেসপন্সের আকৃতি বেছে নেয়, এটি তার অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: version না দিলে ফাংশনটি v1 ধরে নেয়, যেখানে venue শুধু নাম। v2-তে venue একটি অবজেক্ট, তাই ["id"] কাজ করে।
  - question: ALLOWED_VERSIONS হলো ["v1", "v2"] এবং URLPathVersioning চালু আছে। client কল করল /api/v3/events/। DRF কী উত্তর দেয়?
    options:
      - "তার জানা সবচেয়ে নতুন version দিয়ে 200"
      - "404 Not Found"
      - "500 Internal Server Error"
      - "/api/v2/events/-এ 301 redirect"
    explanation: অনুমোদিত নয় এমন version-এর জন্য URLPathVersioning NotFound তোলে। AcceptHeaderVersioning হলে NotAcceptable তুলত, অর্থাৎ 406।
  - question: দুটি রেসপন্সের আকৃতির এই তুলনাটি কী প্রিন্ট করে?
    explanation: capacity উধাও হয়েছে আর venue-র type বদলেছে। দুটিই পুরোনো client ভাঙে। seats_left নতুন ও নিরীহ, তাই সেটি প্রিন্ট হয় না।
  - question: একটি SerializerMethodField-এ type hint নেই। API ডকুমেন্টেশনের দিক থেকে বাস্তব সমস্যাটি কী?
    options:
      - "endpoint-টি 500 দেয়"
      - "drf-spectacular type জানতে পারে না, warning দেয় এবং ফিল্ডটিকে string হিসেবে লেখে"
      - "ফিল্ডটি রেসপন্স থেকে লুকিয়ে যায়"
      - "schema ফাইলটি একেবারেই তৈরি হয় না"
    explanation: মেথডটি যেকোনো কিছু ফেরত দিতে পারে, তাই generator string ধরে নেয়। -> int-এর মতো return type hint দিন, অথবা extend_schema_field ব্যবহার করুন। CI-তে --fail-on-warn এটিকে failure বানিয়ে দেয়।
  - question: আপনার মোবাইল অ্যাপের ব্যবহারকারীরা ধীরে ধীরে আপডেট করেন। venue-কে string থেকে অবজেক্ট করার সবচেয়ে ভালো ধারাবাহিকতা কোনটি?
    options:
      - "আগে বদলে ফেলা, তারপর client টিমগুলোকে ই-মেইলে জানানো"
      - "নতুন আকৃতি v2-তে প্রকাশ করা, v1 চালু রাখা, বন্ধের তারিখ জানানো, v1-এর traffic দেখা, তারপর v1 সরানো"
      - "দিন অনুযায়ী কখনো string, কখনো অবজেক্ট ফেরত দেওয়া"
      - "একই release-এ endpoint-এর নাম বদলে পুরোনোটি মুছে দেওয়া"
    explanation: breaking পরিবর্তনের জন্য এমন একটা সময় দরকার, যখন দুই আকৃতিই কাজ করে। পুরোনোটি সরানো কখন সত্যিই নিরাপদ, তা traffic মেপে জানা যায়।
exercise:
  prompt: >
    একটি রিকোয়েস্ট কোন API version পাবে, তা ঠিক করার জন্য টিমের একটি ছোট helper দরকার। নিয়ম: version না থাকলে
    default `v1`; অনুমোদিত version হলে সেটিই ফেরত যাবে; অন্য যেকোনো কিছুর জন্য `404` লেখাটি। এখন ফাংশনটি সব version-ই
    মেনে নেয়। `choose_version` ঠিক করুন।
  hint: আগে None সামলান। তারপর "requested in ALLOWED" যাচাই করুন - এই তুলনা case-sensitive, DRF-এও ঠিক তা-ই।
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events API-তে এখন serializer, permission, filter, pagination ও search সবই আছে। সবকিছু চমৎকার চলে - যিনি
লিখেছেন তাঁর কাছে। মোবাইল ডেভেলপার কিন্তু প্রতিদিন একই প্রশ্ন করেন: কোন কোন ফিল্ড ফেরত আসে, কী কী parameter আছে, 400 এলে
সেটি দেখতে কেমন? উত্তর যদি হয় "কোড পড়ে দেখুন", তাহলে API-টি এখনো শেষ হয়নি।

দ্বিতীয় সমস্যাটি আসে পরে। বৃহস্পতিবার কেউ একটি ফিল্ডের নাম বদলালেন, ওয়েব frontend-ও সাথে সাথে আপডেট হলো, আর শুক্রবার
সবচেয়ে নতুন version ইনস্টল করেননি এমন প্রত্যেক ব্যবহারকারীর মোবাইল অ্যাপ ক্র্যাশ করল। কারো ফোনকে তো আপনি জোর করে আপডেট
করাতে পারেন না। তাই একটি API-র দুটি জিনিস লাগে: **সবসময় সত্যি থাকে এমন ডকুমেন্টেশন**, আর **পরিবর্তনের একটি পরিকল্পনা**।

## সহজ ব্যাখ্যা

**OpenAPI** হলো HTTP API বর্ণনা করার একটি standard ফরম্যাট: path, parameter, request body, রেসপন্স ও type - সব একটি YAML
বা JSON ফাইলে, যার নাম **schema**। হাতে লেখাও যায়, তবে মাসখানেক পরেই সেটি ভুল হয়ে যাবে। **drf-spectacular** আপনার ViewSet
ও serializer পড়ে schema নিজে তৈরি করে। এই লেসনটি drf-spectacular 0.30, Django 6.1 ও DRF 3.18 দিয়ে যাচাই করা; এর
ডকুমেন্টেশনে Django 5.2 ও DRF 3.16 সমর্থনের কথাও আছে।

একই ফাইল কয়েক ধরনের টুল পড়ে:

* **Swagger UI** ও **Redoc** এটিকে ওয়েব পেজ হিসেবে দেখায়; Swagger UI থেকে পরীক্ষামূলক রিকোয়েস্টও পাঠানো যায়।
* Code generator এখান থেকে TypeScript, Kotlin বা Swift-এর typed client বানায়।
* CI আজকের schema গতকালের সাথে মিলিয়ে বিপজ্জনক পরিবর্তন আটকে দিতে পারে।

**Versioning** মানে কিছুদিনের জন্য API-র দুটি আকৃতি পাশাপাশি চালু রাখা। client কোথায় version লিখবে, তার প্রতিটির জন্য DRF-এ
একটি করে ক্লাস আছে:

| ক্লাস | রিকোয়েস্টের উদাহরণ | মন্তব্য |
|---|---|---|
| `URLPathVersioning` | `/api/v2/events/` | দেখা, টেস্ট করা ও cache করা সহজ; সবচেয়ে প্রচলিত পছন্দ |
| `NamespaceVersioning` | `/api/v2/events/` | client-এর কাছে একই; version আসে URL namespace থেকে |
| `AcceptHeaderVersioning` | `Accept: application/json; version=v2` | URL পরিষ্কার থাকে, তবে ব্রাউজারে পরখ করা কঠিন |
| `QueryParameterVersioning` | `/api/events/?version=v2` | সরল, কিন্তু দিতে ভুলে যাওয়াও সহজ |
| `HostNameVersioning` | `v2.api.example.org` | DNS ও certificate লাগে |

প্রতিটি পরিবর্তনের জন্য নতুন version লাগে **না**। প্রশ্ন একটাই: *গতকাল যে client কাজ করছিল, আজও কি সে কাজ করবে?*

| পরিবর্তন | রিকোয়েস্টে | রেসপন্সে |
|---|---|---|
| ঐচ্ছিক ফিল্ড যোগ করা | নিরাপদ | নিরাপদ |
| আবশ্যিক ফিল্ড যোগ করা | **breaking** | নিরাপদ |
| ফিল্ড সরানো বা নাম বদলানো | সাধারণত **breaking** | **breaking** |
| type বদলানো | **breaking** | **breaking** |
| আবশ্যিক ফিল্ডকে ঐচ্ছিক করা | নিরাপদ | **breaking** (এখন সেটি না-ও থাকতে পারে) |

দুই কলাম আলাদা, কারণ দিক আলাদা: client রিকোয়েস্ট *লেখে* আর রেসপন্স *পড়ে*।

## বাস্তব জীবনের উপমা

schema হলো রেস্তোরাঁর **মেনু**। অতিথিরা রান্নাঘরে না ঢুকেই মেনু দেখে অর্ডার দেন, আর যে মেনুতে এমন পদ আছে যা রান্নাঘরে আর
রান্নাই হয় না, সেটি না থাকার চেয়েও খারাপ। কোড থেকে schema তৈরি করা মানে রোজ সকালে রান্নাঘরের নিজের রেসিপির তালিকা থেকে মেনু
ছাপানো।

নতুন version হলো ঢাকায় বাসের রুট বদলানোর মতো। এক সকালে বাস যদি চুপচাপ অন্য রাস্তা ধরে, মানুষ এমন স্টপে দাঁড়িয়ে থাকবে যেখানে
কিছুই আসে না। বুঝদার কোম্পানি কয়েক মাস দুই রুটই চালায়, পুরোনো প্রতিটি স্টপে শেষ তারিখসহ নোটিশ টাঙায়, এখনো কতজন সেখানে
দাঁড়ান তা গোনে, তারপর পুরোনো রুটটি বন্ধ করে।

## ছবিতে ব্যাখ্যা

```text
 serializers + ViewSets + extend_schema
              |
              v
   manage.py spectacular  --->  schema-v2.yml  (একটি ফাইল, অনেক পাঠক)
                                    |---> Swagger UI / Redoc      মানুষ
                                    |---> generated client code   frontend, mobile
                                    '---> CI-তে diff               "পরিবর্তনটি কি breaking?"

 একটি version-এর জীবন

  v1  ====== live ======|--- deprecated: চলে, তবে সতর্ক করে ---|  আর নেই (404 বা 410)
  v2                    |=================== live ===========================>
                        ^ ঘোষণা + Deprecation header           ^ Sunset তারিখ
```

## কোড উদাহরণ

`pip install drf-spectacular` দিয়ে প্যাকেজটি ইনস্টল করে settings যোগ করুন:

```python norun
# config/settings.py
INSTALLED_APPS = [
    # ... Django apps, rest_framework, events ...
    "drf_spectacular",
]

REST_FRAMEWORK = {
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_VERSIONING_CLASS": "rest_framework.versioning.URLPathVersioning",
    "DEFAULT_VERSION": "v1",
    "ALLOWED_VERSIONS": ["v1", "v2"],
}

SPECTACULAR_SETTINGS = {
    "TITLE": "Campus Events API",
    "DESCRIPTION": "Events, venues and registrations for the campus.",
    "VERSION": "2.0.0",
    "SERVE_INCLUDE_SCHEMA": False,      # do not list the schema endpoint itself
}
```

```python norun
# config/urls.py
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from events.views import EventViewSet

router = DefaultRouter()
router.register("events", EventViewSet, basename="event")

urlpatterns = [
    path("api/<str:version>/", include(router.urls)),
    path("schema/<str:version>/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/<str:version>/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]
```

v1-এ venue ছিল শুধু একটি নাম। মোবাইল টিমের এর id-ও দরকার, তাই v2 একটি অবজেক্ট ফেরত দেয়:

```python norun
# events/serializers.py
from rest_framework import serializers

from .models import Event, Venue


class VenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = ["id", "name"]


class EventV1Serializer(serializers.ModelSerializer):
    venue = serializers.CharField(source="venue.name", read_only=True)    # v1: just the name

    class Meta:
        model = Event
        fields = ["id", "title", "venue", "capacity", "starts_at"]


class EventV2Serializer(serializers.ModelSerializer):
    venue = VenueSerializer(read_only=True)                               # v2: an object
    seats_left = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ["id", "title", "venue", "capacity", "seats_left", "starts_at"]

    def get_seats_left(self, event) -> int:                               # the hint feeds the schema
        return event.capacity - event.registered
```

```python norun
# events/views.py
from django.db.models import Count
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import viewsets

from .models import Event
from .serializers import EventV1Serializer, EventV2Serializer


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (Event.objects.select_related("venue")
                .annotate(registered=Count("registrations")).order_by("starts_at", "id"))

    def get_serializer_class(self):
        if self.request.version == "v1":
            return EventV1Serializer
        return EventV2Serializer

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        if getattr(request, "version", None) == "v1":
            response["Deprecation"] = "@1798761600"                    # 1 Jan 2027, 00:00 UTC
            response["Sunset"] = "Wed, 30 Jun 2027 23:59:59 GMT"       # v1 stops answering
        return response

    @extend_schema(
        summary="List upcoming events",
        parameters=[OpenApiParameter("search", str, description="Words in the title or venue.")],
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
```

প্রতিটি version-এর জন্য একটি করে schema ফাইল লিখুন, আর কমান্ডটিকে এমনভাবে চালান যাতে কিছু অনুমান করতে হলেই সেটি ফেল করে:

```bash norun
python manage.py spectacular --api-version v1 --file schema-v1.yml --validate --fail-on-warn
python manage.py spectacular --api-version v2 --file schema-v2.yml --validate --fail-on-warn
```

## ধাপে ধাপে বিশ্লেষণ

1. `DEFAULT_SCHEMA_CLASS` DRF-কে বলে drf-spectacular-এর `AutoSchema` ব্যবহার করতে; এই ক্লাসটিই প্রতিটি view খুঁটিয়ে দেখে।
2. URL-এর `<str:version>` অংশটি হয়ে যায় `request.version`। নামটি `version`-ই হতে হবে, কারণ DRF-এর `VERSION_PARAM`
   setting-এর default মান সেটিই।
3. `ALLOWED_VERSIONS` হলো দারোয়ান: `/api/v3/events/` উত্তর দেয় 404, সাথে `Invalid version in URL path.`
4. version-এর কথা জানে শুধু `get_serializer_class`। queryset, permission ও filter সবার জন্য এক, তাই একটি বাগ একবারই ঠিক
   করতে হয়।
5. শর্তটি `== "v1"`, আর v2 হলো স্বাভাবিক পথ। v1 বিদায় নেওয়ার দিন একটি `if` ও একটি serializer মুছলেই কাজ শেষ।
6. `-> int` hint-এর কারণে schema-তে `seats_left` হয় `integer`। এটি না থাকলে টুলটি warning দিয়ে `string` লিখত।
7. কোড দেখে যা বোঝা যায় না, `extend_schema` তা যোগ করে: একটি summary আর `search` parameter। এই লেখাও আপনার API-র অংশ, তাই
   এমন পাঠকের কথা ভেবে লিখুন যিনি প্রজেক্টটি কখনো দেখেননি।
8. header দুটি client-কে আপনাআপনি সতর্ক করে। `Deprecation` (RFC 9745)-এ থাকে `@`-এর পরে একটি Unix timestamp; `Sunset`
   (RFC 8594)-এ থাকে সেই তারিখ, যার পরে version-টি আর উত্তর না-ও দিতে পারে।
9. `/docs/v2/`-তে v2-এর Swagger UI দেখা যায়। `.yml` ফাইলগুলো commit করুন, তাহলে প্রতিটি pull request-এ API-র পরিবর্তন সাধারণ
   diff হিসেবেই চোখে পড়বে।
10. `reverse` দিয়ে link বানালে `rest_framework.reverse.reverse(..., request=request)` ব্যবহার করুন: বর্তমান version-টি সে নিজেই
    বসিয়ে দেয়।

## আরেকটি উদাহরণ

তিনশো লাইনের schema diff দেখতে গিয়ে একজন মানুষের চোখ একটি লাইন এড়িয়ে যেতেই পারে। CI-তে একটি schema তুলনার টুল যা করে, এই ছোট
প্রোগ্রামটিও তা-ই করে: দুই version-এর *রেসপন্সের* ফিল্ডগুলো মিলিয়ে দেখে বিপদটি বুঝিয়ে বলে। dictionary দুটি আসল schema-র
সরল রূপ।

```python
v1 = {"id": ("integer", True), "venue": ("string", True),
      "capacity": ("integer", True), "starts_at": ("string", True)}
v2 = {"id": ("integer", True), "venue": ("object", True), "seats_left": ("integer", True),
      "starts_at": ("string", False)}


def compare_responses(old, new):
    findings = []
    for name, (old_type, old_required) in old.items():
        if name not in new:
            findings.append(("BREAKING", f"{name}: removed"))
            continue
        new_type, new_required = new[name]
        if new_type != old_type:
            findings.append(("BREAKING", f"{name}: {old_type} -> {new_type}"))
        if old_required and not new_required:
            findings.append(("BREAKING", f"{name}: may now be missing"))
    for name in new:
        if name not in old:
            findings.append(("safe", f"{name}: added"))
    return findings


findings = compare_responses(v1, v2)
for level, text in findings:
    print(f"{level:9}{text}")
breaking = sum(level == "BREAKING" for level, _ in findings)
print("needs a new version" if breaking else "can ship in the same version", f"({breaking} breaking)")
```

এখানে নতুন যা আছে:

* প্রতিটি ফিল্ড হলো type ও *required*-এর একটি জোড়া। `old`-এর উপর লুপ খুঁজে পায় কী সরানো হয়েছে বা বদলেছে; `new`-এর উপর লুপ
  পায় কী যোগ হয়েছে। দুই দিকেই দেখতে হয়।
* `starts_at`-এর type একই আছে, কিন্তু সেটি থাকবেই এমন নিশ্চয়তা আর নেই। যে client লেখে `event.starts_at.slice(0, 10)`,
  তারিখ ছাড়া প্রথম ইভেন্টেই সে ক্র্যাশ করবে। তাই কিছু না সরালেও এটি breaking।
* প্রোগ্রামটি প্রিন্ট করে `BREAKING venue: string -> object`, `BREAKING capacity: removed`,
  `BREAKING starts_at: may now be missing`, `safe     seats_left: added` এবং শেষে
  `needs a new version (3 breaking)`।
* নিয়মগুলো শুধু রেসপন্সের জন্য ঠিক। request body-র বেলায় কয়েকটি নিয়ম উল্টে যায়; সেই সংস্করণটি আপনি চ্যালেঞ্জে লিখবেন।

## সাধারণ ভুলগুলো

* **আলাদা ডকুমেন্টে ডকুমেন্টেশন লেখা।** সেটি শুধু প্রথম দিনই ঠিক থাকে। কোড থেকে তৈরি করুন, আর CI-তে `--fail-on-warn` সহ
  কমান্ডটি চালান।
* **নিরীহ পরিবর্তনের জন্যও v2 শুরু করা।** চালু প্রতিটি version টেস্ট করতে হয়, নিরাপদ রাখতে হয়, support দিতে হয়। ঐচ্ছিক জিনিস
  বর্তমান version-এই যোগ করুন।
* **পুরো app কপি করে `events_v2/` বানানো।** তখন প্রতিটি বাগের ঠিকানা হয় দুটি। শুধু serializer বা ছোট একটি মেথড আলাদা রাখুন।
* **অর্থ বদলালেও যে client ভাঙে, তা ভুলে যাওয়া।** `price` যদি টাকা থেকে পয়সা হয়ে যায়, type তখনো integer, কোনো টুলই আপত্তি
  করবে না, অথচ প্রতিটি client ভুল দাম দেখাবে। `price_paisa`-র মতো নতুন নাম দিন।
* **শুধু ক্যালেন্ডার দেখে v1 সরানো।** client-এর নামসহ `request.version` log করুন, আর তারিখটি আসার আগে সংখ্যাগুলো দেখুন।
* **ভুল করে ভেতরের endpoint প্রকাশ করে ফেলা।** `@extend_schema(exclude=True)` দিয়ে সেগুলো বাদ দিন, আর API private হলে
  `SPECTACULAR_SETTINGS`-এর `SERVE_PERMISSIONS` দিয়ে docs পেজটিও সুরক্ষিত করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথমটি কাগজে, বাকি দুটি Playground-এ।

1. **নিরাপদ, না breaking?** প্রতিটি বিচার করুন: (ক) রেসপন্সের `title` ফিল্ডের নাম বদলে হলো `name`; (খ) নতুন ঐচ্ছিক filter
   `?category=` এল; (গ) রিকোয়েস্টের `capacity` আবশ্যিক ছিল, এখন ঐচ্ছিক; (ঘ) রেসপন্সের `capacity` ছিল integer, এখন string।
   *প্রত্যাশিত:* breaking, নিরাপদ, নিরাপদ, breaking।
2. **v2 মেরামত করুন।** উপরের উদাহরণে `v2` এমনভাবে বদলান যাতে শেষ লাইন বলে একই version-এই ছাড়া যাবে। `seats_left` রেখে দিন।
   *প্রত্যাশিত:* `can ship in the same version (0 breaking)` এবং `safe` সহ একটি লাইন।
3. **নতুন object ফিল্ড আলাদা করে দেখান।** একটি নিয়ম যোগ করুন: নতুন ফিল্ডের type `object` হলে `safe`-এর বদলে `note` প্রিন্ট
   হবে, কারণ generated client-এ এর জন্য নতুন একটি ক্লাস জন্মায়। `v2["organizer"] = ("object", True)` দিয়ে পরীক্ষা করুন।
   *প্রত্যাশিত:* `note     organizer: added` লাইনটি, আর breaking পরিবর্তনের সংখ্যা 3-ই থাকবে।

কোনোটি নিয়ে দ্বিধা হলে পুরোনো client-এর কোড কল্পনা করুন, আর নিজেকে জিজ্ঞেস করুন তার কোন লাইনটি ভাঙবে।

## ছোট অ্যাসাইনমেন্ট

আপনার Campus Events প্রজেক্টে drf-spectacular যোগ করুন। `--fail-on-warn` দিয়ে schema তৈরি করুন এবং type hint,
`serializer_class` বা `extend_schema` দিয়ে প্রতিটি warning দূর করুন। তারপর nested venue সহ v2 আনুন, `/docs/v1/` ও
`/docs/v2/` খুলে মিলিয়ে দেখুন। শেষে client ডেভেলপারদের জন্য দশ লাইনের মতো একটি changelog লিখুন: কী বদলেছে, আগের ও পরের একটি
করে JSON উদাহরণ, তাঁদের কী করতে হবে, আর v1-এর শেষ দিন কবে।

## সারসংক্ষেপ

* OpenAPI schema হলো API-র বর্ণনা দেওয়া একটি ফাইল; মানুষ, code generator ও CI - সবাই এটি পড়ে।
* drf-spectacular কোড থেকে এটি তৈরি করে। ফাঁকগুলো পূরণ করে type hint ও `extend_schema`।
* client রেসপন্স পড়ে আর রিকোয়েস্ট লেখে, তাই দুই দিকে "breaking"-এর অর্থ আলাদা।
* DRF version-টি রাখে `request.version`-এ; পার্থক্যটুকু serializer-এ রাখুন, বাকি সব ভাগাভাগি করুন।
* version বিদায় দিন ধাপে ধাপে: নতুনটি প্রকাশ, ঘোষণা, `Deprecation` ও `Sunset` পাঠানো, মাপা, তারপর সরানো।
* পরের ধাপ: **production Django**, শুরুতে ডেটাবেস optimisation।
