---
id: dj-signals
title: "Signals: Reacting to Model Events"
module: dj-signals
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [dj-db-optimization]
objectives:
  - Explain the observer pattern behind Django signals and list the built-in model signals.
  - Write receivers with @receiver for post_save and post_delete and connect them in AppConfig.ready().
  - Use dispatch_uid and transaction.on_commit to avoid duplicate and premature side effects.
  - Decide when a signal is the wrong tool and an explicit service function is better.
challenges: [dj-signals-ch-dispatcher]
quiz:
  - type: choice
    question: Which operation does NOT send post_save for each affected row?
    options:
      - "registration.save()"
      - "Registration.objects.create(...)"
      - "Registration.objects.filter(event=e).update(status='cancelled')"
      - "registration.save(update_fields=['status'])"
    answer: 2
    explanation: QuerySet.update() runs a single SQL UPDATE and sends no pre_save/post_save signals. bulk_create and bulk_update also skip them.
  - type: choice
    question: Where should you import your signals module so the receivers are connected exactly once at startup?
    options:
      - "In models.py of every app"
      - "In the ready() method of the app's AppConfig"
      - "In settings.py"
      - "In each view that needs them"
    answer: 1
    explanation: Django calls AppConfig.ready() once when the app registry is loaded - the documented place to import signal receivers.
  - type: output
    question: This mimics a dispatcher. What does it print?
    code: |
      receivers = []
      def connect(fn):
          if fn not in receivers:
              receivers.append(fn)
      def welcome(name): print("welcome", name)
      def audit(name): print("audit", name)
      connect(welcome); connect(audit); connect(welcome)
      for r in receivers:
          r("rina")
    answer: |
      welcome rina
      audit rina
    explanation: Receivers run in connection order, and connecting the same function object twice is ignored - Django deduplicates by the receiver's identity (or by dispatch_uid).
  - type: choice
    question: A post_save receiver sends a confirmation e-mail, but sometimes the e-mail goes out even though the registration was rolled back. What fixes it?
    options:
      - "Use pre_save instead"
      - "Wrap the e-mail in transaction.on_commit(...) so it runs only after the transaction commits"
      - "Add dispatch_uid"
      - "Call save() twice"
    answer: 1
    explanation: post_save fires inside the transaction, before COMMIT. transaction.on_commit defers the side effect until the data is really stored.
exercise:
  prompt: >
    The module that connects the e-mail receiver is imported twice (a common mistake), so every registration sends
    two e-mails. Each import creates a new function object, so identity-based deduplication cannot help. Add
    `dispatch_uid` support to `connect`: if a receiver with the same uid is already connected, ignore the new one.
    Then the output should show one e-mail per registration.
  language: python
  starter: |
    class Signal:
        def __init__(self):
            self.receivers = []

        def connect(self, receiver, dispatch_uid=None):
            self.receivers.append((dispatch_uid, receiver))

        def send(self, sender, **kwargs):
            return [(r, r(sender=sender, **kwargs)) for _, r in self.receivers]

    post_save = Signal()

    def import_signals_module():
        def send_confirmation(sender, instance, created, **kwargs):
            if created:
                print(f"email: you are registered for {instance}")
        post_save.connect(send_confirmation, dispatch_uid="registration-confirmation")

    import_signals_module()
    import_signals_module()

    post_save.send("Registration", instance="Robotics Fair", created=True)
    post_save.send("Registration", instance="Robotics Fair", created=False)
    print("receivers:", len(post_save.receivers))
  expectedOutput: |
    email: you are registered for Robotics Fair
    receivers: 1
  hint: In connect, return early when dispatch_uid is not None and any stored uid equals it.
  solution: |
    class Signal:
        def __init__(self):
            self.receivers = []

        def connect(self, receiver, dispatch_uid=None):
            if dispatch_uid is not None and any(uid == dispatch_uid for uid, _ in self.receivers):
                return
            self.receivers.append((dispatch_uid, receiver))

        def send(self, sender, **kwargs):
            return [(r, r(sender=sender, **kwargs)) for _, r in self.receivers]

    post_save = Signal()

    def import_signals_module():
        def send_confirmation(sender, instance, created, **kwargs):
            if created:
                print(f"email: you are registered for {instance}")
        post_save.connect(send_confirmation, dispatch_uid="registration-confirmation")

    import_signals_module()
    import_signals_module()

    post_save.send("Registration", instance="Robotics Fair", created=True)
    post_save.send("Registration", instance="Robotics Fair", created=False)
    print("receivers:", len(post_save.receivers))
---

## Why it matters

When a student registers for an event, several things should happen: a confirmation e-mail, an entry in the audit
log, a cached seat count that must be refreshed. Sometimes the code that creates the registration lives in a
third-party app or in Django itself (creating a `User`), and you cannot or should not edit it. Django **signals** let
one part of the code announce "a registration was saved" and let other parts react, without the sender knowing who
is listening.

Signals are also one of the most misused Django features. Teams that hide business logic in signals end up with
"spooky action at a distance": a `save()` that sends e-mails, charges cards and nobody knows why. You need to know
both how to use them and when not to.

## The simple explanation

A signal is a **broadcast**. There is one sender and any number of **receivers** (plain functions). When the sender
calls `signal.send(...)`, every connected receiver is called, in the order they were connected.

Built-in signals you will meet:

| Signal | Sent |
|---|---|
| `pre_save` / `post_save` | before / after `Model.save()` (`created=True` for inserts) |
| `pre_delete` / `post_delete` | around `Model.delete()` and cascades |
| `m2m_changed` | when a many-to-many relation changes |
| `request_started` / `request_finished` | around each HTTP request |
| `user_logged_in` / `user_logged_out` | from `django.contrib.auth` |

Receivers get the sender (the model class), the `instance` and extra keyword arguments - always accept `**kwargs`
so new arguments in future Django versions do not break you.

## Real-world analogy

Signals are a **fire alarm**. The person who presses the button (the sender) does not phone the fire brigade, the
security desk and every office. They press one button; whoever is subscribed reacts. That decoupling is the strength.
The weakness: if someone wires the alarm to also order pizza, a fire drill becomes very confusing - which is why you
should not hide important business logic behind the alarm.

## Visual explanation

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

## Code example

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

A custom signal for a domain event:

```python norun
# events/domain_signals.py
from django.dispatch import Signal

event_cancelled = Signal()          # documented kwargs: event, reason

# in a service function:
# event_cancelled.send(sender=Event, event=event, reason="venue flooded")
```

## Step-by-step walkthrough

1. `@receiver(post_save, sender=Registration)` connects the function only for `Registration` saves; without
   `sender` it would run for **every** model in the project.
2. `dispatch_uid` gives the connection a unique name, so importing the module twice cannot connect it twice.
3. `created` distinguishes insert from update. Many bugs come from sending "welcome" mails on every update.
4. `cache.delete(...)` is a good signal job: small, fast, idempotent and not business-critical.
5. `transaction.on_commit` delays the e-mail until the surrounding transaction commits. If the request fails and
   rolls back, no e-mail is sent. Passing the primary key to a background task (next modules) keeps the request fast.
6. `AppConfig.ready()` is called once at startup; importing `signals` there executes the decorators.
7. A **custom signal** such as `event_cancelled` documents a domain event other apps can subscribe to.

## Common mistakes

* **Expecting signals for bulk operations.** `QuerySet.update()`, `bulk_create()` and `bulk_update()` send no
  `post_save`; raw SQL sends nothing.
* **Receivers never connected** because `signals.py` is not imported in `ready()`, or `INSTALLED_APPS` lists
  `"events"` and the `AppConfig` is not the default one.
* **Heavy work in receivers** - signals run synchronously in the request. Sending an e-mail inside `post_save`
  makes every registration slow and fails it if the mail server is down.
* **Calling `instance.save()` inside a `post_save` receiver** for the same model - infinite recursion unless you
  guard it or use `update()`.
* **Business logic in signals.** "Registering charges the fee" should be an explicit `register_student()` service
  function that the view calls, readable top to bottom and easy to test.

## Mini assignment

Add a `post_save` receiver that writes an `AuditLog(action, model, object_id)` row for every created or updated
`Event`, and a `post_delete` receiver for deletions. Write a test that creates, updates and deletes an event and
asserts three audit rows. Then call `Event.objects.filter(...).update(title="x")` and observe - and document - that
no audit row is written.

## Summary

* A signal broadcasts an event; connected receivers run synchronously in connection order.
* Use `@receiver(signal, sender=Model, dispatch_uid=...)` and import receivers in `AppConfig.ready()`.
* `created` tells inserts from updates; `transaction.on_commit` delays side effects until the data is committed.
* Bulk operations and `update()` send no model signals.
* Keep receivers small; prefer explicit service functions for business rules. Next: **caching**.
