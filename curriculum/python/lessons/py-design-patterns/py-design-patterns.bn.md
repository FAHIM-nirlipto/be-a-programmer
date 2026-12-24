---
title: পাইথন Design Pattern
objectives:
  - design pattern কী এবং কেন অনেক ক্লাসিক pattern পাইথনে অনেক সরল তা ব্যাখ্যা করা।
  - ফাংশন দিয়ে Strategy, registry দিয়ে Factory এবং callback দিয়ে Observer বাস্তবায়ন করা।
  - কোড টেস্টযোগ্য ও loosely coupled রাখতে Adapter ও dependency injection ব্যবহার করা।
  - কখন একটি pattern মূল্য যোগ করে আর কখন সেটি over-engineering তা চিনতে পারা।
quiz:
  - question: পাইথনে Strategy pattern এর সবচেয়ে সরল বাস্তবায়ন প্রায়ই কোনটি?
    options:
      - একটি abstract base class এবং প্রতিটি strategy র জন্য একটি করে subclass
      - যে আচরণ ব্যবহার করতে হবে সেটিকে ফাংশন হিসেবে পাস করা (অথবা একটি dict থেকে বেছে নেওয়া)
      - একটি global ভেরিয়েবল
      - একটি metaclass
    explanation: ফাংশন হলো first-class অবজেক্ট, তাই "algorithm টি ভেতরে পাঠানো"র জন্য কোনো class hierarchy লাগে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: decorator ভিত্তিক registry হলো পাইথনসুলভ Factory - নতুন ফরম্যাট নিজেই নিজেকে register করে।
  - question: dependency injection কোন সমস্যা সমাধান করে?
    options:
      - কোড দ্রুত চালায়
      - অবজেক্ট তার সহযোগী (ডেটাবেস, ঘড়ি, HTTP client) বাইরে থেকে পায়, তাই সেগুলো বদলে দেওয়া যায় - যেমন টেস্টে fake
      - dependency encrypt করে
      - স্বয়ংক্রিয়ভাবে package ইনস্টল করে
    explanation: যে ক্লাস নিজের ভেতরেই ডেটাবেস connection তৈরি করে, সেই ডেটাবেস ছাড়া তাকে টেস্ট করা যায় না।
  - question: Singleton ক্লাসের বদলে প্রায়ই পাইথন module ব্যবহার করা হয় কেন?
    options:
      - module বেশি দ্রুত
      - একটি module একবারই import হয় এবং sys.modules এ cache থাকে, তাই তার অবজেক্টগুলো স্বাভাবিকভাবেই শেয়ার করা একক instance
      - পাইথনে Singleton নিষিদ্ধ
      - module এ state থাকতে পারে না
    explanation: module স্তরের অবজেক্ট আগে থেকেই singleton এর মতো আচরণ করে - বাড়তি বয়লারপ্লেট ছাড়াই। তবুও dependency স্পষ্টভাবে পাস করাই ভালো।
  - question: এটি কী প্রিন্ট করে?
    explanation: এটি Observer এর সবচেয়ে ছোট রূপ। callback গুলো যে ক্রমে যোগ হয়েছে সেই ক্রমেই চলে, প্রতিটি একই মান পায়।
  - question: আপনার কোডকে এমন একটি payment library ব্যবহার করতে হবে যার মেথড charge_cents(amount), কিন্তু অ্যাপের বাকি অংশ কল করে pay(taka)। কোন pattern সবচেয়ে মানানসই?
    options:
      - "Singleton"
      - "Adapter"
      - "Observer"
      - "Iterator"
    explanation: adapter হলো একটি পাতলা wrapper যা pay(taka) দেয়, মানটি রূপান্তর করে charge_cents কল করে। অ্যাপ্লিকেশনের বাকি অংশ অপরিবর্তিত থাকে।
  - question: একটি প্রোগ্রামে ঠিক একটি pricing rule আছে এবং দ্বিতীয়টির কোনো পরিকল্পনা নেই। আপনার কী লেখা উচিত?
    options:
      - একটি সাধারণ ফাংশন
      - abstract base class সহ একটি strategy dict
      - rule টি তৈরি করে এমন একটি factory
      - একটি singleton pricing manager
    explanation: আলাদা করার মতো আসল বৈচিত্র্য থাকলেই pattern কাজে আসে। একটি rule এর জন্য এটি শুধু পড়ার কোড বাড়ায়; দ্বিতীয় case এলে refactor করুন।
exercise:
  prompt: >
    ছোট একটি event bus (Observer) বাস্তবায়ন করুন। `subscribe(event, handler)` handler জমা রাখে; `publish(event, data)`
    সেই event এর প্রতিটি handler কে subscribe করার ক্রমে কল করে এবং কয়টি কল হলো তা ফেরত দেয়। প্রোগ্রাম প্রত্যাশিত
    লাইনগুলো প্রিন্ট করে।
  hint: একটি dict এ লিস্ট রাখুন - self.handlers.setdefault(event, []).append(handler)। publish এ self.handlers.get(event, []) এর উপর লুপ চালান।
---

## কেন এটা গুরুত্বপূর্ণ

ডেভেলপাররা বারবার একই ডিজাইন সমস্যার মুখোমুখি হন: "ছাড়ের নিয়ম গ্রাহকের ধরনের উপর নির্ভর করে", "আজ CSV তে export দরকার,
পরের মাসে Excel এ", "একটি order এর টাকা পরিশোধ হলে আরও পাঁচটি কাজ হতে হবে", "এই ক্লাস আসল payment API র সাথে কথা বলে,
তাই টেস্ট করতে পারছি না"। **Design pattern** হলো এমন বারবার আসা সমস্যার নামযুক্ত, পরীক্ষিত সমাধান। নাম জানা থাকলে টিম
দ্রুত যোগাযোগ করতে পারে ("এখানে একটি strategy ব্যবহার করি"), আর ইন্টারভিউতেও এগুলো আসে।

একটা ফাঁদ আছে: ক্লাসিক pattern তালিকা (1994 সালের "Gang of Four" বই) লেখা হয়েছিল C++ ও Java র জন্য। পাইথনে আছে first-class
ফাংশন, duck typing, decorator ও module, তাই অনেক pattern কয়েক লাইনে নেমে আসে - বা একেবারে মিলিয়ে যায়। পাইথনে Java ধাঁচের
pattern লেখা over-engineering এর একটি সাধারণ লক্ষণ।

## সহজ ব্যাখ্যা

| Pattern | সমস্যা | পাইথনসুলভ রূপ |
|---|---|---|
| **Strategy** | রানটাইমে algorithm বদলানো | একটি ফাংশন পাস করা, বা dict থেকে বেছে নেওয়া |
| **Factory** | নাম/config থেকে সঠিক অবজেক্ট তৈরি | dict registry, প্রায়ই decorator দিয়ে পূরণ করা |
| **Observer** | কিছু ঘটলে অনেক listener কে জানানো | callback এর একটি লিস্ট (event bus, signal) |
| **Adapter** | বেমানান interface কে মানানসই করা | কল অনুবাদ করে এমন ছোট wrapper ক্লাস/ফাংশন |
| **Dependency injection** | কলারকে সহযোগী সরবরাহ করতে দেওয়া | ডিফল্টসহ constructor/ফাংশন parameter |
| **Singleton** | ঠিক একটি শেয়ার করা instance | module স্তরের একটি অবজেক্ট (module একবারই import হয়) |
| **Decorator** | ফাংশনের চারপাশে আচরণ যোগ | `@decorator` (ভাষাতেই আছে) |
| **Iterator** | একটি collection পার হওয়া | generator (ভাষাতেই আছে) |

## বাস্তব জীবনের উপমা

pattern হলো নির্মাণের মানসম্মত কৌশলের মতো। "ভার বহনকারী দেয়াল", "cantilever", "open-plan রান্নাঘর" - প্রতিটি নাম একটি পুরো
সমাধান ও তার trade-off কে সংক্ষেপে বলে দেয়, তাই স্থপতিরা প্রতিটি beam আবার না এঁকেই ডিজাইন নিয়ে আলোচনা করতে পারেন। কিন্তু
বাগানের ছোট শেডে কেউ cantilever বসান না। আসল সমস্যা সমাধান করে এমন সবচেয়ে সরল কাঠামোটি বেছে নেওয়াও দক্ষতার অংশ।

## কোড উদাহরণ

```python
from dataclasses import dataclass, field
from typing import Callable, Protocol


# ---- Strategy: pricing rules are plain functions -------------------------
def regular(total: float) -> float:
    return total

def member(total: float) -> float:
    return total * 0.9

def festival(total: float) -> float:
    return total - 100 if total >= 1000 else total

PRICING: dict[str, Callable[[float], float]] = {"regular": regular, "member": member, "festival": festival}


# ---- Factory with a self-registering registry -----------------------------
EXPORTERS: dict[str, type] = {}

def exporter(fmt: str):
    def register(cls):
        EXPORTERS[fmt] = cls
        return cls
    return register

@exporter("csv")
class CsvExporter:
    def export(self, rows: list[dict]) -> str:
        header = ",".join(rows[0])
        return "\n".join([header] + [",".join(str(v) for v in r.values()) for r in rows])

@exporter("text")
class TextExporter:
    def export(self, rows: list[dict]) -> str:
        return "\n".join(" | ".join(f"{k}={v}" for k, v in r.items()) for r in rows)

def make_exporter(fmt: str):
    try:
        return EXPORTERS[fmt]()
    except KeyError:
        raise ValueError(f"unknown format {fmt!r}; choose from {sorted(EXPORTERS)}") from None


# ---- Adapter: a third-party SMS API with a different interface -------------
class LegacySmsApi:                                   # imagine this comes from a vendor SDK
    def transmit(self, phone_number: str, text_body: str) -> int:
        print(f"[sms to {phone_number}] {text_body}")
        return 202

class Notifier(Protocol):
    def send(self, to: str, message: str) -> bool: ...

class SmsAdapter:                                     # makes LegacySmsApi look like a Notifier
    def __init__(self, api: LegacySmsApi):
        self.api = api
    def send(self, to: str, message: str) -> bool:
        return self.api.transmit(phone_number=to, text_body=message) == 202


# ---- Dependency injection: collaborators come from outside -----------------
@dataclass
class CheckoutService:
    notifier: Notifier
    pricing: Callable[[float], float] = regular
    sent: list[str] = field(default_factory=list)

    def checkout(self, customer: str, phone: str, total: float) -> float:
        final = round(self.pricing(total), 2)
        if self.notifier.send(phone, f"Thanks {customer}, you paid {final}"):
            self.sent.append(customer)
        return final


rows = [{"sku": "PEN", "qty": 2}, {"sku": "INK", "qty": 1}]
print(make_exporter("csv").export(rows))
print(make_exporter("text").export(rows))

service = CheckoutService(notifier=SmsAdapter(LegacySmsApi()), pricing=PRICING["festival"])
print(service.checkout("Rina", "+8801700000000", 1250))


class FakeNotifier:                                  # a test double - no real SMS sent
    def __init__(self):
        self.messages: list[tuple[str, str]] = []
    def send(self, to: str, message: str) -> bool:
        self.messages.append((to, message))
        return True

fake = FakeNotifier()
test_service = CheckoutService(notifier=fake, pricing=member)
assert test_service.checkout("Tamim", "123", 200) == 180.0
print("test passed:", fake.messages)
```

## ধাপে ধাপে বিশ্লেষণ

1. **Strategy**: প্রতিটি pricing rule একই signature এর সাধারণ একটি ফাংশন। `PRICING` নাম (config ফাইল, ডেটাবেস কলাম বা CLI
   flag থেকে আসা) কে ফাংশনের সাথে জোড়ে। নতুন rule মানে একটি ফাংশন আর dict এর একটি entry যোগ করা - কোনো `if/elif` শৃঙ্খল
   সম্পাদনা করতে হয় না।
2. **Factory**: module import হওয়ার সময় `@exporter("csv")` ক্লাসটিকে একটি নামে register করে। `make_exporter` একটি স্ট্রিংকে
   অবজেক্টে পরিণত করে এবং অজানা নামের জন্য সহায়ক error দেয়। factory তে হাত না দিয়েই plugin নতুন ফরম্যাট যোগ করতে পারে।
3. **Adapter**: `LegacySmsApi.transmit(phone_number=..., text_body=...)` বাকি কোডের প্রত্যাশিত `send(to, message)` interface
   এর সাথে মেলে না। `SmsAdapter` এক কলকে অন্য কলে অনুবাদ করে। vendor বদলালে শুধু adapter বদলায়।
4. `Notifier` হলো একটি `Protocol`: মিলে যায় এমন `send` মেথড থাকলেই গ্রহণযোগ্য - এমন duck typing যা type checker বোঝে।
5. **Dependency injection**: `CheckoutService` নিজের notifier তৈরি করে না, pricing ও বেছে নেয় না; সেগুলো সে গ্রহণ করে।
   production কোড পাঠায় SMS adapter ও festival rule।
6. টেস্ট পাঠায় একটি `FakeNotifier` যা শুধু message রেকর্ড করে। কোনো network নেই, SMS এর খরচ নেই, পুরোপুরি deterministic - এটিই
   DI এর বাস্তব লাভ, আর এ কারণেই এখানকার অন্য যেকোনো pattern এর চেয়ে এটি বেশি গুরুত্বপূর্ণ।
7. **Observer** আসছে অনুশীলনে: একটি event bus যা subscribe করা প্রতিটি callback কল করে। Django signal আর GUI event handler ও
   একই ধারণা।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আচরণ বেছে নেওয়া ও অবজেক্ট তৈরি করা হয়েছিল। আরেকটি ঘন ঘন আসা চাহিদা হলো **undo**: প্রতিটি পরিবর্তন ফিরিয়ে নেওয়া
যেতে হবে। **Command** pattern প্রতিটি কাজকে তা উল্টানোর উপায়সহ জমা রাখে। পাইথনে একটি command শুধু দুটি ফাংশনের জোড়াই হতে
পারে।

```python
cart: dict[str, int] = {}
history: list[tuple] = []


def set_qty(item: str, qty: int) -> None:
    if qty:
        cart[item] = qty
    else:
        cart.pop(item, None)


def run(label: str, do, undo) -> None:
    do()
    history.append((label, undo))
    print(f"{label:12} {cart}")


def change(item: str, qty: int) -> None:
    before = cart.get(item, 0)              # remember the old value now
    run(f"{item} -> {qty}", lambda: set_qty(item, qty), lambda: set_qty(item, before))


def undo_last() -> None:
    if not history:
        print("nothing to undo")
        return
    label, undo = history.pop()
    undo()
    print(f"undo {label}: {cart}")


change("tea", 2)
change("rice", 1)
change("tea", 5)
undo_last()
undo_last()
undo_last()
undo_last()
```

এখানে নতুন যা আছে:

* একটি **command** হলো ডেটা হিসেবে জমা রাখা একটি কাজ: এখানে একটি label এবং তা উল্টানোর ফাংশন।
* command তৈরির সময় `before` পড়া হয়, আর `lambda` একটি closure যা সেটি ধরে রাখে। এজন্যই `tea -> 5` undo করলে `2` ফিরে আসে।
* `history` একটি **stack**: শেষ পরিবর্তনটি সবার আগে undo হয়। editor এর Ctrl+Z ও একই কাঠামোতে চলে।
* রান করলে বাড়তে থাকা cart সহ `tea -> 2`, `rice -> 1` ও `tea -> 5` প্রিন্ট হয়, তারপর `undo tea -> 5: {'tea': 2,
  'rice': 1}`, `undo rice -> 1: {'tea': 2}`, `undo tea -> 2: {}` এবং শেষে `nothing to undo`।

## সাধারণ ভুলগুলো

* **শুধু pattern এর খাতিরে pattern** - কখনো বদলায় না এমন দুটি rule এর জন্য `AbstractPricingStrategyFactory`। একটি ফাংশন দিয়ে
  শুরু করুন; দ্বিতীয় বা তৃতীয় বৈচিত্র্য সত্যিই দেখা দিলে pattern এ refactor করুন।
* যেখানে একটি ফাংশন বা `@property` যথেষ্ট সেখানে **Java ধাঁচের getter/setter ও শুধু ক্লাস ভিত্তিক strategy**।
* **`__new__` এর কারসাজি দিয়ে Singleton ক্লাস।** এগুলো লুকানো global state তৈরি করে ও টেস্ট করা কঠিন করে। একটি module অবজেক্ট
  ব্যবহার করুন, আরও ভালো হয় instance টি পাস করলে।
* কোডজুড়ে ছড়িয়ে থাকা **type স্ট্রিং এর উপর লম্বা `if/elif` শৃঙ্খল** - লক্ষণ যে dict dispatch (Strategy/Factory) সাহায্য করবে।
* **লুকানো side effect ও অস্পষ্ট ক্রমের Observer।** handler ছোট রাখুন, ক্রমটি লিখে রাখুন, আর নিশ্চিত করুন একটি ব্যর্থ handler
  যেন চুপচাপ অন্যগুলোকে থামিয়ে না দেয় (অথবা ইচ্ছে করেই দেয়)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। সবগুলোই Playground-এ চলে।

1. **dict থেকে Strategy।** `add`, `multiply` ও `max` কে `"sum"`, `"product"` ও `"max"` key এর পেছনে রাখুন এবং প্রতিটি `6` ও
   `7` এ প্রয়োগ করুন। *প্রত্যাশিত:* `13`, `42`, `7`।
2. **নিজে নিজে register হওয়া registry।** ফাংশনগুলো dict এ জমা রাখে এমন একটি `@command("name")` decorator লিখুন, `hello` ও
   `bye` যোগ করুন এবং নাম দিয়ে একটি কল করুন। *প্রত্যাশিত:* বেছে নেওয়া ফাংশনের message, আর অজানা নামের জন্য আপনার নিজের স্পষ্ট
   message।
3. **ঘড়ি inject করুন।** `greeting(now_hour)` লিখুন যেখানে `now_hour` ঘণ্টা ফেরত দেওয়া একটি ফাংশন, যাতে 12 টার আগে বলে
   `Good morning`। `lambda: 9` ও `lambda: 15` দিয়ে টেস্ট করুন। *প্রত্যাশিত:* `Good morning`, তারপর `Good afternoon`।

যে pattern ই ব্যবহার করুন, এক বাক্যে বলুন সেটি কোন পরিবর্তনটি সহজ করবে।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি "report" টুল বানান। ডেটার সারি আসে একটি **source** থেকে (`CsvSource`, `ListSource` - দুটিতেই `rows()` মেথড, যা একটি
Protocol দিয়ে বর্ণিত)। আউটপুট যায় exporter এর একটি **factory** দিয়ে (`csv`, `text`, `markdown`)। মোট হিসাবে ব্যবহার হয় dict
থেকে বেছে নেওয়া একটি **strategy** (`sum`, `average`, `max`)। সবকিছু একটি `ReportService` এ inject করুন। fake source দিয়ে
সাধারণ `assert` ভিত্তিক দুটি টেস্ট লিখুন, এবং কমেন্টে ব্যাখ্যা করুন কোন অংশে কোন pattern ব্যবহার হয়েছে আর সেটি ছাড়া আপনি কী
লিখতেন।

## সারসংক্ষেপ

* design pattern পরীক্ষিত সমাধানের নাম দেয়; পাইথনে অনেকগুলোই সাধারণ ফাংশন, dict ও decorator হয়ে যায়।
* Strategy = ফাংশন পাস করা/বেছে নেওয়া; Factory = registry dict; Observer = callback এর লিস্ট; Adapter = অনুবাদকারী wrapper;
  Singleton = module অবজেক্ট।
* dependency injection (সহযোগী বাইরে থেকে পাস করা) সবচেয়ে মূল্যবান অভ্যাস - এতে fake দিয়ে কোড টেস্ট করা যায়।
* pattern ব্যবহার করুন যখন সেটি আসল পুনরাবৃত্তি বা coupling সরায়, তার আগে নয়।
* এরপর: সঠিক কোডকে দ্রুত করা - **performance ও profiling**।
