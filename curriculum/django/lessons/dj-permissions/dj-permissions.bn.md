---
title: "API Permission: কে কী করতে পারবে"
objectives:
  - authentication (আপনি কে?) এবং permission (আপনি কী করতে পারবেন?) - এই দুইয়ের পার্থক্য বোঝা।
  - DRF-এর বিল্ট-ইন ক্লাস দিয়ে DEFAULT_PERMISSION_CLASSES এবং প্রতিটি ভিউয়ের permission_classes কনফিগার করা।
  - has_permission ও has_object_permission সহ নিজের একটি BasePermission লেখা।
  - DRF কখন 401 Unauthorized আর কখন 403 Forbidden উত্তর দেয় তা আগে থেকে বলতে পারা।
quiz:
  - question: permissions.SAFE_METHODS-এ কোন কোন মেথড থাকে?
    options: ["শুধু GET", "GET ও HEAD", "GET, HEAD ও OPTIONS", "GET, HEAD, OPTIONS ও POST"]
    explanation: SAFE_METHODS = ("GET", "HEAD", "OPTIONS") - যে মেথডগুলোর কখনোই ডেটা বদলানোর কথা নয়।
  - question: একটি ModelViewSet IsOwnerOrReadOnly ব্যবহার করে, যেখানে শুধু has_object_permission লেখা আছে। এটি কি list অ্যাকশনে একজন ইউজারকে অন্যদের অবজেক্ট দেখা থেকে আটকায়?
    options:
      - "হ্যাঁ, লিস্টের প্রতিটি অবজেক্ট যাচাই করা হয়"
      - "না - has_object_permission শুধু তখনই চলে যখন get_object() কল হয় (retrieve, update, destroy)। লিস্টকে get_queryset()-এ ফিল্টার করুন"
      - "হ্যাঁ, তবে শুধু pagination চালু থাকলে"
      - "না, ViewSet কখনোই object permission কল করে না"
    explanation: object permission যাচাই হয় get_object()-এর ভেতরে। লিস্ট ভিউয়ে কে কী দেখবে তা নিয়ন্ত্রণ করতে queryset ফিল্টার করুন।
  - question: DRF যেভাবে permission ক্লাসগুলো একসাথে মেলায়, এই কোড তারই নকল। এটি কী প্রিন্ট করে?
    explanation: permission_classes-এর প্রতিটি ক্লাসকেই রিকোয়েস্টটি অনুমোদন করতে হয় (লজিক্যাল AND)। শুধু "admin" দুটোতেই পাস করে।
  - question: API-টি JWTAuthentication ব্যবহার করে। Authorization হেডার ছাড়া একটি রিকোয়েস্ট IsAuthenticated দিয়ে সুরক্ষিত একটি endpoint কল করল। ক্লায়েন্ট কী পাবে?
    options: ["200 OK", "WWW-Authenticate হেডার সহ 401 Unauthorized", "403 Forbidden", "404 Not Found"]
    explanation: প্রথম authentication ক্লাসটি (JWT) একটি WWW-Authenticate হেডার দিতে পারে, তাই DRF 401 উত্তর দিয়ে ক্লায়েন্টকে authenticate করতে বলে।
  - question: JWT authentication-এর পেছনে থাকা "সবাই পড়তে পারবে, লিখতে পারবে শুধু মালিক" ধরনের একটি endpoint-এর সিদ্ধান্ত এই কোডে মডেল করা হয়েছে। এটি কী প্রিন্ট করে?
    explanation: পড়া সবার জন্য খোলা (200)। পরিচয়হীন কেউ লিখতে চাইলে 401 - "আগে বলুন আপনি কে"। Karim পরিচিত, কিন্তু মালিক নয়, তাই 403। অবজেক্টটির মালিক Rina, তাই তার DELETE সফল হয়ে 204 দেয়।
  - question: "settings.py-তে আছে DEFAULT_PERMISSION_CLASSES = [IsAuthenticated]। একটি ViewSet-এ লেখা হলো permission_classes = [IsOrganizerOrReadOnly], যে ক্লাসে শুধু has_object_permission আছে। একজন anonymous ক্লায়েন্ট কি POST করে নতুন অবজেক্ট বানাতে পারবে?"
    options:
      - "না - ডিফল্ট IsAuthenticated তখনও আগে যাচাই হয়"
      - "হ্যাঁ - ভিউয়ের লিস্টটি ডিফল্টকে প্রতিস্থাপন করে, আর BasePermission.has_permission রিটার্ন করে True"
      - "না - has_object_permission এই create আটকে দেয়"
      - "শুধু DEBUG যদি True হয়"
    explanation: ভিউয়ের permission_classes প্রজেক্টের ডিফল্টের সাথে যোগ হয় না, বরং সেটিকে প্রতিস্থাপন করে; আর যে ক্লাসে শুধু object-স্তরের নিয়ম আছে তার has_permission প্রতিটি রিকোয়েস্টকেই ছেড়ে দেয়। create-এর সময় কোনো অবজেক্টই থাকে না, তাই has_object_permission চলেই না। লিস্টে IsAuthenticatedOrReadOnly যোগ করুন।
exercise:
  prompt: >
    নিচের ফাংশনটি Campus Events-এর রিকোয়েস্টের জন্য status code ঠিক করে: safe মেথড সবার জন্য খোলা; লিখতে হলে
    লগইন করা ইউজার লাগবে (anonymous হলে `401`), এবং শুধু organizer বা admin-রাই লিখতে পারবে (student হলে `403`)।
    safe মেথডের tuple-টি অসম্পূর্ণ, তাই OPTIONS ও HEAD আটকে যাচ্ছে। ঠিক করুন।
  hint: DRF-এর SAFE_METHODS-এ তিনটি verb আছে, যার কোনোটিই ডেটা বদলায় না।
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events API এখন কল করা খুব সহজ - তার মানে এর অপব্যবহার করাও সহজ। permission না থাকলে যেকোনো ভিজিটর Career
Fair মুছে দিতে পারত, অন্য কারও workshop-এর capacity বদলে দিতে পারত, কিংবা প্রতিটি শিক্ষার্থীর registration পড়ে
ফেলতে পারত। ওয়েব অ্যাপ্লিকেশনের OWASP Top 10 তালিকায় broken access control ধারাবাহিকভাবে এক নম্বর ঝুঁকি, আর প্রায়
সব ক্ষেত্রেই এর কারণ কোনো চতুর আক্রমণ নয় - স্রেফ এক লাইন কোড লিখতে ভুলে যাওয়া।

DRF আপনাকে একটি ছোট, জোড়া লাগিয়ে ব্যবহার করার মতো (composable) permission ব্যবস্থা দেয়। এটি ভালোভাবে শিখলে আপনি সেই
দুটি প্রশ্নের উত্তর দিতে পারবেন যা প্রতিটি endpoint-কে দিতেই হয়: *কে কল করছে?* এবং *এই অবজেক্টের উপর এই কাজটি করার
অনুমতি কি তার আছে?*

## সহজ ব্যাখ্যা

আপনার অ্যাকশনের কোড চলার আগে DRF এই ক্রমে তিনটি গেট পার করায়:

1. **Authentication** - session cookie, token বা JWT থেকে `request.user` বের করা। কাউকে চিনতে না পারা এখনই কোনো
   এরর *নয়*; সে স্রেফ `AnonymousUser` হয়ে যায়।
2. **Permission** - `permission_classes`-এর প্রতিটি ক্লাস `has_permission(request, view)` চালায়। সবগুলোকেই `True`
   রিটার্ন করতে হবে।
3. **Throttling** - rate limit (পরে Redis-এর সাথে আলোচনা হবে)।

আপনি যখন `self.get_object()` কল করেন (retrieve, update, partial_update, destroy এবং আপনার নিজের detail অ্যাকশনগুলো),
তখন DRF প্রতিটি permission ক্লাসের `has_object_permission(request, view, obj)`-ও চালায়।

যে বিল্ট-ইন ক্লাসগুলো আপনি প্রতিদিন ব্যবহার করবেন:

| ক্লাস | কাকে অনুমতি দেয় |
|---|---|
| `AllowAny` | সবাইকে |
| `IsAuthenticated` | শুধু লগইন করা ইউজারদের |
| `IsAuthenticatedOrReadOnly` | পড়তে পারবে সবাই; লিখতে হলে লগইন লাগবে |
| `IsAdminUser` | যাদের `is_staff=True` |
| `DjangoModelPermissions` | যাদের সংশ্লিষ্ট `add/change/delete` model permission আছে |

**401 নাকি 403?** রিকোয়েস্টটি যদি authenticated না হয় এবং প্রথম authentication ক্লাসটি একটি `WWW-Authenticate`
হেডার তৈরি করতে পারে (token, JWT, basic auth), তাহলে DRF উত্তর দেয় **401 Unauthorized** - "আগে বলুন আপনি কে"।
ইউজার যদি authenticated *হয়* কিন্তু তার অনুমতি না থাকে, তাহলে উত্তর **403 Forbidden** - "আপনাকে চিনি, তবু না"। শুধু
`SessionAuthentication` থাকলে, যার এমন কোনো হেডার নেই, unauthenticated রিকোয়েস্টও 403 পায়।

## বাস্তব জীবনের উপমা

একটি কনফারেন্স ভেন্যুতে **প্রবেশপথে টিকিট চেক** হয়, আর **ভেতরে প্রতিটি রুমের আলাদা নিয়ম** থাকে। টিকিট চেক হলো
`has_permission`: টিকিট নেই তো ঢোকাও নেই (401 - যান, টিকিট কিনে আসুন)। ভেতরে বক্তাদের green room-এর দরজায় আলাদা
একজন গার্ড আছেন, যিনি দেখেন *এই* ব্যাজটি *এই* রুমের কি না - সেটিই `has_object_permission`। বৈধ টিকিটধারী কোনো
দর্শক green room-এ ঢুকতে গেলে তাকে ফিরিয়ে দেওয়া হয় এই বলে: "আপনাকে চিনি, কিন্তু অনুমতি নেই" (403)।

## ছবিতে ব্যাখ্যা

```text
 request --> authenticate --> has_permission (all classes) --> action
                |                     |                           |
                |               False + anonymous -> 401          | get_object()
                |               False + logged in -> 403          v
                |                                         has_object_permission
                v                                            False -> 403 (or 401 if anonymous)
         request.user / AnonymousUser
```

## কোড উদাহরণ

```python norun
# config/settings.py
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
}
```

```python norun
# events/permissions.py
from rest_framework import permissions


class IsOrganizerOrReadOnly(permissions.BasePermission):
    """Anyone can read; only the event's organiser (or staff) can change it."""

    message = "Only the organiser of this event can change it."

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.organizer_id == request.user.id or request.user.is_staff


class IsOrganizerRole(permissions.BasePermission):
    """Only users in the 'organizers' group may create events."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.groups.filter(name="organizers").exists()
```

```python norun
# events/views.py
from rest_framework import permissions, viewsets

from .models import Event, Registration
from .permissions import IsOrganizerOrReadOnly, IsOrganizerRole
from .serializers import EventSerializer, RegistrationSerializer


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.select_related("venue", "organizer")
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOrganizerRole, IsOrganizerOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)


class RegistrationViewSet(viewsets.ModelViewSet):
    serializer_class = RegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # list visibility is a queryset concern, not an object-permission concern
        return Registration.objects.filter(student=self.request.user)
```

## ধাপে ধাপে বিশ্লেষণ

1. যে ভিউ নিজে `permission_classes` সেট করে না, তার সবগুলোতে `DEFAULT_PERMISSION_CLASSES` প্রযোজ্য হয়। একটি নিরাপদ
   ডিফল্ট বেছে নিন; ডিফল্ট হিসেবে `AllowAny` রাখলেই প্রাইভেট ডেটা ফাঁস হয়।
2. ভিউয়ের `permission_classes` ডিফল্ট লিস্টটিকে **প্রতিস্থাপন করে**, তার সাথে যোগ হয় না।
3. সব ক্লাস AND দিয়ে মেলানো হয়। DRF 3.9+ এ composition-এর জন্য `IsAdminUser | IsOrganizerRole` (OR) এবং `~` (NOT)-ও
   লেখা যায়।
4. `IsOrganizerRole.has_permission` প্রতিটি অ্যাকশনেই চলে, `create` সহ - যেখানে তখনও কোনো অবজেক্টই নেই।
5. `IsOrganizerOrReadOnly.has_object_permission` চলে শুধু `get_object()`-এর ভেতরে। `organizer_id` তুলনা করায়
   organizer-কে লোড করার বাড়তি একটি কুয়েরি বেঁচে যায়।
6. `message` দিয়ে 403 body-র `detail` লেখাটি নিজের মতো করে দেওয়া যায়।
7. `RegistrationViewSet.get_queryset` বর্তমান ইউজার দিয়ে ফিল্টার করে, তাই একজন শিক্ষার্থী অন্য শিক্ষার্থীদের
   registration লিস্ট করতে পারে না, retrieve-ও করতে পারে না - `get_object()` এই queryset-এর ভেতরেই খোঁজে এবং 404
   রিটার্ন করে।

## আরেকটি উদাহরণ

শিক্ষার্থীরা এখন একটি event-এ **feedback** দিতে পারে। এখানে নিয়ম অ্যাকশনভেদে আলাদা: feedback পড়তে পারবে সবাই, পোস্ট
করতে পারবে যেকোনো লগইন করা ইউজার, আর এডিট বা ডিলিট করতে পারবে শুধু লেখক নিজে অথবা কোনো staff সদস্য। একটিমাত্র
স্থির `permission_classes` লিস্ট দিয়ে এটি প্রকাশ করা যায় না, তাই ViewSet-টি প্রতিটি অ্যাকশনের জন্য আলাদাভাবে permission
বেছে নেয় এবং দুটি ক্লাসকে OR দিয়ে জোড়া লাগায়।

```python norun
# feedback/views.py
from rest_framework import permissions, viewsets

from .models import Feedback
from .serializers import FeedbackSerializer


class IsAuthor(permissions.BasePermission):
    """Object-level rule: the feedback belongs to the current user."""

    def has_object_permission(self, request, view, obj):
        return obj.author_id == request.user.id


class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.select_related("author", "event")
    serializer_class = FeedbackSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            classes = [permissions.AllowAny]
        elif self.action == "create":
            classes = [permissions.IsAuthenticated]
        else:                                   # update, partial_update, destroy
            classes = [permissions.IsAuthenticated, IsAuthor | permissions.IsAdminUser]
        return [permission() for permission in classes]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
```

এখানে নতুন যা আছে:

* `get_permissions()` ক্লাস অ্যাট্রিবিউট `permission_classes`-এর জায়গা নেয়। DRF প্রতিটি রিকোয়েস্টে এটি কল করে, আর
  `self.action` জানিয়ে দেয় কোন অ্যাকশনটি চলতে যাচ্ছে - ফলে প্রতিটি অ্যাকশন নিজের আলাদা লিস্ট পায়। এটিকে অবশ্যই
  **instance** রিটার্ন করতে হবে, সেজন্যই শেষ লাইনে `permission()` কল করা হয়েছে।
* `IsAuthor | permissions.IsAdminUser` হলো একটি OR: দুটি ক্লাসের **যেকোনো একটি** অনুমতি দিলেই রিকোয়েস্ট পাস করে।
  লিস্টের আইটেমগুলো কিন্তু আগের মতোই AND দিয়ে মেলে, তাই নিয়মটি দাঁড়ায় "লগইন করা AND (লেখক OR staff)"।
* `IsAuthor`-এ কোনো role যাচাই বা `SAFE_METHODS` পরীক্ষা নেই, কারণ এটি শুধু লেখার অ্যাকশনগুলোতেই ব্যবহার হয়। `if`
  দিয়ে ঠাসা একটি বড় ক্লাসের চেয়ে ছোট ছোট এক-কাজের ক্লাস জোড়া লাগানো অনেক সহজ।
* `perform_create` লেখককে নেয় `request.user` থেকে, কখনোই request body থেকে নয় - নইলে একজন ক্লায়েন্ট অন্য কারও নামে
  feedback পোস্ট করতে পারত, আর মালিকানা যাচাইয়ের কোনো মূল্যই থাকত না।
* JWT authentication থাকলে ফলাফল হয়: anonymous `GET /api/feedback/` -> `200`; anonymous `POST` -> `401`;
  লগইন করা শিক্ষার্থীর `POST` -> `201`; অন্য শিক্ষার্থীর `DELETE /api/feedback/5/` -> `403`; লেখক বা কোনো staff
  সদস্যের `DELETE /api/feedback/5/` -> `204`।

## সাধারণ ভুলগুলো

* **শুধু `has_object_permission` লিখে আশা করা যে এটি লিস্টও ফিল্টার করবে।** করে না - ফিল্টার করুন
  `get_queryset()`-এ।
* **ভুলে যাওয়া যে `BasePermission`-এ `has_permission`-এর ডিফল্ট মান `True`**, ফলে শুধু object-স্তরের একটি ক্লাস
  anonymous create আটকায় না। এর সাথে `IsAuthenticatedOrReadOnly` জুড়ে দিন।
* কোনো custom অ্যাকশনে **`get_object()` override করা বা `Model.objects.get()` দিয়ে অবজেক্ট আনা**, আর
  `check_object_permissions(request, obj)` বাদ দিয়ে যাওয়া।
* **শুধু session auth থাকা অবস্থায় 401 আশা করা।** আপনি 403 দেখবেন, কারণ `SessionAuthentication`-এর কোনো
  `WWW-Authenticate` হেডার নেই। যে টেস্ট 401 assert করে তাকে token/JWT auth ব্যবহার করতে হবে।
* **permission শুধু frontend-এ লুকিয়ে রাখা।** একটি বাটন না দেখানো কোনো নিরাপত্তা ব্যবস্থা নয়; রিকোয়েস্টটি API-কেই
  প্রত্যাখ্যান করতে হবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে উত্তরটি অনুমান করুন, তারপর এই লেসনের নিয়মগুলোর সাথে (অথবা আপনার নিজের Campus Events
প্রজেক্টে) মিলিয়ে দেখুন।

1. **401 নাকি 403?** কোড উদাহরণের `settings.py` ব্যবহার করুন (শুধু `SessionAuthentication`)। একজন anonymous
   ক্লায়েন্ট `POST /api/events/` পাঠাল। কোন status code ফিরে আসবে? *প্রত্যাশিত:* `403` - session authentication
   কোনো `WWW-Authenticate` হেডার পাঠাতে পারে না, তাই DRF 401 উত্তর দিতে পারে না।
2. **Staff, নইলে শুধু পড়া।** `IsStaffOrReadOnly` নামে একটি permission ক্লাস লিখুন: safe মেথড সবার জন্য খোলা, বাকি
   প্রতিটি মেথডে `request.user.is_staff` লাগবে। *প্রত্যাশিত:* anonymous `GET` -> `200`, লগইন করা শিক্ষার্থীর
   `PATCH` -> `403`, staff-এর `PATCH` -> `200`।
3. **নিষেধ না করে লুকিয়ে ফেলুন।** `RegistrationViewSet.get_queryset()` এমনভাবে বদলান যাতে staff সব registration
   দেখে আর একজন শিক্ষার্থী দেখে শুধু নিজেরগুলো। এরপর শিক্ষার্থী A রিকোয়েস্ট করল
   `GET /api/registrations/<id of B's registration>/`। *প্রত্যাশিত:* `404`, `403` নয় - অবজেক্টটি A-এর queryset-এর
   বাইরে, তাই `get_object()` সেটি খুঁজেই পায় না।

কোনো অনুমান ভুল হলে তিনটি গেট ক্রমানুসারে পার হয়ে দেখুন - authentication, `has_permission`,
`has_object_permission` - আর নিজেকে জিজ্ঞেস করুন কোন গেটটি উত্তর দিয়েছে।

## ছোট অ্যাসাইনমেন্ট

`IsRegistrationOwner` নামে একটি permission তৈরি করুন, যাতে একজন শিক্ষার্থী শুধু নিজের registration বাতিল (DELETE)
করতে পারে, অথচ staff যেকোনোটি বাতিল করতে পারে। `DELETE /api/registrations/<id>/`-এর বিরুদ্ধে চারটি `curl` কল লিখুন
- anonymous, অন্য শিক্ষার্থী, মালিক, staff - প্রতিটির status code আগে অনুমান করুন (প্রথমে session auth দিয়ে, তারপর
JWT auth দিয়ে), এবং বাস্তব ফলাফলের সাথে তুলনা করুন।

## সারসংক্ষেপ

* Authentication `request.user` ঠিক করে; permission সিদ্ধান্ত নেয়; throttling রিকোয়েস্টের হার সীমিত রাখে।
* `has_permission` প্রতিটি রিকোয়েস্টে চলে; `has_object_permission` চলে শুধু `get_object()`-এর মাধ্যমে।
* `permission_classes`-এর ক্লাসগুলো AND দিয়ে মেলে; OR / NOT-এর জন্য `|` এবং `~` ব্যবহার করুন।
* 401 = authenticated নয় (`WWW-Authenticate` দিতে সক্ষম scheme থাকলে), 403 = authenticated কিন্তু অনুমতি নেই।
* লিস্টে কে কী দেখবে তা `get_queryset()`-এ সীমিত করুন। এরপর: মোবাইল ও SPA ক্লায়েন্টের জন্য **JWT authentication**।
