---
title: "Static ফাইল: CSS, JavaScript ও ছবি"
objectives:
  - app ও প্রজেক্টের static ফাইল এমন জায়গায় রাখা, যেখানে Django-র finder গুলো খোঁজে।
  - "{% load static %} ও {% static %} দিয়ে টেমপ্লেট থেকে static ফাইল লিংক করা।"
  - collectstatic কী করে এবং STATIC_ROOT কেন আছে তা ব্যাখ্যা করা।
  - ManifestStaticFilesStorage ও STORAGES সেটিং দিয়ে cache busting বোঝা।
quiz:
  - question: Campus Events app তার stylesheet কোথায় রাখলে অন্য app-এর একই নামের ফাইলের সাথে সংঘর্ষ হবে না?
    options:
      - "events/static/site.css"
      - "events/static/events/css/site.css"
      - "campus/settings/static/site.css"
      - "staticfiles/events/site.css"
    explanation: টেমপ্লেটের মতোই, সব app-এর static ফোল্ডার মিলে একটিই namespace হয়, তাই বাড়তি events/ ফোল্ডারটি নামগুলোকে অনন্য রাখে। staticfiles/ হলো collectstatic-এর আউটপুট, ওটা হাতে এডিট করা যাবে না।
  - question: python manage.py collectstatic কী করে?
    options:
      - "ছবিগুলোকে একই জায়গায় কম্প্রেস করে"
      - "finder গুলোর পাওয়া সব static ফাইল STATIC_ROOT-এ কপি করে, যাতে ওয়েব সার্ভার এক ফোল্ডার থেকেই সেগুলো দিতে পারে"
      - "নিজে থেকেই ফাইল CDN-এ আপলোড করে"
      - "8000 পোর্টে একটি static ফাইল সার্ভার চালু করে"
    explanation: production-এ CSS আর JS Django-র নিজের দেওয়া উচিত নয়। collectstatic সেগুলোকে nginx, WhiteNoise বা CDN-এর জন্য একটি ডিরেক্টরিতে জড়ো করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: splitext শেষ extension টি আলাদা করে। Manifest storage একইভাবে নাম আর extension-এর মাঝখানে কনটেন্টের hash বসায়।
  - question: site.79c4bf4b954b.css-এর মতো hash যুক্ত ফাইলের নাম কেন কাজে লাগে?
    options:
      - "ফাইলের সাইজ ছোট করে"
      - "ব্রাউজার ফাইলটি এক বছর cache করে রাখতে পারে; কনটেন্ট বদলালে নামও বদলায়, তাই ব্যবহারকারী নতুন ভার্সন পায়"
      - "ব্যবহারকারীর কাছ থেকে CSS লুকিয়ে রাখে"
      - "DEBUG মোডে Django-র এগুলো লাগেই"
    explanation: hash নির্ভর করে কনটেন্টের উপর। কনটেন্ট একই থাকলে URL-ও একই (cache থেকে আসে); নতুন কনটেন্ট মানে নতুন URL (নতুন করে ডাউনলোড)। একেই বলে cache busting।
  - question: এটি কী প্রিন্ট করে?
    explanation: setdefault কোনো path শুধু প্রথমবারই রাখে, তাই একই path-এ প্রজেক্টের ফাইল app-এর ফাইলকে হারিয়ে দেয়, ঠিক যেমন collectstatic-এ আগে পাওয়া উৎস জেতে।
  - question: deploy করা একটি পেজে কোনো CSS নেই। DEBUG হলো False, সার্ভার চলছে, কিন্তু এই deploy-এ collectstatic বাদ পড়েছিল। সঠিক সমাধান কোনটি?
    options:
      - "production-এ DEBUG = True করে দেওয়া"
      - "deploy-এর অংশ হিসেবে collectstatic চালানো এবং WhiteNoise বা nginx দিয়ে STATIC_ROOT দেওয়া"
      - "CSS গুলো MEDIA_ROOT-এ সরিয়ে নেওয়া"
      - "টেমপ্লেটে হাতে /static/... লেখা"
    explanation: DEBUG False থাকলে Django নিজে static ফাইল দেয় না। সেগুলো STATIC_ROOT-এ জড়ো করে ওয়েব সার্ভার বা WhiteNoise দিয়ে দিতে হয়। DEBUG চালু করলে ভেতরের তথ্য ভিজিটরদের কাছে ফাঁস হয়ে যায়।
exercise:
  prompt: >
    ManifestStaticFilesStorage-এর মতো `hashed_name(path, content)` লিখুন: content-এর MD5 hex digest নিন, প্রথম 12টি
    অক্ষর রাখুন, এবং extension-এর আগে বসিয়ে দিন, যেমন `events/css/site.css` হয়ে যাবে
    `events/css/site.<12 hex chars>.css`। আউটপুটে লক্ষ করুন, একই কনটেন্ট একই hash দেয় আর একটু এডিট করলেই নতুন hash আসে।
  hint: 'root, ext = os.path.splitext(path); digest = hashlib.md5(content.encode()).hexdigest()[:12]; return f"{root}.{digest}{ext}"।'
---

## কেন এটা গুরুত্বপূর্ণ

এ পর্যন্ত Campus Events ছিল সাদার উপর কালো সাদামাটা HTML। আসল সাইটে stylesheet, JavaScript, font, icon আর একটা
logo লাগে। এই ফাইলগুলো রিকোয়েস্ট অনুযায়ী বদলায় না - প্রত্যেক ভিজিটর একই `site.css` পায় - তাই এদের বলা হয়
**static ফাইল**। development আর production-এ Django এগুলো একেবারে ভিন্নভাবে সামলায়, আর এই অমিলটা থেকেই আসে সেই
চিরচেনা ঘটনা: "আমার ল্যাপটপে তো চলছিল, সার্ভারে পেজে কোনো CSS নেই"। তিনটি সেটিং আর সেগুলোকে জোড়া দেওয়া একটি
command বুঝে নিলেই এই ঝামেলা এড়ানো যায়।

## সহজ ব্যাখ্যা

Static ফাইল হলো সেই ফাইল, যা আপনার **ডেভেলপাররা** কোডের সাথে দিয়ে দেন। (আপনার **ব্যবহারকারীরা** যা আপলোড করেন -
poster, avatar - সেগুলো *media*, পরের লেসনে আসছে।) তিনটি সেটিং গুরুত্বপূর্ণ:

| সেটিং | মানে | Campus Events-এ মান |
|---|---|---|
| `STATIC_URL` | ব্রাউজারে ব্যবহৃত URL prefix | `"static/"` |
| `STATICFILES_DIRS` | পুরো প্রজেক্টের static ফাইল রাখার বাড়তি ফোল্ডার | `[BASE_DIR / "static"]` |
| `STATIC_ROOT` | যে একটিমাত্র ফোল্ডারে `collectstatic` সবকিছু কপি করে | `BASE_DIR / "staticfiles"` |

Django static ফাইল *খোঁজে* দুই ধরনের জায়গায়: প্রথমে `STATICFILES_DIRS`-এর প্রতিটি ফোল্ডার, তারপর
`INSTALLED_APPS`-এর প্রতিটি app-এর `static/` ফোল্ডার (এই ক্রমেই)। কোনো path-এর জন্য প্রথম যে ফাইলটি পাওয়া যায়,
সেটিই জেতে।

* **Development** (`DEBUG = True`, `django.contrib.staticfiles` ইনস্টল করা): `runserver` সরাসরি ওই ফোল্ডারগুলো থেকেই
  ফাইল দেয়। কোনো কপি লাগে না।
* **Production**: আপনি `python manage.py collectstatic` চালান, যা সবকিছু `STATIC_ROOT`-এ কপি করে, আর একটি দ্রুত
  সার্ভার (nginx, WhiteNoise, কোনো CDN) সেই ফোল্ডারটি পরিবেশন করে।

টেমপ্লেটে কখনো `/static/...` হার্ড-কোড করবেন না; লিখবেন `{% static 'events/css/site.css' %}`, যাতে prefix - আর
production-এ hash যুক্ত ফাইলের নাম - HTML না ছুঁয়েই বদলাতে পারে।

## বাস্তব জীবনের উপমা

ভাবুন ক্যাম্পাসের একটি প্রেস উৎসবের স্মরণিকা ছাপাচ্ছে। খসড়ার সময় প্রতিটি ক্লাব নিজের পাতাগুলো নিজের অফিসেই রাখে,
সম্পাদক ঘুরে ঘুরে পড়ে আসেন (development: Django প্রতিটি app-এ ফাইল খুঁজে নেয়)। ছাপার আগে সব পাতা প্রেসের একটি
বাক্সে জড়ো করা হয় (`collectstatic` দিয়ে `STATIC_ROOT`-এ), কারণ ছাপার মেশিন তো ক্যাম্পাস জুড়ে দৌড়াতে পারে না। দুটি
ক্লাব একই নম্বরের পাতা জমা দিলে শুধু প্রথমটাই বাক্সে যায় - তাই ক্লাবগুলো পাতায় নিজেদের ক্লাবের নাম লিখে দেয়
(`events/` namespace ফোল্ডার)।

## কোড উদাহরণ

প্রজেক্টের গঠন:

```text
campus/
├── manage.py
├── static/                     <- STATICFILES_DIRS: পুরো প্রজেক্টের ফাইল
│   └── img/logo.svg
├── events/
│   └── static/
│       └── events/             <- namespace ফোল্ডার = app-এর নাম
│           ├── css/site.css
│           └── js/app.js
└── staticfiles/                <- STATIC_ROOT: collectstatic বানায়, কখনো এডিট করবেন না, .gitignore-এ রাখুন
```

```python norun
# campus/settings.py
STATIC_URL = "static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"

# Production: hashed names for cache busting (STORAGES replaced STATICFILES_STORAGE, removed in 5.1)
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.ManifestStaticFilesStorage"},
}
```

```html
<!-- templates/base.html -->
{% load static %}
<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="{% static 'events/css/site.css' %}">
</head>
<body>
  <img src="{% static 'img/logo.svg' %}" alt="Campus Events">
  {% block content %}{% endblock %}
  <script src="{% static 'events/js/app.js' %}"></script>
</body>
</html>
```

```bash
python manage.py findstatic events/css/site.css   # which folder would this come from?
python manage.py collectstatic --noinput          # copy everything into STATIC_ROOT
```

`collectstatic` আসলে কী করে, চালানো যায় এমন পাইথন দিয়ে:

```python
STATIC_ROOT = "staticfiles"
STATICFILES_DIRS = [("static", {"img/logo.svg": "<svg/>", "events/css/site.css": "/* project override */"})]
APP_STATIC = [
    ("events", {"events/css/site.css": "/* app version */", "events/js/app.js": "console.log(1);"}),
    ("django.contrib.admin", {"admin/css/base.css": "/* admin */"}),
]

collected = {}
for source, files in STATICFILES_DIRS + APP_STATIC:
    for path, content in files.items():
        if path in collected:
            print(f"Found another file with the destination path '{path}' in {source}. It will be ignored.")
            continue
        collected[path] = (source, content)

print(f"{len(collected)} static files copied to '{STATIC_ROOT}'.")
for path, (source, content) in sorted(collected.items()):
    print(f"  /static/{path}  <- {source}: {content}")
```

## ধাপে ধাপে বিশ্লেষণ

1. উৎসগুলো ক্রম ধরে খোঁজা হয়: আগে `STATICFILES_DIRS`, তারপর `INSTALLED_APPS`-এর ক্রমে app-গুলোর `static/` ফোল্ডার।
   তাই প্রজেক্টের `events/css/site.css` একই path-এর app-এর ফাইলকে হারিয়ে দেয় - কোনো third-party app-এর CSS override
   করার সহজ উপায়, আবার ভুল করে ঘটে গেলে বিভ্রান্তিকর বাগ।
2. ডুপ্লিকেট ফাইল একটি বার্তা দিয়ে বাদ পড়ে (আসল `collectstatic` `--verbosity 2` দিয়ে চালালে একই রকম সতর্কবার্তা
   দেখায়, আর `findstatic` সব প্রার্থী ফাইলের তালিকা দেয়)।
3. জড়ো করা প্রতিটি ফাইল একটি root-এর নিচে যায়, এবং তার URL হলো `STATIC_URL + path`। development-এ `{% static %}`
   শুধু এটুকুই হিসাব করে।
4. `ManifestStaticFilesStorage` থাকলে `collectstatic` `site.79c4bf4b954b.css`-এর মতো কপিও লেখে, সাথে একটি
   `staticfiles.json` manifest যা আসল নামকে hash যুক্ত নামের সাথে মেলায়; `{% static %}` তখন hash যুক্ত URL দেয়।
   exercise-এ আপনি সেই hash যুক্ত নামটাই বানাবেন।
5. কনটেন্ট বদলালেই যেহেতু hash যুক্ত URL বদলে যায়, সার্ভার ব্রাউজারকে অনেক লম্বা সময়ের জন্য static ফাইল cache করতে
   বলতে পারে।
6. production-এ `DEBUG = False` থাকলে `runserver` আর static ফাইল দেয় না। প্রচলিত সহজ সমাধান হলো WhiteNoise প্যাকেজ
   (`SecurityMiddleware`-এর ঠিক পরে বসানো একটি middleware) অথবা nginx দিয়ে `STATIC_ROOT` পরিবেশন।

## আরেকটি উদাহরণ

একজন সহকর্মী stylesheet-এ `url(...)` দিয়ে `events/img/banner.png` যোগ করলেন, কিন্তু ছবিটা আর commit করলেন না।
manifest storage থাকলে ভাঙা পেজ চলে যাওয়ার বদলে deploy-টাই জোরে ব্যর্থ হওয়া উচিত। এই স্ক্রিপ্টটি সেই যাচাইটা অনুকরণ
করে।

```python
import re

STATIC_FILES = {
    "events/css/site.css": "body { background: url('../img/banner.png'); } h1 { background: url('../img/star.svg'); }",
    "events/img/star.svg": "<svg/>",
}

def resolve(css_path, reference):
    parts = css_path.split("/")[:-1]
    for piece in reference.split("/"):
        if piece == "..":
            parts.pop()
        else:
            parts.append(piece)
    return "/".join(parts)

missing = []
for path, content in STATIC_FILES.items():
    if not path.endswith(".css"):
        continue
    for reference in re.findall(r"url\('([^']+)'\)", content):
        target = resolve(path, reference)
        status = "ok" if target in STATIC_FILES else "MISSING"
        print(f"{reference} -> {target}: {status}")
        if status == "MISSING":
            missing.append(target)

print("collectstatic fails" if missing else "collectstatic succeeds")
```

এখানে নতুন যা আছে:

* CSS-এর ভেতরের রেফারেন্সগুলো CSS ফাইলের ফোল্ডারের সাপেক্ষে হিসাব হয়, তাই ফাইল খোঁজার আগে `..` মিটিয়ে নিতে হয়।
* Manifest storage ওই `url(...)` রেফারেন্সগুলোকে hash যুক্ত নামে বদলে লেখে, তাই প্রতিটি লক্ষ্য ফাইল থাকতেই হবে।
* ব্যবহারকারীর চোখে ভাঙা পেজ পড়ার চেয়ে deploy-এর সময় build ব্যর্থ হওয়া অনেক সস্তা।
* আউটপুট হলো `../img/banner.png -> events/img/banner.png: MISSING`, তারপর
  `../img/star.svg -> events/img/star.svg: ok`, তারপর `collectstatic fails`।

## সাধারণ ভুলগুলো

* **`STATIC_ROOT` ছাড়া collectstatic চালানো।** এটি থেমে যায় এই বার্তা দিয়ে: *ImproperlyConfigured: You're using the
  staticfiles app without having set the STATIC_ROOT setting to a filesystem path.*
* **`{% load static %}` লিখতে ভুলে যাওয়া।** যে টেমপ্লেটই `{% static %}` ব্যবহার করে, তাকেই এটি load করতে হবে, child
  টেমপ্লেটকেও - `base.html` থেকে এটি inherit হয় না। error হয় *Invalid block tag ... 'static'*।
* **`STATIC_ROOT`-কে `STATICFILES_DIRS`-এর ভেতরে রাখা।** Django আপত্তি জানায় (*The STATICFILES_DIRS setting should not
  contain the STATIC_ROOT setting*), কারণ তাহলে collect করার সময় ফাইলগুলো নিজেরই একটি উৎসে কপি হতো।
* **manifest storage-এ ফাইল না থাকা।** CSS যদি এমন ছবির কথা বলে যা নেই, `collectstatic` ব্যর্থ হয়, আর
  `DEBUG = False` থাকলে `{% static %}` *Missing staticfiles manifest entry* তোলে। প্রতিটি deploy-এর অংশ হিসেবে
  `collectstatic` চালান।
* **`staticfiles/` git-এ commit করা।** এটি build-এর আউটপুট; `.gitignore`-এ যোগ করুন।

## নিজে চেষ্টা করুন

ছোট একটি স্ক্রিপ্ট বা আপনার নিজের Campus Events প্রজেক্ট দিয়ে এই তিনটি অনুশীলন করুন।

1. উপরের আরেকটি উদাহরণের `STATIC_FILES` dictionary-তে `events/img/banner.png` যোগ করে আবার চালান।
   *প্রত্যাশিত:* দুটি রেফারেন্সই `ok` এবং শেষ লাইন `collectstatic succeeds`।
2. চালানো যায় এমন `collectstatic` কোডে `events` app-কে একটি `img/logo.svg` ফাইল দিন।
   *প্রত্যাশিত:* আরও একটি "Found another file" বার্তা, আর `img/logo.svg` তখনও `static` থেকেই নেওয়া হবে।
3. আপনার প্রজেক্টে `python manage.py findstatic --verbosity 2 admin/css/base.css` চালান।
   *প্রত্যাশিত:* ইনস্টল করা `django.contrib.admin` প্যাকেজের ভেতরের ফাইলটির path এবং যেসব ফোল্ডারে খোঁজা হয়েছে সেগুলো
   প্রিন্ট হবে।

চালানোর আগে প্রতিটির ফল অনুমান করুন; ভুল অনুমানই বলে দেবে কোন নিয়মটা আবার পড়া দরকার।

## ছোট অ্যাসাইনমেন্ট

কয়েকটি rule দিয়ে `events/static/events/css/site.css` বানান, `base.html` থেকে লিংক করুন এবং `runserver` দিয়ে নিশ্চিত
হোন যে এটি লোড হচ্ছে। `findstatic` দিয়ে দেখুন ফাইলটি কোথা থেকে আসছে। তারপর `STATIC_ROOT` সেট করে `collectstatic`
চালান এবং `staticfiles/`-এর ভেতরে তাকান - সেখানে admin-এর CSS-ও পাবেন। শেষে `ManifestStaticFilesStorage` চালু করে
আবার collect করুন, সাময়িকভাবে `DEBUG = False` করুন (সাথে `ALLOWED_HOSTS = ["localhost", "127.0.0.1"]`) এবং পেজের
source দেখুন: `{% static %}` এখন কোন URL দিচ্ছে?

## সারসংক্ষেপ

* Static ফাইল দেন ডেভেলপাররা; media ফাইল আপলোড করেন ব্যবহারকারীরা।
* app-এর ফাইল রাখুন `<app>/static/<app>/...`-এ, আর প্রজেক্টের ফাইল `STATICFILES_DIRS`-এর কোনো ফোল্ডারে।
* লিংক করুন `{% load static %}` আর `{% static 'path' %}` দিয়ে, হার্ড-কোড করা URL দিয়ে নয়।
* production-এর জন্য `collectstatic` সবকিছু `STATIC_ROOT`-এ কপি করে; manifest storage কনটেন্টের hash যোগ করে।
* এরপর: media upload - ব্যবহারকারীরা যে ফাইল পাঠায়, যেমন ইভেন্টের poster।
