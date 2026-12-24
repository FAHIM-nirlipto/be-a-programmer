---
title: "ক্লাস, অবজেক্ট ও Dataclass"
objectives:
  - "ক্লাস ও অবজেক্ট (instance) কী তা সহজ ভাষায় ব্যাখ্যা করা।"
  - "__init__, instance attribute ও self ব্যবহার করা মেথডসহ একটি ক্লাস লেখা।"
  - "Instance attribute ও class attribute-এর পার্থক্য করা।"
  - "Boilerplate ক্লাসের জায়গায় @dataclass ব্যবহার করা, ডিফল্ট মান ও field(default_factory=...) সহ।"
quiz:
  - question: মেথডের ভেতরে `self` কী?
    options:
      - "ক্লাসটির নিজের জন্য Python-এর সংরক্ষিত একটি keyword"
      - "যে অবজেক্টের (instance) উপর মেথডটি কল হয়েছে, প্রথম আর্গুমেন্ট হিসেবে আপনাআপনি পাস হওয়া"
      - "সব অবজেক্টের ভাগাভাগি করা একটি global ভেরিয়েবল"
      - "__init__-এর রিটার্ন মান"
    explanation: "account.deposit(50) পরিণত হয় Account.deposit(account, 50)-এ। self নামটি কেবল রীতি, তবে সবসময় এটিই ব্যবহার করুন।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "প্রতিটি অবজেক্টের নিজস্ব value attribute আছে, তাই a-তে click করলে b বদলায় না।"
  - question: "Dataclass-এর ফিল্ড হিসেবে `items: list = []` প্রত্যাখ্যাত হয় কেন?"
    options:
      - "Dataclass-এ লিস্ট চলে না"
      - "Mutable ডিফল্ট সব instance ভাগাভাগি করত, তাই dataclass ValueError তুলে field(default_factory=list) চায়"
      - "ফিল্ডের নাম বহুবচন হতে পারে না"
      - "এটি গ্রহণ করা হয়; কেবল dict প্রত্যাখ্যাত হয়"
    explanation: "সব অবজেক্টের জন্য একটিমাত্র ভাগের লিস্ট একটি ক্লাসিক বাগ। field(default_factory=list) প্রতিটি instance-এর জন্য নতুন লিস্ট বানায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "@dataclass বানিয়ে দেয় __init__, পাঠযোগ্য __repr__ এবং ফিল্ড তুলনা করা একটি __eq__।"
  - question: "ক্লাস body-তে একটি class attribute `rate = 0.05` ডিফাইন করা আছে। একটি অবজেক্টে `acc.rate = 0.1` করার পর কী হয়?"
    options:
      - "এখন সব অবজেক্টের rate 0.1"
      - "কেবল acc নিজের instance attribute rate = 0.1 পায়; অন্য অবজেক্টগুলো এখনো ক্লাসের মান 0.05 দেখে"
      - "AttributeError ওঠে"
      - "class attribute-টি মুছে যায়"
    explanation: "Instance-এর মাধ্যমে assign করলে একটি instance attribute তৈরি হয়, যা কেবল ওই অবজেক্টের জন্য class attribute-কে আড়াল করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "members হলো ক্লাসে রাখা একটিমাত্র লিস্ট। append সেই ভাগের লিস্টটি বদলায়, তাই সব instance তা দেখে। লিস্টটি বরং __init__-এ তৈরি করুন।"
  - question: "`x = Dog(\"Rex\", 3)` এবং `y = x`। তারপর `y.age = 4`। `x.age` কত?"
    options:
      - "3, কারণ y একটি কপি"
      - "4, কারণ x ও y একই অবজেক্টের দুটি নাম"
      - "AttributeError"
      - "None"
    explanation: "Assignment কখনো অবজেক্ট কপি করে না। দুটি নামই একটি instance-কে নির্দেশ করে।"
exercise:
  prompt: >
    `BankAccount` ক্লাসটি সম্পূর্ণ করুন। `deposit` balance-এ যোগ করবে এবং `withdraw` বিয়োগ করবে, তবে কেবল যথেষ্ট টাকা
    থাকলে - নইলে `Insufficient funds` প্রিন্ট করে balance অপরিবর্তিত রাখবে। এরপর প্রোগ্রামটি প্রিন্ট করবে `Rina: 70`।
  hint: "মেথডের ভেতরে self.balance ব্যবহার করুন। withdraw-তে বিয়োগের আগে amount-কে self.balance-এর সাথে তুলনা করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

এতদিন আপনার প্রোগ্রাম ডেটা রেখেছে আলগা ভেরিয়েবল ও ডিকশনারিতে, আর আচরণ রেখেছে আলাদা আলাদা ফাংশনে। 50 লাইনে এটি চলে।
5,000 লাইনে গিয়ে আপনি একই পাঁচটি ডিকশনারি বিশটি ফাংশনে পাস করতে থাকেন, আর "customer" ডিকশনারিতে কোন কোন key থাকার কথা
তা কারও মনে থাকে না।

**ক্লাস** ডেটা আর সেই ডেটার উপর কাজ করা ফাংশনগুলোকে একসাথে বাঁধতে দেয়। আপনি যত Python লাইব্রেরি ব্যবহার করবেন -
`datetime`, `pathlib.Path`, Django model, `requests.Response` - প্রায় সবই ক্লাস দিয়ে গড়া, তাই ক্লাস পড়তে ও লিখতে পারা
একটি মূল পেশাদার দক্ষতা। **Dataclass** (Python 3.7+) "মূলত ডেটা ধরে রাখে এমন ক্লাস" - এই খুব প্রচলিত ক্ষেত্রে টাইপিংয়ের
বেশিরভাগ কাজ কমিয়ে দেয়।

## সহজ ব্যাখ্যা

* **ক্লাস** হলো একটি নকশা (blueprint)। একটি অবজেক্ট কী ডেটা রাখবে আর কী করতে পারবে তা এটি বর্ণনা করে।
* **অবজেক্ট** (একে **instance**-ও বলে) হলো সেই নকশা থেকে বানানো একটি বাস্তব জিনিস।
* **Attribute** হলো অবজেক্টে রাখা ডেটা (`acc.balance`)।
* **মেথড** হলো ক্লাসের ভেতরে ডিফাইন করা ফাংশন (`acc.deposit(50)`)।
* `__init__` হলো সেই মেথড যা নতুন অবজেক্ট তৈরি হওয়ার ঠিক পরেই Python আপনাআপনি কল করে। এর কাজ শুরুর attribute গুলো
  বসানো।
* `self` হলো যে অবজেক্টের উপর মেথডটি কাজ করছে। Python আপনার হয়ে এটি পাস করে।

```python
class Dog:
    species = "Canis familiaris"      # class attribute: shared by all dogs

    def __init__(self, name, age):
        self.name = name              # instance attributes: one copy per dog
        self.age = age

    def birthday(self):
        self.age += 1
        return f"{self.name} is now {self.age}"

rex = Dog("Rex", 3)
print(rex.birthday())
print(rex.species)
```

## বাস্তব জীবনের উপমা

একজন স্থপতি একটি বাড়ির একটি নকশা আঁকেন: তিনটি ঘর, একটি রান্নাঘর, একটি লাল দরজা। নকশাটি হলো **ক্লাস**। এরপর নির্মাতা
তা থেকে বিশটি আসল বাড়ি বানান - সেগুলো **অবজেক্ট**। প্রতিটি বাড়ির ভেতরে নিজস্ব আসবাব আর নিজস্ব পরিবার (instance
attribute), কিন্তু সবাই একই নকশা মেনে চলে। "দরজা খোলা" একটি **মেথড**: কাজটি নকশায় একবার বর্ণনা করা, কিন্তু দরজা খোলার
সময় আপনি সবসময় *নির্দিষ্ট কোনো বাড়ির* দরজাই খোলেন - সেই নির্দিষ্ট বাড়িটিই `self`।

## ছবিতে ব্যাখ্যা

```text
         class BankAccount  (নকশা)
         +-----------------------------+
         | __init__(self, owner, bal)  |
         | deposit(self, amount)       |
         | withdraw(self, amount)      |
         +-----------------------------+
               |                 |
     BankAccount("Rina")   BankAccount("Tamim", 500)
               v                 v
     +----------------+   +----------------+
     | owner="Rina"   |   | owner="Tamim"  |   প্রতিটি অবজেক্টের
     | balance=0      |   | balance=500    |   নিজস্ব attribute মান
     +----------------+   +----------------+

  acc.deposit(100)   ==   BankAccount.deposit(acc, 100)
```

## কোড উদাহরণ

হাতে লেখা একটি ক্লাস আর একই ধারণা dataclass হিসেবে:

```python
from dataclasses import dataclass, field


class Product:
    def __init__(self, name, price, qty=0):
        self.name = name
        self.price = price
        self.qty = qty

    def total_value(self):
        return self.price * self.qty

    def __repr__(self):
        return f"Product(name={self.name!r}, price={self.price}, qty={self.qty})"


@dataclass
class Item:
    name: str
    price: float
    qty: int = 0
    tags: list[str] = field(default_factory=list)

    def total_value(self) -> float:
        return self.price * self.qty


p = Product("Pen", 15, 10)
i = Item("Pen", 15, 10)
i.tags.append("stationery")

print(p, p.total_value())
print(i, i.total_value())
print(Item("Pen", 15, 10) == Item("Pen", 15, 10))   # dataclasses compare by fields


@dataclass(frozen=True)
class Money:
    amount: int
    currency: str = "BDT"

m = Money(500)
print(m)
try:
    m.amount = 1
except Exception as e:
    print(type(e).__name__)
```

## ধাপে ধাপে বিশ্লেষণ

1. `class Product:` দিয়ে ক্লাস ডেফিনিশন শুরু হয়। নিচের ইনডেন্ট করা সবকিছু এর অংশ।
2. আপনি `Product("Pen", 15, 10)` লিখলে `def __init__(self, name, price, qty=0)` চলে। Python একটি খালি অবজেক্ট বানায়,
   তারপর সেই অবজেক্টকে `self` হিসেবে দিয়ে `__init__` কল করে। `self.name = name` এর মতো assignment মানগুলো *ওই* অবজেক্টে
   রাখে।
3. `total_value(self)` অবজেক্টের নিজের attribute পড়ে। `p.total_value()` কল করলে `p` পাস হয় `self` হিসেবে।
4. `print(p)` কী দেখাবে তা নিয়ন্ত্রণ করে `__repr__`। এটি না থাকলে দেখতেন `<__main__.Product object at 0x7f...>` এর মতো
   কিছু।
5. `@dataclass` **type annotation** গুলো (`name: str`, `price: float` ...) পড়ে আপনার হয়ে `__init__`, `__repr__` ও
   `__eq__` লিখে দেয়। ডিফল্টওয়ালা ফিল্ডগুলো ডিফল্ট ছাড়া ফিল্ডগুলোর পরে থাকতে হবে।
6. `tags: list[str] = field(default_factory=list)` প্রতিটি `Item`-কে একটি *নতুন* খালি লিস্ট দেয়। সরাসরি `= []` লিখলে
   `ValueError: mutable default ... is not allowed` দিয়ে প্রত্যাখ্যান করা হয়।
7. `Item(...) == Item(...)` হলো `True`, কারণ বানিয়ে দেওয়া `__eq__` ফিল্ডগুলো ক্রম অনুযায়ী তুলনা করে। একই ডেটার দুটি
   `Product` অবজেক্ট সমান **নয়**, কারণ সাধারণ ক্লাস ডিফল্টভাবে identity তুলনা করে।
8. `@dataclass(frozen=True)` instance-কে read-only করে: assign করলে `FrozenInstanceError` ওঠে। Frozen dataclass hashable-ও,
   তাই এগুলো dict-এর key এবং set-এর সদস্য হতে পারে।

লক্ষ্য করুন: dataclass-এর annotation রানটাইমে **জোর করে মানানো হয় না**। `Item("Pen", "cheap")` দিব্যি স্ট্রিংটি রেখে দেয়।
mypy-র মতো type checker এটি ধরে - Type Hints লেসনে তাদের সাথে পরিচয় হবে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে অবজেক্টগুলো ছিল স্বাধীন। বাস্তব প্রোগ্রামে এমন অবজেক্টও থাকে যা **অন্য অবজেক্ট ধারণ করে**, আর থাকে এমন
class attribute যা ইচ্ছে করেই কাজে লাগানো হয়: এখানে প্রতিটি ticket আপনাআপনি পরের নম্বরটি পায়।

```python
from dataclasses import dataclass, field


class Ticket:
    next_number = 1                      # class attribute: one counter for all tickets

    def __init__(self, title):
        self.number = Ticket.next_number
        Ticket.next_number += 1
        self.title = title
        self.done = False

    def close(self):
        self.done = True


@dataclass
class Board:
    name: str
    tickets: list = field(default_factory=list)

    def add(self, title):
        ticket = Ticket(title)
        self.tickets.append(ticket)
        return ticket

    def open_titles(self):
        return [t.title for t in self.tickets if not t.done]


web = Board("Web")
app = Board("App")
login = web.add("Fix login")
web.add("Add search")
crash = app.add("Crash on start")

login.close()
print(login.number, crash.number, Ticket.next_number)
print(web.open_titles(), app.open_titles())
print(web.tickets[0] is login, web.tickets[0].done)
```

এখানে নতুন যা আছে:

* **ভাগের counter হিসেবে class attribute।** এটি আপডেট হয় ক্লাসের নাম দিয়ে, `Ticket.next_number += 1`।
  `self.next_number += 1` লিখলে একটি অবজেক্টে আলাদা একটি attribute তৈরি হতো। প্রথম লাইন `1 3 4`।
* **Composition।** একটি `Board`-এর ticket *আছে*, আর তার মেথডগুলো সেগুলো তৈরি ও খোঁজার কাজ করে।
* **`default_factory`-র কল্যাণে প্রতিটি board-এর নিজস্ব লিস্ট**, তাই দ্বিতীয় লাইন `['Add search'] ['Crash on start']`।
* **ভেরিয়েবল reference ধরে রাখে।** `login` আর `web.tickets[0]` একই অবজেক্ট, তাই একটিকে close করলে অন্যটি দিয়েও তা দেখা
  যায়: `True True`।

## সাধারণ ভুলগুলো

* **`self` ভুলে যাওয়া।** ক্লাসের ভেতরে `def deposit(amount):` ব্যর্থ হয়
  `TypeError: deposit() takes 1 positional argument but 2 were given` দিয়ে - অবজেক্টটি প্রথম আর্গুমেন্ট হিসেবে পাস হয়ে
  `amount`-এর জায়গা দখল করেছে।
* **`self.balance += amount`-এর বদলে `balance += amount` লেখা।** `self.` ছাড়া আপনি একটি local ভেরিয়েবলের কথা বলছেন, আর
  Python `UnboundLocalError` তোলে।
* **Mutable class attribute।** `class Team: members = []` ক্লাসে *একটিমাত্র* লিস্ট রাখে যা সব team ভাগাভাগি করে। অবজেক্ট
  প্রতি লিস্ট `__init__`-এ (বা `default_factory` দিয়ে) তৈরি করুন।
* **বন্ধনী ছাড়া ক্লাস কল করা।** `acc = BankAccount` নতুন অবজেক্ট নয়, ক্লাসটিকেই রাখে।
* **ফাংশনই যথেষ্ট এমন জায়গায় ক্লাস।** কেবল `__init__` ও একটি মেথডওয়ালা ক্লাস প্রায়ই ছদ্মবেশী ফাংশন। এমন state থাকলে
  ক্লাস ব্যবহার করুন যা কয়েকটি অপারেশন ভাগাভাগি করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **প্রথম ক্লাস।** `area()` মেথডসহ `Rectangle(width, height)` লিখুন। `Rectangle(3, 4)`-এর ক্ষেত্রফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `12`।
2. **বদলায় এমন state।** `Light` লিখুন যার `is_on` শুরুতে `False` এবং একটি `toggle()` মেথড আছে। একটি light তিনবার toggle
   করে `is_on` প্রিন্ট করুন। *প্রত্যাশিত:* `True`।
3. **Dataclass।** `title: str` ও `seconds: int = 180` সহ একটি dataclass `Song` ডিফাইন করুন, দুটি গানের লিস্ট বানান, এবং
   একটিকে `200` দেওয়ার পর মোট সেকেন্ড প্রিন্ট করুন। *প্রত্যাশিত:* `380`।

প্রতিটি নতুন ক্লাসের জন্য আগে বলুন সে কী ডেটা রাখবে আর কী প্রশ্নের উত্তর দেবে; তারপর কোড লিখুন।

## ছোট অ্যাসাইনমেন্ট

একটি লাইব্রেরি মডেল করুন। `title`, `author`, `year` ও `available: bool = True` সহ একটি dataclass `Book` লিখুন। একটি
সাধারণ ক্লাস `Library` লিখুন, যা `__init__`-এ বইয়ের একটি লিস্ট রাখে এবং যার মেথড `add(book)`, `borrow(title)` (বইটিকে
unavailable করে, অথবা প্রিন্ট করে যে এটি আগেই দেওয়া হয়েছে) ও `available_titles()` (sorted লিস্ট রিটার্ন করে)। তিনটি বই
বানান, একটি দুবার ধার নিন এবং available title গুলো প্রিন্ট করুন। তারপর `Book("X", "Y", 2000) == Book("X", "Y", 2000)`
চেষ্টা করে ফলাফলটি ব্যাখ্যা করুন।

## সারসংক্ষেপ

* ক্লাস হলো নকশা; অবজেক্ট হলো তা থেকে বানানো একটি instance, যার নিজস্ব attribute মান আছে।
* `__init__` নতুন অবজেক্ট সাজায়; মেথড অবজেক্টটি পায় `self` হিসেবে।
* Class attribute ভাগাভাগি হয়; instance attribute একটি অবজেক্টের নিজের।
* `@dataclass` annotate করা ফিল্ড থেকে `__init__`, `__repr__` ও `__eq__` লিখে দেয়; লিস্ট ও dict-এর জন্য
  `field(default_factory=...)` আর immutable মানের জন্য `frozen=True` ব্যবহার করুন।
* এরপর **inheritance** দিয়ে ক্লাস পুনর্ব্যবহার করবেন এবং **dunder method** ও **property** দিয়ে সেগুলোকে built-in-এর মতো
  স্বাভাবিক করে তুলবেন।
