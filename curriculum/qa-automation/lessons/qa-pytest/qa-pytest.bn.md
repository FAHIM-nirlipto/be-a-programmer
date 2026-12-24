---
title: "Pytest: Fixture, Parametrisation এবং পড়ার মতো টেস্ট"
objectives:
  - সাধারণ assert দিয়ে pytest টেস্ট লেখা ও চালানো এবং failure এর আউটপুট পড়া।
  - fixture (yield fixture ও scope সহ) এবং conftest.py দিয়ে setup ও teardown ভাগাভাগি করা।
  - একটি test-design টেবিলকে একটি parametrised টেস্টে রূপ দেওয়া।
  - marker, test id এবং প্রত্যাশিত exception এর জন্য pytest.raises দিয়ে suite সাজানো।
quiz:
  - question: pytest ডিফল্টভাবে কোন ফাইলটি খুঁজে পাবে?
    options: ["students_check.py", "test_students.py", "StudentsTest.java", "students.test"]
    explanation: ডিফল্টভাবে pytest test_*.py বা *_test.py নামের ফাইল, এবং সেগুলোর ভেতরের test_* নামের ফাংশন সংগ্রহ করে।
  - question: একটি fixture এ `yield` এর পরের কোড কী করে?
    options:
      - "কখনো চলে না"
      - "টেস্ট শেষ হওয়ার পর চলে (teardown), টেস্ট ব্যর্থ হলেও"
      - "টেস্টের আগে চলে"
      - "টেস্টের return value হয়ে যায়"
    explanation: yield এর আগের কোড হলো setup, yield করা মানটি টেস্ট পায়, আর yield এর পরের কোড হলো teardown।
  - question: এটি একটি লুপ দিয়ে @pytest.mark.parametrize এর অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: আর্গুমেন্ট ছাড়া split() বাড়তি whitespace ফেলে দেয়, তাই তিনটি case ই প্রত্যাশিত slug দেয়।
  - question: ঋণাত্মক amount এর জন্য একটি ফাংশন যে ValueError ছোড়ে তা কীভাবে assert করবেন?
    options:
      - "assert withdraw(-5) == ValueError"
      - "with pytest.raises(ValueError): withdraw(-5)"
      - "try: withdraw(-5) except: pass"
      - "assert raises(withdraw(-5))"
    explanation: প্রত্যাশিত exception না এলে pytest.raises টেস্টটি ব্যর্থ করে, আর match= দিয়ে message ও যাচাই করতে পারে।
  - question: yield fixture আসলে একটি generator। এটি কী প্রিন্ট করে?
    explanation: প্রথম next() চলে yield পর্যন্ত, টেস্ট yield করা মান নিয়ে কাজ করে, আর দ্বিতীয় next() yield এর পর থেকে ফাংশনটি আবার চালায়।
  - question: একটি session scope এর fixture ব্যবহারকারীর একটি লিস্ট ফেরত দেয়। এক টেস্ট একজনকে মুছে ফেলে, আর অন্য একটি টেস্ট কেবল তার পরে চললেই ব্যর্থ হয়। সবচেয়ে ভালো সমাধান কোনটি?
    options:
      - "ফাইলের ক্রম বদলে ব্যর্থ টেস্টটি আগে চালানো"
      - "প্রতিটি টেস্টকে নিজের ডেটা দেওয়া, যেমন fixture টিকে function scope করে"
      - "ব্যর্থ টেস্টে স্বয়ংক্রিয় retry যোগ করা"
      - "ব্যর্থ টেস্টটিকে slow হিসেবে mark করা"
    explanation: টেস্টগুলো একটি mutable অবজেক্ট ভাগাভাগি করছে। ক্রম বদলালে সমস্যাটি কেবল লুকায়, পরে ক্রম আবার বদলালে ফিরে আসে।
exercise:
  prompt: >
    `run_parametrized(test_name, func, cases)` সম্পূর্ণ করুন: প্রতিটি `(case_id, args, expected)` এর জন্য `func(*args)`
    কল করুন এবং `<test_name>[<case_id>] PASSED` অথবা `... FAILED (got X)` প্রিন্ট করুন - pytest ঠিক এই রিপোর্ট ফরম্যাট
    ব্যবহার করে।
  hint: "for case_id, args, expected in cases: actual = func(*args); তারপর actual == expected অনুযায়ী একটি লাইন প্রিন্ট করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

টেস্ট অটোমেশনে জাভার পরেই সবচেয়ে জনপ্রিয় ভাষা পাইথন, আর **pytest** তার standard টেস্ট framework। unit টেস্ট থেকে API suite,
Selenium ও Playwright এর UI টেস্ট - সবই এটি চালায়। এর শক্তি - সাধারণ `assert`, শক্তিশালী fixture, parametrisation এবং বিশাল
plugin ecosystem - একজন QA engineer কে অল্প কোডে অনেক অর্থবহ টেস্ট লিখতে দেয়। এই track এর API test suite প্রজেক্টটি বানালে
আপনি pytest দিয়েই বানাবেন।

## সহজ ব্যাখ্যা

pytest এর টেস্ট হলো `test_` দিয়ে শুরু হওয়া নামের একটি সাধারণ ফাংশন, `test_*.py` নামের ফাইলে, যেটি সাধারণ `assert` ব্যবহার
করে। assert ব্যর্থ হলে pytest দুই পাশের মান দেখিয়ে দেয় - কোনো বিশেষ assertion মেথড লাগে না।

```python norun
# test_pricing.py
from pricing import final_price

def test_discount_applied_for_members():
    assert final_price(1000, member=True) == 900
```

চালান `pytest` (সব টেস্ট), `pytest -v` (বিস্তারিত), `pytest -k discount` (নাম দিয়ে filter), `pytest -x` (প্রথম failure এ
থামবে), `pytest --lf` (শুধু আগেরবার ব্যর্থ হওয়াগুলো)।

**Fixture** টেস্টের যা দরকার তা জোগায় - ডেটা, ডেটাবেস connection, API client, login করা ব্রাউজার। টেস্ট parameter হিসেবে
নাম লিখেই একটি fixture চায়। `yield` ব্যবহার করা fixture টেস্টের আগে **setup** চালায় এবং পরে **teardown**, টেস্ট ব্যর্থ হলেও:

```python norun
import pytest

@pytest.fixture
def cart():
    c = Cart()             # setup
    yield c                # the test runs here and receives c
    c.clear()              # teardown
```

**scope** ঠিক করে fixture কত ঘন ঘন তৈরি হবে: `function` (ডিফল্ট, প্রতি টেস্টে), `module`, `session` (পুরো রানে একবার - খরচবহুল
login এর জন্য ভালো)। অনেক ফাইল যে fixture ব্যবহার করে সেগুলো যায় `conftest.py` তে, যা pytest নিজে থেকেই লোড করে।

**Parametrisation** একটি test-design টেবিলকে অনেক case ওয়ালা একটি টেস্টে রূপ দেয়:

```python norun
@pytest.mark.parametrize("score, expected", [(59, 0), (60, 10), (79, 10), (80, 25), (100, 25)],
                         ids=["below-60", "at-60", "at-79", "at-80", "max"])
def test_discount_percent(score, expected):
    assert discount_percent(score) == expected
```

**Marker** টেস্টে label লাগায় (`@pytest.mark.smoke`, `@pytest.mark.slow`), যাতে আপনি বাছাই করা অংশ চালাতে পারেন
(`pytest -m smoke`)। `pytest.raises` প্রত্যাশিত exception যাচাই করে।

## বাস্তব জীবনের উপমা

Fixture হলো রেস্টুরেন্টের রান্নার আগের প্রস্তুতির মতো। পরিবেশন শুরুর আগে বাবুর্চি পেঁয়াজ কাটেন, সস বানান, পরিষ্কার প্লেট
সাজান (setup); প্রতিটি পদ (টেস্ট) শুধু যা দরকার তা তুলে নেয়; পরিবেশন শেষে সব ধোয়া হয় (teardown)। কিছু জিনিস প্রতিটি পদের
জন্য নতুন করে তৈরি হয় (function scope), কিছু পুরো সন্ধ্যার জন্য একবার (session scope)। কোনো বাবুর্চিরই গতকালের হাঁড়ি ধুয়ে
একটি পদ শুরু করতে হওয়া উচিত নয়।

## কোড উদাহরণ

একটি ছোট bank account module এর জন্য বাস্তবসম্মত pytest ফাইল। এতে pytest ইনস্টল থাকতে হয় (`pip install pytest`), তাই এটি
`norun`; দুটি অংশ সেভ করে `pytest -v` চালান।

```python norun
# account.py
class InsufficientFunds(Exception):
    pass

class Account:
    def __init__(self, owner, balance=0):
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        self.owner, self.balance = owner, balance

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        if amount > self.balance:
            raise InsufficientFunds(f"balance {self.balance} is less than {amount}")
        self.balance -= amount
        return self.balance
```

```python norun
# test_account.py
import pytest
from account import Account, InsufficientFunds

@pytest.fixture
def account():
    return Account("Rina", balance=1000)

def test_withdraw_reduces_balance(account):
    assert account.withdraw(300) == 700

@pytest.mark.parametrize("amount, remaining", [(1, 999), (999, 1), (1000, 0)],
                         ids=["min", "just-below-balance", "whole-balance"])
def test_withdraw_boundaries(account, amount, remaining):
    assert account.withdraw(amount) == remaining

@pytest.mark.parametrize("amount", [0, -50])
def test_withdraw_rejects_non_positive(account, amount):
    with pytest.raises(ValueError, match="positive"):
        account.withdraw(amount)

def test_cannot_overdraw(account):
    with pytest.raises(InsufficientFunds):
        account.withdraw(1001)
    assert account.balance == 1000          # state unchanged after the failure

def test_negative_opening_balance():
    with pytest.raises(ValueError):
        Account("Karim", balance=-1)
```

একই ধারণা pytest ছাড়া, এখানেই চালানো যায় - মনে করিয়ে দেয় যে টেস্ট মানে কেবল actual এর সাথে expected মেলানো কোড:

```python
class Account:
    def __init__(self, balance):
        self.balance = balance
    def withdraw(self, amount):
        if amount <= 0 or amount > self.balance:
            raise ValueError("invalid amount")
        self.balance -= amount
        return self.balance

for amount, expected in [(1, 999), (1000, 0), (1001, "error"), (0, "error")]:
    acc = Account(1000)                  # fresh "fixture" for every case
    try:
        actual = acc.withdraw(amount)
    except ValueError:
        actual = "error"
    print(f"withdraw({amount}) -> {actual!r:8} {'PASSED' if actual == expected else 'FAILED'}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `account` fixture **প্রতিটি** টেস্টের জন্য 1000 সহ একটি নতুন account তৈরি করে, তাই টেস্টগুলো একে অন্যকে প্রভাবিত করতে
   পারে না।
2. `test_withdraw_reduces_balance` হলো সাধারণ assert সহ happy path।
3. `test_withdraw_boundaries` একটি টেস্টে পুরো boundary-value টেবিল; `ids` রিপোর্ট পড়ার যোগ্য করে
   (`test_withdraw_boundaries[whole-balance]`)।
4. `pytest.raises(ValueError, match="positive")` exception এর type ও message দুটোই যাচাই করে।
5. `test_cannot_overdraw` আরও যাচাই করে যে ব্যর্থ withdrawal এ balance বদলায় না - side effect যাচাই করাই ভালো টেস্টকে
   ভাসা-ভাসা টেস্ট থেকে আলাদা করে।
6. চালানোর যোগ্য সংস্করণটি একই কাঠামো হাতে দেখায়: প্রতি case এ নতুন অবজেক্ট (fixture), input ও প্রত্যাশিত ফলাফলের একটি টেবিল
   (parametrisation), এবং প্রত্যাশিত exception কে `"error"` এ রূপান্তর।

## আরেকটি উদাহরণ

gateway timeout করলে একটি payment ফাংশন আবার চেষ্টা করে। আসল gateway কে ইচ্ছামতো timeout করতে বলা যায় না, তাই টেস্ট একটি
**নকল (fake)** gateway দেয়, যা একটি চিত্রনাট্য অনুযায়ী উত্তর দেয়। এই সংস্করণটি pytest ছাড়াই চলে।

```python
class FakeGateway:
    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []

    def charge(self, amount):
        self.calls.append(amount)
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return reply

def pay(gateway, amount, attempts=3):
    if amount <= 0:
        raise ValueError("amount must be positive")
    for attempt in range(1, attempts + 1):
        try:
            return f"{gateway.charge(amount)} on attempt {attempt}"
        except TimeoutError:
            pass
    return "gave up"

cases = {
    "first-try": (["paid"], 500),
    "one-timeout": ([TimeoutError(), "paid"], 500),
    "gateway-down": ([TimeoutError()] * 3, 500),
    "bad-amount": ([], 0),
}
for case_id, (replies, amount) in cases.items():
    gateway = FakeGateway(replies)          # fresh fake, like a function-scoped fixture
    try:
        result = pay(gateway, amount)
    except ValueError as error:
        result = f"ValueError: {error}"
    print(f"{case_id:13} calls={len(gateway.calls)} -> {result}")
```

এখানে নতুন যা আছে:

* fake টি প্রতিটি কল টুকে রাখে, তাই টেস্ট শুধু ফলাফল নয়, gateway **কতবার** ব্যবহৃত হলো তাও যাচাই করতে পারে।
* আউটপুটে দেখা যায় `calls=1 -> paid on attempt 1`, `calls=2 -> paid on attempt 2`, `calls=3 -> gave up`, আর ভুল amount এর
  জন্য `calls=0 -> ValueError: amount must be positive`।
* `calls=0` প্রমাণ করে যে অবৈধ input কখনো gateway পর্যন্ত পৌঁছায় না।
* আসল payment চোখ বন্ধ করে retry করা যাবে না: timeout মানেই টাকা কাটেনি তা নয়। gateway কীভাবে দুবার কাটা ঠেকায় (সাধারণত
  idempotency key দিয়ে) তা জেনে নিন।

## সাধারণ ভুলগুলো

* **module-level অবজেক্টের মাধ্যমে অবস্থা ভাগাভাগি করা টেস্ট।** mutable যেকোনো কিছুর জন্য function scope এর fixture ব্যবহার করুন।
* **শুধু ডেটায় আলাদা কপি-পেস্ট করা টেস্ট** - `parametrize` ব্যবহার করুন।
* **try/except দিয়ে হাতে exception ধরা** এবং কিছু raise না হলে টেস্ট ব্যর্থ করতে ভুলে যাওয়া। `pytest.raises` ব্যবহার করুন।
* **খুব কম assert করা** (`assert response`) বা এক টেস্টে অনেক বেশি। প্রতি টেস্টে একটি আচরণ, নিখুঁত assert সহ।
* **session scope এর fixture থেকে mutable অবজেক্ট ফেরত দেওয়া** যা টেস্ট বদলে ফেলে - তখন এক টেস্ট অন্যটিকে ভাঙে।
* **unit টেস্টে লুকানো network বা সময়ের dependency।** এগুলো fake করুন, অথবা এমন টেস্টে mark দিয়ে আলাদা চালান।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **Discovery।** `test_login.py`, `login_test.py` ও `check_login.py` এর মধ্যে pytest ডিফল্টভাবে কোনগুলো সংগ্রহ করে?
   *প্রত্যাশিত:* প্রথম দুটি।
2. **VAT parametrise করুন।** exercise এর `vat` ফাংশন ব্যবহার করে `(0, 0)`, `(100, 15.0)` ও `(200, 30.0)` জোড়াগুলোর জন্য
   একটি parametrised টেস্ট লিখুন এবং `pytest -v` চালান। *প্রত্যাশিত:* তিনটি `PASSED` লাইন এবং `3 passed`।
3. **দুটি timeout।** উপরের আরেকটি উদাহরণে `"two-timeouts"` নামে একটি case যোগ করুন, যাতে দুটি `TimeoutError()` উত্তরের পর
   `"paid"`। *প্রত্যাশিত:* `calls=3 -> paid on attempt 3`।

কোনো টেস্টের যখন ধীর বা অনির্ভরযোগ্য কিছু লাগে, ভাবুন তার fake কে কী কী টুকে রাখতে হবে।

## ছোট অ্যাসাইনমেন্ট

fundamentals চ্যালেঞ্জের কোর্স-ফি discount নিয়ম implement করে একটি `discount.py` module লিখুন, তারপর একটি
`test_discount.py`, যাতে থাকবে: standard ফি দেওয়া একটি fixture, -1, 0, 59, 60, 79, 80, 100, 101 score এর জন্য পড়ার মতো id সহ
একটি parametrised boundary টেস্ট, অবৈধ score এর জন্য একটি `pytest.raises` টেস্ট, এবং একটি `@pytest.mark.smoke` happy-path
টেস্ট। `pytest -v` চালান, তারপর `pytest -m smoke`, এবং ইচ্ছা করে কোড ভেঙে pytest এর failure আউটপুট পড়ুন।

## সারসংক্ষেপ

* pytest এর টেস্ট হলো `test_*.py` ফাইলে সাধারণ `assert` সহ সাধারণ ফাংশন।
* Fixture setup ও teardown (`yield`) জোগায়, scope ও shared `conftest.py` ফাইল সহ।
* `@pytest.mark.parametrize` test-design টেবিলকে পড়ার মতো data-driven টেস্টে রূপ দেয়।
* `pytest.raises` প্রত্যাশিত exception যাচাই করে; marker দিয়ে suite এর অংশ বাছা যায়।
* টেস্ট রাখুন স্বাধীন, নিখুঁত এবং প্রতিটিতে একটি আচরণে কেন্দ্রীভূত।
