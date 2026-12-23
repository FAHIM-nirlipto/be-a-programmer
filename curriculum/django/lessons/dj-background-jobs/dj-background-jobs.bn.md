---
title: "Background Jobs: ধীর কাজকে রিকোয়েস্টের বাইরে সরানো"
objectives:
  - ধীর বা অনির্ভরযোগ্য কাজ (e-mail, PDF, import, webhook) কেন রিকোয়েস্টের ভেতরে চালানো উচিত নয় তা ব্যাখ্যা করা।
  - producer, broker/queue ও worker মডেল এবং এটি যে নিশ্চয়তা দেয় (at-least-once delivery) তা বর্ণনা করা।
  - এমন job ডিজাইন করা যা idempotent, অবজেক্টের বদলে id নেয় এবং exponential backoff সহ retry করে।
  - বিকল্পগুলোর তুলনা করা - Django 6.0-এর tasks framework, Celery, RQ, django-q2 - এবং কোনটি কখন ব্যবহার করবেন তা জানা।
quiz:
  - question: একটি job কেন Registration অবজেক্টের বদলে registration_id নেবে?
    options:
      - "ফাংশনে অবজেক্ট পাঠানো যায় না"
      - "job টি পরে অন্য একটি process-এ চলে; এটিকে serialise (JSON) করতে হয় এবং ডেটাবেস থেকে নতুন করে টাটকা ডেটা পড়ে নেওয়া উচিত"
      - "অবজেক্টের চেয়ে id বেশি নিরাপদ"
      - "worker মডেল import করতে পারে না"
    explanation: আর্গুমেন্টগুলো serialise হয়ে queue-তে যায়। একটি model instance পুরোনো (stale) হয়ে যেত (অথবা serialise-ই করা যেত না); id থাকলে worker বর্তমান row টি লোড করে নিতে পারে।
  - question: 2 সেকেন্ড base সহ exponential backoff প্রতিটি ব্যর্থতার পরে delay দ্বিগুণ করে। এটি কী প্রিন্ট করে?
    explanation: প্রতিটি retry আগেরটির দ্বিগুণ সময় অপেক্ষা করে, ফলে সমস্যায় পড়া সার্ভিসটি সামলে ওঠার সময় পায়।
  - question: বেশিরভাগ queue একটি message অন্তত একবার (at least once) পৌঁছে দেয়। এর জন্য আপনার job-কে কেমন হতে হবে?
    options:
      - "কিছুই লাগবে না"
      - "এটিকে idempotent হতে হবে - দুবার চালালে যে ফল হয়, একবার চালালেও ঠিক সেই ফলই হতে হবে"
      - "এটিকে এক সেকেন্ডের কম সময়ে শেষ হতে হবে"
      - "এটি ডেটাবেস ব্যবহার করতে পারবে না"
    explanation: worker কাজটি শেষ করার পর কিন্তু acknowledge করার আগেই crash করতে পারে, তখন job টি আবার চলে। idempotent job হলে তাতে কোনো ক্ষতি হয় না।
  - question: production-এ Django view-এর ভেতরে threading.Thread চালু করা background job-এর সমাধান হিসেবে কেন দুর্বল?
    options:
      - "পাইথনে thread ব্যবহার করা নিষেধ"
      - "worker process restart হলে বা kill হলে কাজটি হারিয়ে যায়, কোনো retry নেই, কোনো monitoring নেই এবং এটি রিকোয়েস্ট হ্যান্ডলিংয়ের সাথে রিসোর্স নিয়ে প্রতিযোগিতা করে"
      - "thread e-mail পাঠাতে পারে না"
      - "Celery ঠিক এটাই করে"
    explanation: একটি সত্যিকারের queue job গুলোকে web process-এর বাইরে সংরক্ষণ করে এবং সাথে retry, visibility ও আলাদাভাবে scale করার সুবিধা দেয়।
  - question: 10 জন শিক্ষার্থীর রাতের reminder-কে এমন job-এ ভাগ (fan out) করা হলো যার প্রতিটিতে সর্বোচ্চ 4 জন শিক্ষার্থী থাকে। এটি কী প্রিন্ট করে?
    explanation: slice গুলো শুরু হয় index 0, 4 ও 8 থেকে, ফলে পাওয়া যায় [1..4], [5..8] এবং ছোট শেষ অংশ [9, 10]। ছোট job একটি একটি করে retry করা যায়; শেষ অংশটি ব্যর্থ হলে প্রথম আটজন শিক্ষার্থীর কাছে আবার e-mail যায় না।
  - question: "একটি view transaction.atomic() এর ভেতরে, on_commit ছাড়াই send_confirmation(registration_id) enqueue করে। production-এ job টি মাঝে মাঝে Registration.DoesNotExist দিয়ে ব্যর্থ হয়, অথচ পরে দেখলে row টি ঠিকই আছে। কেন?"
    options:
      - "job অপেক্ষায় থাকার সময় broker id টি বদলে দিয়েছে"
      - "web process transaction commit করার আগেই worker job টি তুলে নিয়েছে, তাই নতুন row টি তখনও তার কাছে দৃশ্যমান ছিল না"
      - "worker শুধু এক সেকেন্ডের বেশি পুরোনো row পড়তে পারে"
      - "registration টি মুছে আবার তৈরি করা হয়েছিল"
    explanation: enqueue করা খুব দ্রুত হয়, আর worker হলো নিজস্ব ডেটাবেস connection সহ আলাদা একটি process; commit না হওয়া row সে দেখতে পায় না। transaction.on_commit কেবল COMMIT-এর পরেই enqueue করে, তাই job চলার সময় row টি সবসময় থাকে।
exercise:
  prompt: >
    নিচের queue টি registration 7 এর job দুবার পৌঁছে দেয় (worker crash-এর পরে at-least-once delivery), ফলে শিক্ষার্থী
    দুটি confirmation e-mail পান। `send_confirmation` কে idempotent করুন: কোন কোন registration id আগেই confirm হয়ে
    গেছে তা `sent` এ মনে রাখুন এবং duplicate এলে `skip 7 (already sent)` বার্তা দিয়ে বাদ দিন।
  hint: শুরুতেই "if registration_id in sent" যাচাই করুন; না থাকলে e-mail পাঠান এবং id টি sent এ যোগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

একজন শিক্ষার্থী কোনো ইভেন্টে register করলে Campus Events API এখন confirmation e-mail টি রিকোয়েস্টের ভেতরেই পাঠায়।
SMTP সার্ভার ভালো দিনে 1.5 সেকেন্ড সময় নেয়; খারাপ দিনে 30 সেকেন্ড পরে timeout হয় এবং শিক্ষার্থী একটি error দেখেন -
যদিও registration টি ঠিকই save হয়েছে। Organiser রা আবার চান "সব attendee-কে PDF হিসেবে export করো" (20 সেকেন্ড) এবং
5,000 শিক্ষার্থীর কাছে প্রতি রাতে একটি reminder। এর কোনোটিরই জায়গা request/response cycle-এর ভেতরে নয়।

একটি **background job** সিস্টেম থাকলে রিকোয়েস্ট শুধু বলে "এই কাজটা একটু পরে করে দিয়ো" এবং কয়েক মিলিসেকেন্ডেই ফিরে
আসে, আর আলাদা একটি **worker** process ধীর কাজটি retry সহ করে ফেলে। একটু বড় যেকোনো Django অ্যাপ্লিকেশনেই এমন একটি
সিস্টেম থাকে।

## সহজ ব্যাখ্যা

তিনটি ভূমিকা:

* **Producer** - আপনার view বা service। এটি একটি job *enqueue* করে: একটি ফাংশনের নাম এবং JSON-এ serialise করা যায়
  এমন আর্গুমেন্ট।
* **Broker / queue** - অপেক্ষমাণ job গুলোকে web process-এর বাইরে জমা রাখে (Redis, RabbitMQ, অথবা একটি ডেটাবেস
  টেবিল)।
* **Worker** - দীর্ঘ সময় ধরে চলা আলাদা একটি process, যা queue থেকে job নিয়ে সেগুলো চালায়।

যে নিয়মগুলো background job-কে নির্ভরযোগ্য করে:

1. **অবজেক্ট নয়, id পাঠান।** `send_confirmation(registration_id=42)`; worker নিজেই টাটকা ডেটা লোড করে নেয়।
2. **commit-এর পরে enqueue করুন।** `transaction.on_commit` ব্যবহার করুন, যাতে worker কখনো এমন row না খোঁজে যা এখনো
   commit হয়নি।
3. **Idempotent হোন।** Queue *অন্তত একবার* পৌঁছে দেয়; একটি job দুবারও চলতে পারে।
4. **Backoff সহ retry করুন।** সাময়িক ব্যর্থতা (timeout, 503) 2, 4, 8... সেকেন্ড পরে আবার চেষ্টা করা হয়; স্থায়ী
   ব্যর্থতা যায় একটি **dead-letter** লিস্টে, যাতে একজন মানুষ সেটি দেখে নিতে পারেন।
5. **Job ছোট রাখুন।** 5,000 e-mail-এর জন্য একটি job-এর চেয়ে প্রতি e-mail-এ একটি job retry করা অনেক সহজ।

Django ecosystem-এর বিকল্পগুলো:

| টুল | Broker | মন্তব্য |
|---|---|---|
| Django 6.0 tasks framework (`django.tasks`) | pluggable | standard `@task` API; built-in backend গুলো সাথে সাথে চালায় অথবা ফেলে দেয় - সত্যিকারের worker পেতে third-party backend লাগে |
| Celery | Redis / RabbitMQ | সবচেয়ে বেশি ব্যবহৃত, retry, schedule (beat), routing - পরের মডিউল |
| RQ (django-rq) | Redis | সহজ, Pythonic |
| django-q2 | database / Redis | admin integration, schedule |

## বাস্তব জীবনের উপমা

রেস্তোরাঁয় খাবার রান্না হওয়ার সময়টুকু গ্রাহককে কাউন্টারে দাঁড় করিয়ে রাখা হয় না। ওয়েটার একটি অর্ডার টিকিট লেখেন
(enqueue), সেটি রেলে আটকে দেন (queue) এবং সাথে সাথে পরের টেবিলে চলে যান (দ্রুত রেসপন্স)। রাঁধুনিরা (worker) রেল
থেকে টিকিট তুলে নেন। কোনো পদ নষ্ট হলে রাঁধুনি একটু পরে সেটি আবার বানান (retry)। ভুল করে একই টিকিট দুবার আটকানো হলে
ভালো রান্নাঘর খেয়াল করে যে ওই টেবিলে স্যুপ আগেই চলে গেছে (idempotency)। আর ওভেনই যদি নষ্ট থাকে, টিকিটটি অনন্তকাল
retry না করে ম্যানেজারের কাছে পাঠানো হয় (dead-letter queue)।

## ছবিতে ব্যাখ্যা

```text
  POST /api/registrations/            broker (Redis)             worker process
  -----------------------            ---------------            -------------------------
  save registration
  on_commit -> enqueue  ---------->  [send_confirmation(42)] --> load Registration 42
  return 201 (40 ms)                 [build_pdf(7)]             send e-mail
                                                                 failure? -> retry in 2s, 4s, 8s
                                                                 still failing -> dead letter
```

## কোড উদাহরণ

Django 6.0-এর tasks framework দিয়ে (Django 5.2 LTS প্রজেক্টে এর বদলে Celery বা django-q2 ব্যবহার হয় - ধারণা একই):

```python norun
# config/settings.py  (Django 6.0+)
TASKS = {
    "default": {
        # runs tasks immediately in-process: good for development and tests.
        # In production configure a backend that provides real workers.
        "BACKEND": "django.tasks.backends.immediate.ImmediateBackend",
    }
}
```

```python norun
# events/tasks.py
from django.core.mail import send_mail
from django.tasks import task
from django.utils.timezone import now as timezone_now

from .models import Registration


@task
def send_confirmation(registration_id):
    registration = Registration.objects.select_related("event", "student").get(pk=registration_id)
    if registration.confirmation_sent_at:          # idempotency guard
        return
    send_mail(
        subject=f"You are registered: {registration.event.title}",
        message="See you there!",
        from_email=None,
        recipient_list=[registration.student.email],
    )
    Registration.objects.filter(pk=registration_id).update(confirmation_sent_at=timezone_now())
```

```python norun
# events/services.py
from django.db import transaction

from .models import Registration
from .tasks import send_confirmation


def register_student(event, student):
    with transaction.atomic():
        registration = Registration.objects.create(event=event, student=student)
        transaction.on_commit(lambda: send_confirmation.enqueue(registration.pk))
    return registration
```

backoff সহ retry-র ধারণাটি সাধারণ পাইথনে - **Run** চাপুন:

```python
attempts_needed = 3          # the mail server works on the 3rd try
base_delay = 2
clock = 0
for attempt in range(1, 6):
    if attempt >= attempts_needed:
        print(f"t={clock}s attempt {attempt}: sent")
        break
    delay = base_delay * 2 ** (attempt - 1)
    print(f"t={clock}s attempt {attempt}: timeout, retry in {delay}s")
    clock += delay
```

## ধাপে ধাপে বিশ্লেষণ

1. `TASKS` backend কনফিগার করে। `ImmediateBackend` ফাংশনটি তখনই চালিয়ে দেয়; এতে টেস্ট সহজ থাকে, কিন্তু background-এ
   কিছুই চলে না - production-এ worker সহ একটি backend অথবা Celery-র মতো টুল লাগবে।
2. `@task` একটি module-level ফাংশনকে task অবজেক্টে পরিণত করে; `.enqueue(...)` একটি কল queue-তে রাখে এবং একটি result
   handle ফেরত দেয়, যা আপনি পরে যাচাই করতে পারেন।
3. task টি `registration_id` নেয় এবং `select_related` দিয়ে row টি নতুন করে লোড করে, তাই এটি সবসময় বর্তমান ডেটা নিয়ে
   কাজ করে।
4. `confirmation_sent_at` job-টিকে idempotent করে: দ্বিতীয়বার deliver হলে এটি আবার e-mail না পাঠিয়ে শুরুতেই ফিরে
   যায়। `update()` signal গুলো আবার না চালিয়েই row-তে সময়ের ছাপ বসিয়ে দেয়।
5. `transaction.on_commit` নিশ্চিত করে যে registration টি সত্যিই থাকলেই কেবল job টি queue-তে যাবে; transaction
   rollback হলে কিছুই enqueue হয় না।
6. রান করা যায় এমন উদাহরণটি exponential backoff দেখায়: চেষ্টাগুলোর মাঝে 2, 4, 8 সেকেন্ড। বাস্তব সিস্টেমে সাথে
   random *jitter*-ও যোগ করা হয়, যাতে হাজার হাজার ব্যর্থ job সবাই একই সেকেন্ডে retry না করে।

## আরেকটি উদাহরণ

backoff-এর উদাহরণে একটি job-কে সফল না হওয়া পর্যন্ত retry করা হয়েছিল। একটি বাস্তব worker অনেক job সামলায় এবং প্রতিটি
ব্যর্থতার ক্ষেত্রে তাকে ঠিক করতে হয় - "পরে আবার চেষ্টা করব" নাকি "হাল ছেড়ে একজন মানুষকে জানাব"। এই ছোট worker
লুপটি একটি retry সীমা ও একটি **dead-letter** লিস্ট দিয়ে ঠিক সেই কাজটিই করে - **Run** চাপুন।

```python
from collections import deque


class PermanentError(Exception):
    pass


MAX_ATTEMPTS = 3
timeouts_left = {8: 1, 10: 99}      # how many more SMTP timeouts each id will hit
bad_addresses = {9}


def send_confirmation(registration_id):
    if registration_id in bad_addresses:
        raise PermanentError("invalid e-mail address")
    if timeouts_left.get(registration_id, 0) > 0:
        timeouts_left[registration_id] -= 1
        raise TimeoutError("SMTP timeout")
    print(f"sent {registration_id}")


queue = deque((rid, 1) for rid in [7, 8, 9, 10])
dead_letter = []
while queue:
    rid, attempt = queue.popleft()
    try:
        send_confirmation(rid)
    except PermanentError as exc:
        dead_letter.append(rid)
        print(f"fail {rid}: {exc} -> dead letter, no retry")
    except TimeoutError:
        if attempt < MAX_ATTEMPTS:
            print(f"retry {rid}: attempt {attempt} timed out, again in {2 ** attempt}s")
            queue.append((rid, attempt + 1))
        else:
            dead_letter.append(rid)
            print(f"fail {rid}: gave up after {attempt} attempts -> dead letter")
print("dead letter:", dead_letter)
```

এখানে নতুন যা আছে:

* **চেষ্টার সংখ্যাটি job-এর সাথেই ঘোরে।** queue-র প্রতিটি entry হলো `(registration_id, attempt)`; retry মানে একই id
  আবার `attempt + 1` সহ queue-তে যোগ করা। বাস্তব broker এই counter টি message-এর ভেতরেই রাখে।
* **দুই ধরনের ব্যর্থতা, দুই রকম প্রতিক্রিয়া।** `TimeoutError` সাময়িক, তাই job 8 আবার চেষ্টা করা হয় এবং দ্বিতীয়
  চেষ্টায় সফল হয়। `PermanentError` (job 9, ভুল ঠিকানা) প্রতিবার একইভাবে ব্যর্থ হতো, তাই এটি সাথে সাথেই dead-letter
  লিস্টে চলে যায়।
* **Retry সীমিত।** job 10 কখনোই সফল হয় না; `MAX_ATTEMPTS` বার চেষ্টার পরে এটি অনন্তকাল ঘুরপাক না খেয়ে থেমে যায়।
* **একটি ব্যর্থ job অন্যদের আটকে রাখে না।** retry টি queue-র পেছনে গিয়ে দাঁড়ায়, তাই job 9 ও job 10 তাদের পালা
  পাওয়ার পরে `sent 8` প্রিন্ট হয়। পুরো আউটপুট:

```text
sent 7
retry 8: attempt 1 timed out, again in 2s
fail 9: invalid e-mail address -> dead letter, no retry
retry 10: attempt 1 timed out, again in 2s
sent 8
retry 10: attempt 2 timed out, again in 4s
fail 10: gave up after 3 attempts -> dead letter
dead letter: [9, 10]
```

## সাধারণ ভুলগুলো

* **Job-এর আর্গুমেন্ট হিসেবে model instance বা queryset পাঠানো** - পুরোনো ডেটা অথবা serialisation error।
* **`on_commit` ছাড়া transaction-এর ভেতরে enqueue করা** - worker commit-এর আগেই চলে এবং `DoesNotExist` পায়।
* **Idempotent নয় এমন job** - দুবার e-mail, দুবার টাকা কাটা। একটি flag, unique constraint অথবা idempotency key দিয়ে
  সুরক্ষা দিন।
* **সবকিছু অনন্তকাল retry করা** - স্থায়ী error (ভুল e-mail ঠিকানা) দ্রুত ব্যর্থ হওয়া উচিত এবং তা লিপিবদ্ধ থাকা উচিত।
* **বিশাল job** - 5,000 শিক্ষার্থীর উপর লুপ চালানো একটি job আংশিকভাবে retry করা যায় না। ছোট ছোট job-এ fan out করুন।
* **development-এ worker চালাতে ভুলে যাওয়া**, তারপর ভাবতে থাকা কিছুই হচ্ছে না কেন।

## নিজে চেষ্টা করুন

সাধারণ পাইথনে তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **সর্বোচ্চ সীমাসহ backoff।** 2 সেকেন্ড base ধরে, প্রতিবার দ্বিগুণ করে, চেষ্টা 1 থেকে 6 এর delay গুলো প্রিন্ট করুন -
   তবে কোনোটিই 20 সেকেন্ডের বেশি হবে না। *প্রত্যাশিত:* `[2, 4, 8, 16, 20, 20]`।
2. **Fan out।** আপনার কাছে 23টি student id আছে (`range(1, 24)`) এবং প্রতিটি job সর্বোচ্চ 5টি id বহন করতে পারে। job-এর
   লিস্টটি তৈরি করুন এবং job-এর সংখ্যা ও শেষ job-এর আকার প্রিন্ট করুন। *প্রত্যাশিত:* `5 3`।
3. **Idempotency key।** payment job `[("pay-1", 500), ("pay-2", 300), ("pay-1", 500)]` প্রসেস করুন, যেখানে প্রথম
   আইটেমটি একটি idempotency key। প্রতিটি key-র জন্য একবারই টাকা কাটুন এবং মোট কত কাটা হলো প্রিন্ট করুন।
   *প্রত্যাশিত:* `800`।

ফলাফল না মিললে প্রতিটি রাউন্ডের শুরুতে queue টি প্রিন্ট করুন - কী কী অপেক্ষায় আছে তা দেখলেই queue-র বেশিরভাগ বাগের
কারণ বোঝা যায়।

## ছোট অ্যাসাইনমেন্ট

Campus Events API-র confirmation e-mail টিকে একটি background job-এ সরিয়ে নিন। একটি `confirmation_sent_at` ফিল্ড যোগ
করুন, `on_commit` দিয়ে enqueue করুন এবং দুটি টেস্ট লিখুন: register করলে ঠিক একটি job enqueue হয়, এবং job টি দুবার
চালালে ঠিক একটি e-mail যায় (টেস্টে `django.core.mail.outbox`)। তারপর লিখে রাখুন, mail সার্ভার দশ মিনিট বন্ধ থাকলে
আপনার job কেমন আচরণ করে।

## সারসংক্ষেপ

* ধীর বা অনির্ভরযোগ্য কাজ queue-তে যায়; আলাদা একটি worker সেটি চালায়।
* id পাঠান, commit-এর পরে enqueue করুন, job-কে idempotent করুন, exponential backoff সহ retry করুন এবং একটি
  dead-letter পথ রাখুন।
* Django 6.0 একটি standard tasks API যোগ করেছে; worker ও broker আজ পাওয়া যায় Celery, RQ ও django-q2 থেকে।
* এরপর: **Celery**, Django-র জন্য production-এ সবচেয়ে প্রচলিত job সিস্টেম।
