---
title: Account, transaction এবং gas
objectives:
  - দুই ধরনের Ethereum account এবং প্রতিটির চারটি field-এর নাম বলা।
  - একটি transaction-কে signature থেকে finality পর্যন্ত অনুসরণ করা।
  - নিখুঁত পূর্ণ-সংখ্যার হিসাবে fee, burn হওয়া অংশ আর tip বের করা।
  - nonce দিয়ে অপেক্ষমাণ, আটকে থাকা ও প্রতিস্থাপিত transaction বোঝা।
quiz:
  - question: একটি contract call-এর মাঝখানে একটি transaction-এর gas ফুরিয়ে গেল। কী হবে?
    options:
      - "এর state পরিবর্তনগুলো বাতিল হয়, কিন্তু ব্যবহৃত gas-এর দাম প্রেরককে দিতেই হয়"
      - "ব্যর্থ হয়েছে বলে কিছুই কাটা হয় না"
      - "নেটওয়ার্ক তাকে আরও gas ধার দেয়"
      - "অর্ধেক পরিবর্তন রেখে দেওয়া হয়"
    explanation: validator-রা কাজটা করেছে, তাই gas-এর দাম দিতে হয়। state কলের আগের অবস্থায় ফিরে যায়। nonce-টিও খরচ হয়ে যায়।
  - question: base fee 10 gwei, maximum fee 12 gwei এবং maximum tip 5 gwei। এটি কী প্রিন্ট করে?
    explanation: base fee আর maximum fee-র মাঝে বাকি আছে মাত্র 2 gwei, তাই tip হয় 2 এবং মোট দাম 12।
  - question: আপনার account থেকে 0 থেকে 6 পর্যন্ত nonce পাঠানো হয়েছে। এখন আপনি nonce 9 দিয়ে একটি transaction জমা দিলেন। কী হবে?
    options:
      - "সবার আগে অন্তর্ভুক্ত হবে, কারণ 9 সবচেয়ে বড়"
      - "এটি nonce 6-কে প্রতিস্থাপন করবে"
      - "এটি nonce 7 ও 8-এর জন্য অপেক্ষা করবে"
      - "node এটিকে nonce 7 করে অন্তর্ভুক্ত করে দেবে"
    explanation: nonce কোনো ফাঁক ছাড়া ক্রমানুসারে ব্যবহার করতে হয়। সংখ্যাটি sign করা ডেটার অংশ, তাই আপনার হয়ে কেউ তা বদলাতে পারে না।
  - question: টাকার হিসাবের কোডে floating-point ether-এর বদলে wei-র integer কেন ব্যবহার করা উচিত?
    options:
      - "wei একটি আলাদা coin"
      - "float দিয়ে 18 ঘর দশমিক নিখুঁতভাবে রাখা যায় না"
      - "যারা প্রোগ্রামার নন তাদের জন্য integer পড়া সহজ"
    explanation: এক ether হলো 10-এর 18 ঘাত wei। 64-bit float মাত্র 15 থেকে 17টি significant digit ধরে রাখে, তাই অঙ্ক নীরবে বদলে যেত।
  - question: একটি block পুরোপুরি ভর্তি, তারপরেরটি পুরোপুরি খালি। এটি কী প্রিন্ট করে?
    explanation: ভর্তি block 12.5 শতাংশ যোগ করে। এরপর খালি block নতুন মানের 12.5 শতাংশ বাদ দেয়, পূর্ণ-সংখ্যার ভাগে যা 112, তাই fee আর 800-তে ফেরে না।
  - question: আপনার dApp wallet থেকে একটি transaction hash পেল। এই মুহূর্তে আপনি কী জানেন?
    options:
      - "transaction সফল হয়েছে"
      - "transaction জমা পড়েছে; এটি তখনো অপেক্ষা করতে পারে, প্রতিস্থাপিত হতে পারে বা revert করতে পারে"
      - "fee আগেই পরিশোধ হয়ে গেছে"
      - "transaction finalized"
    explanation: কোনো block-এ ঢোকার আগেই sign করা transaction থেকে hash হিসাব করা হয়। অন্তর্ভুক্তি ও status শুধু receipt-ই দেখায়।
exercise:
  prompt: >
    একটি সাধারণ transfer 8 gwei base fee ও 1 gwei tip-এ 21,000 gas ব্যবহার করেছে। প্রোগ্রামটি সম্পূর্ণ করুন, যাতে এটি
    burn হওয়া পরিমাণ, validator-এর tip এবং মোট পরিমাণ প্রিন্ট করে, সবই wei-তে। 1 gwei হলো 10**9 wei।
  hint: "দামের base fee অংশটি burn হয়। প্রতিটি দামকে ব্যবহৃত gas দিয়ে গুণ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

"আমার transaction আটকে আছে কেন?" আর "যেটা ব্যর্থ হলো তার জন্য টাকা দিলাম কেন?" - প্রতিটি dApp team এই দুটি প্রশ্ন পায়।
এই লেসনে দুটিরই নির্দিষ্ট উত্তর আছে। contract-এর ডিজাইন বিচার করতেও gas লাগে: যে ফিচারের খরচ তার মূল্যের দশ গুণ, সেটি
কেউ ব্যবহার করবে না।

## সহজ ব্যাখ্যা

Ethereum হলো একটি shared কম্পিউটার, যার একটি global **state** আছে: account-এর একটি টেবিল। account দুই ধরনের।

* একটি **externally owned account (EOA)** নিয়ন্ত্রিত হয় private key দিয়ে।
* একটি **contract account** নিয়ন্ত্রিত হয় তার কোড দিয়ে। এর কোনো private key নেই।

প্রতিটি account-এর একই চারটি field: **nonce** (একটি counter), **balance** (wei-তে), **codeHash** এবং **storageRoot**।
Pectra upgrade (মে 2025) থেকে একটি EOA EIP-7702 দিয়ে কোনো contract-এর কোডে delegate-ও করতে পারে।

**transaction** হলো একটি EOA-র sign করা অনুরোধ। শুরুটা সবসময় সেখান থেকেই: contract কেবল তখনই কাজ করে যখন কেউ তাকে
কল করে। প্রধান field-গুলো:

| Field | মানে |
|---|---|
| `nonce` | এই account আগে কতটি transaction পাঠিয়েছে। একবারই ব্যবহার হয়, ক্রমানুসারে |
| `to` | একজন মানুষ, একটি contract, অথবা contract তৈরির সময় খালি |
| `value` | যত wei পাঠানো হবে |
| `data` | কোন function কল করতে হবে, argument-সহ |
| `gasLimit` | সর্বোচ্চ যত gas ব্যবহার করতে দেবেন |
| `maxFeePerGas` | প্রতি একক gas-এ সর্বোচ্চ যা দেবেন, সবকিছু মিলিয়ে |
| `maxPriorityFeePerGas` | প্রতি একক gas-এ validator-কে সর্বোচ্চ যে tip দেবেন |

sign করা ডেটায় **chain id**-ও থাকে, তাই অন্য নেটওয়ার্কে transaction-টি বৈধ নয়।

**Gas** কাজের পরিমাণ গোনে। প্রতিটি operation-এর একটি নির্দিষ্ট gas সংখ্যা আছে। wei-তে gas-এর **দাম** চাহিদা অনুযায়ী
বদলায়:

```text
 fee = gas used x (base fee + tip)

 base fee : আগের block কতটা ভর্তি ছিল তা থেকে protocol ঠিক করে; এটি BURN হয়
 tip      : min(maxPriorityFeePerGas, maxFeePerGas - base fee); validator পায়

 wallet sign করে -> node যাচাই করে -> mempool-এ অপেক্ষা -> block-এ অন্তর্ভুক্ত -> justified -> finalized
                     |                 |                     |
                  rejected          replaced             success হতে পারে
                 (ভুল nonce,        (একই nonce,           অথবা REVERTED
                  balance নেই)      বেশি fee)             (fee কাটা যায়)
```

একক: 1 gwei = 10^9 wei, 1 ether = 10^18 wei।

## বাস্তব জীবনের উপমা

মিটারওয়ালা একটি ট্যাক্সি। দূরত্ব হলো ব্যবহৃত gas: তা নির্ভর করে যাত্রার উপর, দিনের সময়ের উপর নয়। প্রতি কিলোমিটারের
দাম হলো base fee, অনেকে ট্যাক্সি চাইলে তা বাড়ে। tip দিলে চালক আপনাকে আগে নেয়। আপনার gas limit মানে আপনি বলছেন "মিটার
30 km দেখালে থামুন"। গাড়ি মাঝপথে থেমে গেলেও যতটুকু চলেছে তার ভাড়া দিতে হয়, যদিও আপনি গন্তব্যে পৌঁছাননি।

উপমাটি এক জায়গায় খাটে না: এখানে base অংশটি চালক পায় না। সেটি ধ্বংস করে ফেলা হয়।

## কোড উদাহরণ

এই প্রোগ্রামটি EIP-1559-এর নিয়মে পরের base fee এবং তারপর একটি transaction-এর fee হিসাব করে।

```python
GWEI = 10**9
ETHER = 10**18


def next_base_fee(base_fee, gas_used, gas_limit):
    """EIP-1559: moves at most 1/8 (12.5 %) per block, around a target of half the limit."""
    target = gas_limit // 2
    if gas_used == target:
        return base_fee
    if gas_used > target:
        return base_fee + max(base_fee * (gas_used - target) // target // 8, 1)
    return base_fee - base_fee * (target - gas_used) // target // 8


def pay(gas_limit, gas_used, base_fee, max_fee, max_tip):
    if max_tip > max_fee:
        raise ValueError("the tip limit is above the fee limit")
    if max_fee < base_fee:
        raise ValueError("not includable now: max fee is below the base fee")
    tip = min(max_tip, max_fee - base_fee)
    return {"price": base_fee + tip, "burned": gas_used * base_fee, "tip": gas_used * tip,
            "unused gas": gas_limit - gas_used}


LIMIT = 60_000_000
fee = 10 * GWEI
for used in (60_000_000, 60_000_000, 30_000_000, 0):
    new = next_base_fee(fee, used, LIMIT)
    print(f"block used {used:>10,}: base fee {fee / GWEI:.4f} -> {new / GWEI:.4f} gwei")
    fee = new

receipt = pay(gas_limit=30_000, gas_used=21_000, base_fee=10 * GWEI, max_fee=25 * GWEI, max_tip=1 * GWEI)
total = receipt["burned"] + receipt["tip"]
print(receipt)
print(f"total: {total} wei = {total // ETHER}.{total % ETHER:018d} ether")
```

## ধাপে ধাপে বিশ্লেষণ

1. `next_base_fee` সব জায়গায় `//` ব্যবহার করে। protocol পূর্ণ সংখ্যা ব্যবহার করে, তাই আমাদের model-কেও তাই করতে হবে।
2. ভর্তি block base fee 12.5 % বাড়ায়। খালি block 12.5 % কমায়। target-এ থাকা block কিছুই বদলায় না। তাই wallet-গুলো
   বর্তমান base fee-র উপরে কিছুটা জায়গা রেখে `maxFeePerGas` ঠিক করতে পারে।
3. `pay` আগে দুটি নিয়ম যাচাই করে। যে transaction-এর maximum base fee-র নিচে, তা চিরতরে অবৈধ নয়; base fee না নামা পর্যন্ত
   অপেক্ষা করে।
4. প্রেরক 25 gwei পর্যন্ত অনুমতি দিয়েছিল কিন্তু দিচ্ছে মাত্র 11: base fee 10 আর tip 1। বাকিটা কখনো কাটা হয় না।
5. 9,000 একক gas ব্যবহার হয়নি, তাই তার দাম দিতে হয় না।
6. শেষ লাইনটি float ছাড়াই ether প্রিন্ট করে: আগে পূর্ণ অংশ, তারপর ভাগশেষ 18 অঙ্কে।

## যেসব সংখ্যা আপনার সামনে আসবে

এগুলো ডিসেম্বর 2026-এ Fusaka upgrade-এর পরের Ethereum mainnet-এর নিয়ম:

* একটি সাধারণ ETH transfer **21,000** gas ব্যবহার করে।
* ethereum.org-এর documentation অনুযায়ী block gas limit 60 million, target 30 million। validator-রা ছোট ছোট ধাপে এটি
  সরাতে পারে।
* একটি transaction সর্বোচ্চ 16,777,216 gas ব্যবহার করতে পারে (EIP-7825)।
* input data-র খরচ সাধারণত প্রতি zero byte-এ 4 gas এবং অন্য byte-এ 16। যেসব transaction মূলত ডেটা বহন করে, তারা দেয় বেশি
  একটি minimum: 10 এবং 40 (EIP-7623)।

নেটওয়ার্ক upgrade-এ বিভিন্ন operation-এর gas-এর দাম বদলাতে পারে। পরেরটি, **Glamsterdam**, এটি লেখার সময় Sepolia ও Hoodi
test network-এ চালু ছিল, mainnet-এ নয়। এটি কয়েকটি খরচ বদলায়: যেমন, এখনো অস্তিত্ব নেই এমন address-এ ETH পাঠানো অনেক
বেশি ব্যয়বহুল হয়ে যায়। তাই কখনো কোনো gas সংখ্যাকে প্রকৃতির নিয়ম ভেবে contract-এ লিখে রাখবেন না, আর বর্তমান documentation
দেখে নিন।

## আরেকটি উদাহরণ

দুটি transaction ডেটা বহন করছে। একটি সাধারণ function call: ডেটা অল্প, গণনা অনেক। অন্যটি শুধু transaction data-তে একটি
লম্বা বার্তা রাখে। প্রোগ্রামটি "যেসব সংখ্যা আপনার সামনে আসবে" অংশের ডেটার নিয়ম (EIP-7623) প্রয়োগ করে দেখায় কে কোন দাম
দেয়। execution gas-এর সংখ্যাগুলো উদাহরণের জন্য বানানো।

```python
def gas_charged(data, execution_gas):
    zeros = data.count(0)
    others = len(data) - zeros
    normal = 21_000 + 4 * zeros + 16 * others + execution_gas
    floor = 21_000 + 10 * zeros + 40 * others
    return zeros, others, normal, floor, max(normal, floor)


call = bytes.fromhex("a9059cbb" + "00" * 12 + "11" * 20 + "00" * 31 + "64")
message = b"x" * 1000

for name, data, execution in (("function call", call, 30_000), ("data only", message, 0)):
    zeros, others, normal, floor, charged = gas_charged(data, execution)
    print(f"{name}: {zeros} zero + {others} other bytes")
    print(f"  normal={normal} floor={floor} charged={charged}")
```

এখানে নতুন যা আছে:

* gas-এর একটি অংশ execution-এর **আগেই** হিসাব করা যায়: নির্দিষ্ট 21,000 এবং প্রতিটি data byte-এর দাম।
* floor কোনো বাড়তি fee নয়। transaction দুটি সংখ্যার বড়টি দেয়, যোগফল নয়।
* call-টিতে গণনার খরচই প্রধান, তাই floor কিছু বদলায় না। শুধু-ডেটার transaction-এ floor সাধারণ দামের চেয়ে অনেক বেশি।
* আউটপুটে দেখা যায় `43 zero + 25 other bytes`, সাথে `normal=51572 floor=22430 charged=51572`, তারপর
  `0 zero + 1000 other bytes`, সাথে `normal=37000 floor=61000 charged=61000`।

## বাস্তবে nonce

* **খুব ছোট** nonce-এর transaction প্রত্যাখ্যাত হয়: ওই সংখ্যাটি আগেই ব্যবহার হয়ে গেছে।
* যে transaction-এর আগে **ফাঁক** আছে, সেটি queue-তে অপেক্ষা করে।
* **একই nonce**-এর দুটি transaction প্রতিযোগিতা করে, আর কেবল একটি অন্তর্ভুক্ত হতে পারে। wallet এভাবেই "speed up" বা
  "cancel" করে: একই nonce ও বেশি fee দিয়ে নতুন একটি transaction sign করে। Geth client পুরোনোটিকে প্রতিস্থাপন করার আগে
  default-ভাবে অন্তত 10 % বেশি চায়।

কাজেই "cancel" আসলে একটা দৌড় মাত্র। প্রথমটি আগেই কোনো block-এ ঢুকে গেলে তাকে আর cancel করা যায় না।

## সাধারণ ভুলগুলো

* **নতুন nonce দিয়ে payment retry করা।** প্রথমটি কেবল ধীর হলে আপনি দুবার টাকা দেবেন। প্রতিস্থাপন করতে *একই* nonce
  ব্যবহার করুন।
* **transaction-এর hash পেলেই "success" দেখানো।** অন্তর্ভুক্তির আগেই hash থাকে। receipt আর তার status পড়ুন।
* **wei-র জন্য float ব্যবহার।** JavaScript-এ `BigInt` ব্যবহার করুন; `Number` নিখুঁত থাকে শুধু 2^53 - 1 পর্যন্ত।
* **gas limit আর gas price গুলিয়ে ফেলা।** বেশি limit transaction-কে দ্রুত করে না। বেশি tip করতে পারে।
* **একটি account দিয়ে দুটি server থেকে sign করা।** দুটিই একই nonce পড়ে এবং একটি transaction ব্যর্থ হয়। nonce বিলি করার
  জায়গা একটিই রাখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড উদাহরণের `next_base_fee` আর `pay` ব্যবহার করুন।

1. **একটি ব্যস্ত block।** base fee 10 gwei, আর একটি block 60,000,000 limit-এর 45,000,000 ব্যবহার করল। পরের base fee
   wei-তে প্রিন্ট করুন। *প্রত্যাশিত:* `10625000000`।
2. **fee limit কাছাকাছি।** `gas_limit=50_000`, `gas_used=40_000`, `base_fee=20 * GWEI`, `max_fee=21 * GWEI` এবং
   `max_tip=3 * GWEI` দিয়ে `pay` কল করুন। *প্রত্যাশিত:* price `21000000000`, burned `800000000000000`, tip
   `40000000000000` এবং unused gas `10000`।
3. **কখন দ্বিগুণ হয়?** 10 gwei থেকে শুরু করে গুনুন কয়টি ভর্তি block পরে base fee 20 gwei ছাড়িয়ে যায়।
   *প্রত্যাশিত:* `6`।

হিসাব করার সময় প্রতিটি অঙ্ক wei-তে রাখুন, আর কেবল মানুষকে দেখানোর সময় gwei-তে রূপান্তর করুন।

## ছোট অ্যাসাইনমেন্ট

`blocks_until_affordable(base_fee, max_fee)` লিখুন: ধরে নিন পরের সব block খালি, এবং গুনুন কয়টি block পরে base fee আর
`max_fee`-এর উপরে থাকে না। 40 gwei base fee আর 25 maximum দিয়ে পরীক্ষা করুন। তারপর একটি user interface-এর জন্য তিনটি ছোট
বার্তা লিখুন: একটি "fee-র কারণে অপেক্ষা করছে", একটি "আগের একটি transaction-এর কারণে অপেক্ষা করছে" এবং একটি "ব্যর্থ হয়েছে,
এবং fee কাটা গেছে"।

## সারসংক্ষেপ

* EOA নিয়ন্ত্রিত হয় key দিয়ে, contract কোড দিয়ে; প্রতিটি transaction শুরু হয় একটি EOA থেকে।
* gas কাজের পরিমাপ। fee হলো ব্যবহৃত gas গুণ (base fee + tip); base fee burn হয়।
* ব্যর্থ transaction-ও তার gas-এর দাম দেয় এবং তার nonce খরচ করে।
* nonce ক্রমানুসারে ব্যবহার করতে হয়; একই nonce ও বেশি fee অপেক্ষমাণ transaction-কে প্রতিস্থাপন করে।
* পূর্ণ wei-তে হিসাব করুন, আর প্রতিটি নেটওয়ার্ক upgrade-এর পর gas সংখ্যাগুলো আবার যাচাই করুন।
