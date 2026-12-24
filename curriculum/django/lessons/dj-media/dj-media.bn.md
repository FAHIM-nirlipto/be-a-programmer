---
title: "Media আপলোড: ইভেন্টের Poster"
objectives:
  - media ফাইল (ব্যবহারকারীর আপলোড করা) আর static ফাইলের (ডেভেলপারের দেওয়া) পার্থক্য বোঝা।
  - MEDIA_ROOT ও MEDIA_URL কনফিগার করা এবং development-এ আপলোড করা ফাইল পরিবেশন করা।
  - upload_to সহ একটি ImageField যোগ করা এবং form view-তে request.FILES সামলানো।
  - extension ও সাইজ দিয়ে আপলোড যাচাই করা, আর ব্যবহারকারীর ফাইলকে কেন বিশ্বাস করা যায় না তা জানা।
quiz:
  - question: একটি HTML form poster আপলোড করছে, কিন্তু request.FILES সবসময় খালি। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "MEDIA_URL ভুল"
      - "<form> ট্যাগে enctype=\"multipart/form-data\" নেই"
      - "Pillow ইনস্টল করা নেই"
      - "view GET-এর বদলে POST ব্যবহার করছে"
    explanation: multipart encoding ছাড়া ব্রাউজার শুধু ফাইলের নামটা টেক্সট হিসেবে পাঠায়, ফাইলের কনটেন্ট কখনোই নয়।
  - question: MEDIA_ROOT আর MEDIA_URL-এর পার্থক্য কী?
    options:
      - "দুটো একই জিনিস"
      - "MEDIA_ROOT হলো ডিস্কের সেই ফোল্ডার যেখানে ফাইল সেভ হয়; MEDIA_URL হলো সেই URL prefix যা দিয়ে ব্রাউজার ফাইলগুলো আনে"
      - "MEDIA_ROOT ছবির জন্য আর MEDIA_URL ভিডিওর জন্য"
      - "MEDIA_URL হলো যেখানে collectstatic ফাইল কপি করে"
    explanation: ডেটাবেসে থাকে শুধু আপেক্ষিক নাম (posters/2026/11/ai.png); .path সেটিকে MEDIA_ROOT-এর সাথে আর .url সেটিকে MEDIA_URL-এর সাথে জোড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: upload_to স্ট্রিং strftime-এর ভেতর দিয়ে যায়, তাই %Y আর %m হয়ে যায় আপলোডের বছর ও শূন্য দিয়ে পূরণ করা মাস।
  - question: এটি কী প্রিন্ট করে?
    explanation: Django-র get_valid_filename ঠিক এটাই করে - space হয়ে যায় underscore, আর অক্ষর, সংখ্যা, -, _ ও . ছাড়া বাকি সব মুছে যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু শেষ dot-এর পরের অংশটাই extension, আর lower() তুলনাটিকে case-insensitive করে। pdf অনুমোদিত সেটে নেই।
  - question: একজন আয়োজক ইভেন্টের poster বদলে নতুন একটি দিলেন। ডিফল্টভাবে পুরোনো ফাইলটির কী হয়?
    options:
      - "Django সাথে সাথে মুছে ফেলে"
      - "আপনার নিজের কোড বা cleanup job না সরানো পর্যন্ত সেটি storage-এ থেকে যায়"
      - "সেটি STATIC_ROOT-এ সরে যায়"
      - "নতুন ফাইলের নাম আলাদা হলেও সেটি overwrite হয়ে যায়"
    explanation: FileField বদলালে বা row মুছলে Django পুরোনো ফাইল মোছে না। পরিষ্কার করতে হয় ভেবেচিন্তে, যাতে অন্য কোনো row ব্যবহার করছে এমন ফাইল হারিয়ে না যায়।
exercise:
  prompt: >
    `validate_upload(name, size)` লিখুন। আগে extension যাচাই করুন: শেষ dot-এর পরের অংশটাই extension, ALLOWED-এর সাথে
    case-insensitive ভাবে তুলনা করতে হবে; dot ছাড়া নামের extension হলো ""। অনুমোদিত না হলে রিটার্ন করুন
    `rejected: extension '<ext>' not allowed`। তারপর size যদি MAX_BYTES-এর বেশি হয়, রিটার্ন করুন
    `rejected: file too large (<size in MB with one decimal> MB > 2 MB)`। নয়তো `ok` রিটার্ন করুন।
  hint: 'ext = name.rsplit(".", 1)[1].lower() if "." in name else ""। সাইজ ফরম্যাট করুন f"{size / 1024 / 1024:.1f}" দিয়ে।'
---

## কেন এটা গুরুত্বপূর্ণ

আয়োজকেরা প্রতিটি Campus Events পেজে একটি poster চান। `site.css`-এর মতো poster ডেভেলপার লেখেন না:
**সাইট চলা অবস্থায় ব্যবহারকারীরা এগুলো আপলোড করেন**। Django এদের বলে **media ফাইল**। এরা নতুন কিছু প্রশ্ন নিয়ে আসে:
ফাইলগুলো কোথায় রাখা হবে, ব্রাউজার কীভাবে আনবে, দুজন `poster.png` আপলোড করলে কী হবে, আর কেউ 2 GB-র ভিডিও বা ছবির
ছদ্মবেশে কোনো স্ক্রিপ্ট আপলোড করলে কীভাবে ঠেকাবেন? যেকোনো ওয়েবসাইটে আক্রমণের জন্য সবচেয়ে বেশি অপব্যবহার হওয়া
পথগুলোর একটি হলো আপলোড, তাই এটি সাবধানে সামলানো পেশাদার ডেভেলপারের জন্য বাধ্যতামূলক।

## সহজ ব্যাখ্যা

* **Static ফাইল**: আপনার কোডের অংশ, deploy-এর সময় জড়ো করা হয় (আগের লেসন)।
* **Media ফাইল**: run time-এ ব্যবহারকারীরা তৈরি করেন, কোনো একটি **storage** backend-এ রাখা হয় - ডিফল্টে লোকাল ডিস্ক,
  production-এ প্রায়ই S3-compatible object storage।

দুটি সেটিং:

| সেটিং | মানে | Campus Events-এ মান |
|---|---|---|
| `MEDIA_ROOT` | ডিস্কের যে ফোল্ডারে আপলোড সেভ হয় | `BASE_DIR / "media"` |
| `MEDIA_URL` | সেই ফাইলগুলোর URL prefix | `"media/"` |

`FileField` বা `ImageField` ডেটাবেসে রাখে শুধু একটি **আপেক্ষিক ফাইলের নাম**, যেমন
`posters/2026/11/ai_meetup.png`। আসল ফাইলটা থাকে storage-এ। `event.poster.url` দেয়
`/media/posters/2026/11/ai_meetup.png`; `event.poster.path` দেয় ডিস্কের পুরো path।

`upload_to` ঠিক করে কোন ফোল্ডারে যাবে। এটি স্ট্রিং হতে পারে - `"posters/%Y/%m/"` `strftime`-এর ভেতর দিয়ে যায় - অথবা
একটি ফাংশন `upload_to(instance, filename)` যা পুরো আপেক্ষিক path রিটার্ন করে। `ImageField` বাড়তি যাচাই করে যে ফাইলটি
আসলেই ছবি কি না, আর এর জন্য **Pillow** প্যাকেজ লাগে (`python -m pip install Pillow`)।

## বাস্তব জীবনের উপমা

ক্যাম্পাসের নোটিশ বোর্ড একটি ভালো উদাহরণ। বোর্ডের ফ্রেম আর ছাপানো শিরোনাম বিশ্ববিদ্যালয় লাগিয়েছে (static)। টার্ম
চলাকালে ছাত্ররা তাতে leaflet সাঁটে (media)। কেয়ারটেকার প্রতিটি leaflet বছর ও মাস অনুযায়ী চিহ্নিত ড্রয়ারে রাখেন
(`upload_to`), ড্রয়ারের ঠিকানা একটি index card-এ লেখেন (ডেটাবেসের কলাম), আর বোর্ডের চেয়ে বড় বা আদৌ leaflet নয় এমন
কিছু ফিরিয়ে দেন (validation)। দুজন ছাত্র "party" নামের leaflet আনলে তিনি একটিতে আলাদা চিহ্ন দেন, যাতে কোনোটি
অন্যটিকে সরিয়ে না দেয়।

## কোড উদাহরণ

```python norun
# campus/settings.py
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# campus/urls.py - development only: let runserver serve uploaded files
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # ... admin/, events/, accounts/ ...
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

```python norun
# events/models.py
from django.core.validators import FileExtensionValidator

class Event(models.Model):
    # ... existing fields ...
    poster = models.ImageField(
        upload_to="posters/%Y/%m/",
        blank=True,
        validators=[FileExtensionValidator(["jpg", "jpeg", "png", "webp"])],
    )

# events/forms.py
class EventForm(forms.ModelForm):
    class Meta:
        model = Event
        fields = ["title", "slug", "description", "venue", "starts_at", "capacity", "poster"]

    def clean_poster(self):
        poster = self.cleaned_data.get("poster")
        if poster and poster.size > 2 * 1024 * 1024:
            raise forms.ValidationError("The poster must be 2 MB or smaller.")
        return poster

# events/views.py
@login_required
def event_create(request):
    form = EventForm(request.POST or None, request.FILES or None)
    if request.method == "POST" and form.is_valid():
        event = form.save(commit=False)
        event.organizer = request.user
        event.save()
        return redirect("events:detail", slug=event.slug)
    return render(request, "events/event_form.html", {"form": form})
```

```html
<!-- events/templates/events/event_form.html -->
<form method="post" enctype="multipart/form-data">
  {% csrf_token %}
  {{ form.as_p }}
  <button type="submit">Save</button>
</form>

<!-- event_detail.html -->
{% if event.poster %}<img src="{{ event.poster.url }}" alt="Poster for {{ event.title }}">{% endif %}
```

field যোগ করার পর `python manage.py makemigrations events` আর `python manage.py migrate` চালান।

সেভ করা নামটি কীভাবে তৈরি হয় - চালিয়ে দেখা যায়:

```python
import re
from datetime import datetime

def get_valid_filename(name):
    name = str(name).strip().replace(" ", "_")
    return re.sub(r"(?u)[^-\w.]", "", name)

def build_upload_path(upload_to, filename, now, existing):
    folder = now.strftime(upload_to)
    path = folder + get_valid_filename(filename)
    counter = 1
    while path in existing:                       # Django appends a random suffix instead
        stem, dot, ext = path.rpartition(".")
        path = f"{stem.split('__')[0]}__{counter}.{ext}"
        counter += 1
    existing.add(path)
    return path

stored = set()
now = datetime(2026, 11, 19, 10, 30)
for name in ["AI Meetup poster.png", "AI Meetup poster.png", "../../etc/passwd.png", "café night!.jpg"]:
    print(build_upload_path("posters/%Y/%m/", name, now, stored))
print("MEDIA_URL + name =", "/media/" + sorted(stored)[0])
```

## ধাপে ধাপে বিশ্লেষণ

1. `strftime("posters/%Y/%m/")` `upload_to` স্ট্রিংকে `posters/2026/11/`-এ বদলায়, তাই একটি ফোল্ডারে কখনো লাখ লাখ ফাইল
   জমে না।
2. `get_valid_filename` space-কে underscore করে এবং অক্ষর, সংখ্যা, `-`, `_` আর `.` ছাড়া সব ছেঁটে ফেলে। লক্ষ করুন,
   `\w` Unicode বোঝে, তাই `café` টিকে যায় কিন্তু `!` বাদ পড়ে।
3. path-traversal-এর চেষ্টা `../../etc/passwd.png` তার slash গুলো হারিয়ে একটি নিরীহ ফাইলের নাম হয়ে যায়। Django আরও
   এক ধাপ এগোয়: আপলোড করা ফাইলের শুধু base name ব্যবহার করে, আর তার storage `MEDIA_ROOT`-এর বাইরের path প্রত্যাখ্যান
   করে।
4. একই নামের দ্বিতীয় আপলোডটি ভিন্ন নাম পায়। Django-র `FileSystemStorage` প্রথম ফাইলটি রেখে দেয় এবং নতুনটির সাথে
   একটি underscore ও সাতটি random অক্ষর যোগ করে, যেমন `AI_Meetup_poster_x8Kd2Qa.png`।
5. view-তে আপলোড করা ফাইল আসে `request.FILES`-এ, `request.POST`-এ নয়, তাই form দুটোই পায়। `request.FILES or None`
   GET রিকোয়েস্টে form-টিকে unbound রাখে।
6. কিছু সেভ হওয়ার আগেই `clean_poster` আর `FileExtensionValidator` খারাপ ফাইল বাতিল করে। exercise-এ আপনি একই যাচাই
   সাধারণ পাইথনে লিখবেন।

## আরেকটি উদাহরণ

Campus Events আয়োজকদের PDF সময়সূচিও যোগ করতে দেয়। `schedule.pdf` নামের একটি ফাইল আসলে যেকোনো কিছু হতে পারে, তাই
extension আর সাইজের পাশাপাশি আমরা ফাইলের প্রথম কয়েকটি byte যাচাই করি, যাকে বলে **magic number**।

```python
MAX_BYTES = 1024 * 1024
SIGNATURES = {"pdf": b"%PDF-", "png": b"\x89PNG"}

def check_attachment(name, content):
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in SIGNATURES:
        return "rejected: type"
    if len(content) > MAX_BYTES:
        return "rejected: size"
    if not content.startswith(SIGNATURES[ext]):
        return "rejected: content does not match extension"
    return "ok"

uploads = [
    ("schedule.pdf", b"%PDF-1.7 ..."),
    ("schedule.pdf", b"<script>alert(1)</script>"),
    ("notes.txt", b"hello"),
    ("big.pdf", b"%PDF-" + b"0" * MAX_BYTES),
]
for name, content in uploads:
    print(f"{name}: {check_attachment(name, content)}")
```

এখানে নতুন যা আছে:

* যাচাইটা ফাইলের কনটেন্ট দেখে, যা শুধু নাম বদলে ফাঁকি দেওয়া যায় না।
* ক্রমটা সস্তা কাজ আগে: extension, তারপর সাইজ, তারপর কনটেন্ট।
* signature মিললেই ফাইল নিরাপদ প্রমাণ হয় না। এটি আরেকটি স্তর মাত্র, একমাত্র স্তর নয়।
* আউটপুট হলো `schedule.pdf: ok`, তারপর `schedule.pdf: rejected: content does not match extension`, তারপর
  `notes.txt: rejected: type`, তারপর `big.pdf: rejected: size`।

## সাধারণ ভুলগুলো

* **`enctype="multipart/form-data"` না দেওয়া।** form এমনভাবে validate হয় যেন কোনো ফাইল বাছাই করাই হয়নি।
* **form-এ শুধু `request.POST` দেওয়া।** `EventForm(request.POST)` ফাইলটি কখনো দেখতে পায় না; `request.FILES`-ও দিন।
* **production-এ `static()` দিয়ে media পরিবেশন করা।** ওই helper শুধু `DEBUG = True` হলে কাজ করে। production-এ
  `MEDIA_ROOT` nginx বা object storage দিয়ে দিন, সম্ভব হলে আলাদা domain থেকে।
* **ফাইলের নাম বা content type বিশ্বাস করা।** দুটোই ক্লায়েন্ট নিজে ঠিক করে। extension ও সাইজ যাচাই করুন,
  `ImageField`-কে ছবি পরীক্ষা করতে দিন, আর আপলোড করা ফাইল কখনো execute বা include করবেন না।
* **row মুছলে ফাইলও মুছে যাবে ভাবা।** `Event` মুছলে বা তার poster বদলালে পুরোনো ফাইলটি ডিস্কে থেকেই যায়। ভেবেচিন্তে
  পরিষ্কার করুন (নিয়মিত একটি job অথবা স্পষ্টভাবে `poster.delete(save=False)`)।
* **ফাইল না থাকা অবস্থায় `{{ event.poster.url }}` ব্যবহার করা** - এতে *The 'poster' attribute has no file
  associated with it* ওঠে। `{% if event.poster %}` দিয়ে মুড়ে নিন।

## নিজে চেষ্টা করুন

এই লেসনের ফাংশনগুলো একটি সাধারণ পাইথন ফাইলে নিয়ে কাজ করুন।

1. `get_valid_filename("  my  CV (v2).pdf ")` কল করুন।
   *প্রত্যাশিত:* `my__CV_v2.pdf` (দুটি underscore, কারণ space ছিল দুটি)।
2. `SIGNATURES`-এ `"jpg": b"\xff\xd8\xff"` যোগ করে `("a.JPG", b"\xff\xd8\xff\xe0")` যাচাই করুন।
   *প্রত্যাশিত:* `a.JPG: ok`।
3. `poster_path(slug, filename)` লিখুন যা `posters/<slug>/<cleaned filename>` রিটার্ন করে, আর
   `("ai-meetup", "final poster.png")` দিয়ে কল করুন।
   *প্রত্যাশিত:* `posters/ai-meetup/final_poster.png`।

আক্রমণকারী করার আগে আপনি নিজেই অদ্ভুত সব নাম দিয়ে আপনার validator ভাঙার চেষ্টা করুন।

## ছোট অ্যাসাইনমেন্ট

Pillow ইনস্টল করুন, `upload_to="posters/%Y/%m/"` সহ `poster` field যোগ করুন, migrate করুন, এবং আপনার create form দিয়ে
একই নামের দুটি poster আপলোড করুন। `media/posters/`-এর ভেতরে দেখুন Django দ্বিতীয়টির নাম কীভাবে বদলেছে। তারপর স্ট্রিংটির
বদলে `poster_path(instance, filename)` নামে একটি ফাংশন দিন যা ফাইল রাখে `posters/<event slug>/<cleaned filename>`-এ,
আর `clean_poster`-এ 2 MB-র যাচাই যোগ করুন। একটি `.txt` ফাইলের নাম `.png` করে আপলোড করে দেখুন `ImageField` কী error দেয়।

## সারসংক্ষেপ

* Media ফাইল আপলোড করেন ব্যবহারকারীরা; static ফাইল আসে কোডের সাথে।
* `MEDIA_ROOT` হলো ডিস্কের ফোল্ডার, `MEDIA_URL` ব্রাউজারের prefix; ডেটাবেসে থাকে শুধু আপেক্ষিক নাম।
* `upload_to` (strftime কোডসহ স্ট্রিং বা ফাংশন) ফোল্ডার ঠিক করে; storage নাম পরিষ্কার করে ও ডুপ্লিকেট এড়ায়।
* form-এ `enctype="multipart/form-data"` আর `request.FILES` লাগে; extension ও সাইজ যাচাই করুন।
* এরপর: Django admin - ইভেন্ট, venue ও registration-এর জন্য তৈরি back office।
