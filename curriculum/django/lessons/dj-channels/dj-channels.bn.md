---
title: "Django Channels দিয়ে WebSocket: যে পেজ নিজে নিজে আপডেট হয়"
objectives:
  - সাধারণ রিকোয়েস্ট থেকে WebSocket কোথায় আলাদা এবং এর জন্য Django-র ASGI কেন লাগে তা ব্যাখ্যা করা।
  - এমন একটি consumer লেখা যা user যাচাই করে, group-এ যোগ দেয় এবং ব্রাউজারে JSON পাঠায়।
  - সাধারণ Django কোড থেকে Redis channel layer দিয়ে খোলা পেজগুলোতে broadcast করা।
  - এমন বার্তা ডিজাইন করা যা হারিয়ে গেলে বা reconnect হলেও সমস্যা হয় না, এবং consumer টেস্ট করা।
quiz:
  - question: channel layer কী কাজে লাগে?
    options:
      - "chat-এর বার্তা স্থায়ীভাবে জমা রাখতে"
      - "আলাদা server process-এ থাকা connection-গুলোর মধ্যে বার্তা পৌঁছে দিতে"
      - "WebSocket connection encrypt করতে"
      - "অনেক ব্যবহারকারী online থাকলে ডেটাবেসের জায়গা নিতে"
    explanation: প্রতিটি process শুধু নিজের খোলা socket-গুলোকেই চেনে। যে process-এ ঘটনা ঘটেছে সেখান থেকে, আগ্রহী ব্রাউজারগুলো যেসব process-এ আছে সেখানে বার্তা বয়ে নেয় channel layer, সাধারণত Redis। স্থায়ীভাবে এটি কিছুই জমা রাখে না।
  - question: Channels বার্তার type থেকে handler-এর নাম বানায়। এটি কী প্রিন্ট করে?
    explanation: dot-গুলো underscore হয়ে যায়, তাই consumer-এ হুবহু এই নামের একটি মেথড থাকতে হবে। বানানে অমিল হলে consumer-এ error ওঠে।
  - question: connect()-এ consumer accept()-এর আগেই close() কল করল। ব্রাউজার কী দেখবে?
    options:
      - "socket খুলবে, কিন্তু চুপ থাকবে"
      - "handshake প্রত্যাখ্যাত হবে, socket কখনো খুলবেই না"
      - "পেজটি reload হবে"
      - "ব্রাউজার Django-র login পেজ দেখাবে"
    explanation: accept করার আগে close করা মানে handshake ফিরিয়ে দেওয়া; Daphne তখন HTTP 403 দেয়। JavaScript কোড শুধু একটি close event পায়।
  - question: একটি async consumer সরাসরি Event.objects.get(pk=7) কল করল। কী হবে?
    options:
      - "কাজ করবে, কারণ ORM সবসময়ই asynchronous"
      - "Django SynchronousOnlyOperation তুলবে; database_sync_to_async অথবা async মেথড aget() ব্যবহার করতে হবে"
      - "কুয়েরিটি Redis সার্ভারে চলবে"
      - "socket বন্ধ না হওয়া পর্যন্ত কুয়েরিটি অপেক্ষা করবে"
    explanation: blocking কুয়েরি একই event loop-এর সব connection থামিয়ে দিত, তাই Django সেটি চালাতে রাজি হয় না। database_sync_to_async কুয়েরিটি একটি thread-এ চালায়।
  - question: group-এর এই ছোট মডেলটি কী প্রিন্ট করে?
    explanation: একটি connection একই সময়ে কয়েকটি group-এ থাকতে পারে। একটি থেকে বের হলে অন্যগুলোতে কোনো প্রভাব পড়ে না।
  - question: আসন সংখ্যার counter-এর জন্য কোন বার্তাটির ডিজাইন সবচেয়ে নিরাপদ?
    options:
      - '{"change": -1}'
      - '{"left": 39}'
      - '{"message": "someone registered"}'
      - '{"html": "<b>39</b>"}'
    explanation: বার্তা হারাতে পারে। একটি "-1" হারালে reload না করা পর্যন্ত পেজ ভুল দেখাবে, কিন্তু সম্পূর্ণ মান পাঠালে পরের বার্তাটিই পর্দা ঠিক করে দেয়।
  - question: production-এ in-memory channel layer আর দুটি server process। ব্যবহারকারীরা কী দেখবেন?
    options:
      - "সবই চলবে, শুধু একটু ধীরে"
      - "কিছু পেজ আপডেট হবে, কিছু হবে না - কোন process connection-টি ধরে আছে তার উপর নির্ভর করবে"
      - "Django চালুই হবে না"
      - "সব বার্তা দুবার করে আসবে"
    explanation: InMemoryChannelLayer-এ প্রতিটি process-এর আলাদা layer থাকে। বার্তা শুধু একই process-এর socket-এ পৌঁছায়, ব্যবহারকারীর চোখে যা এলোমেলো লাগে। channels_redis ব্যবহার করুন।
exercise:
  prompt: >
    channel layer-এর এই মডেলটি প্রতিটি বার্তা সব খোলা পেজে পাঠিয়ে দেয়। `group_send` এমনভাবে ঠিক করুন যাতে শুধু ওই group-এর
    সদস্যরাই বার্তা পায়। যে group নেই, তার কোনো সদস্যও নেই।
  hint: inbox-এর বদলে groups.get(group, set())-এর উপর লুপ চালান।
---

## কেন এটা গুরুত্বপূর্ণ

Robotics Fair-এর রেজিস্ট্রেশন খুলবে সকাল 10:00 টায়। দুইশো শিক্ষার্থী একই পেজের দিকে তাকিয়ে আছে, সেখানে লেখা "40 seats left"।
10:01-এ আসন বাকি 3টি, অথচ প্রতিটি খোলা পেজে তখনো 40, কারণ সাধারণ Django পেজ হলো একটি ছবি: তোলার মুহূর্তে যা সত্যি ছিল, শুধু
তা-ই দেখায়। শিক্ষার্থীরা Register চাপে, পায় "event is full", আর রেগে গিয়ে বার্তা লেখে।

প্রতিটি ব্রাউজারকে প্রতি সেকেন্ডে আবার জিজ্ঞেস করতে বলা যায়। তাতে সেকেন্ডে 200টি রিকোয়েস্ট হবে, শুধু "কিছুই বদলায়নি" শোনার জন্য।
**WebSocket**-এ connection খোলা থাকে, আর খবর থাকলে সার্ভার নিজেই জানায়। **Django Channels** Django-কে এই ক্ষমতা দেয়, আর
আপনার মডেল, session ও login আগের মতোই থাকে।

## সহজ ব্যাখ্যা

সাধারণ রিকোয়েস্ট হলো প্রশ্ন ও উত্তর: ব্রাউজার জিজ্ঞেস করে, Django উত্তর দেয়, শেষ। WebSocket-ও শুরু হয় একটি HTTP রিকোয়েস্ট
দিয়ে (এর নাম *handshake*), কিন্তু তারপর সেটি খোলা থাকে এবং দুই পক্ষই যখন খুশি বার্তা পাঠাতে পারে।

Django-র চিরচেনা deployment-এর পেছনে থাকা interface WSGI জানেই না যে একটি connection এক ঘণ্টা বেঁচে থাকতে পারে। **ASGI** জানে,
তাই Channels প্রজেক্ট চলে Daphne বা Uvicorn-এর মতো ASGI সার্ভারে। নতুন শব্দ মাত্র চারটি:

| শব্দ | অর্থ | কিসের মতো |
|---|---|---|
| **Consumer** | `connect`, `receive_json`, `disconnect` সহ একটি ক্লাস | একটি view |
| **Scope** | connection-এর তথ্য: user, path, header | `request` |
| **Group** | কয়েকটি connection-এর একটি নাম দেওয়া দল, যেমন `event.7` | একটি mailing list |
| **Channel layer** | process থেকে process-এ বার্তা বয়ে নেয়, সাধারণত Redis দিয়ে | একটি ডাকঘর |

প্রতিটি খোলা connection-এর জন্য consumer-এর একটি *instance* থাকে। তাই সে `self`-এ কথা মনে রাখতে পারে; দুটি রিকোয়েস্টের মাঝে
একটি view যা পারে না।

সাধারণ কোড সাধারণই থাকে: শিক্ষার্থীরা আগের মতোই `POST /api/v2/events/7/register/` দিয়ে রেজিস্ট্রেশন করে, আপনার তৈরি permission ও
validation সহ। WebSocket দিয়ে যায় শুধু *খবরটুকু*। এতে consumer ছোট থাকে।

## বাস্তব জীবনের উপমা

হাসপাতালের বহির্বিভাগের কথা ভাবুন। Channels না থাকলে প্রতিটি রোগী এক মিনিট পরপর কাউন্টারে গিয়ে জিজ্ঞেস করেন, "আমার সিরিয়াল
এসেছে?" নার্সের দিন কেটে যায় "না" বলতে বলতে। Channels থাকলে রোগীরা *নিজের* ডাক্তারের অপেক্ষাকক্ষে (group) বসে থাকেন, আর মাইকে
পরের নম্বরটি ঘোষণা হয়। নার্স একবার বলেন, ওই ঘরের সবাই শোনেন। পাশের ঘরের লোকজন শোনেন না।

এক তলা থেকে আরেক তলায় মাইকের যে তার গেছে, সেটিই channel layer। আর ঘোষণার সময় আপনি ওয়াশরুমে থাকলে সেটি আর শুনলেন না; আপনার জন্য
কেউ দ্বিতীয়বার বলবে না। তাই ভালো নার্স বলেন "এখন 39 নম্বর", "পরের জন আসুন" নয়।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

এই লেসন Channels 4.3, channels_redis 4.3 ও Django 6.1 দিয়ে পরীক্ষা করা; Channels 4.3-এর তালিকায় Django 5.2-ও আছে। ইনস্টল
করুন `pip install "channels[daphne]" channels_redis` দিয়ে।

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

যে সাধারণ কোড রেজিস্ট্রেশন সেভ করে, commit-এর পরে সে-ই খবরটি পাঠায়:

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

ব্রাউজারে:

```javascript norun
function watchSeats(eventId, show) {
  const scheme = location.protocol === "https:" ? "wss" : "ws";
  const socket = new WebSocket(`${scheme}://${location.host}/ws/events/${eventId}/seats/`);
  socket.onmessage = (e) => show(JSON.parse(e.data).left);
  socket.onclose = () => setTimeout(() => watchSeats(eventId, show), 3000);   // try again
}
watchSeats(7, (left) => { document.querySelector("#seats").textContent = `${left} seats left`; });
```

## ধাপে ধাপে বিশ্লেষণ

1. `ProtocolTypeRouter` connection-এর ধরন দেখে: HTTP যায় সাধারণ Django-তে, WebSocket যায় আপনার consumer-এ।
2. `AuthMiddlewareStack` session cookie পড়ে user-কে `scope["user"]`-এ রাখে। ব্রাউজারের `WebSocket` অবজেক্ট `Authorization`
   header পাঠাতে পারে না, তাই শুধু JWT ব্যবহার করা frontend-এর অন্য পথ লাগে, যেমন API থেকে নেওয়া স্বল্পস্থায়ী একটি ticket।
3. `AllowedHostsOriginValidator` `Origin` header-কে `ALLOWED_HOSTS`-এর সাথে মেলায়। WebSocket-এ CORS-এর নিয়ম খাটে না, তাই এটি না
   থাকলে অন্য domain-এর পেজ আপনার ব্যবহারকারীর cookie দিয়ে socket খুলে ফেলতে পারত।
4. `connect` সংখ্যাটি পড়ার **আগে** group-এ যোগ দেয়। উল্টো করলে, দুই ধাপের মাঝখানে হওয়া রেজিস্ট্রেশনের খবর যেত এমন group-এ, যেখানে
   পেজটি তখনো যোগই দেয়নি, ফলে খবরটি সে পেত না।
5. `accept`-এর পরপরই পেজ বর্তমান মানটি পায়। তাই reconnect করা পেজও সঙ্গে সঙ্গে ঠিক তথ্য দেখায়।
6. `group_send` ব্রাউজারকে ডাকে না। সে group-এর প্রতিটি consumer-এর `seats_changed` মেথড ডাকে, আর ব্রাউজার কী দেখবে তা ঠিক করে
   ওই মেথড।
7. channel layer asynchronous; `async_to_sync` দিয়ে সাধারণ ফাংশনও এটি ব্যবহার করতে পারে।
8. `on_commit` জরুরি ঠিক সেই কারণে, যে কারণে Celery-তে জরুরি: যে ডেটা এখনো rollback হতে পারে, তা কখনো ঘোষণা করবেন না।
9. `disconnect` group থেকে বের হয়ে যায়। process ক্র্যাশ করে এটি না চললেও group-এর এন্ট্রির মেয়াদ একসময় নিজেই শেষ হয়।

## আরেকটি উদাহরণ

channel layer বার্তা পৌঁছানোর নিশ্চয়তা দেয় না। প্রতিটি connection-এর একটি queue আছে, যার ধারণক্ষমতা (**capacity**) সীমিত
(default 100টি বার্তা)। ধীর একটি ফোন queue খালি করতে না পারলে তার পরের বার্তাগুলো ফেলে দেওয়া হয়। এই মডেলে capacity 3, আর এখানে
বার্তার দুটি ডিজাইন তুলনা করা হয়েছে।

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

এখানে নতুন যা আছে:

* দুটি ফোনই একই দুটি বার্তা হারায়, অর্থাৎ নেটওয়ার্ক দুজনের জন্যই সমান খারাপ। আউটপুট `real=35 change-page=37 state-page=37`,
  তারপর `real=34 change-page=36 state-page=34`, তারপর `dropped: 2 2`।
* ভিড়ের পরে দুটি পেজই ভুল দেখায়। পার্থক্য ধরা পড়ে *পরের* বার্তায়: সম্পূর্ণ মানটি পেজ ঠিক করে দেয়, কিন্তু পরিবর্তনের যোগফল কেউ
  reload না করা পর্যন্ত ভুলই থাকে।
* তাই অবস্থা (state) ছোট হলে ধাপ নয়, **পুরো অবস্থাটিই** পাঠান। ছোট না হলে (যেমন chat) প্রতিটি বার্তা id সহ ডেটাবেসে রাখুন, আর
  reconnect-এর পরে পেজ যা মিস করেছে তা নিজেই এনে নিক।

## সাধারণ ভুলগুলো

* **production-এ InMemoryChannelLayer।** তখন প্রতিটি process-এর layer আলাদা। আপনার ল্যাপটপে ঠিকঠাক চলে, কিন্তু দুটি worker হলে কেউ
  আপডেট পায়, কেউ পায় না। শুধু টেস্টে ব্যবহার করুন।
* **handler-এর নাম না মেলা।** `seats.changed` type-এর জন্য লাগে `seats_changed`। নাহলে consumer
  `ValueError: No handler for message type seats.changed` তোলে এবং ওই connection শেষ হয়ে যায়।
* **শুধু পেজে user যাচাই করা।** socket-এর URL সরাসরিও খোলা যায়, তাই যেকোনো API endpoint-এর মতো `connect`-কেও *এই* ইভেন্টের
  permission দেখতে হবে।
* **async consumer-এ blocking কল।** `time.sleep`, `requests.get` বা সরাসরি ORM কল ওই event loop-এর সবাইকে থামিয়ে দেয়।
* **consumer-এ ভারী কাজ করা।** কাজটি Celery-কে দিন, শেষ হলে task-ই `group_send` কল করুক।
* **আসা বার্তাকে বিশ্বাস করা।** `receive_json`-এ যা আসে, POST body-র মতোই serializer দিয়ে যাচাই করুন।
* **proxy-র কথা ভুলে যাওয়া।** WebSocket path-এর জন্য Nginx-এ `Upgrade` ও `Connection` header লাগে, নাহলে handshake শুধু
  production-এই ফেল করবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এগুলোতে শুধু সাধারণ পাইথন লাগবে।

1. **Handler-এর নাম।** `handler(message)` লিখুন, যা type থেকে মেথডের নাম ফেরত দেয়। `chat.message`, `seats.changed` ও `ping`
   দিয়ে পরীক্ষা করুন। *প্রত্যাশিত:* `chat_message seats_changed ping`।
2. **capacity বাড়ল, সমস্যা একই।** উপরের উদাহরণে `CAPACITY = 5` দিয়ে রান করুন। তারপর burst বদলে করুন `(9, 1)`। *প্রত্যাশিত:*
   প্রথমবার দুটি পেজই সবসময় ঠিক এবং `dropped: 0 0`; দ্বিতীয়বার পেজের শেষ লাইন `real=30 change-page=34 state-page=30` এবং
   `dropped: 4 4`।
3. **কে শুনবে?** Rina আছে `event.7`-এ, Tom `event.7` ও `event.9` দুটিতেই, Mita `event.9`-এ। Tom-এর connection বন্ধ হলো।
   তারপর প্রতিটি group-এ একটি করে বার্তা গেল। set দিয়ে মডেল করার আগে লিখুন কে কী পাবে। *প্রত্যাশিত:* Rina পায় 7-এর বার্তা,
   Mita পায় 9-এর বার্তা, Tom কিছুই পায় না।

বাস্তবে কিছু না পৌঁছালে এই ক্রমে দেখুন: পেজটি কি group-এ আছে, দুই পাশে group-এর নাম কি হুবহু এক, handler কি আছে, আর সব process কি
একই Redis ব্যবহার করছে?

## ছোট অ্যাসাইনমেন্ট

Campus Events-এ live আসন counter যোগ করুন। Docker-এ Redis চালান, দুই ব্রাউজারে দুজন user দিয়ে ইভেন্টের পেজ খুলুন, আর তৃতীয় একটি
window থেকে রেজিস্ট্রেশন করুন: reload ছাড়াই দুটি পেজ বদলাতে হবে। তারপর `channels.testing`-এর `WebsocketCommunicator` দিয়ে একটি
টেস্ট লিখুন: logged-in user হিসেবে connect করবে, `{"type": "seats", "left": 40}` আশা করবে, `register` কল করবে এবং 39 আশা
করবে। `TransactionTestCase` ব্যবহার করুন, কারণ সাধারণ `TestCase`-এর transaction-এর ভেতরে `on_commit` callback চলে না। শেষে
Redis কিছুক্ষণ বন্ধ রেখে লিখুন ব্যবহারকারী কী টের পাবেন।

## সারসংক্ষেপ

* WebSocket খোলা থাকে এবং সার্ভারকে আগে কথা বলতে দেয়; Django এটি চালায় ASGI ও Channels দিয়ে।
* consumer বাঁচে তার connection যতক্ষণ বাঁচে। `connect`-এ user যাচাই করে group-এ যোগ দিন, `disconnect`-এ বের হয়ে যান।
* `group_send` Redis দিয়ে সব process-এ পৌঁছায় এবং বার্তার type-এর সাথে নাম মেলে এমন মেথডটি ডাকে।
* সাধারণ কোড থেকে `async_to_sync` দিয়ে পাঠান, আর শুধু commit-এর পরে।
* বার্তা হারাতে পারে, তাই পুরো বর্তমান অবস্থা পাঠান এবং প্রতিবার connect হলে নতুন মান দিন।
* এরপর: পুরো Django প্রজেক্ট আত্মবিশ্বাসের সাথে **টেস্ট** করা।
