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
  - type: output
    question: A nightly reminder for 10 students is fanned out into jobs of at most 4 students each. What does this print?
    code: |
      student_ids = list(range(1, 11))
      jobs = [student_ids[i:i + 4] for i in range(0, len(student_ids), 4)]
      print(len(jobs), jobs[-1])
    answer: "3 [9, 10]"
    explanation: The slices start at index 0, 4 and 8, giving [1..4], [5..8] and the shorter last chunk [9, 10]. Small jobs can be retried one by one; if the last chunk fails, the first eight students are not e-mailed again.
  - type: choice
    question: "A view enqueues send_confirmation(registration_id) inside transaction.atomic(), without on_commit. In production the job sometimes fails with Registration.DoesNotExist, yet the row is there when you look later. Why?"
    options:
      - "The broker changed the id while the job was waiting"
      - "The worker picked the job up before the web process committed the transaction, so the new row was not visible to it yet"
      - "Workers can only read rows that are older than one second"
      - "The registration was deleted and created again"
    answer: 1
    explanation: Enqueuing is fast and the worker is a different process with its own database connection; it cannot see uncommitted rows. transaction.on_commit enqueues only after COMMIT, so the row always exists when the job runs.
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

## Another worked example

The backoff example retried one job until it worked. A real worker handles many jobs and must decide, for every
failure, between "try again later" and "give up and tell a human". This small worker loop does exactly that with a
retry limit and a **dead-letter** list - press **Run**.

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

What is new here:

* **The attempt number travels with the job.** Each queue entry is `(registration_id, attempt)`; a retry is simply
  the same id appended again with `attempt + 1`. Real brokers store this counter in the message.
* **Two kinds of failure, two reactions.** A `TimeoutError` is temporary, so job 8 is retried and succeeds on its
  second attempt. A `PermanentError` (job 9, invalid address) would fail the same way every time, so it goes to the
  dead-letter list at once.
* **Retries are limited.** Job 10 never succeeds; after `MAX_ATTEMPTS` it stops instead of circling forever.
* **A failing job does not block the others.** The retry goes to the back of the queue, so `sent 8` is printed
  after job 9 and job 10 had their turn. The full output is:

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

## Common mistakes

* **Passing model instances or querysets** as job arguments - stale data or serialisation errors.
* **Enqueuing inside a transaction without `on_commit`** - the worker runs before the commit and gets `DoesNotExist`.
* **Non-idempotent jobs** - double e-mails, double charges. Guard with a flag, a unique constraint or an
  idempotency key.
* **Retrying everything forever** - permanent errors (invalid e-mail address) should fail fast and be recorded.
* **Huge jobs** - one job that loops over 5,000 students cannot be retried partially. Fan out into small jobs.
* **Forgetting to run the worker** in development and wondering why nothing happens.

## Try it yourself

Three short drills in plain Python. Write each one in the Playground, run it, and compare with the expected result.

1. **Backoff with a ceiling.** Print the delays for attempts 1 to 6 with base 2 seconds, doubling each time, but
   never longer than 20 seconds. *Expected:* `[2, 4, 8, 16, 20, 20]`.
2. **Fan out.** You have 23 student ids (`range(1, 24)`) and each job may carry at most 5 of them. Build the list of
   jobs and print the number of jobs and the size of the last one. *Expected:* `5 3`.
3. **Idempotency key.** Process the payment jobs `[("pay-1", 500), ("pay-2", 300), ("pay-1", 500)]`, where the
   first item is an idempotency key. Charge each key only once and print the total charged. *Expected:* `800`.

If a result differs, print the queue at the start of every round - seeing what is waiting explains most queue bugs.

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
