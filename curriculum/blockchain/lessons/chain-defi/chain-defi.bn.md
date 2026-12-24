---
title: "DeFi কীভাবে কাজ করে: pool, slippage, lending আর liquidation"
objectives:
  - integer আর fee দিয়ে constant-product pool-এ একটি swap হিসাব করা।
  - price impact, slippage ব্যাখ্যা করা এবং swap-এ কেন minimum output ও deadline লাগে তা বলা।
  - একটি lending position-এর health factor হিসাব করা এবং কখন সেটি liquidate করা যায় তা বলা।
  - flash loan আর oracle failure-সহ contract জোড়া লাগানোর কারিগরি ঝুঁকিগুলোর নাম বলা।
quiz:
  - question: constant-product pool-এ একটি trade যত বড় হয়, দামের কী হয়?
    options:
      - "pool খালি না হওয়া পর্যন্ত একই থাকে"
      - "বড় আকারের জন্য ক্রেতা ছাড় পায়"
      - "ক্রেতার জন্য গড় দাম খারাপ হতে থাকে, কারণ প্রতিটি unit reserve-কে আরও দূরে সরায়"
      - "contract প্রতিটি unit-এর পরে oracle-এর কাছে নতুন দাম চায়, তাই ক্রেতা সব সময় বাজার দামই দেয়"
    explanation: reserve-গুলোকে x * y = k বক্ররেখায় থাকতে হয়, তাই প্রতিটি বাড়তি unit-এর খরচ আগেরটির চেয়ে বেশি।
  - question: এটি কী প্রিন্ট করে?
    explanation: k হলো 1,000,000। x-এ 1000 যোগ করার পর y-কে 500 হতে হবে, তাই 500 pool থেকে বেরিয়ে যায়। শুরুর দাম 1 অনুপাতে 1 হলেও trader 500-এর জন্য 1000 দিল।
  - question: swap-এর minimum output parameter কিসের বিরুদ্ধে সুরক্ষা দেয়?
    options:
      - "swap চলার আগে pool সরে যাওয়ায় user স্ক্রিনে যা দেখেছিল তার চেয়ে অনেক কম পাওয়া"
      - "gas দেওয়া"
      - "token contract-এর bug"
      - "swap-এর পরের লোকসান, যদি পরের সপ্তাহে token-এর দাম কমে আর user টাকা ফেরত চায়"
    explanation: ফলাফল minimum-এর নিচে হলে swap revert করে। পরের দাম নিয়ে এটি কিছুই বলে না।
  - question: "collateral-এর মূল্য 1,000, liquidation threshold 80% আর debt 640। health factor কত?"
    options:
      - "0.80"
      - "1.25"
      - "1.56"
    explanation: 1000 গুণ 0.80 হলো 800, আর 800 / 640 হলো 1.25। মান 1-এর নিচে নামলে position-টি liquidate করা যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: 700 // 30 হলো 23, আর উল্টো রূপান্তরে পাওয়া যায় মাত্র 6, অর্থাৎ নিচে round করায় এক unit pool-এই থাকে। আগে ভাগ করলে আসে 0, সবটাই হারিয়ে যায়।
  - question: একটি lending protocol-এর liquidation bonus খুব ছোট, আর gas ব্যয়বহুল। সম্ভাব্য সমস্যা কী?
    options:
      - "ঋণগ্রহীতারা আর নিজের debt শোধ করতে পারে না"
      - "health factor হিসাব হওয়া বন্ধ হয়ে যায়"
      - "ছোট অনিরাপদ position liquidate করা কারও কাছে লাভজনক মনে হয় না, তাই bad debt জমতে পারে"
    explanation: liquidator-রা অপরিচিত মানুষ, যারা পুরস্কার খরচের চেয়ে বেশি হলেই কেবল কাজ করে। প্রণোদনাও safety-র নকশার অংশ।
exercise:
  prompt: >
    নিচের swap-এর কোনো সুরক্ষা নেই। `swap`-এ একটি `min_out` যাচাই যোগ করুন: output `min_out`-এর চেয়ে ছোট হলে কোনো reserve
    বদলানোর আগেই `Revert("too much slippage")` raise করুন।
  hint: "out হিসাব করার ঠিক পরেই out-কে min_out-এর সাথে তুলনা করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

**DeFi** (decentralised finance) মানে smart contract হিসেবে লেখা আর্থিক সেবা: এক token-এর বদলে আরেকটি নেওয়া, ঋণ দেওয়া আর
ধার নেওয়া। ছোট rounding-এর নিয়ম, দাম আর প্রণোদনা কীভাবে একসাথে কাজ করে এবং কীভাবে ভাঙে, তা শেখার জন্য developer-এর কাছে
এটি সেরা জায়গা। এই ক্ষেত্রের অনেক বড় লোকসান এসেছে এমন কোড থেকে, যা লেখা অনুযায়ীই কাজ করেছে, কিন্তু এমন পরিস্থিতিতে যা
লেখকেরা কল্পনা করেননি।

এই লেসন কার্যপদ্ধতি আর ঝুঁকি ব্যাখ্যা করে। এটি বিনিয়োগ পরামর্শ নয়, আর কোনো protocol ব্যবহার করতেও বলে না। বাংলাদেশসহ কিছু
দেশে এ ধরনের সেবা ব্যবহারের অনুমতি নাও থাকতে পারে; এই track-এর শেষ লেসনে সে কথা আছে। মডেল আর test token দিয়ে অনুশীলন করুন।

## সহজ ব্যাখ্যা

### Pool

প্রচলিত exchange ক্রেতা আর বিক্রেতাকে মিলিয়ে দেয়। **automated market maker** (AMM) তার বদলে দুটি token-এর একটি pool আর একটি
formula ব্যবহার করে। সবচেয়ে সরল formula হলো **constant product**:

```text
   x * y = k          x = token X-এর reserve,  y = token Y-এর reserve

   y |*
     | *                 একজন trader X যোগ করে Y নেয়।
     |  *                বিন্দুটি বক্ররেখা ধরে ডানে সরে।
     |    *  <- আগে
     |       *           যত বেশি নেবেন, দাম তত খাড়া হবে।
     |            *  <- পরে
     |                      *
     +---------------------------- x
```

X-এর **spot price** হলো y / x। একটি trade দুটো reserve-ই বদলায়, তাই আপনি আসলে যে দাম দেন তা spot price থেকে আলাদা। আপনার নিজের
trade-এর কারণে হওয়া সেই পার্থক্যই **price impact**। **slippage** হলো sign করার সময় যা আশা করেছিলেন আর transaction চলার সময়
যা পেলেন তার পার্থক্য। অন্য trade আগে চলে আসতে পারে।

যারা pool-এ token রাখে তারা **liquidity provider**। তারা fee আয় করে, কিন্তু দাম সরলে তাদের অংশের মূল্য দুটি token শুধু হাতে
রেখে দিলে যা হতো তার চেয়ে কম হতে পারে। একে বলে **impermanent loss**, আর তারা টাকা তুলে নিলে এটি আসল লোকসান হয়ে যায়।

### Lending

lending contract জানে না আপনি কে, তাই সে ঋণের চেয়ে বেশি মূল্যের **collateral** চায়। নিরাপত্তা মাপা হয় **health factor**
দিয়ে:

```text
  health factor = collateral value * liquidation threshold / debt value

  1.80   স্বস্তিদায়ক
  1.05   দামের ছোট একটি পরিবর্তনই যথেষ্ট
  0.99   অন্যরা debt-এর একাংশ শোধ করে bonus-সহ collateral নিতে পারে
```

শেষ ধাপটি হলো **liquidation**। অপরিচিতরা যাতে দ্রুত কাজটি করে সে জন্য bonus দেওয়া হয়, যাতে ঋণদাতারা collateral-এর চেয়ে বড়
debt নিয়ে পড়ে না থাকে।

## বাস্তব জীবনের উপমা

pool হলো একটি দাঁড়িপাল্লার মতো, যার এক পাশে চাল আর অন্য পাশে ডাল, আর নিয়ম হলো দুই পরিমাণের গুণফল কখনো কমবে না। ডাল চাইলে
আপনাকে চাল যোগ করতে হবে। প্রথম কাপের বিনিময়টি ন্যায্য। ডাল কমে এলে প্রতি কাপে অনেক চাল লাগে। আর lending হলো স্বয়ংক্রিয়
কর্মচারীওয়ালা একটি বন্ধকী দোকানের মতো: আপনার ঘড়ির দাম ঋণের কাছাকাছি নেমে এলে কর্মচারী সঙ্গে সঙ্গে সেটা বিক্রি করে দেয়,
আগে আপনাকে ফোন করে না।

## কোড উদাহরণ

```python
class Revert(Exception):
    pass

class Pool:
    """x * y = k with a 0.3% fee. All amounts are integers, as in Solidity."""

    def __init__(self, x, y):
        self.x, self.y = x, y

    def quote(self, dx):
        paid = dx * 997                                   # 0.3% stays in the pool
        return paid * self.y // (self.x * 1000 + paid)    # rounds down, in favour of the pool

    def swap(self, dx, min_out, now, deadline):
        if now > deadline:
            raise Revert("expired")
        out = self.quote(dx)
        if out < min_out:
            raise Revert(f"output {out} is below the minimum {min_out}")
        before = self.x * self.y
        self.x, self.y = self.x + dx, self.y - out
        assert self.x * self.y >= before                  # invariant: k never falls
        return out

for dx in (1_000, 100_000, 1_000_000):
    out = Pool(1_000_000, 1_000_000).quote(dx)
    print(f"put in {dx:>9,}  get {out:>7,}  average price {dx / out:.3f}")

pool = Pool(1_000_000, 1_000_000)
expected = pool.quote(10_000)
minimum = expected * 99 // 100                            # accept up to 1% less
pool.swap(50_000, 0, now=1, deadline=9)                   # somebody else goes first
try:
    pool.swap(10_000, minimum, now=2, deadline=9)
except Revert as error:
    print("my swap reverted:", error)

def health(collateral, price, threshold_percent, debt):
    return collateral * price * threshold_percent / 100 / debt

for price in (100, 80, 70):
    h = health(10, price, 80, 600)
    print(f"price {price}: health {h:.2f}", "-> can be liquidated" if h < 1 else "")
```

## ধাপে ধাপে বিশ্লেষণ

1. `quote` ইনপুট থেকে 0.3% নেয়, তারপর constant-product formula ব্যবহার করে। Uniswap v2 pool এই হিসাবটিই করে। অন্য নকশায় অন্য
   formula আর fee থাকে।
2. integer division নিচে round করে, তাই trader একটু কম আর pool একটু বেশি পায়। rounding সব সময় pool-এর পক্ষে থাকতে হবে।
   trader-এর পক্ষে গেলে হাজার হাজার ক্ষুদ্র trade pool খালি করে দিতে পারে।
3. টেবিলটি price impact দেখায়। 1,000,000 ঢোকালে অন্য পাশের অর্ধেকেরও কম ফেরত আসে।
4. `minimum` হলো user-এর সুরক্ষা। অন্য একটি trade আগে এসে দাম সরিয়ে দিয়েছে, তাই swap revert করে আর user শুধু gas হারায়।
5. assertion-টি একটি invariant: swap চলাকালে reserve-দুটির গুণফল কখনো কমে না।
6. position-টিতে 10 unit collateral আর 600 debt। দাম 100 হলে health factor 1.33। 70-এ 0.93, আর position-টি liquidate করা যায়।

### সব মিলিয়ে কীভাবে গোলমাল হয়

* **Sandwich trade।** pending transaction অন্যরা দেখতে পারে। কেউ আপনার আগে ও পরে trade করতে পারে, যাতে আপনি আপনার মেনে নেওয়া
  সবচেয়ে খারাপ দামটি পান। টাইট minimum output ক্ষতি সীমিত রাখে।
* **Flash loan।** কিছু contract কোনো collateral ছাড়াই বিশাল অঙ্ক ধার দেয়, যদি একই transaction-এ ফেরত দেওয়া হয়। না দিলে
  সবকিছু revert করে। এটি সাধারণ একটি হাতিয়ার, তবে এর মানে attacker-এর ধনী হওয়ার দরকার নেই। ধরে নিন, প্রতিটি caller-এর কাছে
  এক transaction-এর জন্য অফুরন্ত মূলধন আছে।
* **Oracle failure।** lending contract ভুল দাম বিশ্বাস করলে মানুষকে বেশি ধার নিতে দেয়, অথবা সুস্থ user-দের liquidate করে।
* **Composability।** আপনার contract হয়তো আরও পাঁচটির উপর নির্ভর করে। যেকোনো একটির pause, upgrade বা bug আপনার সমস্যা হয়ে যায়।
* **Congestion।** দাম দ্রুত নড়লে block ভরে যায়, আর মানুষ সময়মতো collateral যোগ করতে পারে না।

## আরেকটি উদাহরণ

collateral-এর দাম পড়ে গেল, আর একজন অপরিচিত ব্যক্তি position-টি liquidate করল। এই মডেল শুধু integer ব্যবহার করে।
liquidator অর্ধেক debt শোধ করে এবং সেই অঙ্কের সমমূল্যের সাথে 5% bonus যোগ করা collateral পায়।

```python
def health_percent(units, price, debt):
    return units * price * 80 // debt          # 80 is the liquidation threshold


def liquidate(units, price, debt):
    if health_percent(units, price, debt) >= 100:
        raise ValueError("position is healthy")
    repay = debt // 2
    seized = min(units, repay * 105 // (100 * price))
    return units - seized, debt - repay, seized


for price in (100, 70, 40):
    units, debt = 100, 6000
    try:
        left, rest, seized = liquidate(units, price, debt)
    except ValueError as error:
        print(price, error)
        continue
    print(price, f"seized {seized}, left {left}, debt {rest}, health {health_percent(left, price, rest)}")
```

এখানে নতুন যা আছে:

* health factor রাখা হয়েছে percent-এ, তাই `100` মানে 1.00, আর দশমিক সংখ্যার দরকার নেই।
* সুস্থ position-এ liquidation ফিরিয়ে দেওয়া হয়। এই যাচাই না থাকলে যে কেউ user-এর collateral নিয়ে নিতে পারত।
* দাম 70-এ health ছিল 93। liquidation-এর পরে 102, তাই position আবার নিরাপদ আর owner-এর কাছে 55 unit থাকে।
* দাম 40-এ collateral-এর মূল্য debt-এর চেয়ে কম। health ছিল 53, নেমে হয় 23, কারণ bonus মূল্য সরিয়ে নেয়। যে ফাঁকটা থেকে যায়
  তার নাম **bad debt**।
* আউটপুট হলো `100 position is healthy`, তারপর `70 seized 45, left 55, debt 3000, health 102`, তারপর
  `40 seized 78, left 22, debt 3000, health 23`।

## সাধারণ ভুলগুলো

* **frontend-এ `min_out = 0`।** এটি সবাইকে বলে দেয় যে user যেকোনো দাম মেনে নেয়।
* **contract-এর ভেতরে বর্তমান reserve থেকে minimum হিসাব করা।** ততক্ষণে reserve সরে গেছে। সীমাটি আসতে হবে user-এর কাছ থেকে,
  sign করার আগে।
* **গুণের আগে ভাগ করা।** integer-এ `a / b * c` precision হারায়। আগে গুণ করুন, আর সীমা যাচাই করুন।
* **pool-এর spot price-কে oracle হিসেবে ব্যবহার করা।**
* **যেকোনো token গ্রহণ করা।** transfer fee বা callback-ওয়ালা token আপনার হিসাব ভেঙে দিতে পারে।
* **ঝুঁকি না জানিয়ে বার্ষিক return দেখানো।** সেটা marketing। প্রতিটি সংখ্যার পাশে ঝুঁকি লিখুন।

## নিজে চেষ্টা করুন

উপরের `Pool` আর `health_percent` ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. `Pool(1_000, 1_000)` বানিয়ে `quote(100)` প্রিন্ট করুন। *Expected:* `90`, যা 1 অনুপাতে 1 spot price থেকে যে `100` মনে হয়
   তার চেয়ে স্পষ্টতই কম।
2. ওই pool-এ `swap(100, 0, now=10, deadline=9)` কল করে error-টি catch করুন। *Expected:* `expired`, আর `x` ও `y` তখনো `1000`।
3. `units=100` আর `debt=6000` ধরে, সবচেয়ে বড় পূর্ণসংখ্যার দামটি খুঁজুন যেখানে `health_percent` `100`-এর নিচে। *Expected:* `74`।

প্রতিটি formula খুব ছোট আর খুব বড় ইনপুট দিয়ে যাচাই করুন। প্রান্তগুলো না দেখলে rounding কার ক্ষতি করছে তা ধরা পড়ে না।

## ছোট অ্যাসাইনমেন্ট

নিজের মডেলে একটি ফাংশন `sandwich(pool, victim_in, victim_min, attacker_in)` যোগ করুন। এতে attacker আগে swap করবে, তারপর
victim, তারপর attacker উল্টো দিকে swap করবে। (উল্টো দিকের একটি swap আপনার লাগবে।) minimum 0 দিয়ে আর quote-এর 99% minimum দিয়ে
victim-এর ফলাফল প্রিন্ট করুন। দুই বাক্যে একজন অ-কারিগরি user-কে বুঝিয়ে দিন, দ্বিতীয় transaction কেন ব্যর্থ হলো এবং সেটা কেন
ভালো খবর।

## সারসংক্ষেপ

* constant-product pool x * y-কে কমতে দেয় না, আর বড় trade গড়ে খারাপ দাম পায়।
* user-দের দরকার minimum output আর deadline, দুটোই sign করার আগে ঠিক করা।
* Health factor = collateral x threshold / debt। 1-এর নিচে হলে position liquidate করা যায়।
* protocol-এর পক্ষে round করুন, ভাগের আগে গুণ করুন, আর invariant টেস্ট করুন।
* ধরে নিন attacker-এর এক transaction-এর জন্য অফুরন্ত মূলধন আছে, আর প্রতিটি dependency ব্যর্থ হতে পারে।
