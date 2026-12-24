---
title: "ViewSet ও Router: কয়েক লাইনে পুরো একটি API"
objectives:
  - ViewSet কীভাবে list, create, retrieve, update ও destroy-কে এক ক্লাসে গোছায় তা ব্যাখ্যা করা।
  - APIView, generic view, ModelViewSet ও ReadOnlyModelViewSet-এর মধ্যে বেছে নেওয়া।
  - DefaultRouter-এ ViewSet register করা এবং এটি যেসব URL ও URL name বানায় তা আগে থেকে বলতে পারা।
  - "@action দিয়ে custom endpoint যোগ করা এবং get_queryset / perform_create কাস্টমাইজ করা।"
quiz:
  - question: কোন HTTP রিকোয়েস্টটি একটি ModelViewSet-এর partial_update action-এ যায়?
    options: ["PUT /api/events/5/", "PATCH /api/events/5/", "POST /api/events/5/", "GET /api/events/?partial=1"]
    explanation: detail URL-এ PATCH যায় partial_update-এ; PUT যায় update-এ (সব required field পাঠাতে হয়)।
  - question: আপনি router.register("events", EventViewSet, basename="event") লিখলেন। detail route-এর URL name কী হবে?
    options: ["events-detail", "event-detail", "event_retrieve", "detail-event"]
    explanation: router নাম বানায় <basename>-list ও <basename>-detail হিসেবে, আর @action method-এর জন্য <basename>-<action url_name>।
  - question: এটি router কীভাবে method-কে action-এ মেলায় তা অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: detail URL-এর প্রতিটি HTTP verb mapping-এ খোঁজা হয়, ঠিক যেভাবে router একটি ViewSet-কে bind করে।
  - question: create()-এর বদলে perform_create(self, serializer) override করবেন কেন?
    options:
      - "perform_create বেশি দ্রুত"
      - "এটি 'কীভাবে সেভ হবে' তার ছোট hook - যেমন serializer.save(organizer=self.request.user) - আর create() validation ও 201 রেসপন্স সামলাতে থাকে"
      - "DRF 3.16-এ create() deprecated"
      - "perform_create validation বাদ দেয়"
    explanation: mixin-গুলো কাজ ভাগ করে রাখে। ছোট hook-টি override করলে DRF-এর validation, status code ও header অক্ষত থাকে।
  - question: এটি router-এর URL name কীভাবে তৈরি হয় তা অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: router basename আর route-এর suffix-কে hyphen দিয়ে জোড়ে। URL prefix "venues" নামের ভেতরে আসে না।
  - question: একটি public API-তে সবাই venue পড়তে পারবে, কিন্তু HTTP দিয়ে কেউ বদলাতে পারবে না। সবচেয়ে সহজ সঠিক পছন্দ কোনটি?
    options:
      - "ModelViewSet, আর আশা করা যে ক্লায়েন্ট DELETE পাঠাবে না"
      - "ReadOnlyModelViewSet"
      - "serializer ছাড়া একটি ModelViewSet"
      - "সব method গ্রহণ করে এমন একটি APIView"
    explanation: ReadOnlyModelViewSet শুধু list ও retrieve দেয়, তাই বাড়তি কোড ছাড়াই POST, PUT, PATCH ও DELETE 405 পায়।
exercise:
  prompt: >
    এই dispatcher router কীভাবে একটি ModelViewSet bind করে তা অনুকরণ করে। stdin-এর প্রতিটি লাইন `METHOD PATH`; এটি action-এর
    নাম প্রিন্ট করবে। একটি mapping ভুল - detail URL-এ PATCH প্রিন্ট করছে `update`। ঠিক করুন যাতে আউটপুট মেলে।
  hint: DETAIL_ROUTE dict-টি দেখুন - কোন verb শুধু কয়েকটি field পাঠায়?
---

## কেন এটা গুরুত্বপূর্ণ

Serializer মডিউলের পর Campus Events API-তে প্রতিটি resource-এর জন্য দুটি করে function view আর একই পাঁচটি কাজ - list, create,
retrieve, update, delete - ইভেন্ট, venue ও registration তিনটির জন্যই। মানে প্রায় হুবহু একই রকম পনেরোটি কোডের টুকরো আর
পনেরোটি URL pattern। প্রতিটি কপি এমন একটি জায়গা, যেখানে কোনো একটি resource permission যাচাই ভুলে যেতে পারে বা ভুল status
দিতে পারে।

**ViewSet** একটি resource-এর সব কাজ এক ক্লাসে বর্ণনা করে, আর **router** আপনার হয়ে URL বানিয়ে দেয়। আপনি যেসব production DRF
codebase-এ যোগ দেবেন, তার বেশিরভাগই এভাবে বানানো। তাই এগুলো সাবলীলভাবে পড়তে পারা আর প্রতিটি method কোন URL-এ গিয়ে পড়ে
তা জানা দরকার।

## সহজ ব্যাখ্যা

DRF abstraction-এর একটি মই দেয়। যতটুকু দরকার ততটুকুই উপরে উঠুন:

| স্তর | আপনি যা লেখেন | কখন ভালো |
|---|---|---|
| `APIView` | হাতে `get()`, `post()`... | অস্বাভাবিক endpoint (login, webhook) |
| Generic view | `ListCreateAPIView` + `queryset` + `serializer_class` | একটি-দুটি কাজ |
| `ModelViewSet` | `queryset` + `serializer_class` | একটি model-এর পূর্ণ CRUD |
| `ReadOnlyModelViewSet` | একই | public catalogue (শুধু list + retrieve) |

ViewSet HTTP method-এর নামের বদলে **action** ব্যবহার করে: `list`, `create`, `retrieve`, `update`, `partial_update`,
`destroy`। **router** এগুলোকে URL-এর সাথে জোড়ে:

* `GET /events/` -> `list`, `POST /events/` -> `create`
* `GET /events/{pk}/` -> `retrieve`, `PUT` -> `update`, `PATCH` -> `partial_update`, `DELETE` -> `destroy`

CRUD-এর বাইরের যেকোনো কিছুর জন্য - "আমাকে এই ইভেন্টে register করো", "আসন্ন ইভেন্ট" - `@action` দিয়ে সাজানো একটি method যোগ
করুন।

## বাস্তব জীবনের উপমা

ViewSet হলো কোম্পানির একটি **বিভাগ** - "Events" - যার সেবার একটি নির্দিষ্ট তালিকা আছে (list, create, update...)। router হলো
লবির **রিসেপশনের ডিরেক্টরি**: কোন সেবা কোন তলার কোন ঘরে তা সে-ই ছেপে দেয়, তাই আপনাকে নিজে সাইনবোর্ড লাগাতে হয় না।
`@action` হলো বিভাগের যোগ করা বিশেষ কাউন্টার ("Registration ডেস্ক, কক্ষ 3B"), যা ডিরেক্টরি নিজেই ধরে নেয়।

## ছবিতে ব্যাখ্যা

```text
 router.register("events", EventViewSet, basename="event")

 URL                         GET        POST      PUT     PATCH            DELETE    name
 /events/                    list       create                                        event-list
 /events/upcoming/           upcoming                                                 event-upcoming
 /events/{pk}/               retrieve             update  partial_update   destroy    event-detail
 /events/{pk}/register/                 register                                      event-register
```

## কোড উদাহরণ

```python norun
# events/views.py
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Event, Registration
from .serializers import EventSerializer, RegistrationSerializer


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Event.objects.select_related("venue", "organizer").order_by("starts_at")

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)

    @action(detail=False, methods=["get"])
    def upcoming(self, request):
        events = self.get_queryset().filter(starts_at__gte=timezone.now())[:10]
        return Response(self.get_serializer(events, many=True).data)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def register(self, request, pk=None):
        event = self.get_object()                          # 404 + object permission checks
        registration, created = Registration.objects.get_or_create(event=event, student=request.user)
        code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(RegistrationSerializer(registration).data, status=code)
```

```python norun
# config/urls.py
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from events.views import EventViewSet, VenueViewSet

router = DefaultRouter()
router.register("events", EventViewSet, basename="event")
router.register("venues", VenueViewSet, basename="venue")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
]
```

## ধাপে ধাপে বিশ্লেষণ

1. `ModelViewSet` পাঁচটি mixin (`List`, `Create`, `Retrieve`, `Update`, `Destroy`)-কে `GenericViewSet`-এর সাথে জোড়ে। ছয়টি
   action-ই না লিখেই পান।
2. ফলাফল রিকোয়েস্টের উপর নির্ভর করলে (বর্তমান ব্যবহারকারী, query param) class attribute `queryset`-এর চেয়ে
   `get_queryset()` ভালো। `queryset` attribute না থাকায় `register()`-এ `basename` দিতেই হয় - নয়তো router `AssertionError`
   তোলে।
3. `perform_create` হলো সেই hook, যা `is_valid(raise_exception=True)`-এর পর `create()` কল করে। organizer এখানে সেট করলে
   ক্লায়েন্ট নিজে সেটি বেছে নিতে পারে না।
4. `@action(detail=False)` বানায় `/events/upcoming/`; `detail=True` বানায় `/events/{pk}/register/` এবং method-এ `pk` পাঠায়।
5. `self.get_object()` `pk` দিয়ে অবজেক্ট খোঁজে, না পেলে 404 তোলে এবং object-স্তরের permission যাচাই চালায় - ViewSet-এর
   ভেতরে কখনো সরাসরি `Event.objects.get(pk=pk)` ব্যবহার করবেন না।
6. `self.get_serializer(...)` context-এ request সহ serializer বানায়, তাই hyperlinked field আর `request.user` কাজ করে।
7. `DefaultRouter` `/api/`-এ একটি API root view যোগ করে যা register করা সব resource দেখায়, আর ঐচ্ছিক `.json`-এর মতো format
   suffix দেয়। `SimpleRouter` এই বাড়তিগুলো ছাড়া একই route বানায়।

## আরেকটি উদাহরণ

venue catalogue read-only, আর তার একটি বাড়তি endpoint দরকার, `/venues/big/`। এই স্ক্রিপ্টটি একটি ছোট router বানায়, যা ক্লাসে
আসলে কোন কোন action আছে তা পড়ে route-এর টেবিল প্রিন্ট করে।

```python
class VenueViewSet:
    def list(self): ...
    def retrieve(self): ...

    def big(self): ...
    big.extra = {"detail": False, "method": "get"}

def routes(prefix, basename, viewset):
    table = []
    if hasattr(viewset, "list"):
        table.append(("GET", f"/{prefix}/", "list", f"{basename}-list"))
    for name, func in vars(viewset).items():
        extra = getattr(func, "extra", None)
        if extra:
            middle = "{pk}/" if extra["detail"] else ""
            table.append((extra["method"].upper(), f"/{prefix}/{middle}{name}/", name, f"{basename}-{name}"))
    if hasattr(viewset, "retrieve"):
        table.append(("GET", "/%s/{pk}/" % prefix, "retrieve", f"{basename}-detail"))
    return table

for method, url, action, name in routes("venues", "venue", VenueViewSet):
    print(f"{method:<4} {url:<14} {action:<9} {name}")
```

এখানে নতুন যা আছে:

* router শুধু ক্লাসে থাকা action-গুলোর route বানায়, তাই `destroy` না থাকলে কোনো `DELETE` route নেই।
* একটি ফাংশন নিজের metadata বহন করতে পারে; `@action` এভাবেই router-এর জন্য method-কে চিহ্নিত করে।
* বাড়তি list route-গুলো `{pk}` route-এর আগে আসে। নয়তো `big`-কে primary key ধরে নেওয়া হতে পারত।
* আউটপুট তিনটি row: `GET /venues/ list venue-list`, `GET /venues/big/ big venue-big` এবং
  `GET /venues/{pk}/ retrieve venue-detail` (কলামগুলোর মাঝে padding সহ)।

## সাধারণ ভুলগুলো

* ViewSet-এ শুধু `get_queryset()` থাকা অবস্থায় **`basename` না দেওয়া**: `AssertionError: basename argument not
  specified, and could not automatically determine the name from the viewset`।
* **read-only ডেটার জন্য `ModelViewSet` ব্যবহার করা।** অজান্তেই `DELETE` চালু করে দেন। `ReadOnlyModelViewSet` ব্যবহার করুন বা
  শুধু দরকারি mixin জুড়ুন।
* custom action-এ **`get_object()` পাশ কাটানো**, যা চুপচাপ `has_object_permission` বাদ দেয়।
* **`reverse()`-এ ভুল URL name।** সঠিক হলো `reverse("event-detail", args=[5])`, যা prefix নয়, basename থেকে তৈরি।
* **action-এর ভেতরে ভারী লজিক।** ViewSet পাতলা রাখুন; business rule (capacity যাচাই, ইমেইল) service function বা model
  method-এ রাখুন, যাতে HTTP ছাড়াই টেস্ট করা যায়।

## নিজে চেষ্টা করুন

উপরের আরেকটি উদাহরণের ছোট router-টি বদলান।

1. `def create(self): ...` method যোগ করুন এবং `routes` যেন list URL-এর জন্য একটি `POST` row যোগ করে তা করুন।
   *প্রত্যাশিত:* নতুন একটি row `POST /venues/ create venue-list`।
2. `{"detail": True, "method": "get"}` সহ `schedule` নামে একটি বাড়তি action যোগ করুন।
   *প্রত্যাশিত:* `/venues/{pk}/schedule/` URL আর `venue-schedule` নামের একটি row।
3. `routes("halls", "venue", VenueViewSet)` কল করুন।
   *প্রত্যাশিত:* প্রতিটি URL শুরু হবে `/halls/` দিয়ে, কিন্তু প্রতিটি নাম তখনও `venue-` দিয়ে।

তৃতীয় অনুশীলনটি দেখায় `reverse()` কেন prefix নয়, basename ব্যবহার করে।

## ছোট অ্যাসাইনমেন্ট

Campus Events-এর function view গুলোকে `EventViewSet`, `VenueViewSet` (সবার জন্য read-only) এবং শুধু বর্তমান ব্যবহারকারীর
registration দেখায় এমন `RegistrationViewSet`-এ রূপান্তর করুন (`get_queryset`-এ `request.user` দিয়ে filter)। তিনটিকেই একটি
`DefaultRouter`-এ register করুন, ব্রাউজারে `/api/` খুলে এটি যেসব URL ও URL name বানায় সব লিখে ফেলুন। তারপর registration-এ
`@action(detail=True, methods=["post"]) cancel` যোগ করুন।

## সারসংক্ষেপ

* ViewSet একটি resource-এর action-গুলো গোছায়; router সেগুলোকে URL আর `event-list`, `event-detail`-এর মতো নামে বদলায়।
* `ModelViewSet` = পূর্ণ CRUD; `ReadOnlyModelViewSet` = list + retrieve; একবারের endpoint-এর জন্য `APIView`।
* `get_queryset`, `get_serializer_class`, `perform_create/update/destroy` দিয়ে কাস্টমাইজ করুন।
* `@action(detail=True|False)` custom endpoint যোগ করে; ভেতরে `get_object()` ব্যবহার করুন।
* এরপর: **permission** ঠিক করে কে কোন action কল করতে পারবে।
