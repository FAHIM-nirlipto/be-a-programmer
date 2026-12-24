---
title: "Inheritance, Dunder Method ও Property"
objectives:
  - "super() দিয়ে parent ক্লাস পুনর্ব্যবহার ও সম্প্রসারণ করা একটি subclass বানানো।"
  - "মেথড override করা এবং Python কোন মেথডটি চালাবে তা কীভাবে খোঁজে (MRO) তা ব্যাখ্যা করা।"
  - "__repr__, __str__, __eq__, __add__ ও __len__ এর মতো dunder method লেখা।"
  - "public API না বদলে @property দিয়ে মান হিসাব করা ও assignment যাচাই করা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "intro inherit করা, কিন্তু self একটি Cat, তাই self.speak() প্রথমে Cat.speak খুঁজে পায়।"
  - question: subclass-এর __init__-এ super().__init__(name) কী করে?
    options:
      - "দ্বিতীয়, আলাদা একটি parent অবজেক্ট বানায়"
      - "একই অবজেক্টের উপর parent ক্লাসের __init__ চালায়, যাতে parent-এর attribute গুলো বসে"
      - "parent ক্লাস মুছে ফেলে"
      - "subclass-টিকে abstract বানায়"
    explanation: "অবজেক্ট একটিই। super() parent-এর setup কোডকে তার উপর চলতে দেয়।"
  - question: print(obj) প্রথমে কোন মেথড ব্যবহার করে?
    options: ["__repr__", "__str__", "__print__", "কেবল __format__"]
    explanation: "print কল করে str(obj), যা __str__ ব্যবহার করে। __str__ না থাকলে __repr__-এ ফিরে যায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Property প্রতিবার পড়ার সময় হিসাব হয়, তাই এটি c-এর নতুন মানই দেখায়।"
  - question: "একটি ক্লাসে __eq__ ডিফাইন করেছেন কিন্তু __hash__ করেননি। set([obj]) করলে কী হবে?"
    options:
      - "আগের মতোই কাজ করবে"
      - "TypeError: unhashable type - __eq__ ডিফাইন করলে __hash__ হয়ে যায় None"
      - "Python সব attribute থেকে একটি hash বানিয়ে নেয়"
      - "SyntaxError"
    explanation: "সমান অবজেক্টের hash-ও সমান হতে হবে, তাই Python ডিফল্ট hash সরিয়ে দেয়। __hash__-ও ডিফাইন করুন (অথবা frozen dataclass ব্যবহার করুন)।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "C-তে who নেই, তাই Python MRO-তে B.who খুঁজে পায়। তার ভেতরে super() চলে যায় A.who-তে।"
  - question: "\"একটি Library-র অনেক Book আছে\" - কোন ডিজাইনটি মানায়?"
    options:
      - "class Library(Book)"
      - "class Book(Library)"
      - "Book অবজেক্টের লিস্ট রাখা একটি Library অবজেক্ট"
      - "দুটি নাম মিলিয়ে একটি ক্লাস"
    explanation: "\"Has a\" হলো composition। Inheritance হলো \"is a\" সম্পর্কের জন্য, আর লাইব্রেরি কোনো ধরনের বই নয়।"
exercise:
  prompt: >
    `Rectangle.area` হবে একটি read-only **property**, আর `width`-এ ঋণাত্মক সংখ্যা বসালে `ValueError` উঠবে। ক্লাসটি ঠিক করুন
    যাতে প্রোগ্রাম প্রিন্ট করে `12`, তারপর `20`, তারপর `width must be >= 0`।
  hint: "area-তে @property লাগান। width-এর জন্য মানটি self._width-এ রাখুন এবং যাচাই করা একটি @width.setter যোগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তব সিস্টেমে কাছাকাছি জিনিসের পরিবার থাকে: `SavingsAccount` আর `CurrentAccount` দুটোই account; `EmailNotifier` আর
`SmsNotifier` দুটোই notification পাঠায়। **Inheritance** ভাগের অংশটি একবারই লিখতে দেয়।

**Dunder method** ("double underscore", যেমন `__len__`) হলো সেই পথ যা দিয়ে Python-এর built-in syntax আপনার অবজেক্টের সাথে
কথা বলে। `len(x)`, `a + b`, `a == b`, `print(x)` আর `for item in x` - সবই পর্দার আড়ালে dunder method কল করে। এগুলো লিখলে
আপনার ক্লাস লিস্ট আর স্ট্রিংয়ের মতোই স্বাভাবিক লাগে। **Property** পরে যাচাই বা হিসাব করা মান যোগ করতে দেয়, আগে থেকে
`obj.attribute` ব্যবহার করা কোড না ভেঙেই।

## সহজ ব্যাখ্যা

* **Inheritance**: `class Child(Parent):` মানে "Child হলো এক ধরনের Parent"। child পায় parent-এর সব মেথড, আর নতুন যোগ করতে
  বা আগেরগুলো **override** করতে পারে।
* **super()** দিয়ে কোনো মেথডের parent-এর সংস্করণে পৌঁছানো যায়, সাধারণত `super().__init__(...)`।
* **Dunder method** হলো বিশেষ নাম যা Python আপনার হয়ে কল করে:

| আপনি লেখেন | Python কল করে |
|---|---|
| `repr(x)` / REPL-এ যা দেখায় | `x.__repr__()` |
| `str(x)` / `print(x)` | `x.__str__()` |
| `a == b` | `a.__eq__(b)` |
| `a + b` | `a.__add__(b)` |
| `len(x)` | `x.__len__()` |
| `x[i]` | `x.__getitem__(i)` |
| `item in x` | `x.__contains__(item)` |

* **Property** হলো এমন মেথড যা attribute-এর মতো পড়া হয়: `rect.area()` নয়, `rect.area`। কেউ তাতে assign করলে **setter**
  কোড চালায়।

## বাস্তব জীবনের উপমা

একটি গাড়ি কোম্পানি একটি বেস মডেল ডিজাইন করে: ইঞ্জিন, চারটি চাকা, স্টিয়ারিং। স্পোর্টস সংস্করণ সেই সবকিছু *inherit* করে,
শক্তিশালী ইঞ্জিন দিয়ে ইঞ্জিনটি *override* করে এবং একটি spoiler *যোগ* করে। কেউ চাকা নতুন করে ডিজাইন করে না।

Dunder method হলো standard প্লাগের মতো। বাতি, কেটলি আর ফোন চার্জার একেবারে আলাদা যন্ত্র, কিন্তু সবার প্লাগ একই বলে দেয়ালের
সকেট প্রত্যেকটির সাথে কাজ করে। `len()` হলো সকেট; `__len__` হলো আপনার ক্লাসের দেওয়া প্লাগ।

## কোড উদাহরণ

```python
class Account:
    def __init__(self, owner: str, balance: float = 0):
        self.owner = owner
        self._balance = balance          # leading underscore: "internal, please use the property"

    @property
    def balance(self) -> float:          # read-only from outside
        return self._balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount

    def monthly_fee(self) -> float:
        return 50

    def __repr__(self) -> str:
        return f"{type(self).__name__}({self.owner!r}, {self._balance})"


class SavingsAccount(Account):
    def __init__(self, owner: str, balance: float = 0, rate: float = 0.04):
        super().__init__(owner, balance)   # let the parent set owner and _balance
        self.rate = rate

    def monthly_fee(self) -> float:        # override
        return 0

    def add_interest(self) -> None:        # new behaviour
        self._balance += self._balance * self.rate


class Portfolio:
    def __init__(self, *accounts: Account):
        self.accounts = list(accounts)

    def __len__(self) -> int:
        return len(self.accounts)

    def __iter__(self):
        return iter(self.accounts)

    def __add__(self, other: "Portfolio") -> "Portfolio":
        return Portfolio(*self.accounts, *other.accounts)


a = Account("Rina", 1000)
s = SavingsAccount("Tamim", 2000)
s.add_interest()
print(a, s)
print([acc.monthly_fee() for acc in (a, s)])
print(isinstance(s, Account), issubclass(SavingsAccount, Account))

p = Portfolio(a) + Portfolio(s)
print(len(p), [acc.owner for acc in p])
print(SavingsAccount.__mro__)
try:
    a.balance = 5
except AttributeError as e:
    print("AttributeError:", e)
```

## ধাপে ধাপে বিশ্লেষণ

1. `Account.__init__` balance রাখে `_balance` হিসেবে। underscore হলো "internal" বোঝানোর একটি রীতি; Python এটি লুকায় না,
   তবে অন্য developer-রা এতে হাত দেবে না।
2. `@property def balance` এর কল্যাণে `a.balance` attribute-এর মতো কাজ করে, কিন্তু setter নেই বলে `a.balance = 5` থেকে
   `AttributeError` ওঠে। balance কেবল `deposit`-এর মাধ্যমে বদলাতে পারে, যা amount যাচাই করে।
3. `class SavingsAccount(Account)` inherit করে `deposit`, `balance` ও `__repr__`।
4. `super().__init__(owner, balance)` *একই* অবজেক্টের উপর parent-এর setup চালায়, তারপর child যোগ করে `rate`। এই কলটি ভুলে
   গেলে `_balance` কখনো তৈরি হয় না এবং প্রথম `deposit` `AttributeError` দিয়ে ব্যর্থ হয়।
5. `monthly_fee` **override** করা। `s.monthly_fee()` কল করলে Python আগে `SavingsAccount`-এ খোঁজে এবং সেখানেই পায়। খোঁজার
   ক্রমটি হলো **MRO** (method resolution order), শেষের দিকে প্রিন্ট হয়েছে: `SavingsAccount -> Account -> object`।
6. `__repr__` ব্যবহার করে `type(self).__name__`, তাই একই কোড প্রিন্ট করে `Account(...)` বা `SavingsAccount(...)`।
7. `Portfolio`-তে `__len__`, `__iter__` ও `__add__` আছে, তাই `len(p)`, `for acc in p` আর `p1 + p2` সবই কাজ করে। `__add__`
   কোনো পাশ না বদলে একটি **নতুন** অবজেক্ট রিটার্ন করে - সংখ্যা ও স্ট্রিং যে নিয়ম মানে।
8. `isinstance(s, Account)` হলো `True`: savings account *একটি* account-ই। `type(x) == ...` তুলনার বদলে `isinstance` ব্যবহার
   করুন, কারণ এটি inheritance মানে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি concrete ক্লাস সম্প্রসারণ করা হয়েছে। আরেকটি প্রচলিত ডিজাইন হলো এমন base ক্লাস যা একটি কাজের **ধাপগুলো**
ঠিক করে দেয় এবং প্রতিটি subclass-কে তার একটি পূরণ করতে দেয়। এতে এমন অবজেক্টও লাগে যেগুলো তুলনা ও সর্ট করা যায়।

```python
class Notifier:
    def __init__(self, user: str):
        self.user = user

    def send(self, text: str) -> str:          # the shared steps
        return f"{self.channel()} to {self.user}: {self.format(text)}"

    def channel(self) -> str:
        raise NotImplementedError("subclasses must name a channel")

    def format(self, text: str) -> str:
        return text

    def __eq__(self, other):
        if not isinstance(other, Notifier):
            return NotImplemented
        return (type(self), self.user) == (type(other), other.user)

    def __hash__(self):
        return hash((type(self), self.user))

    def __lt__(self, other):
        return self.user < other.user


class Email(Notifier):
    def channel(self) -> str:
        return "email"


class Sms(Notifier):
    def channel(self) -> str:
        return "sms"

    def format(self, text: str) -> str:
        return super().format(text)[:10]       # reuse, then shorten


queue = [Sms("tamim"), Email("rina"), Email("rina")]
for n in sorted(set(queue)):
    print(n.send("Your order has shipped"))
print(Email("rina") == Sms("rina"), Email("rina") == "rina")
```

এখানে নতুন যা আছে:

* **Parent-এর একটি মেথড child-এর override করা মেথডগুলো কল করে।** `send` লেখা হয়েছে একবার। `Sms` কেবল `channel` ও `format`
  বদলায়।
* **`NotImplementedError` এমন ধাপ চিহ্নিত করে যা subclass-কে দিতেই হবে।** সাধারণ `Notifier` বানানো যায়, কিন্তু তাতে `send`
  কল করলে ওই মেসেজ দিয়ে ব্যর্থ হয়।
* **`__hash__` সহ `__eq__`** থাকায় `set` দ্বিতীয় `Email("rina")` সরাতে পারে, আর **`__lt__`** থাকায় `sorted` বাকিগুলো user
  অনুযায়ী সাজায়: `email to rina: Your order has shipped`, তারপর `sms to tamim: Your order`।
* **এখানে ভিন্ন ক্লাসের অবজেক্ট সমান নয়**, আর স্ট্রিংয়ের সাথে তুলনা `False` দেয়, কারণ দুই পক্ষই "not implemented" জানায়।
  শেষ লাইন `False False`।

## সাধারণ ভুলগুলো

* **কেবল কোড পুনর্ব্যবহারের জন্য inheritance।** "B হলো এক ধরনের A" শুনতে ভুল লাগলে **composition** ব্যবহার করুন (B-এর
  attribute হিসেবে একটি A *আছে*)। `Car`-এর একটি `Engine` *থাকা* উচিত, সেটি থেকে inherit করা নয়।
* child-এ **`super().__init__()` ভুলে যাওয়া**, ফলে parent-এর attribute গুলো থাকে না।
* **`__eq__` থেকে অদ্ভুত কিছু রিটার্ন করা।** অন্য অবজেক্টটি সম্পর্কহীন টাইপের হলে `False` নয়, `NotImplemented` রিটার্ন করুন,
  যাতে Python অন্য পক্ষের `__eq__` চেষ্টা করতে পারে।
* **`__eq__` ডিফাইন করে তারপর অবজেক্ট set-এ রাখা।** Python `__hash__ = None` করে দেয়; একই ফিল্ডের ভিত্তিতে একটি `__hash__`
  যোগ করুন, অথবা `@dataclass(frozen=True)` ব্যবহার করুন।
* **ভারী কাজ করা property** (network কল, বড় লুপ)। পাঠক ধরে নেয় `obj.x` সস্তা; বরং `load_report()` এর মতো ক্রিয়াবাচক নামের
  মেথড ব্যবহার করুন।
* **গভীর inheritance tree।** দুই-তিন স্তরের বেশি হলে কোড অনুসরণ করা কঠিন হয়। Python ছোট ক্লাস, composition ও duck typing
  পছন্দ করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Override।** `flies` রিটার্ন করা `move()` সহ `Bird` এবং `swims` রিটার্ন করা `Penguin(Bird)` লিখুন। প্রত্যেকটির একটি করে
   নিয়ে লুপ চালিয়ে ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `flies` এবং `swims`।
2. **Dunder।** title-এর লিস্ট রাখে এবং `len(p)` ও `"Intro" in p` সমর্থন করে এমন `Playlist` লিখুন। *প্রত্যাশিত:*
   `["Intro", "Outro"]`-এর জন্য আউটপুট `2 True`।
3. **Property।** read-only property `full_name` সহ `Person(first, last)` লিখুন। `first`-কে `"Ana"` থেকে `"Mina"` করে
   `full_name` আবার প্রিন্ট করুন। *প্রত্যাশিত:* `Ana Roy` এবং তারপর `Mina Roy`।

Inherit করার আগে জোরে বলুন "child হলো একটি parent"। শুনতে ভুল লাগলে বরং attribute ব্যবহার করুন।

## ছোট অ্যাসাইনমেন্ট

একটি base ক্লাস `Shape` বানান, যার `area()` মেথড `NotImplementedError` তোলে, আর `__repr__` ক্লাসের নাম ও 2 দশমিকে round করা
ক্ষেত্রফল দেখায়। `Circle(r)` ও `Square(side)` subclass লিখুন। `Square`-কে ঋণাত্মক মান প্রত্যাখ্যান করা একটি property `side`
দিন। `Shape`-এ `__lt__` লিখুন (ক্ষেত্রফল দিয়ে তুলনা) যাতে `sorted(shapes)` কাজ করে, তারপর পাঁচটি shape-এর sorted লিস্ট
প্রিন্ট করুন।

## সারসংক্ষেপ

* `class Child(Parent)` আচরণ inherit করে; বিশেষায়িত করতে মেথড override করুন আর parent-এর সংস্করণ পুনর্ব্যবহার করতে `super()`
  কল করুন।
* Python অবজেক্টের ক্লাস থেকে উপরের দিকে MRO ধরে মেথড খোঁজে।
* Dunder method আপনার ক্লাসকে built-in syntax-এর সাথে জোড়ে: `__repr__`, `__str__`, `__eq__`, `__add__`, `__len__`,
  `__iter__`, `__getitem__` ইত্যাদি।
* `@property` একটি মেথডকে হিসাব করা বা যাচাই করা attribute বানায়; assignment নিয়ন্ত্রণ করতে `@name.setter` যোগ করুন।
* Composition ও অগভীর hierarchy বেছে নিন। এরপর: `for` লুপ আসলে কীভাবে কাজ করে - **iterator ও generator**।
