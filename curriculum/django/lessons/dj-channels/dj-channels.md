---
id: dj-channels
title: "WebSockets with Django Channels: Pages that Update Themselves"
module: dj-channels
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [dj-redis]
objectives:
  - Explain how a WebSocket differs from a normal request, and why Django needs ASGI for it.
  - Write a consumer that checks the user, joins a group and sends JSON to the browser.
  - Broadcast from ordinary Django code to open pages through a Redis channel layer.
  - Design messages that survive lost deliveries and reconnects, and test a consumer.
challenges: [dj-channels-ch-group-delivery, dj-channels-ch-silent-page]
quiz:
  - type: choice
    question: What is a channel layer needed for?
    options:
      - "To store chat messages permanently"
      - "To pass messages between connections that live in different server processes"
      - "To encrypt the WebSocket connection"
      - "To replace the database when many users are online"
    answer: 1
    explanation: Every process only knows its own open sockets. The channel layer, usually Redis, carries a message from the process where something happened to the processes that hold the interested browsers. It stores nothing permanently.
  - type: output
    question: Channels builds the handler name from the message type. What does this print?
    code: |
      message = {"type": "seats.changed", "left": 39}
      print(message["type"].replace(".", "_"))
    answer: "seats_changed"
    explanation: Dots become underscores, so the consumer needs a method with exactly this name. A spelling difference raises an error in the consumer.
  - type: choice
    question: In connect(), the consumer calls close() before accept(). What does the browser experience?
    options:
      - "The socket opens and stays silent"
      - "The handshake is rejected and the socket never opens"
      - "The page is reloaded"
      - "The browser shows the Django login page"
    answer: 1
    explanation: Closing before accepting refuses the handshake; Daphne answers with HTTP 403. The JavaScript code only sees a close event.
  - type: choice
    question: An async consumer calls Event.objects.get(pk=7) directly. What happens?
    options:
      - "It works, because the ORM is always asynchronous"
      - "Django raises SynchronousOnlyOperation; use database_sync_to_async or the async method aget()"
      - "The query runs on the Redis server"
      - "The query is delayed until the socket closes"
    answer: 1
    explanation: A blocking query would stop every connection served by the same event loop, so Django refuses. database_sync_to_async runs it in a thread.
  - type: output
    question: What does this small group model print?
    code: |
      groups = {"event.7": {"rina", "tom"}, "event.9": {"mita"}}
      groups["event.7"].discard("tom")
      groups["event.9"].add("rina")
      print(sorted(groups["event.7"]), sorted(groups["event.9"]))
    answer: "['rina'] ['mita', 'rina']"
    explanation: A connection can be in several groups at the same time. Leaving one group does not touch the others.
  - type: choice
    question: Which message is the safest design for a seat counter?
    options:
      - '{"change": -1}'
      - '{"left": 39}'
      - '{"message": "someone registered"}'
      - '{"html": "<b>39</b>"}'
    answer: 1
    explanation: A message can be lost. After a lost "-1" the page is wrong until it is reloaded, but the next complete value repairs the display by itself.
  - type: choice
    question: In-memory channel layer, two server processes in production. What do users see?
    options:
      - "Everything works, only slower"
      - "Some pages update and others do not, depending on which process holds the connection"
      - "Django refuses to start"
      - "All messages arrive twice"
    answer: 1
    explanation: With InMemoryChannelLayer each process has its own private layer. A message reaches only the sockets in the same process, which looks random to users. Use channels_redis.
exercise:
  prompt: >
    This model of a channel layer sends every message to every open page. Fix `group_send` so that only the members
    of the given group receive it. A group that does not exist simply has no members.
  language: python
  starter: |
    groups = {}
    inbox = {"rina": [], "tom": [], "mita": []}

    def group_add(group, channel):
        groups.setdefault(group, set()).add(channel)

    def group_send(group, message):
        for channel in inbox:
            inbox[channel].append(message)

    group_add("event.7", "rina")
    group_add("event.7", "tom")
    group_add("event.9", "mita")
    group_send("event.7", 39)
    group_send("event.9", 5)
    group_send("event.1", 0)
    print(inbox)
  expectedOutput: "{'rina': [39], 'tom': [39], 'mita': [5]}"
  hint: Loop over groups.get(group, set()) instead of over inbox.
  solution: |
    groups = {}
    inbox = {"rina": [], "tom": [], "mita": []}

    def group_add(group, channel):
        groups.setdefault(group, set()).add(channel)

    def group_send(group, message):
        for channel in groups.get(group, set()):
            inbox[channel].append(message)

    group_add("event.7", "rina")
    group_add("event.7", "tom")
    group_add("event.9", "mita")
    group_send("event.7", 39)
    group_send("event.9", 5)
    group_send("event.1", 0)
    print(inbox)
---

## Why it matters

Registration for the Robotics Fair opens at 10:00. Two hundred students look at the same page, and it says "40 seats
left". At 10:01 there are 3 seats left, but every open page still says 40, because a normal Django page is a
photograph: true at the moment it was sent. Students press Register, get "event is full" and write angry messages.

You could let each browser ask again every second. That is 200 requests per second just to hear "nothing changed".
With a **WebSocket** the connection stays open, and the server speaks when there is news. **Django Channels** adds
this ability to Django, and lets you keep your models, sessions and login.

## The simple explanation

A normal request is question and answer: the browser asks, Django answers, finished. A WebSocket starts as an HTTP
request too (the *handshake*), but then it stays open, and both sides may send at any time.

WSGI, the interface behind classic Django deployments, has no idea of a connection that lives for an hour. **ASGI**
has, so Channels projects run on an ASGI server such as Daphne or Uvicorn. Four new words are enough:

| Term | Meaning | Compare with |
|---|---|---|
| **Consumer** | a class with `connect`, `receive_json`, `disconnect` | a view |
| **Scope** | data about the connection: user, path, headers | `request` |
| **Group** | a named set of connections, e.g. `event.7` | a mailing list |
| **Channel layer** | carries messages between processes, usually via Redis | a post office |

One consumer *instance* exists per open connection. That is why it can remember things in `self`, which a view
cannot do between two requests.

Ordinary code stays ordinary: students still register with `POST /api/v2/events/7/register/`, with the permissions
and validation you already have. Only the *news* travels over the WebSocket. This keeps the consumer small.

## Real-world analogy

Think of a hospital outpatient department. Without Channels, every patient walks to the desk each minute and asks,
"Is it my turn?" The nurse spends the day answering no. With Channels, patients sit in the waiting room of *their*
doctor (the group), and a loudspeaker announces the next number. The nurse speaks once and everybody in that room
hears it. The people in the next room do not.

The loudspeaker system between floors is the channel layer. And if you are in the washroom during the announcement,
you missed it; nobody repeats it for you. So a good nurse announces "now serving 39", not "next one, please".

## Visual explanation

```text
 browser of Rina            process A                    Redis                 process B        browser of Tom
     |                          |                  (channel layer)                 |                  |
     |-- GET /ws/events/7/ ---->| connect()                                        |<--- handshake ---|
     |<------ accept -----------| group_add("event.7") -->|<-- group_add ----------| connect()        |
     |<-- {"left": 40} ---------|                         |                        |-- {"left": 40} ->|
     |                          |                         |                        |                  |
     |   Mita: POST /register/ -> normal view, database commit                     |                  |
     |                          |-- group_send("event.7", {"type": "seats.changed", "left": 39})      |
     |                          |                         |                        |                  |
     |<-- {"left": 39} ---------| seats_changed()  <------+------> seats_changed() |-- {"left": 39} ->|
```

## Code example

This lesson was tested with Channels 4.3, channels_redis 4.3 and Django 6.1; Channels 4.3 also lists Django 5.2.
Install with `pip install "channels[daphne]" channels_redis`.

```python norun
# config/settings.py
INSTALLED_APPS = [
    "daphne",                  # first: gives runserver ASGI support
    # ... Django apps, rest_framework, events ...
]
ASGI_APPLICATION = "config.asgi.application"

CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels_redis.core.RedisChannelLayer",
        "CONFIG": {"hosts": [("127.0.0.1", 6379)]},
    },
}
```

```python norun
# config/asgi.py
import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django_asgi_app = get_asgi_application()          # must run before importing code that uses models

from channels.auth import AuthMiddlewareStack
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import AllowedHostsOriginValidator
from django.urls import path

from events.consumers import SeatConsumer

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": AllowedHostsOriginValidator(AuthMiddlewareStack(URLRouter([
        path("ws/events/<int:event_id>/seats/", SeatConsumer.as_asgi()),
    ]))),
})
```

```python norun
# events/consumers.py
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer

from .models import Event


class SeatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.group = None
        if not self.scope["user"].is_authenticated:
            await self.close()                     # before accept(): the handshake is rejected
            return
        event_id = self.scope["url_route"]["kwargs"]["event_id"]
        group = f"event.{event_id}"
        await self.channel_layer.group_add(group, self.channel_name)
        self.group = group
        seats = await self.seats_left(event_id)
        if seats is None:                          # no such event
            await self.close()
            return
        await self.accept()
        await self.send_json({"type": "seats", "left": seats})

    async def disconnect(self, close_code):
        if self.group:
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def seats_changed(self, event):          # receives {"type": "seats.changed", ...}
        await self.send_json({"type": "seats", "left": event["left"]})

    @database_sync_to_async
    def seats_left(self, event_id):
        event = Event.objects.filter(pk=event_id).first()
        if event is None:
            return None
        return event.capacity - event.registrations.count()
```

The normal code that saves a registration sends the news, after the commit:

```python norun
# events/services.py
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction

from .models import Event, Registration


def register(event_id, student):
    with transaction.atomic():
        event = Event.objects.select_for_update().get(pk=event_id)
        taken = event.registrations.count()
        if taken >= event.capacity:
            raise ValueError("event is full")
        Registration.objects.create(event=event, student=student)
        left = event.capacity - taken - 1
        transaction.on_commit(lambda: broadcast_seats(event_id, left))


def broadcast_seats(event_id, left):
    async_to_sync(get_channel_layer().group_send)(
        f"event.{event_id}", {"type": "seats.changed", "left": left})
```

In the browser:

```javascript norun
function watchSeats(eventId, show) {
  const scheme = location.protocol === "https:" ? "wss" : "ws";
  const socket = new WebSocket(`${scheme}://${location.host}/ws/events/${eventId}/seats/`);
  socket.onmessage = (e) => show(JSON.parse(e.data).left);
  socket.onclose = () => setTimeout(() => watchSeats(eventId, show), 3000);   // try again
}
watchSeats(7, (left) => { document.querySelector("#seats").textContent = `${left} seats left`; });
```

## Step-by-step walkthrough

1. `ProtocolTypeRouter` looks at the connection type: HTTP goes to normal Django, WebSocket goes to your consumers.
2. `AuthMiddlewareStack` reads the session cookie and puts the user into `scope["user"]`. The browser's `WebSocket`
   object cannot send an `Authorization` header, so a JWT-only frontend needs another way, for example a short-lived
   ticket fetched over the API.
3. `AllowedHostsOriginValidator` compares the `Origin` header with `ALLOWED_HOSTS`. CORS rules do not apply to
   WebSockets, so without it a page on another domain could open a socket with your user's cookie.
4. `connect` joins the group **before** it reads the number. The other way round, a registration between the two steps
   would be announced to a group this page has not joined yet, and the page would miss it.
5. After `accept` the page receives the current value at once. So a reconnected page is correct immediately.
6. `group_send` does not call the browser. It calls the method `seats_changed` of each consumer in the group, and
   that method decides what the browser may see.
7. The channel layer is asynchronous; `async_to_sync` lets a normal function use it.
8. `on_commit` matters for the same reason as with Celery: never announce data that may still be rolled back.
9. `disconnect` leaves the group. If a process crashes and this does not run, the group entry expires by itself.

## Another worked example

Channel layers do not guarantee delivery. Each connection has a queue with a limited **capacity** (100 messages
by default), and when a slow phone does not empty its queue, further messages for it are dropped. This model has a
capacity of 3 and compares two message designs.

```python
from collections import deque

CAPACITY = 3


class SlowPhone:
    def __init__(self, shown):
        self.shown = shown
        self.queue = deque()
        self.dropped = 0

    def deliver(self, message):
        if len(self.queue) >= CAPACITY:
            self.dropped += 1              # like a full channel: the message is lost
        else:
            self.queue.append(message)

    def catch_up(self):
        while self.queue:
            message = self.queue.popleft()
            self.shown = message["left"] if "left" in message else self.shown + message["change"]


by_change, by_state = SlowPhone(40), SlowPhone(40)
seats = 40
for burst in (5, 1):                       # five quick registrations, later one more
    for _ in range(burst):
        seats -= 1
        by_change.deliver({"change": -1})
        by_state.deliver({"left": seats})
    by_change.catch_up()
    by_state.catch_up()
    print(f"real={seats} change-page={by_change.shown} state-page={by_state.shown}")
print("dropped:", by_change.dropped, by_state.dropped)
```

What is new here:

* Both phones lose the same two messages, so the network is equally bad for both. The output is
  `real=35 change-page=37 state-page=37`, then `real=34 change-page=36 state-page=34`, then `dropped: 2 2`.
* After the burst both pages are wrong. The difference appears with the *next* message: the complete value repairs
  the page, while the sum of changes stays wrong until somebody reloads.
* So send **state**, not steps, whenever the state is small. When it is not (a chat, for example), save each message
  in the database with an id, and let the page fetch what it missed after a reconnect.

## Common mistakes

* **InMemoryChannelLayer in production.** Each process then has its own layer. It works on your laptop, and with two
  workers some users get updates and others do not. Use it for tests only.
* **A handler name that does not match.** The type `seats.changed` needs `seats_changed`. Otherwise the consumer
  raises `ValueError: No handler for message type seats.changed`, and that connection ends.
* **Checking the user only on the page.** The socket URL can be opened directly, so `connect` must check permission
  for *this* event, like any API endpoint.
* **Blocking calls in an async consumer.** `time.sleep`, `requests.get` or a direct ORM call stops everybody on that
  event loop.
* **Doing heavy work in the consumer.** Give it to Celery, and let the task call `group_send` when it is done.
* **Trusting received messages.** Validate what arrives in `receive_json` with a serializer, exactly like a POST body.
* **Forgetting the proxy.** Nginx needs the `Upgrade` and `Connection` headers for WebSocket paths, otherwise the
  handshake fails only in production.

## Try it yourself

Three short drills. They need plain Python only.

1. **Handler names.** Write `handler(message)`, which returns the method name for a type. Test `chat.message`,
   `seats.changed` and `ping`. *Expected:* `chat_message seats_changed ping`.
2. **More capacity, same problem.** In the worked example set `CAPACITY = 5` and run it. Then change the bursts to
   `(9, 1)`. *Expected:* first both pages are always right and `dropped: 0 0`; then the last line for the pages is
   `real=30 change-page=34 state-page=30` and `dropped: 4 4`.
3. **Who hears it?** Rina is in `event.7`, Tom in `event.7` and `event.9`, Mita in `event.9`. Tom's connection closes.
   Then one message goes to each group. Write down who receives what before you model it with sets.
   *Expected:* Rina gets the message for 7, Mita the one for 9, Tom gets nothing.

When something real does not arrive, check in this order: is the page in the group, is the group name identical on
both sides, does the handler exist, and do all processes use the same Redis?

## Mini assignment

Add the live seat counter to Campus Events. Run Redis in Docker, open the event page in two different browsers with
two users, and register in a third window: both pages must change without a reload. Then write a test with
`WebsocketCommunicator` from `channels.testing`: it connects as a logged-in user, expects `{"type": "seats", "left":
40}`, calls `register`, and expects 39. Use `TransactionTestCase`, because `on_commit` callbacks do not fire inside the
transaction of a normal `TestCase`. Finally stop Redis for a moment and describe what a user would notice.

## Summary

* A WebSocket stays open and lets the server speak first; Django serves it through ASGI and Channels.
* A consumer lives as long as its connection. Check the user and join a group in `connect`, leave it in `disconnect`.
* `group_send` reaches all processes through Redis and calls the method whose name matches the message type.
* Send from normal code with `async_to_sync`, and only after the commit.
* Messages can be lost, so send the full current state and give a fresh value on every connect.
* Next: **testing** the whole Django project with confidence.
