---
title: "অবজেক্ট-ওরিয়েন্টেড প্রোগ্রামিং"
objectives:
  - বাস্তব জীবনের তুলনা দিয়ে ক্লাস ও অবজেক্ট ব্যাখ্যা করা।
  - __init__, attribute ও মেথডসহ একটি ক্লাস লেখা।
  - শুধু মেথডের মাধ্যমে ডেটা বদলে একটি অবজেক্টের ডেটা সুরক্ষিত রাখা (encapsulation)।
  - inheritance ও method overriding দিয়ে একটি ক্লাস পুনঃব্যবহার ও সম্প্রসারণ করা।
quiz:
  - question: ক্লাস ও অবজেক্টের মধ্যে সম্পর্ক কী?
    options:
      - "দুটো একই জিনিস"
      - "ক্লাস হলো একটি নকশা (blueprint); অবজেক্ট হলো সেই নকশা থেকে তৈরি একটি বাস্তব জিনিস"
      - "অবজেক্ট হলো ক্লাসের নকশা"
      - "ক্লাস এক ধরনের ভেরিয়েবল"
    explanation: Car ক্লাস বর্ণনা করে প্রতিটি গাড়ির কী কী আছে এবং সে কী করতে পারে; my_car = Car("red") হলো নির্দিষ্ট একটি গাড়ি।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি অবজেক্টের কাছে value এর নিজস্ব কপি আছে। a তে দুবার click করা হয়েছে, b তে একবার।
  - question: মেথডের ভেতরে self কী?
    options:
      - "ক্লাসের নামের জন্য সংরক্ষিত একটি কীওয়ার্ড"
      - "যে অবজেক্টের উপর মেথডটি কল করা হয়েছে"
      - "parent ক্লাস"
      - "একটি global ভেরিয়েবল"
    explanation: a.click() এ পাইথন a কে self হিসেবে পাঠায়, তাই self.value মানে a এর value।
  - question: এটি কী প্রিন্ট করে?
    explanation: Dog ক্লাস speak কে override করে। Fish এর নিজের কোনো speak নেই, তাই সে Animal এর সংস্করণটি inherit করে।
  - question: কোডে সরাসরি account.balance += 500 না লিখে account.deposit(500) কল করা উচিত কেন?
    options:
      - "সরাসরি assignment একটি syntax error"
      - "মেথডটি এক জায়গা থেকেই নিয়মগুলো (ঋণাত্মক জমা নয়, লগিং) বলবৎ করতে পারে"
      - "মেথড বেশি দ্রুত"
      - "কোনো কারণ নেই"
    explanation: Encapsulation নিয়মগুলোকে ডেটার পাশেই রাখে, তাই কোনো কলার ভুল করেও সেগুলো এড়িয়ে যেতে পারে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: members ক্লাসের বডিতে ডিফাইন করা, তাই লিস্ট আছে মাত্র একটিই এবং প্রতিটি Team অবজেক্ট সেটিই ভাগাভাগি করে। দুটি নামই একই লিস্টে গিয়ে জমা হয়। লিস্টটি __init__ এর ভেতরে self.members = [] দিয়ে তৈরি করলে প্রতিটি টিম নিজের আলাদা লিস্ট পায়, আর আউটপুট হতো 1 1।
  - question: আপনি একটি Car ক্লাস লিখছেন এবং প্রতিটি গাড়ির একটি ইঞ্জিন দরকার। কোন ডিজাইনটি সবচেয়ে মানানসই?
    options:
      - "class Car(Engine) - গাড়ি ইঞ্জিন থেকে inherit করে"
      - "class Engine(Car) - ইঞ্জিন গাড়ি থেকে inherit করে"
      - "Car একটি attribute এ একটি Engine অবজেক্ট রাখে, যেমন self.engine = Engine()"
      - "ইঞ্জিনের সব কোড Car ক্লাসে কপি করে দেওয়া"
    explanation: গাড়ি কোনো ইঞ্জিন নয়, ইঞ্জিনও কোনো গাড়ি নয়, তাই inheritance ("is a") দুই দিকেই ভুল। গাড়ির একটি ইঞ্জিন আছে (HAS) - এটিই composition, অর্থাৎ একটি অবজেক্টের ভেতরে আরেকটি অবজেক্ট রাখা।
exercise:
  prompt: >
    Rectangle ক্লাসটি সম্পূর্ণ করুন - `area()` ও `perimeter()` মেথড যোগ করুন এবং `__str__` যেন `Rectangle 3x4`
    রিটার্ন করে তা নিশ্চিত করুন। প্রোগ্রামটিকে অবশ্যই `Rectangle 3x4`, `12` এবং `14` প্রিন্ট করতে হবে।
  hint: "প্রতিটি মেথড প্রথমে self নেয়: def area(self): return self.width * self.height। __str__ কে অবশ্যই একটি স্ট্রিং রিটার্ন করতে হবে, যেমন f\"Rectangle {self.width}x{self.height}\"।"
---

## কেন এটা গুরুত্বপূর্ণ

এতদিন ডেটা আর তার উপর কাজ করা ফাংশনগুলো আলাদা আলাদা জায়গায় থেকেছে: এখানে একজন শিক্ষার্থীর জন্য একটি ডিকশনারি, ওখানে তার
গড় বের করার একটি ফাংশন। বড় প্রোগ্রামে - ব্যাংকিং সিস্টেম, গেম, অনলাইন শপ - এই বিচ্ছিন্নতা বিশৃঙ্খলায় পরিণত হয়: শত শত
ফাংশন, প্রতিটি আশা করে ডিকশনারিতে ঠিক ঠিক key গুলো থাকবে, আর কেউ ব্যালেন্সকে `-1000000` বানিয়ে দিলে তাকে আটকানোর কিছু
নেই। **অবজেক্ট-ওরিয়েন্টেড প্রোগ্রামিং (OOP)** ডেটা এবং সেই ডেটার সাথে সম্পর্কিত আচরণকে একটি এককে বেঁধে ফেলে, যার নাম
**অবজেক্ট**, এবং সেই অবজেক্টকে নিজের নিয়ম নিজেই রক্ষা করতে দেয়। জাভা, C#, Kotlin, পাইথন, জাভাস্ক্রিপ্টের framework গুলো,
Spring ও Django - সবই এই ধারণার উপর দাঁড়িয়ে, তাই এটি বোঝাই প্রতিটি পেশাদার stack এ ঢোকার দরজা।

## সহজ ব্যাখ্যা

* **ক্লাস** হলো একটি নকশা (blueprint)। এটি বর্ণনা করে ওই ধরনের প্রতিটি অবজেক্ট কী ডেটা ধরে রাখে (**attribute**) এবং
  সে কী করতে পারে (**মেথড**)।
* **অবজেক্ট** (একটি *instance*) হলো ক্লাস থেকে তৈরি একটি বাস্তব জিনিস, যার নিজস্ব attribute মান আছে।

```python
class Student:
    def __init__(self, name, marks):
        self.name = name            # attribute
        self.marks = list(marks)    # attribute

    def average(self):              # method
        return sum(self.marks) / len(self.marks)

    def add_mark(self, mark):
        if not 0 <= mark <= 100:
            raise ValueError("mark must be between 0 and 100")
        self.marks.append(mark)

rina = Student("Rina", [80, 90])
tom = Student("Tom", [55])
rina.add_mark(70)
print(rina.name, rina.average(), tom.average())
```

* `__init__` হলো **constructor**: আপনি `Student(...)` লিখলে পাইথন নিজে থেকেই এটি কল করে, নতুন অবজেক্টের attribute
  গুলো সাজিয়ে দেওয়ার জন্য।
* `self` হলো সেই অবজেক্ট যার উপর মেথডটি কাজ করছে। `rina.average()` রূপান্তরিত হয় `Student.average(rina)` তে, তাই
  মেথডের ভেতরে `self` হলো `rina`। প্রতিটি মেথড তার প্রথম প্যারামিটার হিসেবে `self` লেখে।
* `self.name = name` মানটি জমা রাখে **অবজেক্টের গায়ে**, ফলে প্রত্যেক শিক্ষার্থী নিজের নাম নিজেই মনে রাখে।

OOP এর সাথে সাধারণত চারটি ধারণা আসে:

1. **Encapsulation** - ডেটা আর সেটি বদলানোর নিয়ম একসাথে রাখুন; ডেটা বদলান মেথডের মাধ্যমে।
2. **Abstraction** - কলার `rina.average()` ব্যবহার করে, সেটি কীভাবে হিসাব হয় তা না জেনেই।
3. **Inheritance** - একটি নতুন ক্লাস আগে থেকে থাকা একটি ক্লাসকে সম্প্রসারণ করতে এবং তার কোড পুনঃব্যবহার করতে পারে।
4. **Polymorphism** - ভিন্ন ভিন্ন ক্লাস একই নামের মেথড দিতে পারে, আর প্রতিটির জন্য সঠিক সংস্করণটিই চলে।

## বাস্তব জীবনের উপমা

স্থপতির আঁকা বাড়ির নকশা হলো একটি **ক্লাস**: এটি বলে এই ডিজাইনের প্রতিটি বাড়িতে তিনটি শোবার ঘর, একটি দরজা আর হলঘরে একটি
বাতির সুইচ থাকবে। Elm Street এ সত্যি সত্যি তৈরি হওয়া বাড়িগুলো হলো **অবজেক্ট**: ডিজাইন একই, কিন্তু ১২ নম্বর বাড়ির রং নীল
এবং তার বাতি জ্বলছে, অথচ ১৪ নম্বর বাড়ি হলুদ এবং তার বাতি নেভানো। ১২ নম্বর বাড়িতে বাতির সুইচ চাপলে (একটি মেথড) ১৪ নম্বরের
বাতি জ্বলে ওঠে না। আর আপনি দেয়ালের ভেতরে তার খুঁচিয়ে বাড়ির ওয়্যারিং বদলান না - আপনি সুইচ ব্যবহার করেন, এটিই
encapsulation।

## ছবিতে ব্যাখ্যা

```text
          class Student  (blueprint)
     +---------------------------------+
     | attributes:  name, marks        |
     | methods:     average(),         |
     |              add_mark(mark)     |
     +---------------------------------+
            |  Student("Rina", ...)        |  Student("Tom", ...)
            v                              v
   +----------------------+     +----------------------+
   | rina  (object)       |     | tom   (object)       |
   |  name  = "Rina"      |     |  name  = "Tom"       |
   |  marks = [80,90,70]  |     |  marks = [55]        |
   +----------------------+     +----------------------+

   inheritance:      Account
                     /      \
          SavingsAccount   CurrentAccount     (each "is an" Account, and adds or changes behaviour)
```

## কোড উদাহরণ

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance          # leading underscore = "internal, use the methods"

    @property
    def balance(self):                   # read-only view of the balance
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            raise ValueError("insufficient funds")
        self._balance -= amount

    def __str__(self):
        return f"{self.owner}: {self._balance}"


class SavingsAccount(Account):           # inherits everything from Account
    def __init__(self, owner, balance=0, rate=0.05):
        super().__init__(owner, balance) # reuse the parent's setup
        self.rate = rate

    def add_interest(self):
        self.deposit(self.balance * self.rate)

    def withdraw(self, amount):          # override: savings allow max 2000 per withdrawal
        if amount > 2000:
            raise ValueError("limit is 2000 per withdrawal")
        super().withdraw(amount)


accounts = [Account("Rafi", 500), SavingsAccount("Lina", 10000)]
for acc in accounts:
    acc.deposit(1000)
    try:
        acc.withdraw(3000)
    except ValueError as e:
        print(acc.owner, "->", e)
    print(acc)

accounts[1].add_interest()
print(accounts[1].balance)
```

## ধাপে ধাপে বিশ্লেষণ

1. `Account("Rafi", 500)` কল করে `__init__` কে, যা মালিকের নাম ও শুরুর ব্যালেন্স নতুন অবজেক্টে জমা রাখে।
2. `_balance` শুরু হয় একটি underscore দিয়ে - পাইথনের একটি প্রচলিত রীতি, যার অর্থ "বাইরে থেকে এতে হাত দিও না"।
   `balance` নামের `@property` টি কলারকে মানটি attribute এর মতো করে *পড়তে* দেয়, কিন্তু তাতে assign করতে দেয় না।
3. `deposit` ও `withdraw` নিয়মগুলো বলবৎ করে। যেহেতু প্রতিটি পরিবর্তন এদের ভেতর দিয়েই যায়, তাই কল করার কোডটি যে-ই লিখুক,
   ঋণাত্মক জমা বা ব্যালেন্সের চেয়ে বেশি উত্তোলন অসম্ভব।
4. `class SavingsAccount(Account)` Account এর সব মেথড inherit করে। `super().__init__(...)` parent এর constructor
   চালায়, তাই সেটি আমাদের আবার লিখতে হয় না।
5. `SavingsAccount` একটি সীমা যোগ করতে `withdraw` কে **override** করে, এরপর স্বাভাবিক যাচাইগুলোর জন্য
   `super().withdraw` কল করে।
6. লুপটি দুটি অবজেক্টের উপরই `acc.withdraw(3000)` কল করে। Rafi (1500) ব্যর্থ হয় *insufficient funds* এ; Lina ব্যর্থ হয়
   savings এর *limit* এ - কল একই, কিন্তু অবজেক্টভেদে আচরণ আলাদা। এটিই **polymorphism**।
7. `print(acc)` কী দেখাবে তা নিয়ন্ত্রণ করে `__str__`। `add_interest` 11000 এর 5% যোগ করে, তাই চূড়ান্ত ব্যালেন্স
   `11550.0`।

একই ক্লাস জাভায়, যেখানে encapsulation বলবৎ করে compiler নিজেই, `private` দিয়ে:

```java norun
public class Account {
    private final String owner;
    private double balance;                 // nobody outside can touch this

    public Account(String owner, double balance) {   // constructor
        this.owner = owner;
        this.balance = balance;
    }
    public double getBalance() { return balance; }
    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("deposit must be positive");
        balance += amount;
    }
}
class SavingsAccount extends Account { /* ... */ }
```

## আরেকটি উদাহরণ

ব্যাংকের উদাহরণে ছিল একই পরিবারের কয়েকটি ক্লাস। একটি শপিং কার্ট দেখায় ক্লাসগুলো একসাথে কাজ করার অন্য পথটি: `Cart` কোনো
ধরনের আইটেম নয় - তার কাছে আইটেম **আছে**। পাশাপাশি আমরা একটি subclass কে ছোট্ট একটি হিসাব বদলাতে দেব, অথচ বাকি সবকিছু -
`print` যে লেখাটি দেখায় সেটিসহ - থাকবে inherit করা।

```python
class Item:
    def __init__(self, name, price, qty=1):
        self.name = name
        self.price = price
        self.qty = qty

    def total(self):
        return self.price * self.qty

    def __str__(self):
        return f"{self.name} x{self.qty} = {self.total()}"

class DiscountedItem(Item):                  # "is an" Item
    def __init__(self, name, price, qty, percent):
        super().__init__(name, price, qty)
        self.percent = percent

    def total(self):                         # override, built on the parent's result
        return super().total() * (100 - self.percent) // 100

class Cart:                                  # "has" items - composition
    def __init__(self):
        self._items = []

    def add(self, item):
        self._items.append(item)

    def total(self):
        amount = 0
        for item in self._items:
            amount += item.total()           # each item knows its own total
        return amount

    def print_receipt(self):
        for item in self._items:
            print(item)
        print("items:", len(self._items), "total:", self.total())

cart = Cart()
cart.add(Item("rice 5kg", 450))
cart.add(Item("egg", 12, 30))
cart.add(DiscountedItem("oil 2L", 380, 2, 10))
cart.print_receipt()
```

এখানে নতুন যা আছে:

* **Composition।** `Cart` কোনো কিছু থেকেই inherit করে না। সে `self._items` এ `Item` অবজেক্টের একটি লিস্ট রাখে এবং
  নিজের মেথডগুলো দেয় - কার্টের কাছে আইটেম *আছে*, কার্ট নিজে কোনো আইটেম *নয়*।
* **অবজেক্টগুলো মিলেমিশে কাজ করছে।** `Cart.total()` নিজে কোনো দামই হিসাব করে না। সে প্রতিটি আইটেমের কাছে
  `item.total()` চায় এবং উত্তরগুলো যোগ করে। কোনো আইটেমে ছাড় আছে কি না, তা কার্টের জানারই দরকার পড়ে না - এটি আবারও
  polymorphism, এবার সেটি কাজে লাগাচ্ছে আরেকটি ক্লাস।
* **inherit করা মেথড কল করছে override করা মেথডকে।** `DiscountedItem` এর নিজের কোনো `__str__` নেই। সে `Item` এরটি
  inherit করে, আর তার ভেতরে `self.total()` চালায় **ছাড়সহ** সংস্করণটি, কারণ `self` এখানে একটি `DiscountedItem`।
  এ কারণেই তেলের লাইনে 760 নয়, 684 দেখায়।
* **বদলে ফেলা নয়, বাড়িয়ে নেওয়া।** `super().total()` স্বাভাবিক দামটি দেয় (380 × 2 = 760); subclass টি তার উপর শুধু
  10% ছাড় প্রয়োগ করে।
* আউটপুট হলো `rice 5kg x1 = 450`, `egg x30 = 360`, `oil 2L x2 = 684` এবং সবশেষে `items: 3 total: 1494`।

## সাধারণ ভুলগুলো

* **`self` ভুলে যাওয়া।** ক্লাসের ভেতরে `def area():` লিখলে কল করার সময় আসে `TypeError: area() takes 0 positional
  arguments but 1 was given`, কারণ পাইথন সবসময় অবজেক্টটি পাঠায়।
* **attribute ব্যবহারের সময় `self.` ভুলে যাওয়া।** মেথডের ভেতরে `self.width` এর বদলে `width` লিখলে পাইথন একটি local
  ভেরিয়েবল খোঁজে এবং `NameError` raise করে।
* **অবজেক্ট তৈরি না করে সরাসরি ক্লাসকে কল করা।** অবজেক্ট ছাড়া `Student.average()` ব্যর্থ হয়; আগে একটি তৈরি করুন:
  `s = Student(...)`, তারপর `s.average()`।
* **ক্লাস attribute কে প্রতিটি অবজেক্টের নিজস্ব ডেটা হিসেবে ব্যবহার।** সরাসরি ক্লাসের বডিতে (`__init__` এ নয়) ডিফাইন করা
  একটি লিস্ট সব অবজেক্ট ভাগাভাগি করে। অবজেক্টের নিজস্ব ডেটা `__init__` এর ভেতরে শুরু করুন।
* **সবকিছুতেই inheritance।** inheritance ব্যবহার করুন শুধু সত্যিকারের "is a" সম্পর্কে (একটি savings account
  *একটি* account)। "has a" সম্পর্কে (একটি গাড়ির একটি ইঞ্জিন *আছে*) একটি অবজেক্টকে আরেকটির ভেতরে রাখুন - এর নাম
  *composition*।
* **মেথডগুলোকে পাশ কাটানো।** পাইথনে `acc._balance = -50` কাজ করে, কারণ এখানে গোপনীয়তা একটি রীতি, কোনো তালা নয়।
  underscore টিকে সম্মান করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **প্রথম ক্লাস।** `Temperature` নামে একটি ক্লাস লিখুন যা `__init__` এ `celsius` জমা রাখে এবং যার `to_fahrenheit()`
   মেথড `celsius * 9 / 5 + 32` রিটার্ন করে। `Temperature(100).to_fahrenheit()` প্রিন্ট করুন।
   *প্রত্যাশিত:* `212.0`।
2. **ডেটা সুরক্ষিত রাখুন।** `Wallet` নামে একটি ক্লাস লিখুন যা তার টাকা রাখে `self._money` তে, এবং যার `spend(amount)`
   মেথড অবশিষ্ট টাকার চেয়ে পরিমাণ বেশি হলে `ValueError("not enough money")` raise করে। 500 দিয়ে শুরু করুন, 200 খরচ
   করুন, এরপর `try` / `except` এর ভেতরে 400 খরচের চেষ্টা করে বার্তাটি প্রিন্ট করুন, তারপর অবশিষ্ট টাকা প্রিন্ট করুন।
   *প্রত্যাশিত:* `not enough money`, তারপর `300`।
3. **Inherit ও override।** `Employee(name, salary)` লিখুন, যার `pay()` মেথড বেতনটি রিটার্ন করে, এবং একটি subclass
   `Manager` লিখুন যা বাড়তি একটি `bonus` নেয় এবং `pay()` কে override করে এভাবে: `super().pay() + self.bonus`।
   `[Employee("Asha", 30000), Manager("Babul", 50000, 8000)]` এর উপর লুপ চালিয়ে প্রত্যেকের নাম ও pay প্রিন্ট করুন।
   *প্রত্যাশিত:* `Asha 30000`, তারপর `Babul 58000`।

আর্গুমেন্টের সংখ্যা নিয়ে `TypeError` পেলে সবার আগে দেখুন প্রতিটি মেথডের প্রথম প্যারামিটার `self` কি না - ক্লাস লিখতে গিয়ে
এই ভুলটিই সবচেয়ে বেশি হয়।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি "লাইব্রেরি" মডেল ডিজাইন করুন। একটি `Book` ক্লাস লিখুন (title, author, `is_borrowed`), যার `borrow()` ও
`give_back()` মেথড অবৈধ কাজ প্রত্যাখ্যান করে (ধার দেওয়া বই আবার ধার নিতে গেলে একটি exception raise হয়)। একটি
`Library` ক্লাস লিখুন যার কাছে বইয়ের একটি লিস্ট **আছে** এবং যা `add_book`, `find_by_author` ও `available_books`
দেয়। চারটি বই দিয়ে একটি লাইব্রেরি তৈরি করুন, দুটি ধার নিন, সেগুলোর একটি আবার ধার নেওয়ার চেষ্টা করুন, এবং যে বইগুলো পাওয়া
যাচ্ছে সেগুলোর title প্রিন্ট করুন। এরপর একটি `EBook` subclass যোগ করুন, যেটি `borrow` কে override করার ফলে কখনোই
"ধারে চলে গেছে" অবস্থায় যায় না (অসীম কপি)।

## সারসংক্ষেপ

* ক্লাস হলো একটি নকশা; অবজেক্ট হলো তার instance, যার নিজস্ব attribute মান আছে।
* `__init__` একটি নতুন অবজেক্ট সাজিয়ে দেয়; `self` হলো সেই অবজেক্ট যার উপর মেথড কাজ করে।
* Encapsulation: ডেটা বদলান শুধু সেই মেথডগুলোর মাধ্যমে যেগুলো নিয়ম বলবৎ করে।
* Inheritance (`class Child(Parent)`) কোড পুনঃব্যবহার করে; overriding আর `super()` মিলে আচরণ বদলায় বা বাড়ায়।
* এরপর আপনি দেখবেন এমন ফাংশন, যা নিজেই নিজেকে কল করে: **recursion**।
