---
title: "Signals: মডেলের ইভেন্টে সাড়া দেওয়া"
objectives:
  - Django signals-এর পেছনের observer প্যাটার্ন ব্যাখ্যা করা এবং বিল্ট-ইন মডেল signal-গুলোর তালিকা দেওয়া।
  - post_save ও post_delete-এর জন্য @receiver দিয়ে receiver লেখা এবং AppConfig.ready()-তে সেগুলো connect করা।
  - ডুপ্লিকেট ও সময়ের আগে ঘটে যাওয়া side effect এড়াতে dispatch_uid ও transaction.on_commit ব্যবহার করা।
  - কখন signal ভুল টুল এবং একটি স্পষ্ট service ফাংশনই ভালো, সেই সিদ্ধান্ত নিতে পারা।
quiz:
  - question: কোন অপারেশনটি প্রভাবিত প্রতিটি row-এর জন্য post_save পাঠায় না?
    options:
      - "registration.save()"
      - "Registration.objects.create(...)"
      - "Registration.objects.filter(event=e).update(status='cancelled')"
      - "registration.save(update_fields=['status'])"
    explanation: QuerySet.update() একটিমাত্র SQL UPDATE চালায় এবং কোনো pre_save/post_save signal পাঠায় না। bulk_create ও bulk_update-ও এগুলো বাদ দেয়।
  - question: signals মডিউলটি কোথায় import করা উচিত, যাতে স্টার্টআপের সময় receiver-গুলো ঠিক একবারই connect হয়?
    options:
      - "প্রতিটি অ্যাপের models.py-তে"
      - "অ্যাপের AppConfig-এর ready() মেথডে"
      - "settings.py-তে"
      - "যে যে view-তে এগুলো দরকার, তার প্রতিটিতে"
    explanation: app registry লোড হওয়ার সময় Django একবারই AppConfig.ready() কল করে - signal receiver import করার জন্য ডকুমেন্টেশনে বলা জায়গা এটিই।
  - question: এটি একটি dispatcher-এর অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: receiver-গুলো যে ক্রমে connect হয়েছে সেই ক্রমেই চলে, আর একই ফাংশন অবজেক্ট দ্বিতীয়বার connect করলে তা উপেক্ষা করা হয় - Django receiver-এর identity (অথবা dispatch_uid) দিয়ে ডুপ্লিকেট বাদ দেয়।
  - question: একটি post_save receiver কনফার্মেশন ই-মেইল পাঠায়, কিন্তু মাঝে মাঝে রেজিস্ট্রেশন rollback হয়ে গেলেও ই-মেইল চলে যায়। কোনটি এই সমস্যা ঠিক করে?
    options:
      - "এর বদলে pre_save ব্যবহার করা"
      - "ই-মেইলটিকে transaction.on_commit(...)-এর ভেতরে রাখা, যাতে transaction commit হওয়ার পরেই এটি চলে"
      - "dispatch_uid যোগ করা"
      - "save() দুবার কল করা"
    explanation: post_save চলে transaction-এর ভেতরে, COMMIT-এর আগে। transaction.on_commit side effect-টিকে ততক্ষণ পিছিয়ে রাখে, যতক্ষণ না ডেটা সত্যিই সংরক্ষিত হয়।
  - question: "এটি এমন একটি post_save receiver-এর অনুকরণ, যা `created` পরীক্ষা করে। এটি কী প্রিন্ট করে?"
    explanation: "receiver তিনটি save-এই চলে, কিন্তু শুধু দুটি insert (created=True) একটি করে welcome বার্তা যোগ করে; rina-র update-টি উপেক্ষিত হয়। বাড়তি `raw` আর্গুমেন্টটি **kwargs গিলে নেয়।"
  - question: "Registration-এর একটি post_save receiver `instance.status = 'confirmed'` সেট করে `instance.save()` কল করে। সার্ভার RecursionError দিয়ে ক্র্যাশ করে। কোন সমাধানে receiver-টি থাকে, অথচ লুপটি দূর হয়?"
    options:
      - "receiver-এ dispatch_uid যোগ করা"
      - "পরিবর্তনটি Registration.objects.filter(pk=instance.pk).update(status='confirmed') দিয়ে লেখা, যা কোনো post_save পাঠায় না"
      - "instance.save()-কে transaction.on_commit-এর ভেতরে রাখা"
      - "signals.py-এর import ready() থেকে models.py-তে সরিয়ে নেওয়া"
    explanation: একই মডেলের post_save receiver-এর ভেতরে save() করলে আবার post_save যায়, সেটি আবার receiver-কে ডাকে - এভাবে অনন্তকাল। QuerySet.update() কোনো signal ছাড়াই একটি SQL UPDATE চালায়, তাই শিকলটি থেমে যায়। dispatch_uid শুধু দুবার connect হওয়া ঠেকায়, আর on_commit একই লুপকে কেবল একটু পিছিয়ে দিত।
exercise:
  prompt: >
    ই-মেইল receiver যে মডিউলটি connect করে সেটি দুবার import হয়েছে (খুব প্রচলিত একটি ভুল), তাই প্রতিটি রেজিস্ট্রেশনে
    দুটি করে ই-মেইল যাচ্ছে। প্রতিটি import একটি নতুন ফাংশন অবজেক্ট তৈরি করে, ফলে identity-ভিত্তিক ডুপ্লিকেট বাদ দেওয়া
    এখানে কাজে আসে না। `connect`-এ `dispatch_uid` সাপোর্ট যোগ করুন: একই uid-এর কোনো receiver আগে থেকেই connect করা
    থাকলে নতুনটি উপেক্ষা করুন। তখন আউটপুটে প্রতি রেজিস্ট্রেশনে একটি করে ই-মেইল দেখা যাবে।
  hint: connect-এর ভেতরে, dispatch_uid যদি None না হয় এবং সংরক্ষিত কোনো uid তার সমান হয়, তাহলে শুরুতেই return করুন।
---

## কেন এটা গুরুত্বপূর্ণ

একজন শিক্ষার্থী কোনো ইভেন্টে রেজিস্ট্রেশন করলে বেশ কয়েকটি কাজ হওয়া দরকার: একটি কনফার্মেশন ই-মেইল, audit log-এ একটি
এন্ট্রি, আর cache-এ রাখা আসন সংখ্যা নতুন করে হিসাব করা। কখনো কখনো যে কোড রেজিস্ট্রেশন তৈরি করে সেটি থাকে কোনো
third-party অ্যাপে কিংবা খোদ Django-র ভেতরে (যেমন একটি `User` তৈরি করা), আর সেই কোড আপনি বদলাতে পারেন না বা বদলানো
উচিত নয়। Django **signals** কোডের এক অংশকে ঘোষণা করতে দেয় "একটি রেজিস্ট্রেশন সেভ হয়েছে", আর অন্য অংশগুলোকে তাতে সাড়া
দিতে দেয় - কে কে শুনছে তা sender-এর জানার দরকারই পড়ে না।

আবার signals হলো Django-র সবচেয়ে বেশি অপব্যবহার হওয়া ফিচারগুলোর একটি। যে টিম business logic signal-এর ভেতরে লুকিয়ে
রাখে, তারা শেষ পর্যন্ত "spooky action at a distance"-এর ফাঁদে পড়ে: একটি `save()` ই-মেইল পাঠাচ্ছে, কার্ড থেকে টাকা
কাটছে, অথচ কেউ জানে না কেন। তাই আপনার দুটো জিনিসই জানা দরকার - কীভাবে এগুলো ব্যবহার করতে হয় এবং কখন করা উচিত নয়।

## সহজ ব্যাখ্যা

signal হলো একটি **সম্প্রচার (broadcast)**। একজন sender থাকে আর থাকে যেকোনো সংখ্যক **receiver** (সাধারণ ফাংশন)। sender
যখন `signal.send(...)` কল করে, তখন connect করা প্রতিটি receiver-কে ডাকা হয় - যে ক্রমে সেগুলো connect হয়েছিল সেই
ক্রমে।

যে বিল্ট-ইন signal-গুলোর সাথে আপনার দেখা হবে:

| Signal | কখন পাঠানো হয় |
|---|---|
| `pre_save` / `post_save` | `Model.save()`-এর আগে / পরে (insert হলে `created=True`) |
| `pre_delete` / `post_delete` | `Model.delete()` ও cascade-এর আগে-পরে |
| `m2m_changed` | কোনো many-to-many সম্পর্ক বদলালে |
| `request_started` / `request_finished` | প্রতিটি HTTP রিকোয়েস্টের শুরুতে ও শেষে |
| `user_logged_in` / `user_logged_out` | `django.contrib.auth` থেকে |

receiver পায় sender (মডেল ক্লাসটি), `instance` এবং বাড়তি কিছু keyword argument - সবসময় `**kwargs` গ্রহণ করুন, যাতে
ভবিষ্যতের Django ভার্সনে নতুন আর্গুমেন্ট এলে আপনার কোড ভেঙে না পড়ে।

## বাস্তব জীবনের উপমা

signals হলো একটি **ফায়ার অ্যালার্ম**। যিনি বোতাম চাপেন (sender), তিনি ফায়ার সার্ভিস, সিকিউরিটি ডেস্ক আর প্রতিটি
অফিসে আলাদা করে ফোন করেন না। তিনি একটি বোতাম চাপেন; যারা যারা এতে যুক্ত, তারা নিজেরাই সাড়া দেয়। এই বিচ্ছিন্নতাই
(decoupling) এর শক্তি। দুর্বলতা হলো: কেউ যদি অ্যালার্মের সাথে পিৎজা অর্ডারও জুড়ে দেয়, তাহলে একটি ফায়ার ড্রিল ভীষণ
বিভ্রান্তিকর হয়ে ওঠে - ঠিক এ কারণেই গুরুত্বপূর্ণ business logic অ্যালার্মের আড়ালে লুকিয়ে রাখা উচিত নয়।

## ছবিতে ব্যাখ্যা

```text
 registration.save()
       |
       |-- pre_save.send(sender=Registration, instance=r)
       |-- INSERT INTO registration ...        (inside the transaction)
       |-- post_save.send(sender=Registration, instance=r, created=True)
       |        |-> receiver 1: invalidate seat-count cache
       |        |-> receiver 2: transaction.on_commit(send_confirmation_email)
       |-- COMMIT
              |-> on_commit callbacks run now: e-mail goes out
```

## কোড উদাহরণ

```python norun
# events/signals.py
from django.core.cache import cache
from django.db import transaction
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import Registration
from .tasks import send_confirmation_email


@receiver(post_save, sender=Registration, dispatch_uid="registration_saved")
def registration_saved(sender, instance, created, **kwargs):
    cache.delete(f"event:{instance.event_id}:seats_left")
    if created:
        transaction.on_commit(lambda: send_confirmation_email.delay(instance.pk))


@receiver(post_delete, sender=Registration, dispatch_uid="registration_deleted")
def registration_deleted(sender, instance, **kwargs):
    cache.delete(f"event:{instance.event_id}:seats_left")
```

```python norun
# events/apps.py
from django.apps import AppConfig


class EventsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "events"

    def ready(self):
        from . import signals  # noqa: F401  - importing connects the receivers
```

একটি domain event-এর জন্য custom signal:

```python norun
# events/domain_signals.py
from django.dispatch import Signal

event_cancelled = Signal()          # documented kwargs: event, reason

# in a service function:
# event_cancelled.send(sender=Event, event=event, reason="venue flooded")
```

## ধাপে ধাপে বিশ্লেষণ

1. `@receiver(post_save, sender=Registration)` ফাংশনটিকে শুধু `Registration` সেভের জন্য connect করে; `sender` না দিলে
   এটি প্রজেক্টের **প্রতিটি** মডেলের জন্য চলত।
2. `dispatch_uid` সংযোগটিকে একটি অনন্য নাম দেয়, ফলে মডিউলটি দুবার import হলেও এটি দুবার connect হতে পারে না।
3. `created` insert আর update-কে আলাদা করে। প্রতিটি update-এ "welcome" মেইল পাঠানো থেকেই অনেক বাগের জন্ম।
4. `cache.delete(...)` signal-এর জন্য মানানসই একটি কাজ: ছোট, দ্রুত, idempotent এবং business-critical নয়।
5. `transaction.on_commit` ই-মেইলটিকে চারপাশের transaction commit না হওয়া পর্যন্ত আটকে রাখে। রিকোয়েস্ট ব্যর্থ হয়ে
   rollback হলে কোনো ই-মেইল যায় না। background task-এ (পরের মডিউলগুলোতে আসছে) primary key পাঠালে রিকোয়েস্ট দ্রুত থাকে।
6. `AppConfig.ready()` স্টার্টআপে একবারই কল হয়; সেখানে `signals` import করলেই decorator-গুলো চলে।
7. `event_cancelled`-এর মতো একটি **custom signal** এমন একটি domain event-কে নথিভুক্ত করে, যাতে অন্য অ্যাপগুলো
   subscribe করতে পারে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে receiver-গুলো Django-র নিজস্ব `post_save`-এর সাথে connect করা হয়েছিল। এবার আমরা custom
`event_cancelled` signal-টিকে অনুসরণ করব: একটি ইভেন্ট বাতিল হলে তিনটি receiver সাড়া দেয়, আর তাদের একটি এমন এক SMS
gateway-র সাথে কথা বলে যেটি তখন বন্ধ। `send()` ব্যবহার করলে ওই exception বাকি receiver-গুলোকে থামিয়ে দিত এবং রিকোয়েস্টটিই
ব্যর্থ হতো; Django-র `send_robust()` সেটি ধরে ফেলে এবং কাজ চালিয়ে যায়। নিচের dispatcher-টি সেই আচরণেরই একটি ছোট
pure-Python নকল, তাই আপনি এটি রান করে দেখতে পারবেন।

```python
class Signal:
    def __init__(self):
        self.receivers = []

    def connect(self, receiver):
        self.receivers.append(receiver)

    def send_robust(self, sender, **kwargs):
        results = []
        for receiver in self.receivers:
            try:
                results.append((receiver.__name__, receiver(sender, **kwargs)))
            except Exception as err:
                results.append((receiver.__name__, err))
        return results

event_cancelled = Signal()
on_commit = []                       # callbacks waiting for COMMIT

def write_audit(sender, event, reason, **kwargs):
    print("audit:", event, "cancelled -", reason)

def notify_sms(sender, event, **kwargs):
    raise ConnectionError("SMS gateway down")

def queue_refunds(sender, event, **kwargs):
    on_commit.append(lambda: print("refunds queued for", event))
    return "queued"

for r in (write_audit, notify_sms, queue_refunds):
    event_cancelled.connect(r)
for name, result in event_cancelled.send_robust("Event", event="Robotics Fair", reason="venue flooded"):
    print(name, "->", repr(result))
print("before COMMIT, callbacks waiting:", len(on_commit))
for callback in on_commit:           # the transaction commits
    callback()
```

এখানে নতুন যা আছে:

* `send_robust()` প্রতিটি receiver-কে `try/except`-এ মুড়ে দেয়। ব্যর্থ হওয়া `notify_sms` তার পরে connect করা
  `queue_refunds`-কে থামাতে পারে না। সাধারণ `send()` হলে `ConnectionError`-টি উঠে যেত সেই কোড পর্যন্ত, যে signal-টি
  পাঠিয়েছিল।
* রিটার্ন ভ্যালু হলো `(receiver, result)` জোড়ার একটি লিস্ট, আর ব্যর্থ receiver-এর ক্ষেত্রে "result" হলো খোদ exception
  অবজেক্টটিই। আপনার হয়ে কিছুই log করা হয় না - sender-কেই লিস্টটি দেখতে হবে, নইলে error-টি নীরবে হারিয়ে যাবে।
* প্রতিটি receiver শুধু তার দরকারি আর্গুমেন্টগুলোই নেয় (`reason` কেবল `write_audit` ব্যবহার করে); বাকিগুলো `**kwargs`
  গিলে নেয়। এ কারণেই প্রতিটি receiver-কে `**kwargs` গ্রহণ করতেই হয়।
* `queue_refunds` কাজটি নিজে করে না, শুধু নিবন্ধন করে রাখে। refund-এর লাইনটি প্রিন্ট হয় সবার শেষে, "COMMIT" ধাপের
  পরে - Django-তে `transaction.on_commit` আপনাকে ঠিক এটাই দেয়।

হুবহু আউটপুট:

```text
audit: Robotics Fair cancelled - venue flooded
write_audit -> None
notify_sms -> ConnectionError('SMS gateway down')
queue_refunds -> 'queued'
before COMMIT, callbacks waiting: 1
refunds queued for Robotics Fair
```

## সাধারণ ভুলগুলো

* **bulk অপারেশনে signal আশা করা।** `QuerySet.update()`, `bulk_create()` ও `bulk_update()` কোনো `post_save` পাঠায়
  না; raw SQL কিছুই পাঠায় না।
* **receiver কখনো connect-ই হয়নি** - কারণ `signals.py` `ready()`-তে import করা হয়নি, অথবা `INSTALLED_APPS`-এ
  `"events"` লেখা আছে আর `AppConfig`-টি ডিফল্ট নয়।
* **receiver-এর ভেতরে ভারী কাজ** - signal রিকোয়েস্টের ভেতরেই synchronously চলে। `post_save`-এর ভেতরে ই-মেইল পাঠালে
  প্রতিটি রেজিস্ট্রেশন ধীর হয়ে যায়, আর মেইল সার্ভার বন্ধ থাকলে রেজিস্ট্রেশনটিই ব্যর্থ হয়।
* **একই মডেলের `post_save` receiver-এর ভেতরে `instance.save()` কল করা** - guard না দিলে বা `update()` ব্যবহার না
  করলে অসীম recursion।
* **signal-এর ভেতরে business logic।** "রেজিস্ট্রেশন করলে ফি কাটা হয়" - এটি হওয়া উচিত একটি স্পষ্ট
  `register_student()` service ফাংশন, যাকে view কল করে; যা ওপর থেকে নিচে পড়া যায় এবং সহজে টেস্ট করা যায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটিতে উপরের উদাহরণের ছোট `Signal` ক্লাসটি ব্যবহার হবে, তাই এগুলো Playground-এ রান করতে
পারবেন; তৃতীয়টি আপনার Django প্রজেক্টের জন্য।

1. **শুধু একজন sender-এর জন্য।** `connect`-এ একটি ঐচ্ছিক `sender=None` আর্গুমেন্ট দিন এবং `send_robust`-কে এমন করুন
   যেন যে receiver-এর `sender` সেট করা আছে এবং তা যে পাঠাচ্ছে তার থেকে আলাদা, সেই receiver-কে সে বাদ দেয়।
   `write_audit`-কে `sender="Event"` দিয়ে connect করুন এবং একবার `"Event"` হিসেবে, একবার `"Venue"` হিসেবে send করুন।
   *প্রত্যাশিত:* audit লাইনটি ঠিক একবারই প্রিন্ট হবে।
2. **Disconnect।** একটি `disconnect(receiver)` মেথড যোগ করুন যা একটি receiver সরিয়ে দেয়, `notify_sms`-কে disconnect
   করুন এবং আবার send করুন। *প্রত্যাশিত:* result লিস্টে 2টি এন্ট্রি থাকবে এবং তার কোনোটিই `ConnectionError` নয়।
3. **bulk-এর ফাঁকটি নিজের চোখে দেখুন।** `python manage.py shell`-এ `Registration`-এর জন্য এমন একটি `post_save`
   receiver connect করুন যা `saved <pk>` প্রিন্ট করে। `.create(...)` দিয়ে একটি রেজিস্ট্রেশন তৈরি করুন, তারপর সেটি
   বদলান `Registration.objects.filter(pk=...).update(status="cancelled")` দিয়ে। *প্রত্যাশিত:* create-এর জন্য একটি
   `saved ...` লাইন, আর `update()`-এর জন্য কোনো লাইনই নয়।

কোনো receiver না চললে এই ক্রমে তিনটি জিনিস দেখুন: মডিউলটি `ready()`-তে import হয়েছে কি না, `sender` মডেলের সাথে
মিলছে কি না, আর পরিবর্তনটি আদৌ `save()` দিয়ে গেছে কি না।

## ছোট অ্যাসাইনমেন্ট

একটি `post_save` receiver যোগ করুন যা তৈরি বা আপডেট হওয়া প্রতিটি `Event`-এর জন্য একটি
`AuditLog(action, model, object_id)` row লেখে, আর ডিলিটের জন্য একটি `post_delete` receiver। এমন একটি টেস্ট লিখুন যা
একটি ইভেন্ট তৈরি করে, আপডেট করে ও ডিলিট করে এবং তিনটি audit row আছে বলে assert করে। তারপর
`Event.objects.filter(...).update(title="x")` কল করে লক্ষ করুন - এবং লিখে রাখুন - যে কোনো audit row লেখা হয় না।

## সারসংক্ষেপ

* signal একটি ইভেন্ট সম্প্রচার করে; connect করা receiver-গুলো connect হওয়ার ক্রমে synchronously চলে।
* `@receiver(signal, sender=Model, dispatch_uid=...)` ব্যবহার করুন এবং receiver-গুলো `AppConfig.ready()`-তে import করুন।
* `created` দিয়ে insert আর update আলাদা করা যায়; `transaction.on_commit` side effect-কে ডেটা commit না হওয়া পর্যন্ত
  পিছিয়ে রাখে।
* bulk অপারেশন এবং `update()` কোনো মডেল signal পাঠায় না।
* receiver ছোট রাখুন; business rule-এর জন্য স্পষ্ট service ফাংশনকেই অগ্রাধিকার দিন। এরপর: **caching**।
