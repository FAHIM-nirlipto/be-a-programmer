---
title: Dataclass ও Enum - যে ডেটা নিজেই নিজেকে বোঝায়
objectives:
  - "__post_init__-এ ডেটা যাচাই ও সম্পূর্ণ করা এবং খারাপ অবজেক্ট শুরুতেই ফিরিয়ে দেওয়া।"
  - "frozen, order, kw_only ও field() দিয়ে dataclass নিয়ন্ত্রণ করা এবং replace দিয়ে তার কপি বানানো।"
  - "ছড়ানো-ছিটানো স্ট্রিং ও সংখ্যার বদলে Enum ব্যবহার করা এবং value বা name দিয়ে member খুঁজে নেওয়া।"
  - "JSON-এর জন্য enum-সহ dataclass আর সাধারণ dictionary-র মধ্যে রূপান্তর করা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "গোল বন্ধনী value দিয়ে খোঁজে, চারকোনা বন্ধনী name দিয়ে। সাধারণ Enum-এর member কখনো তার কাঁচা মানের সমান হয় না।"
  - question: "`status == \"paid\"` এর তুলনায় `status == Status.PAID` লেখার প্রধান সুবিধা কী?"
    options:
      - "এটি অনেক দ্রুত চলে"
      - "Status.PIAD এর মতো বানান ভুল সাথে সাথে AttributeError দেয়, আর \"piad\" চুপচাপ কখনোই সমান হয় না"
      - "== দিয়ে স্ট্রিং তুলনা করা যায় না"
      - "Enum যেকোনো স্ট্রিংয়ের চেয়ে কম মেমরি নেয়"
    explanation: "ভুল বানানের স্ট্রিং কোনো error ছাড়াই ভুল উত্তর দেয়। ভুল বানানের member ঠিক সেই লাইনেই প্রোগ্রাম থামিয়ে দেয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "replace নতুন একটি অবজেক্ট বানায়, পুরোনোটি আগের মতোই থাকে। দুটি dataclass অবজেক্টের সব field সমান হলে অবজেক্ট দুটিও সমান।"
  - question: "`__post_init__` কখন চলে?"
    options:
      - "__init__ এর আগে, argument প্রস্তুত করতে"
      - "শুধু আপনি নিজে কল করলে"
      - "স্বয়ংক্রিয়ভাবে তৈরি __init__ এর শেষে, যখন সব field মান পেয়ে গেছে"
      - "যতবার কোনো field বদলায় ততবার"
    explanation: "সে কারণেই যাচাই আর হিসাব করা field-এর উপযুক্ত জায়গা এটি। পরে কোনো field-এ মান বসালে এটি আর চলে না।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "তুলনা হয় শুধু priority দিয়ে। priority সমান হলে আগের ক্রমই থাকে, আর compare=False থাকায় == এর হিসাব থেকেও title বাদ যায়।"
  - question: "`json.dumps(asdict(order))` তুলছে `TypeError: Object of type Status is not JSON serializable`। সবচেয়ে ভালো সমাধান কোনটি?"
    options:
      - "json.dumps(str(order)) লেখা"
      - "enum তুলে দিয়ে সব জায়গায় আবার স্ট্রিংয়ে ফিরে যাওয়া"
      - "dictionary-তে member-এর value বসানো, যেমন data[\"status\"] = order.status.value"
      - "dataclass-টিকে frozen করা"
    explanation: "asdict member-টিকে যেমন আছে তেমনই কপি করে। রূপান্তর করুন প্রোগ্রামের সীমানায় - বেরোনোর সময় .value, ঢোকার সময় Status(text) - আর ভেতরে enum-ই রাখুন।"
  - question: কোন ডেটার জন্য Enum মানানসই নয়?
    options:
      - "সপ্তাহের বারগুলো"
      - "দোকানের পণ্যের নাম, যা কর্মীরা রোজই যোগ করেন"
      - "একটি support ticket-এর অবস্থাগুলো"
      - "কোড যেসব পেমেন্ট পদ্ধতি সামলায়"
    explanation: "enum হলো কোডের ভেতরে লেখা একটি নির্দিষ্ট তালিকা। ব্যবহারকারীরা যে ডেটা যোগ করেন বা বদলান তার জায়গা ফাইলে বা ডেটাবেসে।"
exercise:
  prompt: >
    100 শতাংশের বেশি ছাড়ের কোনো মানে হয় না, অথচ class-টি তা মেনে নেয়। এমন একটি `__post_init__` যোগ করুন যা মান 0 থেকে
    100-এর বাইরে গেলে `percent must be 0-100` মেসেজসহ `ValueError` তোলে। class-এর নিচের লাইনগুলো বদলাবেন না।
  hint: "`__post_init__(self)` থেকে self.percent পড়া যায়। পাইথনে 0 <= x <= 100 লেখা চলে।"
---

## কেন এটা গুরুত্বপূর্ণ

এই লাইনটি দেখুন: `create("R-7", 2, True, "pd")`। `2` কী? `True` মানে কী? `"pd"` কি paid, নাকি pending? এমন কোড লেখার দিন
ঠিকই চলে, আর তিন মাস পরে কেউ তাতে হাত দেওয়ার সাহস পায় না। standard library-র দুটি ছোট জিনিস সমস্যাটির বেশিরভাগই মিটিয়ে
দেয়। **dataclass** একটি রেকর্ডকে দেয় নাম, নামওয়ালা field আর নিয়ম। **Enum** প্রতিটি অনুমোদিত পছন্দের একটি নাম দেয়। সহজ
dataclass আপনি OOP লেসনেই দেখেছেন। এখানে সেগুলো ব্যবহার করবেন পেশাদার কোডে যেভাবে করা হয়: যাচাই, নিরাপদ কপি আর JSON-এর সাথে
পরিষ্কার আদান-প্রদানসহ।

## সহজ ব্যাখ্যা

**Enum: নামের একটি নির্দিষ্ট তালিকা।** `Enum` থেকে inherit করা একটি class লিখবেন, প্রতিটি পছন্দের জন্য এক লাইন করে:

```python
from enum import Enum

class Status(Enum):
    PENDING = "pending"
    PAID = "paid"
    SHIPPED = "shipped"

s = Status.PAID
print(s.name, s.value, s is Status("paid"), Status["PAID"] is s)
print([member.value for member in Status])
```

প্রতিটি member একটিই থাকে, তাই `is` বা `==` দুটো দিয়েই তুলনা করা যায়। `Status("paid")` member খোঁজে তার **value** দিয়ে, আর
অচেনা মান পেলে `ValueError` তোলে। `Status["PAID"]` খোঁজে **name** দিয়ে। class-এর উপর লুপ চালালে সব member ক্রম অনুযায়ী আসে।

**Dataclass: যেসব সুইচ জানা দরকার।**

| লিখবেন | ফল |
|---|---|
| `@dataclass(frozen=True)` | তৈরির পরে আর field-এ মান বসানো যায় না |
| `@dataclass(order=True)` | `<`, `>` ও `sorted` কাজ করে, field-গুলো উপর থেকে নিচে তুলনা হয় |
| `@dataclass(kw_only=True)` | প্রতিটি argument নামসহ লিখতে হয় |
| `field(default_factory=list)` | প্রতিটি অবজেক্টের জন্য নতুন একটি লিস্ট |
| `field(compare=False)`, `field(repr=False)` | field-টি তুলনা থেকে, কিংবা প্রিন্ট করা রূপ থেকে বাদ |
| `field(init=False)` | এটি argument নয়; মান আপনি নিজে বসাবেন |

**`__post_init__`** চলে স্বয়ংক্রিয়ভাবে তৈরি `__init__` এর শেষে। মানগুলো সেখানে যাচাই করুন, আর যেসব field অন্য field-এর উপর
নির্ভর করে সেগুলো হিসাব করুন। আরও দুটি ফাংশন হলেই সেট পূর্ণ: `replace(obj, field=new)` বদলানো একটি কপি বানায়, আর `asdict(obj)`
বানায় একটি dictionary।

## বাস্তব জীবনের উপমা

Enum হলো সরকারি ফর্মের টিক দেওয়ার ঘরগুলো: অবিবাহিত, বিবাহিত, বিধবা/বিপত্নীক। টিক দেওয়ার ঘরে কেউ "ব্যাপারটা একটু জটিল" লিখতে
পারে না। dataclass হলো খোদ ফর্মটি, যার প্রতি লাইনে ছাপানো একটি লেবেল আছে। আর `__post_init__` হলেন জানালার ওপাশের সেই কর্মী, যিনি
সিল মারার আগে ফর্মটা দেখে নেন: "জন্মতারিখ লেখেননি, একটু পূরণ করে দিন।" জানালায় ধরা পড়া ভুলের দাম এক মিনিট। এক বছর পরে
আর্কাইভে ধরা পড়লে দাম এক সপ্তাহ।

## ছবিতে ব্যাখ্যা

```text
 বাইরে (লেখা, JSON)              ভেতরে (আপনার প্রোগ্রাম)          আবার বাইরে

 {"id": "R-7",                   Order(                            {"id": "R-7",
  "status": "paid",   --------->    id="R-7",          --------->   "status": "paid",
  "total": 450}       Status(..)    status=Status.PAID,  .value     "total": 450}
                      __post_init__ total=450)           asdict
                          |
                          +--> মান খারাপ? ValueError এখানেই, তিন ফাংশন পরে নয়
```

## কোড উদাহরণ

একটি কুরিয়ার কোম্পানির পার্সেল নির্দিষ্ট কয়েকটি অবস্থার ভেতর দিয়ে যায়। নিয়মগুলো থাকে ডেটার একদম পাশেই।

```python
from dataclasses import dataclass, field, replace
from enum import Enum


class State(Enum):
    BOOKED = "booked"
    ON_THE_WAY = "on the way"
    DELIVERED = "delivered"
    RETURNED = "returned"

    def is_final(self):
        return self in (State.DELIVERED, State.RETURNED)


NEXT = {
    State.BOOKED: {State.ON_THE_WAY},
    State.ON_THE_WAY: {State.DELIVERED, State.RETURNED},
}


@dataclass(frozen=True, kw_only=True)
class Parcel:
    code: str
    weight: float
    state: State = State.BOOKED
    fee: int = field(init=False)

    def __post_init__(self):
        if self.weight <= 0:
            raise ValueError(f"weight must be positive, got {self.weight}")
        object.__setattr__(self, "fee", 60 if self.weight <= 1 else 60 + round((self.weight - 1) * 20))

    def move_to(self, new_state):
        if new_state not in NEXT.get(self.state, set()):
            raise ValueError(f"{self.state.value} -> {new_state.value} is not allowed")
        return replace(self, state=new_state)


p = Parcel(code="DHK-19", weight=2.5)
print(p)
q = p.move_to(State.ON_THE_WAY).move_to(State.DELIVERED)
print(p.state.name, q.state.name, q.state.is_final())

for attempt in (lambda: q.move_to(State.BOOKED), lambda: Parcel(code="X", weight=0)):
    try:
        attempt()
    except ValueError as e:
        print("refused:", e)
```

## ধাপে ধাপে বিশ্লেষণ

1. Enum একটি class, তাই তার মেথড থাকতে পারে। "পার্সেলটির কাজ কি শেষ?" - এই প্রশ্নের উত্তর `is_final` এক জায়গায় রাখে।
2. `NEXT` প্রতিটি অবস্থার সাথে তার পরের সম্ভাব্য অবস্থাগুলো জুড়ে দেয়। member-গুলো hashable, তাই dict-এর key হিসেবে আর set-এ রাখা
   যায়। শেষ অবস্থাগুলোর কোনো entry নেই, আর `NEXT.get(..., set())` সেটিকে বানায় "কিছুই অনুমোদিত নয়"।
3. `kw_only=True` থাকায় লিখতেই হয় `Parcel(code="DHK-19", weight=2.5)`। কল দেখেই সব বোঝা যায়, আর argument ওলটপালট হওয়ার সুযোগ
   নেই। এতে default ছাড়া field-ও default-ওয়ালা field-এর পরে বসতে পারে।
4. `fee`-তে আছে `field(init=False)`: বাইরে থেকে এর মান দেওয়া যায় না। `__post_init__` এটি হিসাব করে: 60 টাকা, সাথে বাড়তি 1.5
   কেজির জন্য কেজিপ্রতি 20 টাকা, মোট `90`।
5. class-টি frozen, তাই `__post_init__`-ও সরাসরি `self.fee = ...` লিখতে পারে না। এর স্বীকৃত উপায় হলো `object.__setattr__`, তবে শুধু
   এই জায়গাতেই। দেখতে খারাপ লাগলে হিসাব করা মানের জন্য property ব্যবহার করুন।
6. `move_to` পার্সেলটিকে বদলায় না। `replace` নতুন একটি বানায়, আর `__post_init__` আবার চলে সেটিকে যাচাই করে। তাই `p` এখনো
   `BOOKED`, আর `q` হলো `DELIVERED`।
7. দুটি ভুল চেষ্টার শেষ হয় `refused: delivered -> booked is not allowed` আর `refused: weight must be positive, got 0` দিয়ে।
   `lambda` শুধু কলটিকে `try`-এর ভেতরে পৌঁছানো পর্যন্ত পিছিয়ে দেয়।

## আরেকটি উদাহরণ

এবার প্রোগ্রাম আর বাইরের দুনিয়ার সীমানা। JSON থেকে টিকিট পড়ব, জরুরি অনুযায়ী সাজাব, তারপর আবার লিখে দেব।

```python
import json
from dataclasses import asdict, dataclass, field
from enum import Enum, IntEnum


class Priority(IntEnum):
    HIGH = 1
    NORMAL = 2
    LOW = 3


class Topic(Enum):
    BILLING = "billing"
    TECHNICAL = "technical"


@dataclass(order=True)
class Ticket:
    priority: Priority
    number: int
    topic: Topic = field(compare=False)
    tags: list[str] = field(default_factory=list, compare=False, repr=False)


def from_dict(d):
    return Ticket(Priority[d["priority"]], d["number"], Topic(d["topic"]), d.get("tags", []))


def to_dict(t):
    return asdict(t) | {"priority": t.priority.name, "topic": t.topic.value}


text = """[{"number": 7, "priority": "NORMAL", "topic": "billing"},
           {"number": 9, "priority": "HIGH", "topic": "technical", "tags": ["login"]},
           {"number": 4, "priority": "NORMAL", "topic": "refund"}]"""

tickets = []
for d in json.loads(text):
    try:
        tickets.append(from_dict(d))
    except ValueError as e:
        print("ticket", d["number"], "skipped:", e)

for t in sorted(tickets):
    print(t.priority.name, t.number, json.dumps(to_dict(t)))
print(Priority.HIGH < Priority.LOW)
```

এখানে নতুন যা আছে:

* `IntEnum`-এর member একই সাথে সংখ্যাও, তাই `<` আর সাজানো কাজ করে। সাধারণ `Enum`-এর কোনো ক্রম নেই; `<` দিলে `TypeError` উঠত।
  ক্রমের সত্যিই কোনো অর্থ থাকলেই `IntEnum` নিন।
* `order=True` আগে `priority`, তারপর `number` তুলনা করে। `compare=False` থাকায় topic আর tags তাতে ঢোকে না।
* `Priority[...]` পড়ে name দিয়ে আর `Topic(...)` পড়ে value দিয়ে - JSON-এ যেটা আছে সেই অনুযায়ী। অচেনা topic সীমানাতেই আটকে যায়:
  `ticket 4 skipped: 'refund' is not a valid Topic`।
* `asdict(t) | {...}` সব field নেয়, তারপর যে দুটি JSON-এ লেখা হিসেবে যাবে সেগুলো বদলে দেয়। প্রথমে প্রিন্ট হয় 9 নম্বর টিকিট, যাতে
  আছে `"priority": "HIGH", "number": 9, "topic": "technical", "tags": ["login"]`।

## সাধারণ ভুলগুলো

* **member-কে তার value-র সাথে তুলনা করা।** সাধারণ `Enum`-এ `Status.PAID == "paid"` হলো `False`। আগে `Status(text)` দিয়ে লেখাটি
  রূপান্তর করুন। (Python 3.11 থেকে আছে `StrEnum`, যার member-গুলো নিজেরাই স্ট্রিং।)
* **দুই বন্ধনীর পার্থক্য ভুলে যাওয়া।** value যদি `"paid"` হয়, `Status("PAID")` তোলে `ValueError`। গোল বন্ধনী মানে value, চারকোনা
  বন্ধনী মানে name।
* **annotation টাইপ যাচাই করে, এমন ভাবা।** `weight: float` লেখা থাকলেও `"heavy"` ঢুকে যায়। যা গুরুত্বপূর্ণ তা `__post_init__`-এ
  যাচাই করতে হবে।
* **frozen গভীর পর্যন্ত কাজ করে, এমন ভাবা।** frozen অবজেক্টে নতুন লিস্ট বসানো যায় না, কিন্তু ভেতরের লিস্টটি ঠিকই বড় হতে পারে।
  ভেতরের জিনিসও বদলানো নিষেধ হলে tuple ব্যবহার করুন।
* **একই value-র দুটি member।** দ্বিতীয়টি প্রথমটির alias হয়ে যায় আর লুপ থেকে হারিয়ে যায়। এটি ঠেকাতে class-এর উপরে `enum` module-এর
  `@unique` বসান।
* **যে ডেটা বদলায় তার জন্য enum।** পণ্যের নাম বা শহরের জায়গা টেবিলে, কোডে নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **ট্রাফিক লাইট।** `RED = 30`, `YELLOW = 5` ও `GREEN = 40` (সেকেন্ড) দিয়ে `Light` নামের একটি Enum লিখুন। class-এর উপর লুপ চালিয়ে
   পুরো একটি চক্রের দৈর্ঘ্য প্রিন্ট করুন। *প্রত্যাশিত:* `75`।
2. **নিরাপদ খোঁজা।** `parse(text)` লিখুন, যা এই লেসনের `Status` থেকে মিলে যাওয়া member ফেরত দেয়, অচেনা মানে দেয় `None`, আর বড়
   হাতের অক্ষর ও স্পেস উপেক্ষা করে। `" Paid "` ও `"lost"` দিয়ে দেখুন। *প্রত্যাশিত:* `Status.PAID None`।
3. **সাজানো খেলোয়াড়।** `points` ও `name` নিয়ে `Player` নামের একটি ordered dataclass লিখুন। `(30, "Mim")`, `(45, "Rafi")` ও
   `(30, "Anik")`-কে বড় থেকে ছোট ক্রমে সাজিয়ে নামগুলো প্রিন্ট করুন। *প্রত্যাশিত:* `['Rafi', 'Mim', 'Anik']`।

তৃতীয়টিতে `Rafi, Anik, Mim` এলে ভেবে দেখুন, points সমান হলে `reverse=True` নামগুলোর সাথে কী করে।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি ক্লিনিকের মডেল বানান। booked, waiting, with doctor, done ও missed অবস্থা নিয়ে `Visit` নামের একটি Enum লিখুন, সাথে কোন
ধাপের পরে কোনটি চলে তার একটি টেবিল। রোগী, ফোন, একটি সময় ও একটি অবস্থা নিয়ে `Appointment` নামের frozen dataclass লিখুন।
`__post_init__`-এ যাচাই করুন যে নাম ফাঁকা নয় আর সময়টির time zone আছে। পার্সেলের উদাহরণের মতো `move_to` যোগ করুন, JSON থেকে তিনটি
appointment লোড করুন (একটির অবস্থা হবে অচেনা), আর প্রতিটির জন্য একটি করে লাইন ও খারাপটির জন্য পরিষ্কার একটি মেসেজ প্রিন্ট করুন।

## সারসংক্ষেপ

* Enum প্রতিটি অনুমোদিত পছন্দের নাম দেয়; বানান ভুল হলে চুপচাপ অসমান না হয়ে সাথে সাথে ধরা পড়ে।
* `Status("paid")` খোঁজে value দিয়ে, `Status["PAID"]` খোঁজে name দিয়ে, আর লুপ সব member দেয়।
* `__post_init__` dataclass যাচাই ও সম্পূর্ণ করে, ফলে অবৈধ অবজেক্ট তৈরিই হয় না।
* `frozen=True` আর `replace` মিলে নিরাপদ কপি দেয়; বাকিটা ঠিক করে `order`, `kw_only` ও `field()`।
* রূপান্তর করুন সীমানায়: ঢোকার সময় লেখা থেকে enum, বেরোনোর সময় `.value` বা `.name`।
* এরপর: **iterator ও generator**, এইমাত্র যে লুপগুলো ব্যবহার করলেন তার পেছনের যন্ত্র।
