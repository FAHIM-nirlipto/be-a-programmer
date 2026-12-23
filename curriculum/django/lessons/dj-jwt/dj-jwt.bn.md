---
title: "Simple JWT দিয়ে JWT Authentication"
objectives:
  - JSON Web Token কী - header, payload, signature - এবং কেন এটি encrypted নয়, বরং signed, তা ব্যাখ্যা করা।
  - access ও refresh token এবং যুক্তিসঙ্গত lifetime সহ djangorestframework-simplejwt কনফিগার করা।
  - একজন ক্লায়েন্টের দৃষ্টিকোণ থেকে token নেওয়া, ব্যবহার করা, refresh করা এবং blacklist করা।
  - custom claim যোগ করা এবং JWT-এর চিরচেনা নিরাপত্তা-ভুলগুলো এড়ানো।
quiz:
  - question: যে কেউ একটি JWT হাতে পেলে তার payload base64-decode করে ফেলতে পারে। সার্ভারের জন্য এটি সমস্যা নয় কেন?
    options:
      - "কারণ payload-টি AES দিয়ে encrypted"
      - "কারণ signature থাকায় সার্ভার যেকোনো পরিবর্তন ধরে ফেলতে পারে - তবু payload-এ কখনোই গোপন তথ্য রাখা যাবে না"
      - "কারণ key ছাড়া base64 decode করা যায় না"
      - "কারণ token শুধু একই IP address থেকে কাজ করে"
    explanation: JWT signed, encrypted নয়। এটি পড়া সহজ; কিন্তু secret key ছাড়া এটি বদলানো সহজ নয়। পাসওয়ার্ড ও ব্যক্তিগত তথ্য claim-এর বাইরে রাখুন।
  - question: access token-এর lifetime ছোট (যেমন 15 মিনিট) অথচ refresh token বেশি দিন টেকে - কেন?
    options:
      - "ছোট access token দ্রুত verify করা যায়"
      - "চুরি হওয়া access token অল্প সময়ই কাজে লাগে; refresh token পাঠানো হয় কদাচিৎ, মাত্র একটি endpoint-এ, এবং এটিকে rotate ও blacklist করা যায়"
      - "Simple JWT-তে এটাই বাধ্যতামূলক"
      - "refresh token encrypted, access token নয়"
    explanation: stateless access token সহজে বাতিল করা যায় না, তাই এর ক্ষতি করার সময়সীমা ছোট রাখা হয়। refresh token-কে একটি blacklist-এর সাথে মিলিয়ে দেখা যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: JWT-এর অংশগুলো padding ছাড়া base64url। '=' padding ফেলে দেওয়ার পর 11 byte থেকে 15টি অক্ষর হয়।
  - question: Simple JWT-এর ডিফল্ট সেটিংসে লগইন করার পর ক্লায়েন্ট প্রতিটি API কলের সাথে কোন হেডার পাঠায়?
    options:
      - "Authorization: Token <access>"
      - "Authorization: Bearer <access>"
      - "X-JWT: <refresh>"
      - "Cookie: jwt=<refresh>"
    explanation: AUTH_HEADER_TYPES-এর ডিফল্ট মান ("Bearer",)। access token যায় Authorization হেডারে; refresh token যায় শুধু refresh endpoint-এ।
  - question: একজন ক্লায়েন্ট এই token-টি পেয়েছে এবং সার্ভারের secret key সম্পর্কে কিছুই জানে না। এটি কী প্রিন্ট করে?
    explanation: একটি JWT-তে ডট দিয়ে আলাদা করা তিনটি অংশ থাকে, আর মাঝেরটি স্রেফ base64url-এ encode করা JSON। key ছাড়াই যে কেউ এটি decode করে role পড়ে ফেলতে পারে - ঠিক এ কারণেই গোপন তথ্যের জায়গা claim নয়।
  - question: "ROTATE_REFRESH_TOKENS ও BLACKLIST_AFTER_ROTATION দুটোই True। একজন আক্রমণকারী একটি refresh token চুরি করল, কিন্তু আসল ইউজার তার আগেই refresh করে ফেলল। এরপর আক্রমণকারী চুরি করা token-টি /api/token/refresh/-এ পাঠালে কী হবে?"
    options:
      - "আক্রমণকারী নতুন একজোড়া token পাবে, কারণ signature এখনও বৈধ"
      - "401 - ব্যবহৃত refresh token-টি blacklist-এ আছে, যদিও এর signature ও exp এখনও ঠিক আছে"
      - "403 - আক্রমণকারী authenticated, কিন্তু তার অনুমতি নেই"
      - "আসল ইউজারের access token সাথে সাথে অকেজো হয়ে যাবে"
    explanation: rotation-এর পর পুরোনো refresh token-এর jti blacklist টেবিলে জমা হয়, আর refresh endpoint সেই টেবিল যাচাই করে। শুধু বৈধ signature থাকাই তখন আর যথেষ্ট নয়। আগে ইস্যু হওয়া access token-গুলোর উপর এর কোনো প্রভাব পড়ে না - সেগুলো exp পর্যন্ত বৈধ থাকে।
exercise:
  prompt: >
    এই প্রোগ্রামটি HMAC-SHA256 দিয়ে JWT-এর মতো token sign ও verify করে। verifier-টি signature যাচাই করে, কিন্তু
    `exp` claim-এর কথা ভুলে যায়, ফলে মেয়াদ পেরোনো token-ও গৃহীত হয়। এমন করুন যাতে `exp <= now` হলে `verify`
    (signature যাচাইয়ের পরে) `expired` রিটার্ন করে।
  hint: json.loads-এর পরে payload["exp"]-কে now-এর সাথে তুলনা করুন এবং সফলতার লাইনের আগে "expired" রিটার্ন করুন।
---

## কেন এটা গুরুত্বপূর্ণ

একটিমাত্র ব্রাউজারে সার্ভার-রেন্ডার করা Django পেজের জন্য session cookie চমৎকার কাজ করে। কিন্তু Campus Events-এর
**মোবাইল অ্যাপ** আর অন্য domain-এ থাকা React ড্যাশবোর্ডের ব্যাপারটা আলাদা: এক domain থেকে আরেক domain-এ cookie পাঠাতে
গেলে CORS ও CSRF-এর জটিলতা আসে, আর native অ্যাপে তো ব্রাউজারের cookie jar বলে কিছুই নেই। এ ধরনের ক্লায়েন্ট সাধারণত
`Authorization` হেডারে একটি **token** দিয়ে authenticate করে, আর সবচেয়ে প্রচলিত token ফরম্যাট হলো
**JSON Web Token (JWT)**।

Django জগতে এ কাজের স্ট্যান্ডার্ড library হলো **djangorestframework-simplejwt** (Simple JWT)। এটি কীভাবে কনফিগার
করতে হয় - এবং একটি JWT কী রক্ষা করতে পারে আর কী পারে না - তা জানা প্রত্যেক DRF ডেভেলপারের কাছ থেকেই আশা করা হয়।

## সহজ ব্যাখ্যা

JWT হলো ডট দিয়ে জোড়া লাগানো তিনটি base64url স্ট্রিং: `header.payload.signature`।

* **Header** - `{"alg": "HS256", "typ": "JWT"}`: এটি কীভাবে sign করা হয়েছে।
* **Payload (claims)** - `{"token_type": "access", "exp": 1767200000, "user_id": "7", "jti": "..."}`: token-টি
  কার জন্য এবং কখন এর মেয়াদ শেষ হবে।
* **Signature** - `HMAC-SHA256(secret_key, header + "." + payload)`। key-টি শুধু সার্ভার জানে, তাই বৈধ signature
  শুধু সার্ভারই তৈরি করতে পারে। payload-এর একটি অক্ষর বদলালেই signature আর মেলে না।

Simple JWT লগইনের সময় **দুটি** token ইস্যু করে:

| Token | Lifetime (সাধারণত) | কোথায় পাঠানো হয় | উদ্দেশ্য |
|---|---|---|---|
| access | 5-15 মিনিট | প্রতিটি API কলে | আপনি কে তা প্রমাণ করে |
| refresh | 1-7 দিন | শুধু `/api/token/refresh/`-এ | নতুন access token এনে দেয় |

সার্ভার access token জমা করে রাখে **না**। প্রতিটি রিকোয়েস্টে সে signature ও `exp` যাচাই করে - এ কারণেই JWT-কে
*stateless* বলা হয়।

## বাস্তব জীবনের উপমা

access token হলো **উৎসবের রিস্টব্যান্ড**: তাতে আপনার নাম ও আজকের তারিখ ছাপা, সাথে এমন একটি হলোগ্রামের ছাপ যা
আয়োজকদের ছাড়া অন্য কারও পক্ষে নকল করা সহজ নয়। গার্ডরা হলোগ্রাম আর তারিখে এক নজর চোখ বুলিয়ে নেন; প্রতিটি গেটের
জন্য টিকিট অফিসে ফোন করেন না। refresh token হলো আপনার ব্যাগে যত্ন করে রাখা **আসল টিকিট**: রিস্টব্যান্ডের মেয়াদ শেষ
হলে আপনি একটি নির্দিষ্ট ডেস্কে টিকিট দেখিয়ে নতুন ব্যান্ড নেন। টিকিটটি চুরি গেছে বলে জানানো হলে ডেস্ক সেটি ফিরিয়ে দিতে
পারে (blacklisting) - কিন্তু যে রিস্টব্যান্ড আগেই দেওয়া হয়ে গেছে, তা তার তারিখ না পেরোনো পর্যন্ত বৈধই থাকে; এ
কারণেই ব্যান্ডের মেয়াদ ছোট রাখা হয়।

## ছবিতে ব্যাখ্যা

```text
 client                                   Campus Events API
   | POST /api/token/ {username, password}        |
   |--------------------------------------------->|  check password
   |<---------------- {access, refresh} ----------|
   |                                              |
   | GET /api/events/  Authorization: Bearer <access>
   |--------------------------------------------->|  verify signature + exp -> request.user
   |<---------------- 200 [...] ------------------|
   |        ... 15 minutes later: 401 token_not_valid ...
   | POST /api/token/refresh/ {refresh}           |
   |--------------------------------------------->|  verify, rotate, blacklist old refresh
   |<---------------- {access, refresh} ----------|
```

## কোড উদাহরণ

```bash
pip install "djangorestframework-simplejwt>=5.5"
```

```python norun
# config/settings.py
from datetime import timedelta

INSTALLED_APPS += [
    "rest_framework_simplejwt.token_blacklist",   # only needed for blacklisting; run migrate
]

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
}
```

```python norun
# config/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenVerifyView

urlpatterns = [
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/token/verify/", TokenVerifyView.as_view(), name="token_verify"),
]
```

Custom claim, যাতে অ্যাপটি আরেকটি রিকোয়েস্ট ছাড়াই ইউজারের role দেখাতে পারে:

```python norun
# accounts/tokens.py
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView


class CampusTokenSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["username"] = user.username
        token["is_organizer"] = user.groups.filter(name="organizers").exists()
        return token


class CampusTokenView(TokenObtainPairView):
    serializer_class = CampusTokenSerializer
```

আর signing-এর মূল ধারণাটি শুধু standard library দিয়ে এখানে দেখানো হলো - **Run** চাপুন:

```python
import base64, hashlib, hmac, json

def b64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

secret = b"dev-only-secret"
header = b64url(b'{"alg":"HS256","typ":"JWT"}')
payload = b64url(json.dumps({"user_id": "7", "exp": 1767200000}, separators=(",", ":")).encode())
signature = b64url(hmac.new(secret, f"{header}.{payload}".encode(), hashlib.sha256).digest())
print(f"{header}.{payload}.{signature}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `JWTAuthentication` পড়ে `Authorization: Bearer <token>`, `SIGNING_KEY` (ডিফল্ট `SECRET_KEY`) দিয়ে signature
   verify করে, `exp` ও `token_type` যাচাই করে, তারপর `user_id` claim থেকে ইউজারকে লোড করে।
2. অবৈধ বা মেয়াদোত্তীর্ণ token-এর ফলে আসে `{"code": "token_not_valid"}` সহ **401**; হেডারই না থাকলে ইউজার
   anonymous থেকে যায়, আর তখন `IsAuthenticated`-ও 401 উত্তর দেয়।
3. `TokenObtainPairView` username ও password যাচাই করে `{"access": ..., "refresh": ...}` রিটার্ন করে।
4. `TokenRefreshView` একটি refresh token নিয়ে নতুন একটি access token রিটার্ন করে; `ROTATE_REFRESH_TOKENS` থাকলে
   এটি নতুন একটি refresh token-ও দেয়, আর `BLACKLIST_AFTER_ROTATION` থাকলে পুরোনোটি blacklist টেবিলে জমা হয়।
5. `get_token` claim যোগ করে। token যার হাতে আছে সে-ই এগুলো পড়তে পারে, তাই শুধু username বা role flag-এর মতো
   নিরীহ তথ্যই যোগ করুন - এবং তারপরও সার্ভারে permission আবার যাচাই করুন।
6. standard library-র উদাহরণে signature-টি `header.payload`-কে ঢেকে রাখে; `hmac.compare_digest` (verify করার সময়
   ব্যবহৃত) timing attack এড়াতে constant time-এ তুলনা করে।

## আরেকটি উদাহরণ

প্রথম রান করার মতো উদাহরণটি শুধু একটি token **তৈরি** করেছিল। এবারেরটি দেখায় এর পরে দুই পক্ষেই কী ঘটে: ক্লায়েন্ট কোনো
key ছাড়াই নিজের token-এর claim পড়ে, আর সার্ভারের refresh endpoint ঠিক করে একটি token-এর বদলে নতুন access token
দেওয়া যাবে কি না - blacklist সহ rotation-ও এর মধ্যে আছে। **Run** চাপুন:

```python
import base64, hashlib, hmac, json

SECRET = b"dev-only-secret"
blacklist = set()                      # jti of every refresh token that was already used

def b64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def sign(text):
    return b64url(hmac.new(SECRET, text.encode(), hashlib.sha256).digest())

def make_token(claims):
    unsigned = b64url(b'{"alg":"HS256","typ":"JWT"}') + "." + b64url(json.dumps(claims).encode())
    return unsigned + "." + sign(unsigned)

def read_claims(token):                # no secret needed - anyone can do this
    body = token.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))

def refresh(token, now):
    unsigned, signature = token.rsplit(".", 1)
    claims = read_claims(token)
    if not hmac.compare_digest(signature, sign(unsigned)) or claims["token_type"] != "refresh":
        return "401 token_not_valid"
    if claims["exp"] <= now or claims["jti"] in blacklist:
        return "401 token_not_valid"
    blacklist.add(claims["jti"])       # rotation: this refresh token is used up
    return "200 new access token for user " + claims["user_id"]

access = make_token({"token_type": "access", "exp": 900, "jti": "a1", "user_id": "7"})
refresh_token = make_token({"token_type": "refresh", "exp": 604800, "jti": "r1", "user_id": "7"})
print(read_claims(access))
print(refresh(access, 100))
print(refresh(refresh_token, 1000))
print(refresh(refresh_token, 1100))
```

এখানে নতুন যা আছে:

* `read_claims` কখনোই `SECRET` ছোঁয় না। decode করতে শুধু base64 লাগে (`"=" * (-len(body) % 4)` অংশটি সেই padding
  ফিরিয়ে আনে যা JWT ফেলে দেয়), তাই প্রথম যে লাইনটি প্রিন্ট হয় তা হলো
  `{'token_type': 'access', 'exp': 900, 'jti': 'a1', 'user_id': '7'}`। একটি মোবাইল অ্যাপ ঠিক এভাবেই role claim পড়ে।
* `token_type` claim দুই ধরনের token-কে আলাদা রাখে। access token-টির signature পুরোপুরি বৈধ, তবু refresh endpoint
  সেটি ফিরিয়ে দেয়: `401 token_not_valid`। Simple JWT উল্টো দিকেও একই যাচাই করে, তাই একটি refresh token-কে
  `Bearer` token হিসেবে ব্যবহার করা যায় না।
* `jti` ("JWT ID") হলো প্রতিটি token-এর আলাদা একটি id। এটিই blacklisting সম্ভব করে: সার্ভার পুরো token-এর বদলে
  ব্যবহৃত refresh token-এর `jti` জমা রাখে।
* প্রথম refresh সফল হয় - `200 new access token for user 7` - এবং `r1`-কে blacklist-এ তুলে দেয়। একই token দিয়ে
  দ্বিতীয় চেষ্টার উত্তর আসে `401 token_not_valid`, যদিও এর signature ও `exp` তখনও ঠিক আছে। এটিই ছোট আকারে
  `ROTATE_REFRESH_TOKENS` + `BLACKLIST_AFTER_ROTATION`।
* blacklist হলো সার্ভারের **state** (Simple JWT-তে একটি ডেটাবেস টেবিল)। এই lookup-এর খরচ দেয় শুধু refresh
  endpoint; access token দিয়ে করা সাধারণ API কলগুলো stateless-ই থাকে।

## সাধারণ ভুলগুলো

* **claim-এ স্পর্শকাতর ডেটা রাখা।** Base64 একটি encoding, encryption নয়।
* **খুব দীর্ঘ মেয়াদের access token** ("30 দিন, যাতে ইউজার লগইন অবস্থায় থাকে")। এ কাজের জন্য refresh token ব্যবহার
  করুন।
* **XSS-এর কথা না ভেবে token `localStorage`-এ রাখা।** ঢুকে পড়া যেকোনো script সেগুলো পড়তে পারে। অনেক SPA refresh
  token রাখে HttpOnly cookie-তে আর access token রাখে memory-তে।
* **আশা করা যে logout করলেই access token মরে যাবে।** logout refresh token-কে blacklist করে; access token `exp`
  পর্যন্ত বেঁচে থাকে। তাই এর মেয়াদ ছোট রাখুন।
* হেডারে **`Bearer`-এর বদলে `Token` বা `JWT` লেখা** - তখন Simple JWT হেডারটি উপেক্ষা করে এবং আপনি 401 পান।
* **production-এ নিজের হাতে লেখা JWT কোড চালানো।** অনুশীলনটি বোঝার জন্য; বাস্তব প্রজেক্টে নিয়মিত রক্ষণাবেক্ষণ করা
  library-টিই ব্যবহার হয়, যা algorithm confusion এবং clock skew (`LEEWAY`)-ও সামলায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি শুধু standard library দিয়ে Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে
মিলিয়ে দেখুন।

1. **একটি header decode করুন।** JWT-এর অংশ `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9`-কে
   `base64.urlsafe_b64decode` দিয়ে decode করে টেক্সট হিসেবে প্রিন্ট করুন। *প্রত্যাশিত:* `{"alg":"HS256","typ":"JWT"}`।
2. **Signature-এর দৈর্ঘ্য।** যেকোনো বার্তার HMAC-SHA256 signature বের করুন, `=` padding ছাড়া base64url-এ encode
   করুন এবং এর দৈর্ঘ্য প্রিন্ট করুন। *প্রত্যাশিত:* `43` - বার্তা যা-ই হোক, SHA-256 digest সবসময় 32 byte।
3. **একটি token-এ কারসাজি করুন।** উপরের উদাহরণে দ্বিতীয় একটি refresh token বানান যার payload-এ লেখা
   `"user_id": "1"`, কিন্তু `refresh_token`-এর **signature**-টিই আবার ব্যবহার করুন, তারপর সেটি `refresh(...)`-এ দিন।
   *প্রত্যাশিত:* `401 token_not_valid`।

3 নম্বর অনুশীলনে যদি `200` প্রিন্ট হয়, তাহলে আপনার কোড signature-কে এমন কিছুর সাথে তুলনা করছে যা আক্রমণকারীর
নিয়ন্ত্রণে - প্রত্যাশিত signature সবসময় সার্ভারেই `header.payload` ও secret থেকে নতুন করে হিসাব করতে হবে।

## ছোট অ্যাসাইনমেন্ট

Campus Events প্রজেক্টে Simple JWT কনফিগার করুন। `curl` বা browsable API ব্যবহার করে: একজোড়া token নিন, হেডার
সহ এবং হেডার ছাড়া `GET /api/registrations/` কল করুন, পাইথনের `base64` মডিউল দিয়ে access token-এর payload decode
করুন, এর মেয়াদ শেষ হওয়া পর্যন্ত অপেক্ষা করুন (টেস্ট করার সময় `ACCESS_TOKEN_LIFETIME` এক মিনিট করে নিন), এটি refresh
করুন, এবং blacklist কীভাবে কাজ করে তা দেখতে পুরোনো refresh token-টি আবার ব্যবহার করার চেষ্টা করুন।

## সারসংক্ষেপ

* JWT হলো `header.payload.signature`; HMAC signature কারসাজি ধরিয়ে দেয়, কিন্তু payload-কে গোপন করে না।
* Simple JWT প্রতিটি কলের জন্য স্বল্পমেয়াদি access token আর একটি endpoint-এর জন্য দীর্ঘমেয়াদি refresh token দেয়।
* `JWTAuthentication`, `SIMPLE_JWT`-এর lifetime, rotation এবং blacklist অ্যাপ কনফিগার করুন।
* token না থাকলে বা ভুল হলে 401; authenticated কিন্তু অনুমতি নেই - এমন ক্ষেত্রে তখনও 403।
* এরপর: **filtering**, যাতে ক্লায়েন্ট ঠিক যে event-গুলো দরকার সেগুলোই চাইতে পারে।
