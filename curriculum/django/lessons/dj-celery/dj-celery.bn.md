---
title: "Celery-র মূল বিষয়: Worker, Task, Retry ও Beat"
objectives:
  - Redis broker ও নিজে থেকে খুঁজে নেওয়া task সহ একটি Django প্রজেক্টে Celery app সেটআপ করা।
  - "@shared_task দিয়ে task লেখা এবং delay() ও apply_async(countdown/eta) দিয়ে কল করা।"
  - backoff সহ স্বয়ংক্রিয় retry, acks_late ও time limit কনফিগার করা।
  - Celery beat দিয়ে নিয়মিত task শিডিউল করা এবং development ও production-এ worker চালানো।
quiz:
  - question: send_reminder.delay(5) আর send_reminder.apply_async(args=[5], countdown=600)-এর পার্থক্য কী?
    options:
      - "delay সাথে সাথে (synchronously) চলে; apply_async background-এ চলে"
      - "delay হলো শুধু আর্গুমেন্ট সহ apply_async-এর shortcut; apply_async countdown, eta, queue ও priority-র মতো অপশনও নেয়"
      - "দুটো হুবহু একই"
      - "apply_async deprecated"
    explanation: delay(*args, **kwargs) == apply_async(args, kwargs)। countdown=600 (10 মিনিট পরে চালাও)-এর মতো execution অপশন লাগলে apply_async ব্যবহার করুন।
  - question: প্রতি সন্ধ্যায় নিয়মিত "আগামীকালের reminder পাঠাও" task-টি কোন প্রসেস queue-তে তোলে?
    options: ["Celery worker", "Celery beat", "Redis", "Gunicorn"]
    explanation: beat হলো একটি scheduler, যা সময়সূচি অনুযায়ী broker-এ task পাঠায়; worker সেগুলো চালায়। ঠিক একটি beat প্রসেস চালান।
  - question: worker যেসব task-এর ETA হয়ে গেছে সেগুলো নেয়, আগেরটা আগে। এটি কী প্রিন্ট করে?
    explanation: countdown থাকা task তার ETA পর্যন্ত অপেক্ষা করে; countdown 0-র task-টি আগে চলে।
  - question: idempotent task-এর জন্য CELERY_TASK_ACKS_LATE = True কেন সেট করবেন?
    options:
      - "task দ্রুত চলে"
      - "task শেষ হওয়ার পর message acknowledge করা হয়, তাই কাজের মাঝে worker ক্র্যাশ করলে broker আবার পাঠায়"
      - "retry বন্ধ হয়ে যায়"
      - "ফলাফল ডেটাবেসে রাখা হয়"
    explanation: আগে ack (ডিফল্ট) হলে ক্র্যাশে task হারিয়ে যায়। late ack সেটি আবার পাঠায় - তবে তা নিরাপদ শুধু task idempotent হলে।
  - question: একটি retry-র বিরতি প্রতিবার দ্বিগুণ হয় এবং একটি সীমা আছে। এটি কী প্রিন্ট করে?
    explanation: retry_backoff_max সহ exponential backoff-এর আকৃতি এমনই, এখানে সীমা 10 সেকেন্ড। jitter এর উপর কিছুটা এলোমেলোতা যোগ করত।
  - question: একটি view transaction.atomic()-এর ভেতরে একটি Registration বানিয়ে ব্লক শেষ হওয়ার আগেই send_confirmation.delay(reg.id) কল করল। কী ভুল হতে পারে?
    options:
      - "কিছুই না, worker transaction-এর জন্য অপেক্ষা করে"
      - "worker commit-এর আগেই চলে row-টি না পেতে পারে, অথবা message পাঠানোর পর row-টি rollback হতে পারে"
      - "transaction-এর ভেতরে delay() error তোলে"
      - "ইমেইল সবসময় দুবার যায়"
    explanation: message সাথে সাথে broker-এ চলে যায়, কিন্তু অন্য connection row-টি দেখে শুধু commit-এর পর। transaction.on_commit ততক্ষণ পাঠানো আটকে রাখে।
exercise:
  prompt: >
    এই অনুকরণ করা worker-এর task-গুলো তাদের ETA অনুযায়ী চালানো উচিত (t=0-তে পাঠানোর পর `countdown` সেকেন্ড), পাঠানোর ক্রমে নয়।
    লুপটি ঠিক করুন যাতে ETA অনুযায়ী প্রিন্ট হয়; সমান ETA-র task গুলো পাঠানোর ক্রম বজায় রাখবে।
  hint: sorted() stable - শুধু countdown ধরে sort করুন, তাহলে সমান ETA-গুলো আগের ক্রমেই থাকবে।
---

## কেন এটা গুরুত্বপূর্ণ

আগের মডিউল ব্যাখ্যা করেছিল background job *কেন* আছে। **Celery** হলো সেই টুল, যা বেশিরভাগ Django টিম production-এ আসলে চালায়:
এটি এক দশকেরও বেশি সময় ধরে আছে, Redis ও RabbitMQ broker, retry, rate limit, বিভিন্ন queue-তে routing, নিয়মিত schedule আর
Flower-এর মতো monitoring টুল সমর্থন করে। কোনো Django চাকরির বিজ্ঞাপনে "asynchronous processing-এর অভিজ্ঞতা" লেখা থাকলে প্রায়
সবসময়ই তার মানে Celery।

Campus Events প্ল্যাটফর্মে আপনি Celery দিয়ে নিশ্চিতকরণ ইমেইল পাঠাবেন, অংশগ্রহণকারীদের PDF বানাবেন, আর প্রতি রাতে "আপনার ইভেন্ট
আগামীকাল" reminder চালাবেন।

## সহজ ব্যাখ্যা

Celery-র চারটি চলমান অংশ:

* **App** - Django settings থেকে কনফিগার করা একটি `Celery` অবজেক্ট (`config/celery.py`)।
* **Task** - `@shared_task` দিয়ে সাজানো ফাংশন। `task.delay(...)` কল করলে ফাংশন না চালিয়ে একটি message পাঠানো হয়।
* **Broker** - যেখানে message অপেক্ষা করে, সাধারণত Redis (`redis://...`) বা RabbitMQ।
* **Worker** - `celery -A config worker` message প্রক্রিয়া করে। **Beat** - `celery -A config beat` সময়সূচি অনুযায়ী message পাঠায়।

ঐচ্ছিকভাবে একটি **result backend** (Redis অথবা `django-celery-results` দিয়ে ডেটাবেস) return value আর state রাখে (`PENDING`,
`STARTED`, `RETRY`, `SUCCESS`, `FAILURE`)। ইমেইল-ধরনের বেশিরভাগ task-এর ফলাফল লাগে না; পড়বেন না যদি, তবে বন্ধ রাখুন।

ইনস্টল (Celery 5.5 পাইথন 3.12/3.13 ও Django 5.2 সমর্থন করে):

```bash
pip install "celery[redis]>=5.5"
```

## বাস্তব জীবনের উপমা

Celery হলো একটি **কুরিয়ার কোম্পানি**। আপনার Django app একটি দোকান, যা পার্সেল (task message) ডিপোতে (broker) দিয়ে যায়।
কুরিয়াররা (worker প্রসেস) পার্সেল তুলে পৌঁছে দেয়। কিছু পার্সেলে লেখা "সন্ধ্যা 6টায় দিন" (`eta` / `countdown`)। **দেয়াল
ক্যালেন্ডার হাতে dispatcher** (beat) নিয়মিত "প্রতি সন্ধ্যায় চিঠি সংগ্রহ" পার্সেলটি তৈরি করে। বাড়িতে কেউ না থাকায় ডেলিভারি
ব্যর্থ হলে কুরিয়ার পরে আবার চেষ্টা করে - তবে কোম্পানি পার্সেল প্রেরকের কাছে ফেরত দেওয়ার আগে একটি সীমা বেঁধে দেয়
(`max_retries`)।

## ছবিতে ব্যাখ্যা

```text
 Django (web)                      Redis (broker)                 celery worker (x N)
 register_student()  --delay()-->  queue "default": [msg, msg]  --> send_confirmation(42)
 export view  ---apply_async(queue="reports")--> queue "reports" --> build_pdf(7)
                                                                     failure -> self.retry(countdown=...)
 celery beat --every day 18:00--> queue "default": [send_tomorrow_reminders]
```

## কোড উদাহরণ

```python norun
# config/celery.py
import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

app = Celery("config")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()          # finds tasks.py in every installed app
```

```python norun
# config/__init__.py
from .celery import app as celery_app

__all__ = ("celery_app",)
```

```python norun
# config/settings.py
import os
from celery.schedules import crontab

CELERY_BROKER_URL = os.environ.get("REDIS_URL", "redis://127.0.0.1:6379/0")
CELERY_TASK_ACKS_LATE = True
CELERY_TASK_TIME_LIMIT = 300            # hard limit in seconds
CELERY_TASK_SOFT_TIME_LIMIT = 240
CELERY_TIMEZONE = "Asia/Dhaka"
CELERY_BEAT_SCHEDULE = {
    "tomorrow-reminders": {
        "task": "events.tasks.send_tomorrow_reminders",
        "schedule": crontab(hour=18, minute=0),
    },
}
```

```python norun
# events/tasks.py
import smtplib
from datetime import timedelta

from celery import shared_task
from django.core.mail import send_mail
from django.utils import timezone

from .models import Registration


@shared_task(bind=True, autoretry_for=(smtplib.SMTPException, ConnectionError),
             retry_backoff=True, retry_backoff_max=600, retry_jitter=True, max_retries=5)
def send_confirmation(self, registration_id):
    reg = Registration.objects.select_related("event", "student").get(pk=registration_id)
    if reg.confirmation_sent_at:
        return "already sent"
    send_mail(f"Registered: {reg.event.title}", "See you there!", None, [reg.student.email])
    Registration.objects.filter(pk=reg.pk).update(confirmation_sent_at=timezone.now())
    return "sent"


@shared_task
def send_tomorrow_reminders():
    tomorrow = timezone.localdate() + timedelta(days=1)
    ids = Registration.objects.filter(event__starts_at__date=tomorrow).values_list("id", flat=True)
    for registration_id in ids:
        send_reminder.delay(registration_id)            # fan out: one small task per student


@shared_task
def send_reminder(registration_id):
    ...
```

লোকালে চালানো (তিনটি terminal):

```bash
redis-server
celery -A config worker --loglevel=info
celery -A config beat --loglevel=info
```

Windows development মেশিনে worker command-এ `--pool=solo` যোগ করুন, কারণ ডিফল্ট prefork pool সেখানে সমর্থিত নয়।

## ধাপে ধাপে বিশ্লেষণ

1. `config/celery.py` app বানায়, তাকে Django settings-এর দিকে দেখায় এবং `CELERY_` দিয়ে শুরু হওয়া প্রতিটি সেটিং পড়ে
   (`namespace`)।
2. `config/__init__.py`-তে app import করলে Django চালুর সময় `@shared_task` সেটির সাথে যুক্ত হওয়া নিশ্চিত হয়।
3. `autodiscover_tasks()` ইনস্টল করা প্রতিটি app থেকে `tasks.py` import করে।
4. `bind=True` task instance-কে `self` হিসেবে পাঠায়, যা দিয়ে `self.request.retries` আর `self.retry()` পাওয়া যায়।
5. `autoretry_for` + `retry_backoff=True` তালিকার exception-এ exponential backoff (1 s, 2 s, 4 s..., `retry_backoff_max` সীমা
   পর্যন্ত) দিয়ে retry করে, আর `retry_jitter` বিরতিতে এলোমেলোতা আনে।
6. `CELERY_TASK_ACKS_LATE` আর idempotency যাচাই মিলে ক্র্যাশকে নিরাপদ করে: task দুবার চলতে পারে, কিন্তু পাঠায় একবার।
7. `crontab(hour=18, minute=0)` সহ `CELERY_BEAT_SCHEDULE` প্রতিদিন reminder task-টি queue-তে তোলে; task-টি প্রতিটি
   registration-এর জন্য একটি করে ছোট task-এ ছড়িয়ে পড়ে।
8. কল করার ধরন: `send_confirmation.delay(42)`, অথবা অপশন লাগলে `send_confirmation.apply_async(args=[42], countdown=60,
   queue="emails")`।

## আরেকটি উদাহরণ

রাতের report task দুটি একেবারে ভিন্ন কারণে ব্যর্থ হতে পারে। ব্যস্ত mail server পরে কাজ করবে, কিন্তু হারিয়ে যাওয়া registration
কখনোই ফিরবে না। এই simulation এমন একটি retry লুপ দেখায়, যা দুটোকে আলাদাভাবে সামলায় এবং শেষে হাল ছাড়ে।

```python
class TransientError(Exception):
    pass

def make_flaky(failures):
    state = {"left": failures}
    def task(registration_id):
        if registration_id is None:
            raise LookupError("no such registration")
        if state["left"] > 0:
            state["left"] -= 1
            raise TransientError("mail server busy")
        return "sent"
    return task

def run_with_retries(task, arg, max_retries=3):
    for attempt in range(max_retries + 1):
        try:
            return f"{task(arg)} after {attempt} retries"
        except TransientError as error:
            print(f"attempt {attempt} failed: {error}; wait {2 ** attempt}s")
        except LookupError as error:
            return f"gave up at once: {error}"
    return "gave up: retries exhausted"

print(run_with_retries(make_flaky(2), 42))
print(run_with_retries(make_flaky(0), None))
print(run_with_retries(make_flaky(9), 7, max_retries=1))
```

এখানে নতুন যা আছে:

* শুধু সাময়িক error-এ retry হয়, সংকীর্ণ `autoretry_for` tuple যা করে।
* `max_retries=3` মানে মোট চারবার পর্যন্ত চালানো: প্রথম চেষ্টা আর তিনটি retry।
* আসল worker লুপে বসে ঘুমায় না। সে countdown সহ message-টি ফেরত রেখে অন্য কাজ ধরে।
* আউটপুট হলো দুটি ব্যর্থ চেষ্টা (1s ও 2s বিরতি) আর `sent after 2 retries`, তারপর `gave up at once: no such registration`,
  তারপর দুটি ব্যর্থ চেষ্টা আর `gave up: retries exhausted`।

## আরও গভীরে

**ডেটা সেভ হওয়ার পরেই পাঠানো।** একটি view সাধারণত একই রিকোয়েস্টে `Registration` বানায় আর ইমেইল queue-তে দেয়। transaction commit
হওয়ার আগে task পাঠালে দ্রুত worker এমন row খুঁজতে পারে যা এখনো নেই - বা পরে rollback হবে। কলটিকে `transaction.on_commit`-এ মুড়ে
দিন; Celery 5.4 ও পরের ভার্সনে Django-তে কনফিগার করা app-এর task-এ একটি shortcut-ও আছে:

```python norun
from django.db import transaction

def register(request, event_id):
    with transaction.atomic():
        reg = Registration.objects.create(event_id=event_id, student=request.user)
        transaction.on_commit(lambda: send_confirmation.delay(reg.id))
    # Celery 5.4+: send_confirmation.delay_on_commit(reg.id)
```

**idempotency এত গুরুত্বপূর্ণ কেন।** late ack ও retry ব্যবহার করলে Celery *অন্তত একবার* ডেলিভারির প্রতিশ্রুতি দেয়, কখনোই *ঠিক
একবার* নয়। worker ইমেইল পাঠানো শেষ করে acknowledge করার এক মিলিসেকেন্ড আগে ক্র্যাশ করতে পারে, তখন message ফিরে আসে। এজন্যই
`send_confirmation` কিছু করার আগে `confirmation_sent_at` যাচাই করে: দ্বিতীয়বার চললে flag দেখে থেমে যায়। প্রতিটি task এমনভাবে
সাজান যেন দুবার চললেও ক্ষতি না হয়।

**কাজ জোড়া দেওয়া।** Celery-র *canvas* দিয়ে ছোট task থেকে workflow বানানো যায়: `chain(a.s(1), b.s())` `a`-র ফলাফল দিয়ে `b` চালায়,
`group(...)` task গুলো সমান্তরালে চালায়, আর `chord(group, callback)` পুরো group শেষ হলে একটি callback চালায়। chord-এ (আর group-এর
ফলাফলের জন্য অপেক্ষায়) result backend লাগে - workflow ছোট আর পাঠযোগ্য রাখার আরেকটি কারণ।

**লম্বা task ও prefetching।** ডিফল্টে প্রতিটি worker প্রসেস আগাম কয়েকটি message সংরক্ষণ করে রাখে (`worker_prefetch_multiplier`,
ডিফল্ট 4)। ধীর PDF export-এর queue-র জন্য late ack-এর সাথে `CELERY_WORKER_PREFETCH_MULTIPLIER = 1` সেট করুন, যাতে একটি ধীর job
অন্য message আটকে না রাখে, যখন অলস worker বসে থাকে।

**চলতে দেখা।** `celery -A config inspect active` চলমান task দেখায়, আর **Flower** (`pip install flower`,
`celery -A config flower`) worker, queue, retry ও ব্যর্থতার web dashboard দেয়।

## সাধারণ ভুলগুলো

* `delay()`-তে **model instance পাঠানো** - ডিফল্ট JSON serializer সেগুলো নেয় না, আর pickle করলে পুরোনো ডেটা যাবে। id পাঠান।
* `transaction.on_commit` ছাড়া **transaction-এর ভেতরে `.delay()` কল** - worker row-টি না পেতে পারে।
* **একাধিক beat প্রসেস চালানো** - প্রতিটি শিডিউল করা task কয়েকবার পাঠানো হয়।
* **deploy-এর পর worker restart করতে ভুলে যাওয়া** - তারা পুরোনো কোডই চালাতে থাকে।
* **কেউ পড়ে না এমন ফলাফল রাখা** - result backend ভরে যায়; `ignore_result=True` দিন বা backend রাখবেন না।
* **unit test-এ আসল broker চালানো** - test settings-এ `CELERY_TASK_ALWAYS_EAGER = True` দিন, অথবা task ফাংশনটি সরাসরি কল করুন
  (`send_confirmation.run(42)` / `send_confirmation(42)`)।
* **Redis broker-এ লম্বা countdown।** `visibility_timeout` (ডিফল্ট এক ঘণ্টা) পার হলে Redis acknowledge না হওয়া message আবার
  পাঠায়। `countdown=86400` দেওয়া task একদিন সংরক্ষিত থাকে আর বারবার ডেলিভার হতে পারে। অনেক দূরের কাজের জন্য beat বা ডেটাবেসের
  একটি "send at" কলাম ব্যবহার করুন, অথবা ভেবেচিন্তে `CELERY_BROKER_TRANSPORT_OPTIONS = {"visibility_timeout": ...}` বাড়ান।
* **যা কখনো সফল হবে না এমন exception-এ retry।** `autoretry_for=(Exception,)` `Registration.DoesNotExist` আর প্রোগ্রামিং ভুলেও
  retry করে, একটি বাগে পাঁচটি চেষ্টা নষ্ট করে। শুধু network ও SMTP ব্যর্থতার মতো সাময়িক error লিখুন।
* **Windows-এ time limit-এর উপর ভরসা।** hard ও soft limit এমন signal-এর উপর নির্ভর করে যা Windows দেয় না, তাই `--pool=solo`-তে
  আটকে যাওয়া task অনন্তকাল চলে। time limit-এর আচরণ Linux বা Docker-এ পরীক্ষা করুন।

## নিজে চেষ্টা করুন

উপরের আরেকটি উদাহরণের simulation ব্যবহার করুন।

1. `run_with_retries(make_flaky(3), 1)` কল করুন।
   *প্রত্যাশিত:* `1s`, `2s`, `4s` বিরতিসহ তিনটি ব্যর্থতার লাইন, তারপর `sent after 3 retries`।
2. `run_with_retries(make_flaky(1), 1, max_retries=0)` কল করুন।
   *প্রত্যাশিত:* একটি ব্যর্থতার লাইন, তারপর `gave up: retries exhausted`।
3. একটি set `already_sent` যোগ করুন, যাতে id `42` দিয়ে দুবার চালালে দ্বিতীয়বার `"already sent"` রিটার্ন করে।
   *প্রত্যাশিত:* `sent after 0 retries`, তারপর `already sent after 0 retries`।

তৃতীয় অনুশীলনটিই idempotency - যে গুণ retry-কে নিরাপদ করে।

## ছোট অ্যাসাইনমেন্ট

Redis সহ Campus Events প্রজেক্টে Celery যোগ করুন। নিশ্চিতকরণ ইমেইল `send_confirmation`-এ সরান, আগামীকালের reminder-এর beat
schedule যোগ করুন, আর PDF export আলাদা `reports` queue-তে পাঠান
(`CELERY_TASK_ROUTES = {"events.tasks.build_pdf": {"queue": "reports"}}`)। প্রতি queue-র জন্য একটি worker চালিয়ে একটি ইভেন্টে
register করা ও export চাওয়ার সময় log দেখুন।

## সারসংক্ষেপ

* Celery = app + task + broker + worker (+ schedule-এর জন্য beat, + ঐচ্ছিক result backend)।
* সাধারণ কলে `delay()`, আর `countdown`, `eta`, `queue` ও অন্যান্য অপশনে `apply_async()`।
* `bind=True`, `autoretry_for`, `retry_backoff`, `max_retries`, late ack ও idempotent task ব্যবহার করুন।
* একটিই beat প্রসেস; deploy-এ worker restart; টেস্টে eager mode বা সরাসরি কল।
* এরপর: **Redis**, যা এর বেশিরভাগের পেছনের broker ও cache।
