---
id: dj-celery
title: "Celery Fundamentals: Workers, Tasks, Retries and Beat"
module: dj-celery
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [dj-background-jobs]
objectives:
  - Set up a Celery app for a Django project with a Redis broker and autodiscovered tasks.
  - Define tasks with @shared_task and call them with delay() and apply_async(countdown/eta).
  - Configure automatic retries with backoff, acks_late and time limits.
  - Schedule periodic tasks with Celery beat and run workers in development and production.
challenges: [dj-celery-ch-task-options]
quiz:
  - type: choice
    question: What is the difference between send_reminder.delay(5) and send_reminder.apply_async(args=[5], countdown=600)?
    options:
      - "delay runs synchronously; apply_async runs in the background"
      - "delay is a shortcut for apply_async with only arguments; apply_async also accepts options such as countdown, eta, queue and priority"
      - "They are identical"
      - "apply_async is deprecated"
    answer: 1
    explanation: delay(*args, **kwargs) == apply_async(args, kwargs). Use apply_async when you need execution options like countdown=600 (run in 10 minutes).
  - type: choice
    question: Which process enqueues the periodic "send tomorrow's reminders" task every evening?
    options: ["The Celery worker", "Celery beat", "Redis", "Gunicorn"]
    answer: 1
    explanation: beat is a scheduler that sends tasks to the broker on a schedule; workers execute them. Run exactly one beat process.
  - type: output
    question: Workers pick tasks whose ETA has arrived, earliest first. What does this print?
    code: |
      queue = [("reminder", 600), ("pdf", 0), ("cleanup", 30)]
      for name, eta in sorted(queue, key=lambda t: t[1]):
          print(name, end=" ")
      print()
    answer: "pdf cleanup reminder"
    explanation: Tasks with a countdown wait until their ETA; the task with countdown 0 runs first.
  - type: choice
    question: Why set CELERY_TASK_ACKS_LATE = True for idempotent tasks?
    options:
      - "It makes tasks run faster"
      - "The message is acknowledged after the task finishes, so if the worker crashes mid-task the broker redelivers it"
      - "It disables retries"
      - "It stores results in the database"
    answer: 1
    explanation: With early acks (the default) a crash loses the task. Late acks redeliver it - safe only when the task is idempotent.
  - type: output
    question: A retry delay doubles each time and is capped. What does this print?
    code: |
      delays = [min(2 ** attempt, 10) for attempt in range(6)]
      print(delays)
    answer: "[1, 2, 4, 8, 10, 10]"
    explanation: This is the shape of exponential backoff with retry_backoff_max, here capped at 10 seconds. Jitter would add randomness on top.
  - type: choice
    question: A view creates a Registration inside transaction.atomic() and calls send_confirmation.delay(reg.id) before the block ends. What can go wrong?
    options:
      - "Nothing, the worker waits for the transaction"
      - "The worker may run before the commit and not find the row, or the row may be rolled back after the message was sent"
      - "delay() raises an error inside a transaction"
      - "The e-mail is always sent twice"
    answer: 1
    explanation: The message goes to the broker at once, but the row is visible to other connections only after the commit. transaction.on_commit delays the send until then.
exercise:
  prompt: >
    This simulated worker should run tasks in order of their ETA (`countdown` seconds after being sent at t=0), not in
    the order they were sent. Fix the loop so it prints the tasks by ETA; tasks with equal ETA keep their sending order.
  language: python
  starter: |
    sent = [
        ("send_reminder", 60),
        ("export_attendees_pdf", 0),
        ("cleanup_expired_tokens", 30),
        ("send_welcome", 0),
    ]

    for name, countdown in sent:
        print(f"t={countdown} {name}")
  expectedOutput: |
    t=0 export_attendees_pdf
    t=0 send_welcome
    t=30 cleanup_expired_tokens
    t=60 send_reminder
  hint: sorted() is stable - sort by the countdown only, and equal ETAs keep their original order.
  solution: |
    sent = [
        ("send_reminder", 60),
        ("export_attendees_pdf", 0),
        ("cleanup_expired_tokens", 30),
        ("send_welcome", 0),
    ]

    for name, countdown in sorted(sent, key=lambda task: task[1]):
        print(f"t={countdown} {name}")
---

## Why it matters

The previous module explained *why* background jobs exist. **Celery** is the tool most Django teams actually run
in production: it has been around for over a decade, supports Redis and RabbitMQ brokers, retries, rate limits,
routing to different queues, periodic schedules and monitoring tools such as Flower. When a Django job advert says
"experience with asynchronous processing", it almost always means Celery.

For the Campus Events platform you will use Celery to send confirmation e-mails, generate attendee PDFs and run a
nightly "your event is tomorrow" reminder.

## The simple explanation

Celery has four moving parts:

* **App** - a `Celery` object configured from Django settings (`config/celery.py`).
* **Tasks** - functions decorated with `@shared_task`. Calling `task.delay(...)` sends a message instead of running
  the function.
* **Broker** - where messages wait, usually Redis (`redis://...`) or RabbitMQ.
* **Worker** - `celery -A config worker` processes messages. **Beat** - `celery -A config beat` sends scheduled
  messages.

Optionally a **result backend** (Redis or the database via `django-celery-results`) stores return values and states
(`PENDING`, `STARTED`, `RETRY`, `SUCCESS`, `FAILURE`). Most e-mail-style tasks do not need results; leave it off
unless you read them.

Install (Celery 5.5 supports Python 3.12/3.13 and Django 5.2):

```bash
pip install "celery[redis]>=5.5"
```

## Real-world analogy

Celery is a **courier company**. Your Django app is a shop that hands parcels (task messages) to the depot (broker).
Couriers (worker processes) pick parcels up and deliver them. Some parcels are marked "deliver at 6 pm" (`eta` /
`countdown`). The **dispatcher with the wall calendar** (beat) creates the recurring "collect the post every evening"
parcel. If a delivery fails because nobody is home, the courier tries again later - but the company sets a limit
(`max_retries`) before returning the parcel to the sender.

## Visual explanation

```text
 Django (web)                      Redis (broker)                 celery worker (x N)
 register_student()  --delay()-->  queue "default": [msg, msg]  --> send_confirmation(42)
 export view  ---apply_async(queue="reports")--> queue "reports" --> build_pdf(7)
                                                                     failure -> self.retry(countdown=...)
 celery beat --every day 18:00--> queue "default": [send_tomorrow_reminders]
```

## Code example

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

Running it locally (three terminals):

```bash
redis-server
celery -A config worker --loglevel=info
celery -A config beat --loglevel=info
```

On Windows development machines add `--pool=solo` to the worker command, because the default prefork pool is not
supported there.

## Step-by-step walkthrough

1. `config/celery.py` creates the app, points it at Django settings and reads every setting that starts with
   `CELERY_` (the `namespace`).
2. Importing the app in `config/__init__.py` makes sure `@shared_task` binds to it when Django starts.
3. `autodiscover_tasks()` imports `tasks.py` from each installed app.
4. `bind=True` passes the task instance as `self`, which gives access to `self.request.retries` and `self.retry()`.
5. `autoretry_for` + `retry_backoff=True` retries on the listed exceptions with exponential backoff (1 s, 2 s, 4 s...
   capped by `retry_backoff_max`), with `retry_jitter` randomising delays.
6. `CELERY_TASK_ACKS_LATE` plus the idempotency check makes crashes safe: the task may run twice but sends once.
7. `CELERY_BEAT_SCHEDULE` with `crontab(hour=18, minute=0)` enqueues the reminder task daily; the task fans out into
   one small task per registration.
8. Calls: `send_confirmation.delay(42)`, or `send_confirmation.apply_async(args=[42], countdown=60,
   queue="emails")` for options.

## Another worked example

The nightly report task can fail for two very different reasons. A mail server that is busy will work later, but a
missing registration never will. This simulation shows a retry loop that treats them differently and gives up in the
end.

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

What is new here:

* Only transient errors are retried, which is what a narrow `autoretry_for` tuple does.
* `max_retries=3` means up to four runs in total: the first attempt plus three retries.
* A real worker does not sleep in a loop. It puts the message back with a countdown and takes other work.
* The output is two failed attempts (waits 1s and 2s) and `sent after 2 retries`, then
  `gave up at once: no such registration`, then two failed attempts and `gave up: retries exhausted`.

## Going further

**Sending only after the data is saved.** A view usually creates a `Registration` and enqueues the e-mail in the
same request. If the task is sent before the transaction commits, a fast worker can look for a row that does not
exist yet - or that is later rolled back. Wrap the call in `transaction.on_commit`; Celery 5.4 and later also offer
a shortcut on tasks created through a Django-configured app:

```python norun
from django.db import transaction

def register(request, event_id):
    with transaction.atomic():
        reg = Registration.objects.create(event_id=event_id, student=request.user)
        transaction.on_commit(lambda: send_confirmation.delay(reg.id))
    # Celery 5.4+: send_confirmation.delay_on_commit(reg.id)
```

**Why idempotency matters so much.** Celery promises *at least once* delivery when you use late acks and retries,
never *exactly once*. A worker can finish sending an e-mail and crash a millisecond before acknowledging, and the
message comes back. That is why `send_confirmation` checks `confirmation_sent_at` before doing anything: the second
run finds the flag and stops. Design every task so that running it twice is harmless.

**Composing work.** Celery's *canvas* lets you build workflows from small tasks: `chain(a.s(1), b.s())` runs `b`
with the result of `a`, `group(...)` runs tasks in parallel, and `chord(group, callback)` runs a callback when the
whole group is done. Chords (and waiting on a group's results) need a result backend - one more reason to keep
workflows small and readable.

**Long tasks and prefetching.** By default each worker process reserves several messages in advance
(`worker_prefetch_multiplier`, default 4). For a queue of slow PDF exports, set `CELERY_WORKER_PREFETCH_MULTIPLIER = 1`
together with late acks, so one slow job does not hold other messages hostage while idle workers wait.

**Watching it run.** `celery -A config inspect active` lists running tasks, and **Flower** (`pip install flower`,
`celery -A config flower`) gives a web dashboard of workers, queues, retries and failures.

## Common mistakes

* **Passing model instances** to `delay()` - the default JSON serializer refuses them, and pickling would send stale
  data. Pass ids.
* **Calling `.delay()` inside a transaction** without `transaction.on_commit` - the worker may not find the row.
* **Running several beat processes** - every scheduled task is sent several times.
* **Forgetting to restart workers after deploying** - they keep running the old code.
* **Storing results nobody reads** - the result backend fills up; set `ignore_result=True` or no backend.
* **Testing by running a real broker in unit tests** - use `CELERY_TASK_ALWAYS_EAGER = True` in test settings, or
  call the task function directly (`send_confirmation.run(42)` / `send_confirmation(42)`).
* **Long countdowns on the Redis broker.** Redis redelivers any unacknowledged message after the
  `visibility_timeout` (one hour by default). A task scheduled with `countdown=86400` sits reserved for a day and can
  be delivered again and again. Use beat or a database "send at" column for far-future work, or raise
  `CELERY_BROKER_TRANSPORT_OPTIONS = {"visibility_timeout": ...}` deliberately.
* **Retrying exceptions that will never succeed.** `autoretry_for=(Exception,)` also retries
  `Registration.DoesNotExist` and programming errors, burning five attempts on a bug. List only transient errors
  such as network and SMTP failures.
* **Relying on time limits on Windows.** Hard and soft limits depend on signals that Windows does not provide, so
  with `--pool=solo` a stuck task runs forever. Test time-limit behaviour on Linux or in Docker.

## Try it yourself

Use the simulation from the worked example.

1. Call `run_with_retries(make_flaky(3), 1)`.
   *Expected:* three failure lines with waits `1s`, `2s`, `4s`, then `sent after 3 retries`.
2. Call `run_with_retries(make_flaky(1), 1, max_retries=0)`.
   *Expected:* one failure line, then `gave up: retries exhausted`.
3. Add a set `already_sent` so that running the task twice with id `42` returns `"already sent"` the second time.
   *Expected:* `sent after 0 retries`, then `already sent after 0 retries`.

The third drill is idempotency, the property that makes retries safe.

## Mini assignment

Add Celery to the Campus Events project with Redis. Move the confirmation e-mail to `send_confirmation`, add the
beat schedule for tomorrow's reminders, and route PDF exports to a separate `reports` queue
(`CELERY_TASK_ROUTES = {"events.tasks.build_pdf": {"queue": "reports"}}`). Start one worker per queue and watch the
logs while you register for an event and request an export.

## Summary

* Celery = app + tasks + broker + workers (+ beat for schedules, + optional result backend).
* `delay()` for simple calls, `apply_async()` for `countdown`, `eta`, `queue` and other options.
* Use `bind=True`, `autoretry_for`, `retry_backoff`, `max_retries`, late acks and idempotent tasks.
* One beat process; restart workers on deploy; eager mode or direct calls in tests.
* Next: **Redis**, the broker and cache behind most of this.
