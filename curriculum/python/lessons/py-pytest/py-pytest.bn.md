---
title: pytest দিয়ে Unit Testing
objectives:
  - unit test কী এবং automated test কেন নিজের খরচ পুষিয়ে দেয় তা ব্যাখ্যা করা।
  - সাধারণ assert দিয়ে pytest টেস্ট লেখা, চালানো এবং failure report পড়া।
  - pytest.raises দিয়ে exception এবং @pytest.mark.parametrize দিয়ে অনেকগুলো case টেস্ট করা।
  - fixture (tmp_path সহ) দিয়ে setup শেয়ার করা এবং একটি tests/ ফোল্ডার গুছিয়ে রাখা।
quiz:
  - question: "pytest ডিফল্টভাবে কোন ফাংশনগুলোকে টেস্ট হিসেবে সংগ্রহ করে?"
    options:
      - প্রতিটি ফাইলের প্রতিটি ফাংশন
      - "test_*.py বা *_test.py নামের ফাইলের test_* নামের ফাংশন"
      - "শুধু @test দিয়ে decorate করা ফাংশন"
      - pytest.Test থেকে inherit করা ক্লাসের মেথড
    explanation: "pytest প্রথমে test_*.py / *_test.py ফাইল খুঁজে বের করে, তারপর সেগুলোর ভেতরের test_* ফাংশন ও Test* ক্লাস।"
  - question: "`withdraw(-5)` যে ValueError তোলে তা কীভাবে যাচাই করবেন?"
    options:
      - "assert withdraw(-5) == ValueError"
      - "with pytest.raises(ValueError): withdraw(-5)"
      - "try: withdraw(-5) except: pass"
      - "pytest.expect(ValueError, withdraw)"
    explanation: pytest.raises একটি context manager; ব্লকটি সেই exception না তুললে টেস্ট fail করে।
  - question: সাধারণ পাইথনে লেখা এই টেস্ট helper টি চালানো হলো। এটি কী প্রিন্ট করে?
    explanation: 0.1 + 0.2 হলো 0.30000000000000004। float তুলনা করুন pytest.approx বা math.isclose দিয়ে।
  - question: fixture কী?
    options:
      - যে টেস্ট সবসময় pass করে
      - এমন একটি ফাংশন যা টেস্টের দরকারি কিছু প্রস্তুত করে; টেস্ট সেটির নাম parameter হিসেবে লিখলে pytest তার ফলাফল ঢুকিয়ে দেয়
      - একটি ভাঙা টেস্ট
      - একটি configuration ফাইল
    explanation: fixture setup (এবং yield দিয়ে teardown) সরবরাহ করে, আর parameter এর নাম দিয়ে সেটি চাওয়া হয়।
  - question: একটি টেস্ট ফাংশনের উপর একটি parametrize decorator 4 টি case দিয়েছে। pytest কয়টি টেস্ট ফলাফল রিপোর্ট করবে?
    options: ["1", "4", "এটি assert এর উপর নির্ভর করে", "0 - parametrize করা টেস্ট বাদ পড়ে"]
    explanation: প্রতিটি parameter সেট নিজস্ব id সহ আলাদা একটি টেস্ট হয়ে যায়, যেমন test_grade[95-A]।
  - question: টেস্ট রানের এই সাধারণ পাইথন সংস্করণটি চালানো হলো। এটি কী প্রিন্ট করে?
    explanation: বাগটি হলো >= এর জায়গায় >। আরামদায়ক মান (95) দিয়ে টেস্ট pass করে; শুধু সীমার মান 90 এটিকে ধরিয়ে দেয়। এজন্যই সবসময় প্রান্তের মানগুলো টেস্ট করবেন।
  - question: দুটি টেস্ট একই fixture `cart` চায়। প্রথম টেস্টটি তাতে তিনটি আইটেম যোগ করে। দ্বিতীয় টেস্টটি কী পায়?
    options:
      - সেই একই cart অবজেক্ট, এখন আরও তিনটি আইটেমসহ
      - একটি নতুন cart - ডিফল্টভাবে যে টেস্টই চায়, তার জন্য fixture ফাংশনটি আবার চলে
      - None, কারণ একটি fixture একবারই ব্যবহার করা যায়
      - এটি টেস্টের নামের বর্ণানুক্রমের উপর নির্ভর করে
    explanation: fixture ডিফল্টভাবে function-scoped, তাই setup (এবং teardown) প্রতি টেস্টে একবার করে চলে। এতে টেস্টগুলো পরস্পরের থেকে এবং চলার ক্রম থেকে স্বাধীন থাকে।
exercise:
  prompt: >
    নিচে একটি ছোট ফাংশন আর সাধারণ assert ব্যবহার করা কিছু টেস্ট ফাংশনের একটি লিস্ট আছে। runner লুপটি শেষ করুন যাতে
    এটি প্রতিটি টেস্ট কল করে, `PASS name` বা `FAIL name: message` প্রিন্ট করে (AssertionError ধরে), এবং শেষে
    `2 passed, 1 failed` প্রিন্ট করে।
  hint: tests এর উপর লুপ চালান, try এর ভেতরে test() কল করুন, AssertionError as e ধরুন এবং e প্রিন্ট করুন। নামের জন্য test.__name__ ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

যতবার কোড বদলান, আগে কাজ করত এমন কিছু ভেঙে ফেলার ঝুঁকি নেন। প্রতিটি পরিবর্তনের পর সবকিছু হাতে যাচাই করা ধীর,
বিরক্তিকর এবং শেষমেশ বাদ পড়ে যায়। **Automated test** হলো ছোট ছোট প্রোগ্রাম যা আপনার প্রোগ্রাম যাচাই করে -
কয়েক সেকেন্ডে, প্রতিবার, প্রতিটি মেশিনে, এবং কোড merge হওয়ার আগে CI তে।

টেস্ট আপনার কোড ডিজাইনের ধরনও বদলে দেয়: যে ফাংশন সহজে টেস্ট করা যায় সেটি ছোট, ইনপুট নেয় আর আউটপুট ফেরত দেয়।
ইন্টারভিউয়াররা নিয়মিত জিজ্ঞেস করেন আপনি কোনো কিছু কীভাবে টেস্ট করবেন, আর অনেক take-home অ্যাসাইনমেন্টের নম্বরের
একটা অংশ থাকে টেস্টের উপর। পাইথনে **pytest** হলো কার্যত standard: সাধারণ `assert` স্টেটমেন্ট, চমৎকার failure
message এবং plugin এর বিশাল ecosystem (coverage, Django, async, mocking)।

## সহজ ব্যাখ্যা

* একটি **unit test** আচরণের ছোট একটি একক যাচাই করে: "`slugify('Hello World')` ফেরত দেয় `'hello-world'`"।
* pytest এ টেস্ট মানে শুধু `test_` দিয়ে শুরু নামের একটি ফাংশন, যা `test_` দিয়ে শুরু নামের একটি ফাইলে থাকে। ভেতরে
  আপনি সাধারণ `assert` ব্যবহার করেন।
* প্রজেক্ট ফোল্ডারে `pytest` চালান। এটি টেস্টগুলো **খুঁজে বের করে**, চালায় এবং pass ও failure রিপোর্ট করে। কোনো
  assert fail করলে pytest দুই পাশের মানই দেখায়।
* প্রতিটি টেস্ট **Arrange - Act - Assert** মেনে চলে: ডেটা সাজান, কোড কল করুন, ফলাফল যাচাই করুন।
* **Fixture** শেয়ার করা জিনিস প্রস্তুত করে (একটি temp ফোল্ডার, ডেটাবেস connection, নমুনা ডেটা)। **Parametrize**
  একই টেস্ট অনেক ইনপুট দিয়ে চালায়।

## বাস্তব জীবনের উপমা

গাড়ির কারখানা বসে থাকে না যে ক্রেতা এসে ভাঙা ব্রেক আবিষ্কার করবেন। প্রতিটি গাড়ি একটি test bench পার হয়: ব্রেক
চাপা হয়, বাতি জ্বালানো হয়, দরজা জোরে বন্ধ করা হয় - প্রতিটি গাড়ির জন্য একই চেকলিস্ট, স্বয়ংক্রিয়ভাবে। নতুন কোনো
সরবরাহকারীর যন্ত্রাংশ indicator নষ্ট করলে bench সেদিনই ধরে ফেলে। আপনার test suite হলো সেই bench; আর **fixture** হলো
সেই কাঠামো যা প্রতিটি পরীক্ষার আগে গাড়িটিকে জায়গামতো ধরে রাখে।

## কোড উদাহরণ

প্রজেক্টের বিন্যাস এবং যে কোড টেস্ট করা হচ্ছে:

```text
calc-project/
+-- pricing.py
+-- tests/
    +-- test_pricing.py
```

```python
# pricing.py
def apply_discount(price: float, percent: float) -> float:
    if not 0 <= percent <= 100:
        raise ValueError("percent must be between 0 and 100")
    return round(price * (100 - percent) / 100, 2)


def grade(score: int) -> str:
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    return "C"

print(apply_discount(200, 15), grade(80))
```

টেস্টগুলো (এগুলোর জন্য pytest লাগে, তাই নিজের টার্মিনালে চালান):

```python norun
# tests/test_pricing.py
import pytest
from pricing import apply_discount, grade


def test_discount_reduces_price():
    assert apply_discount(200, 15) == 170.0          # Arrange + Act + Assert in one line


def test_zero_discount_keeps_price():
    assert apply_discount(99.99, 0) == 99.99


def test_invalid_percent_raises():
    with pytest.raises(ValueError, match="between 0 and 100"):
        apply_discount(100, 120)


@pytest.mark.parametrize(
    ("score", "expected"),
    [(100, "A"), (90, "A"), (89, "B"), (75, "B"), (74, "C"), (0, "C")],
)
def test_grade_boundaries(score, expected):
    assert grade(score) == expected


@pytest.fixture
def price_file(tmp_path):                 # tmp_path is a built-in fixture: a fresh temporary folder
    path = tmp_path / "prices.txt"
    path.write_text("100\n250\n", encoding="utf-8")
    return path


def test_reads_prices(price_file):
    prices = [float(line) for line in price_file.read_text().splitlines()]
    assert sum(prices) == pytest.approx(350.0)
```

এগুলো চালান:

```bash norun
python -m pip install pytest
python -m pytest              # run everything
python -m pytest -q           # quiet summary
python -m pytest -k grade     # only tests whose name contains "grade"
python -m pytest -x           # stop at the first failure
python -m pytest --lf         # re-run only the tests that failed last time
```

## ধাপে ধাপে বিশ্লেষণ

1. `python -m pytest` বর্তমান ফোল্ডারে `test_*.py` ফাইল খোঁজে এবং `test_*` ফাংশনগুলো সংগ্রহ করে। `python -m` দিয়ে
   চালালে বর্তমান ফোল্ডারটি `sys.path` এও যুক্ত হয়, তাই `from pricing import ...` কাজ করে।
2. `test_discount_reduces_price` ফাংশনটি কল করে ফলাফল assert করে। pytest **assert স্টেটমেন্টগুলো rewrite করে**, যাতে
   failure হলে দুটি মানই দেখা যায়, যেমন `assert 170.5 == 170.0`।
3. `pytest.raises(ValueError, match=...)` তখনই pass করে যখন সেই exception ওঠে এবং তার message regular expression এর
   সাথে মেলে। error প্রত্যাশা করে এমন টেস্ট happy-path টেস্টের মতোই গুরুত্বপূর্ণ।
4. `@pytest.mark.parametrize` একটি ফাংশনকে ছয়টি টেস্টে পরিণত করে - প্রতি tuple এর জন্য একটি - প্রতিটির আলাদা
   রিপোর্ট হয় (`test_grade_boundaries[89-B]`)। সীমার মানগুলোতেই (90, 89, 75, 74) বাগ লুকিয়ে থাকে।
5. `price_file` হলো একটি **fixture**। `test_reads_prices` এর একই নামের একটি parameter আছে বলে pytest আগে fixture টি
   কল করে এবং তার return value পাস করে দেয়। `tmp_path` হলো built-in fixture যা একটি অনন্য অস্থায়ী directory দেয়,
   তাই টেস্ট কখনো আপনার আসল ফাইলে হাত দেয় না।
6. `pytest.approx` সামান্য সহনশীলতা রেখে float তুলনা করে, ফলে `0.1 + 0.2` এর ফাঁদ এড়ানো যায়।
7. একটি fixture `return` এর বদলে `yield` করতে পারে; `yield` এর পরের কোডটি teardown (connection বন্ধ করা, ডেটা মুছে
   ফেলা)। অনেক ফাইলে ব্যবহৃত fixture রাখা হয় `tests/conftest.py` এ।
8. আউটপুট শেষ হয় `10 passed in 0.03s` এর মতো একটি সারসংক্ষেপ দিয়ে। CI তে non-zero exit code মানে build fail।

standard library তেও `unittest` আছে (class ভিত্তিক, `self.assertEqual`); pytest সেই টেস্টগুলোও চালায়, তাই বাস্তব
codebase এ দুই ধরনই দেখবেন।

## আরেকটি উদাহরণ

প্রথম উদাহরণে টেস্ট করা হয়েছিল pure function: মান ঢোকে, মান বের হয়। বাস্তবের অনেক কোড হলো **এমন অবজেক্ট যা বদলায়** -
একটি shopping cart, একটি অ্যাকাউন্ট, একটি queue। এই উদাহরণে ছোট একটি `Cart` ক্লাস টেস্ট করা হয়েছে এবং দেখানো হয়েছে
teardown সহ একটি fixture, আর সব টেস্ট "একই" cart ব্যবহার করলেও কেন তারা স্বাধীন থাকে। ছোট রাখার জন্য ক্লাস আর তার
টেস্ট একই ফাইলে আছে, `test_cart.py` (এটির জন্য pytest লাগে, তাই নিজের টার্মিনালে চালান)।

```python norun
import pytest


class Cart:
    def __init__(self):
        self.items = {}                          # name -> (price, qty)

    def add(self, name, price, qty=1):
        if qty <= 0:
            raise ValueError("qty must be positive")
        old_qty = self.items.get(name, (price, 0))[1]
        self.items[name] = (price, old_qty + qty)

    def total(self):
        return sum(price * qty for price, qty in self.items.values())


@pytest.fixture
def cart():
    c = Cart()                                   # setup: runs before EACH test that asks for "cart"
    c.add("pen", 10.0, 2)
    yield c
    c.items.clear()                              # teardown: runs after the test, even if it failed


def test_adding_same_item_increases_quantity(cart):
    cart.add("pen", 10.0, 3)
    assert cart.items["pen"] == (10.0, 5)
    assert cart.total() == pytest.approx(50.0)


def test_every_test_gets_a_fresh_cart(cart):
    assert cart.items["pen"][1] == 2             # the 3 extra pens from the other test are gone


@pytest.mark.parametrize("bad_qty", [0, -1, -50])
def test_rejects_non_positive_quantity(cart, bad_qty):
    with pytest.raises(ValueError, match="positive"):
        cart.add("ink", 5.0, bad_qty)
    assert "ink" not in cart.items               # a failed add must not change the cart
```

এখানে নতুন যা আছে:

* `cart` fixture টি `yield` ব্যবহার করে। এর আগের সবকিছু **setup**, পরের সবকিছু **teardown**, আর টেস্ট fail করলেও
  pytest teardown চালায়। ডেটাবেস connection বন্ধ করা আর অস্থায়ী ডেটা মুছে ফেলার কাজও ঠিক এই ছাঁচে হয়।
* যে টেস্টই fixture এর নাম নেয়, তার জন্য সেটি **আবার** চলে। প্রথম টেস্ট তিনটি কলম যোগ করে, তবু দ্বিতীয় টেস্ট পরিমাণ
  দেখে `2` - যে ক্রমেই চলুক, কোনো টেস্ট অন্যটিকে দূষিত করতে পারে না।
* একটি আচরণ বর্ণনা করতে হলে একটি টেস্টে একাধিক assert থাকতে পারে: এখানে পরিমাণ `(10.0, 5)` এবং তার ফলে মোট `50.0`।
* fixture আর `parametrize` একসাথে কাজ করে: শেষ ফাংশনটি তিনটি টেস্ট হয়ে যায় (`[0]`, `[-1]`, `[-50]`), প্রতিটির
  নিজস্ব নতুন cart। `with` ব্লকের **পরের** assert একটি side effect যাচাই করে - ব্যর্থ `add` cart কে অপরিবর্তিত
  রেখেছে।
* `python -m pytest -q test_cart.py` পাঁচটি ডট আর `5 passed` প্রিন্ট করে: দুটি সাধারণ টেস্ট এবং তিনটি parametrize করা
  case।

## সাধারণ ভুলগুলো

* **নামকরণ** - `pricing_tests.py` নামের ফাইল বা `check_discount` নামের ফাংশন চুপচাপ বাদ পড়ে যায়, সংগ্রহ হয় না।
* **পরস্পরের উপর** বা চলার ক্রমের উপর **নির্ভরশীল টেস্ট।** প্রতিটি টেস্টকে নিজের ডেটা নিজে সাজাতে হবে।
* আচরণের বদলে **implementation এর খুঁটিনাটি টেস্ট করা** (private helper, log এর হুবহু লেখা), ফলে প্রতিটি refactor এ
  টেস্ট ভেঙে পড়ে।
* **`==` দিয়ে float তুলনা।** `pytest.approx` ব্যবহার করুন।
* **আগে কোনো fail করা টেস্ট না দেখা।** টেস্ট লিখুন, fail করতে দেখুন, তারপর pass করান - নাহলে হয়তো আপনি কিছুই টেস্ট
  করছেন না (যেমন `assert` লিখতে ভুলে গেলে টেস্ট সবসময় pass করে)।
* unit test এ **আসল network, ঘড়ি বা ডেটাবেস ব্যবহার করা।** dependency inject করুন অথবা fake ও `monkeypatch`
  ব্যবহার করুন, যাতে টেস্ট দ্রুত ও deterministic হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। Playground-এ pytest চলে না, তাই নিজের মেশিনে একটি ফোল্ডারে করুন এবং আউটপুটের শেষ লাইনটি প্রত্যাশিত
ফলাফলের সাথে মেলান।

1. **প্রথম সবুজ রান।** `is_even(n)` সহ `mathx.py` এবং দুটি টেস্ট সহ `tests/test_mathx.py` বানান: একটি জোড় সংখ্যার
   জন্য, একটি বিজোড়ের জন্য। `python -m pytest -q` চালান। *প্রত্যাশিত:* `2 passed`।
2. **case এর টেবিল।** দুটি টেস্টের বদলে একটি `@pytest.mark.parametrize` টেস্ট লিখুন যা `0`, `1`, `2`, `-3` এবং `10`
   কভার করে। `python -m pytest -v` চালান। *প্রত্যাশিত:* `5 passed`, সাথে `test_is_even[0-True]` ও
   `test_is_even[-3-False]` এর মতো id।
3. **ইচ্ছে করে লাল।** `n` যদি `int` না হয় তবে `is_even` যেন `TypeError` তোলে, আর `is_even("4")` এর জন্য একটি
   `pytest.raises` টেস্ট যোগ করুন। তারপর ইচ্ছে করে ফাংশনটি ভেঙে দিন (`return n % 2 == 1`) এবং suite আবার চালান।
   *প্রত্যাশিত:* `5 failed, 1 passed`, সাথে `assert False == True` এর মতো লাইন - তারপর ঠিক করে `6 passed` পান।

failure report নিচ থেকে উপরের দিকে পড়ুন: প্রথমে ছোট সারসংক্ষেপ, তারপর যে assert টি দুটি মান দেখাচ্ছে।

## ছোট অ্যাসাইনমেন্ট

`slugify(title)`, `word_count(text)` এবং `truncate(text, n)` (কাটা হলে `...` যোগ করে) সহ একটি `stringtools.py` বানান।
অন্তত আটটি টেস্ট সহ `tests/test_stringtools.py` লিখুন: স্বাভাবিক case, খালি স্ট্রিং, বাড়তি স্পেস, `truncate` এর জন্য
একটি parametrize করা টেবিল, এবং ঋণাত্মক `n` এর জন্য একটি `pytest.raises` টেস্ট। `-q` দিয়ে চালান, ইচ্ছে করে একটি
ফাংশন ভাঙুন, failure report পড়ুন, তারপর ঠিক করুন। বোনাস: `python -m pip install pytest-cov` করে
`pytest --cov=stringtools` চালান।

## সারসংক্ষেপ

* pytest `test_*.py` ফাইলের `test_*` ফাংশন খুঁজে নেয়; টেস্টে সাধারণ `assert` ব্যবহার হয় এবং বিস্তারিত failure
  আউটপুট পাওয়া যায়।
* টেস্ট সাজান Arrange - Act - Assert আকারে, আর প্রান্তের case ও error (`pytest.raises`) টেস্ট করুন।
* `@pytest.mark.parametrize` একটি টেস্ট অনেক ইনপুটে চালায়; fixture (`tmp_path`, আপনার নিজেরটা, `conftest.py`) setup
  ও teardown দেয়।
* টেস্ট দ্রুত, স্বাধীন ও deterministic রাখুন; প্রতিটি পরিবর্তনে এবং CI তে চালান।
* এরপর: টেস্ট fail করলে আর কারণ বুঝতে না পারলে - **ডিবাগিং**।
