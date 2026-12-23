---
title: "Type Hints"
objectives:
  - ভেরিয়েবল, প্যারামিটার ও রিটার্ন ভ্যালুতে built-in এবং generic টাইপ দিয়ে annotation লেখা।
  - "X | None, union, list[...], dict[...], tuple[...] এবং Callable সঠিকভাবে ব্যবহার করা।"
  - dataclass, TypedDict ও Protocol দিয়ে ডেটার গঠন (shape) বর্ণনা করা।
  - ব্যাখ্যা করা যে hint রানটাইমে বাধ্যতামূলকভাবে প্রয়োগ হয় না, এবং mypy-র মতো static checker চালানো।
quiz:
  - question: "`def double(n: int) -> int` ফাংশনটিকে `double(\"ab\")` দিয়ে কল করলে কী হয়?"
    options:
      - "annotation-এর কারণে রানটাইমে TypeError হয়"
      - "এটি 'abab' রিটার্ন করে - পাইথন hint প্রয়োগ করে না; mypy-র মতো type checker ভুলটি ধরিয়ে দিত"
      - "SyntaxError"
      - "স্ট্রিংটি নিজে থেকেই int-এ রূপান্তরিত হয়ে যায়"
    explanation: Annotation হলো metadata। শুধু টুলগুলোই (mypy, pyright, আপনার এডিটর) এগুলো যাচাই করে।
  - question: যে ফাংশন একজন user রিটার্ন করে, আর খুঁজে না পেলে কিছুই রিটার্ন করে না, তার জন্য কোন annotation মানানসই?
    options: ["-> User", "-> User | None", "-> None", "-> list[User]"]
    explanation: "X | None (Python 3.10+, বা তার আগে Optional[X]) মানে \"একটি X অথবা None\"। যে কল করছে তাকে None সামলাতেই হবে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Annotation জমা থাকে __annotations__-এ। int-গুলোর sum হলো int 3 - hint কোনো কিছু রূপান্তর করেনি।"
  - question: Protocol কখন সঠিক টুল?
    options:
      - "যখন আপনি ক্লাসগুলোকে একটি base class থেকে inherit করতে বাধ্য করতে চান"
      - "যখন নির্দিষ্ট কিছু মেথড আছে এমন যেকোনো অবজেক্টকেই গ্রহণ করা উচিত, inheritance ছাড়াই (static duck typing)"
      - "রানটাইমে JSON যাচাই (validate) করতে"
      - "একটি ক্লাসকে immutable বানাতে"
    explanation: Protocol বলে দেয় কোন কোন মেথড/অ্যাট্রিবিউট থাকা দরকার; যে ক্লাসে সেগুলো আছে, গঠনগতভাবে সেটিই মিলে যায়।
  - question: "নাম থেকে স্কোরের লিস্ট - এমন একটি dict-কে আধুনিক পদ্ধতিতে (3.9+) কীভাবে annotate করবেন?"
    options: ["শুধু Dict[str, List[int]]", "dict[str, list[int]]", "dict(str, list)", "{str: [int]}"]
    explanation: "3.9 থেকে built-in টাইপগুলোই generic। typing.Dict/List এখনো কাজ করে, তবে এগুলো deprecated alias।"
  - question: এটি কী প্রিন্ট করে?
    explanation: Hint রানটাইমে প্রয়োগ হয় না, তাই + দুটি স্ট্রিংকে স্রেফ জোড়া লাগিয়ে দেয়। একটি type checker প্রথম কলটিকে চিহ্নিত করত; পাইথন নিজে করে না।
  - question: "`find_user(user_id: int) -> User | None` আগে থেকেই আছে। একজন সহকর্মী লিখলেন `print(find_user(7).name)`। সবচেয়ে ভালো সমাধান কোনটি?"
    options:
      - "hint বদলে `-> User` করে দেওয়া, যাতে checker আর অভিযোগ না করে"
      - "ফলাফলটি একটি ভেরিয়েবলে রেখে `if user is not None:` দিয়ে যাচাই করা, তারপরই কেবল `user.name` ব্যবহার করা"
      - "ফলাফলটিকে `Any` হিসেবে annotate করা"
      - "কিছুই না - hint প্রয়োগ হয় না, তাই কোড ঠিকই আছে"
    explanation: ফাংশনটি সত্যিই None রিটার্ন করতে পারে, তাই যে কল করছে তাকে সেটি সামলাতে হবে; None যাচাইটি টাইপকে User-এ narrow করে দেয়। মিথ্যা hint বা Any শুধু AttributeError-টিকে production পর্যন্ত লুকিয়ে রাখে।
exercise:
  prompt: >
    Type hint যোগ করুন এবং `parse_scores` সম্পূর্ণ করুন: এটি `"Rina:90"`-এর মতো লাইন নেয় এবং একটি `dict[str, int]`
    রিটার্ন করে, যেসব লাইনে colon নেই সেগুলো বাদ দিয়ে। `best` সর্বোচ্চ স্কোরের `(name, score)` tuple রিটার্ন করে, আর
    খালি dict হলে `None`। প্রোগ্রামটি প্রিন্ট করে `{'Rina': 90, 'Tamim': 75}`, `('Rina', 90)` এবং `None`।
  hint: "Signature: def best(scores: dict[str, int]) -> tuple[str, int] | None। max(scores.items(), key=lambda kv: kv[1]) ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

এমন একটি ফাংশন খুলুন যা আপনি লেখেননি: `def process(data, cfg, flag=None):`। `data` আসলে কী - একটি লিস্ট, একটি dict,
নাকি একটি DataFrame? এটি কী রিটার্ন করে? টাইপ না থাকলে আপনাকে পুরো body পড়তে হয়, নয়তো অনুমান করে নিতে হয় - আর
অনুমানটা ভুল ছিল কি না, সেটা টের পান production-এ গিয়ে।

**Type hint** (Python 3.5+, আর 3.10 থেকে অনেক বেশি স্বচ্ছন্দ) উত্তরটা সরাসরি signature-এই লিখে দেয়:
`def process(data: list[Order], cfg: Config, flag: bool = False) -> Report:`। এডিটর এগুলো কাজে লাগায় autocomplete
আর লেখার সময়েই ভুল দেখানোর জন্য, mypy ও pyright-এর মতো **static type checker** কিছু রান করার আগেই বাগ খুঁজে দেয়,
আর FastAPI, Pydantic, dataclasses ও Typer-এর মতো framework এগুলো থেকেই validation আর documentation তৈরি করে।
পেশাদার পাইথন কোডবেসের বেশিরভাগই এখন public ফাংশনে type hint বাধ্যতামূলক করে রেখেছে।

## সহজ ব্যাখ্যা

Type hint হলো একটি লেবেল, যা বসে colon-এর পরে (প্যারামিটার ও ভেরিয়েবলের ক্ষেত্রে) অথবা `->`-এর পরে (রিটার্ন
ভ্যালুর ক্ষেত্রে):

```python
def greet(name: str, times: int = 1) -> str:
    return ", ".join([f"Hello {name}"] * times)

count: int = 0
print(greet("Rina", 2))
```

* প্রোগ্রাম রান হওয়ার সময় hint **যাচাই করা হয় না**। এগুলো মানুষ আর টুলের জন্য লেখা নোট।
* Built-in টাইপগুলো যেমন আছে তেমনই লেখা হয়: `int`, `float`, `str`, `bool`, `bytes`, `None`।
* কন্টেইনার বলে দেয় তার ভেতরে কী আছে: `list[int]`, `dict[str, float]`, `set[str]`,
  `tuple[int, int]` (ঠিক দুটি int), `tuple[str, ...]` (যেকোনো সংখ্যক স্ট্রিং)।
* `A | B` মানে "A অথবা B" (Python 3.10+)। `str | None` মানে "মানটি না-ও থাকতে পারে"।
* `Callable[[int, int], int]` হলো "এমন একটি ফাংশন যা দুটি int নেয় এবং একটি int রিটার্ন করে"।
* আপনার নিজের ক্লাসগুলোও টাইপ: `def pay(invoice: Invoice) -> Receipt:`।

## বাস্তব জীবনের উপমা

বৈদ্যুতিক প্লাগের আকৃতি এমনভাবে বানানো হয় যাতে 220 V-এর যন্ত্র 110 V-এর সকেটে না ঢোকে। ওই আকৃতিটাই type hint:
কিছু লাগানোর আগেই এটি বলে দেয়, জিনিসটা মিলবে কি না। পাইথনের প্লাগগুলো নরম রাবারের তৈরি - রানটাইমে আপনি চাইলে
ভুল প্লাগটাও জোর করে ঢুকিয়ে দিতে *পারেন* - কিন্তু type checker হলো সেই ইলেকট্রিশিয়ান, যিনি উদ্বোধনের আগের দিন পুরো
ভবন ঘুরে দেখেন এবং প্রতিটি বেমানান প্লাগ চিহ্নিত করে দেন।

## কোড উদাহরণ

```python
from dataclasses import dataclass
from typing import Callable, Protocol, TypedDict


@dataclass
class Order:
    id: int
    customer: str
    amount: float
    coupon: str | None = None


class OrderJSON(TypedDict):          # shape of a plain dict, e.g. parsed JSON
    id: int
    customer: str
    amount: float


class Notifier(Protocol):            # anything with a send(str) -> None method fits
    def send(self, message: str) -> None: ...


class ConsoleNotifier:               # note: does NOT inherit from Notifier
    def send(self, message: str) -> None:
        print("NOTIFY:", message)


def from_json(raw: OrderJSON) -> Order:
    return Order(raw["id"], raw["customer"], raw["amount"])


def total(orders: list[Order], rule: Callable[[Order], float] = lambda o: o.amount) -> float:
    return sum(rule(o) for o in orders)


def find(orders: list[Order], order_id: int) -> Order | None:
    for o in orders:
        if o.id == order_id:
            return o
    return None


def report(orders: list[Order], notifier: Notifier) -> None:
    notifier.send(f"{len(orders)} orders, total {total(orders):.2f}")


orders = [from_json({"id": 1, "customer": "Rina", "amount": 120.0}),
          Order(2, "Tamim", 80.5, coupon="EID10")]

found = find(orders, 3)
if found is not None:                # narrowing: after this check the checker knows found is an Order
    print(found.customer)
else:
    print("order 3 not found")

print(total(orders, rule=lambda o: o.amount * 0.9 if o.coupon else o.amount))
report(orders, ConsoleNotifier())
```

আপনার প্রজেক্টে একটি static checker চালান (এটি কোড এক্সিকিউট না করেই পড়ে):

```bash norun
python -m pip install mypy
mypy src/                      # or: mypy --strict app.py
```

## ধাপে ধাপে বিশ্লেষণ

1. `Order` একটি dataclass, তাই এর annotation-গুলো একই সাথে field-এর সংজ্ঞা হিসেবেও কাজ করে।
   `coupon: str | None = None` ঐচ্ছিক field-টিকে স্পষ্ট করে দেয়।
2. `OrderJSON` একটি `TypedDict`: এটি জানা key-ওয়ালা একটি **dict**-এর বর্ণনা দেয়। রানটাইমে কিছুই বদলায় না - এটি
   তখনো একটি সাধারণ dict - কিন্তু `raw["amout"]` (বানান ভুল) বা স্ট্রিং amount দেখলে mypy আপত্তি তুলবে।
3. `Notifier` একটি `Protocol`। `ConsoleNotifier` কোথাও এর নাম উল্লেখ করে না, তবুও `report` একে গ্রহণ করে, কারণ এর
   একটি মিলে যাওয়া `send` মেথড আছে। এটি এমন duck typing যা একটি checker যাচাই করতে পারে।
4. `total` একটি ঐচ্ছিক `rule` প্যারামিটার নেয় যার টাইপ `Callable[[Order], float]`, তাই ভুল signature-এর ফাংশন পাস
   করলে সেটি ধরা পড়ে।
5. `find` রিটার্ন করে `Order | None`। আপনি যদি `find(orders, 3).customer` লিখতেন, mypy বলত *Item "None" of
   "Order | None" has no attribute "customer"* - হুবহু সেই বাগ, যা রানটাইমে `AttributeError` দিয়ে ক্র্যাশ করে।
   `if found is not None:` যাচাইটি টাইপটিকে **narrow** করে।
6. একটি ফাইলের উপর `mypy` চালালে এটি লাইন নম্বরসহ সমস্যাগুলো জানায়; আপনার কোড এটি কখনোই রান করে না। একে CI-তে যোগ
   করে দিন, যাতে প্রতিটি pull request-এ যাচাইগুলো হয়ে যায়।

আরও কিছু কাজের জিনিস যেগুলোর সাথে আপনার দেখা হবে: `Any` (যাচাই থেকে বেরিয়ে যাওয়া - খুব কম ব্যবহার করুন),
`Literal["asc", "desc"]` (শুধু এই মানগুলোই), `Final` (নতুন করে assign করা যাবে না), generic ফাংশনের জন্য `TypeVar` /
3.12-এর syntax `def first[T](items: list[T]) -> T:`, এবং পুরোনো কোডবেসে forward reference চালু করতে
`from __future__ import annotations`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা অবজেক্ট আর একটি `Protocol`-এ টাইপ বসিয়েছি। এবারেরটি একটি স্টেশনারি দোকানের ছোট স্টক রিপোর্ট, যা
শুধু সাধারণ dict, লিস্ট আর tuple নিয়ে কাজ করে - বাস্তবের বেশিরভাগ কোড আসলে এখানেই থাকে। এতে দুটি নতুন টুল যোগ হয়েছে:
**type alias**, যাতে লম্বা একটি টাইপ ছোট একটি নাম পায়, আর `Literal`, যাতে একটি প্যারামিটার কেবল হাতে গোনা কয়েকটি
নির্দিষ্ট মানই গ্রহণ করে।

```python
from typing import Literal

Stock = dict[str, int]                       # type alias: one short name for a longer type
Direction = Literal["asc", "desc"]           # only these two strings are allowed


def low_stock(stock: Stock, limit: int = 5) -> list[str]:
    return [name for name, qty in stock.items() if qty < limit]


def ranked(stock: Stock, direction: Direction = "desc") -> list[tuple[str, int]]:
    return sorted(stock.items(), key=lambda kv: kv[1], reverse=(direction == "desc"))


def parse_qty(text: str) -> int | None:
    text = text.strip()
    return int(text) if text.isdigit() else None


stock: Stock = {"pen": 12, "notebook": 3, "eraser": 0, "bag": 7}
print(low_stock(stock))
print(ranked(stock, "asc")[:2])

qty = parse_qty(" 15 ")
if qty is None:
    print("not a number")
else:
    print(qty + 1)                           # safe: here the checker knows qty is an int

print(parse_qty("abc"))
print(ranked(stock, "sideways")[0])          # runs anyway - only mypy rejects "sideways"
```

এখানে নতুন যা আছে:

* `Stock = dict[str, int]` একটি **type alias**। এটি নতুন কোনো ক্লাস তৈরি করে না - `Stock` আর `dict[str, int]` একই
  টাইপ - কিন্তু তিনটি signature এখন ব্যবসার ভাষায় পড়া যায়: "একটি stock নেয়, নামগুলো রিটার্ন করে"।
* `list[tuple[str, int]]`-এ generic-এর ভেতরে generic বসেছে: `(name, quantity)` জোড়ার একটি লিস্ট। প্রথম যে দুটি লাইন
  প্রিন্ট হয় তা হলো `['notebook', 'eraser']` এবং `[('eraser', 0), ('notebook', 3)]`।
* `parse_qty` রিটার্ন করে `int | None`, তাই যে কল করছে তাকে হিসাব করার আগে যাচাই করতে **হবেই**। `else` ব্রাঞ্চের
  ভেতরে টাইপটি narrow হয়ে `int` হয়ে যায় এবং `qty + 1` প্রিন্ট করে `16`; `"abc"`-এর ক্ষেত্রে ফাংশনটি প্রিন্ট করে
  `None`। `parse_qty("abc") + 1` লিখলে সেটি mypy-তে error হতো, আর রানটাইমে হতো `TypeError`।
* শেষ লাইনটি `"sideways"` পাস করে, যা `Literal`-এর মানগুলোর মধ্যে নেই। পাইথন কোনো আপত্তি ছাড়াই এটি রান করে
  (`"sideways" == "desc"` স্রেফ False) এবং প্রিন্ট করে `('eraser', 0)`। mypy কিন্তু ship হওয়ার আগেই এটিকে আটকে দেয়:
  *Argument 2 to "ranked" has incompatible type "Literal['sideways']"*। পুরো লেসনটাই এই এক লাইনে ধরা আছে: রানটাইমে
  hint কিছুই করে না, কাজটা করে checker।

## সাধারণ ভুলগুলো

* **Hint ইনপুট যাচাই করে - এমনটা বিশ্বাস করা।** signature-এ `int` লিখলে `"5"` নিজে থেকে `5` হয়ে যায় না। বাইরের
  ডেটা (JSON, ফর্ম, CSV) স্পষ্টভাবে নিজে যাচাই করুন, অথবা Pydantic-এর মতো কোনো library দিয়ে করুন।
* **মিথ্যা hint।** `-> int` annotation দেওয়া ফাংশন যদি মাঝে মাঝে `None` রিটার্ন করে, সেটি hint না থাকার চেয়েও খারাপ।
  `int | None` ব্যবহার করুন এবং যারা কল করছে তাদের সেটি সামলাতে দিন।
* **`Any`-এর অতিরিক্ত ব্যবহার।** প্রতিটি `Any` ওই মানটির জন্য, এবং সেখান থেকে তৈরি হওয়া সবকিছুর জন্য, checker বন্ধ
  করে দেয়।
* **Hint-সহ mutable default** - `def f(items: list[str] = [])` এখনো সেই shared-default বাগই। ব্যবহার করুন
  `items: list[str] | None = None`।
* **ভেরিয়েবলের নাম `list` রাখা** এবং তারপর hint-এ `list[int]` লেখা - আপনি built-in-টিকে ঢেকে (shadow) দিয়েছেন।
* **ছোট ফাংশনের ভেতরে সবকিছু annotate করা।** local ভেরিয়েবলের টাইপ সাধারণত নিজে থেকেই অনুমান (infer) হয়ে যায়;
  annotate করুন signature, class attribute আর খালি কন্টেইনার (`names: list[str] = []`)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Annotate করুন এবং পরীক্ষা করে দেখুন।** `def average(numbers): return sum(numbers) / len(numbers)`-এ এমনভাবে
   hint যোগ করুন যাতে এটি float-এর একটি লিস্ট নেয় এবং একটি float রিটার্ন করে, তারপর `average.__annotations__`
   প্রিন্ট করুন। *প্রত্যাশিত:* `{'numbers': list[float], 'return': <class 'float'>}`।
2. **ফলাফল থাকতেও পারে, না-ও পারে।** `safe_div(a: float, b: float) -> float | None` লিখুন, যা `b` যদি `0` হয় তবে
   `None` রিটার্ন করে। `safe_div(10, 4)` এবং `safe_div(1, 0)` প্রিন্ট করুন। *প্রত্যাশিত:* `2.5` এবং `None`।
3. **নিজের একটি Protocol।** `HasArea` নামে একটি `Protocol` তৈরি করুন যার একটি মেথড `area(self) -> float`। এটি থেকে
   inherit **না করে** `Square` (বাহু) ও `Circle` (ব্যাসার্ধ, `3.14159` ব্যবহার করুন) লিখুন, এবং লিখুন
   `total_area(shapes: list[HasArea]) -> float`। প্রিন্ট করুন `round(total_area([Square(2), Circle(1)]), 2)`।
   *প্রত্যাশিত:* `7.14`।

mypy ইনস্টল করা থাকলে প্রতিটি অনুশীলনের উপর সেটিও চালিয়ে দেখুন - সেখানে পরিষ্কার ফলাফল পাওয়াই আসল প্রমাণ যে আপনার
hint-গুলো সত্যি কথা বলছে।

## ছোট অ্যাসাইনমেন্ট

এই ট্র্যাকে আগে লেখা আপনার কোনো একটি স্ক্রিপ্ট নিন (যেমন inventory চ্যালেঞ্জটি) এবং প্রতিটি ফাংশনের signature ও
dataclass-এ সম্পূর্ণ hint যোগ করুন। ইচ্ছা করে একটি বাগ ঢোকান - যেখানে `int` প্রত্যাশিত সেখানে একটি `str` পাস করুন -
একটি venv-এ mypy ইনস্টল করুন এবং `mypy --strict yourfile.py` চালান। প্রতিটি বার্তা পড়ুন, সবগুলো ঠিক করুন, এবং টুকে
রাখুন কোনগুলো রানটাইমে ক্র্যাশ করত আর কোনগুলো কেবল স্টাইলের বিষয় ছিল।

## সারসংক্ষেপ

* Hint signature-এ টাইপ নথিভুক্ত করে: `def f(x: int) -> str:`; রানটাইমে এগুলো প্রয়োগ হয় না।
* Built-in generic (`list[int]`, `dict[str, float]`), ঐচ্ছিক মানের জন্য `X | None` এবং ফাংশনের জন্য `Callable`
  ব্যবহার করুন।
* Dataclass, `TypedDict` ও `Protocol` যথাক্রমে অবজেক্ট, dict-এর গঠন এবং duck-typed interface বর্ণনা করে।
* Static checker (mypy, pyright) আর এডিটর hint-গুলোকে আগাম বাগ রিপোর্টে পরিণত করে - এগুলো CI-তে চালান।
* এরপর: **logging**, এখানে-ওখানে ছড়িয়ে থাকা `print` কলের পেশাদার বিকল্প।
