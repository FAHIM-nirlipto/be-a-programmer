---
id: dj-background-jobs
title: "Background Jobs: Moving Slow Work Out of the Request"
module: dj-background-jobs
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-caching]
objectives:
  - Explain why slow or unreliable work (e-mail, PDFs, imports, webhooks) should not run inside a request.
  - Describe the producer, broker/queue and worker model and the guarantees it gives (at-least-once delivery).
  - Design jobs that are idempotent, take ids instead of objects and retry with exponential backoff.
  - Compare the options - Django 6.0's tasks framework, Celery, RQ, django-q2 - and when to use each.
challenges: [dj-background-jobs-ch-retry-queue]
quiz:
  - type: choice
    question: Why should a job receive registration_id instead of the Registration object?
    options:
      - "Objects cannot be passed to functions"
      - "The job runs later in another process; it must be serialised (JSON) and should re-read fresh data from the database"
      - "Ids are more secure than objects"
      - "Workers cannot import models"
    answer: 1
    explanation: Arguments are serialised into the queue. A model instance would be stale (or not serialisable); an id lets the worker load the current row.
  - type: output
    question: Exponential backoff with base 2 seconds doubles the delay after each failure. What does this print?
    code: |
      base = 2
      delays = [base * 2 ** (attempt - 1) for attempt in range(1, 5)]
      print(delays, sum(delays))
    answer: "[2, 4, 8, 16] 30"
    explanation: Each retry waits twice as long as the previous one, giving a struggling service time to recover.
  - type: choice
    question: Most queues deliver a message at least once. What does that require from your job?
    options:
      - "Nothing"
      - "It must be idempotent - running it twice must have the same effect as running it once"
      - "It must finish in under one second"
      - "It must not use the database"
    answer: 1
    explanation: A worker can crash after doing the work but before acknowledging it, so the job runs again. Idempotent jobs make that harmless.
  - type: choice
    question: Why is starting a threading.Thread inside a Django view a poor background-job solution in production?
    options:
      - "Threads are not allowed in Python"
      - "The work is lost when the worker process restarts or is killed, there are no retries, no monitoring and it competes with request handling"
      - "Threads cannot send e-mail"
      - "It is exactly what Celery does"
    answer: 1
    explanation: A real queue persists jobs outside the web process and adds retries, visibility and separate scaling.
exercise:
  prompt: >
    The queue below delivers the job for registration 7 twice (at-least-once delivery after a worker crash), so the
    student gets two confirmation e-mails. Make `send_confirmation` idempotent: remember which registration ids were
    already confirmed in `sent` and skip duplicates with the message `skip 7 (already sent)`.
  language: python
  starter: |
    from collections import deque

    sent = set()

    def send_confirmation(registration_id):
        print(f"email sent for registration {registration_id}")

    queue = deque([7, 8, 7, 9])
    while queue:
        send_confirmation(queue.popleft())
    print("emails:", len(sent))
  expectedOutput: |
    email sent for registration 7
    email sent for registration 8
    skip 7 (already sent)
    email sent for registration 9
    emails: 3
  hint: Check "if registration_id in sent" first; otherwise send and add the id to sent.
  solution: |
    from collections import deque

    sent = set()

    def send_confirmation(registration_id):
        if registration_id in sent:
            print(f"skip {registration_id} (already sent)")
            return
        print(f"email sent for registration {registration_id}")
        sent.add(registration_id)

    queue = deque([7, 8, 7, 9])
    while queue:
        send_confirmation(queue.popleft())
    print("emails:", len(sent))
---

## Why it matters

When a student registers for an event, the Campus Events API currently sends the confirmation e-mail inside the
request. The SMTP server takes 1.5 seconds on a good day; on a bad day it times out after 30 seconds and the student
sees an error - even though the registration was saved. Organisers also want "export all attendees as PDF" (20
seconds) and a nightly reminder to 5,000 students. None of this belongs in the request/response cycle.

A **background job** system lets the request say "please do this soon" and return in milliseconds, while a
separate **worker** process does the slow work with retries. Every non-trivial Django application has one.

## The simple explanation

Three roles:

* **Producer** - your view or service. It *enqueues* a job: a function name plus JSON-serialisable arguments.
* **Broker / queue** - stores waiting jobs outside the web process (Redis, RabbitMQ, or a database table).
* **Worker** - a separate long-running process that takes jobs from the queue and runs them.

Rules that make background jobs reliable:

1. **Pass ids, not objects.** `send_confirmation(registration_id=42)`; the worker loads fresh data.
2. **Enqueue after commit.** Use `transaction.on_commit` so the worker never looks for a row that is not committed.
3. **Be idempotent.** Queues deliver *at least once*; a job may run twice.
4. **Retry with backoff.** Temporary failures (timeouts, 503s) are retried after 2, 4, 8... seconds; permanent
   failures go to a **dead-letter** list for a human to inspect.
5. **Keep jobs small.** One job per e-mail is easier to retry than one job for 5,000 e-mails.

Options in the Django ecosystem:

| Tool | Broker | Notes |
|---|---|---|
| Django 6.0 tasks framework (`django.tasks`) | pluggable | standard `@task` API; built-in backends run immediately or discard - a third-party backend provides real workers |
| Celery | Redis / RabbitMQ | the most widely used, retries, schedules (beat), routing - next module |
| RQ (django-rq) | Redis | simple, Pythonic |
| django-q2 | database / Redis | admin integration, schedules |

## Real-world analogy

A restaurant does not make the customer stand at the counter while the dish is cooked. The waiter writes an order
ticket (enqueue), clips it to the rail (queue) and immediately returns to the next table (fast response). Cooks
(workers) take tickets from the rail. If a dish fails, the cook remakes it a little later (retry). If the same ticket
is clipped twice by mistake, a good kitchen notices the table already got its soup (idempotency). If the oven is
broken, the ticket goes to the manager (dead-letter queue) instead of being retried forever.

## Visual explanation

```text
  POST /api/registrations/            broker (Redis)             worker process
  -----------------------            ---------------            -------------------------
  save registration
  on_commit -> enqueue  ---------->  [send_confirmation(42)] --> load Registration 42
  return 201 (40 ms)                 [build_pdf(7)]             send e-mail
                                                                 failure? -> retry in 2s, 4s, 8s
                                                                 still failing -> dead letter
```

## Code example

With the Django 6.0 tasks framework (Django 5.2 LTS projects use Celery or django-q2 instead - same ideas):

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

The retry-with-backoff idea in plain Python - press **Run**:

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

## Step-by-step walkthrough

1. `TASKS` configures the backend. `ImmediateBackend` runs the function right away, which keeps tests simple but
   gives no background execution - production needs a worker-backed backend or a tool such as Celery.
2. `@task` turns a module-level function into a task object; `.enqueue(...)` puts a call on the queue and returns a
   result handle you can check later.
3. The task takes `registration_id` and reloads the row with `select_related`, so it always works on current data.
4. `confirmation_sent_at` makes the job idempotent: a second delivery returns early instead of e-mailing again. The
   `update()` stamps the row without re-running signals.
5. `transaction.on_commit` guarantees the job is only queued if the registration really exists; if the
   transaction rolls back, nothing is enqueued.
6. The runnable example shows exponential backoff: 2, 4, 8 seconds between attempts. Real systems also add random
   *jitter* so thousands of failed jobs do not all retry at the same second.

## Common mistakes

* **Passing model instances or querysets** as job arguments - stale data or serialisation errors.
* **Enqueuing inside a transaction without `on_commit`** - the worker runs before the commit and gets `DoesNotExist`.
* **Non-idempotent jobs** - double e-mails, double charges. Guard with a flag, a unique constraint or an
  idempotency key.
* **Retrying everything forever** - permanent errors (invalid e-mail address) should fail fast and be recorded.
* **Huge jobs** - one job that loops over 5,000 students cannot be retried partially. Fan out into small jobs.
* **Forgetting to run the worker** in development and wondering why nothing happens.

## Mini assignment

Move the confirmation e-mail of the Campus Events API into a background job. Add a `confirmation_sent_at` field,
enqueue with `on_commit`, and write two tests: registering enqueues exactly one job, and running the job twice sends
exactly one e-mail (`django.core.mail.outbox` in tests). Then write down how your job behaves if the mail server is
down for ten minutes.

## Summary

* Slow or unreliable work goes to a queue; a separate worker runs it.
* Pass ids, enqueue on commit, make jobs idempotent, retry with exponential backoff and a dead-letter path.
* Django 6.0 adds a standard tasks API; Celery, RQ and django-q2 provide workers and brokers today.
* Next: **Celery**, the most common production job system for Django.
