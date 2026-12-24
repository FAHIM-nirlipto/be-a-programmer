---
title: Ethereum Virtual Machine
objectives:
  - EVM কীভাবে 256-bit word-এর একটি stack দিয়ে bytecode চালায় তা ব্যাখ্যা করা।
  - storage, transient storage, memory আর calldata-র মধ্যে সঠিকটি বেছে নেওয়া।
  - একটি ফাংশনের প্রধান storage খরচ অনুমান করা, cold ও warm দুই অবস্থাতেই।
  - ছোট ভেরিয়েবলগুলো কীভাবে একটি storage slot ভাগাভাগি করে তা ব্যাখ্যা করা।
quiz:
  - question: কোন data area transaction শেষ হওয়ার পরেও তার মান ধরে রাখে?
    options: ["Memory", "Storage", "Stack", "Calldata"]
    explanation: storage হলো global state-এর অংশ। memory আর stack কল শেষে হারিয়ে যায়, calldata কেবল ইনপুট, আর transient storage মুছে যায় transaction শেষে।
  - question: EVM word 256 bit-এর, আর raw ADD সীমা পেরোলে শুরুতে ফিরে আসে (wrap around)। এটি কী প্রিন্ট করে?
    explanation: সবচেয়ে বড় word-এর সাথে 1 যোগ করলে হয় 0। Solidity 0.8 এবং তার পরের সংস্করণ এই raw operation-এর চারপাশে নিজস্ব overflow check যোগ করে।
  - question: একটি যোগের তুলনায় নতুন একটি storage slot লেখা এত বেশি ব্যয়বহুল কেন?
    options:
      - "storage যোগের চেয়ে পুরোনো ও ধীর একটি প্রোগ্রামিং ভাষা ব্যবহার করে"
      - "দামটি খারাপ ডেভেলপারদের শাস্তি দেয়"
      - "যোগের কাজটি wallet করে"
      - "প্রতিটি full node-কে মানটি রেখে দিতে হয়"
    explanation: যোগ একবার করা হয় আর ভুলে যাওয়া হয়। সংরক্ষিত মান সব node-এর জন্য দীর্ঘমেয়াদি খরচ, তাই protocol তার দাম নেয়।
  - question: একটি contract একটি private state variable-এ একটি password রাখে। কে তা পড়তে পারে?
    options:
      - "শুধু contract-টি"
      - "শুধু contract-এর owner"
      - "যে কেউ chain-এর state বা মানটি সেট করা transaction-টি পড়ে"
    explanation: private শব্দটি ভাষার স্তরে অন্য contract-কে আটকায়। ডেটা নিজে প্রকাশ্য।
  - question: একটি read-এ cold slot-এর খরচ 2,100 gas, আর warm slot-এর 100। এটি কী প্রিন্ট করে?
    explanation: slot 0 আর 1 প্রতিটি একবার করে cold, যা মোট 4,200। slot 0-এর পরের দুটি read warm, যা 200 যোগ করে।
  - question: একটি contract কেন নিজে থেকে কোনো ওয়েবসাইট থেকে আজকের exchange rate আনতে পারে না?
    options:
      - "ওয়েবসাইট stack-এর তুলনায় অনেক বড়"
      - "প্রতিটি node-কে একই ফলাফল পেতে হবে, আর একটি ওয়েবসাইট ভিন্ন সময়ে ভিন্ন উত্তর দিতে পারে"
      - "HTTP-র খরচ block limit-এর চেয়ে বেশি, তবে যথেষ্ট ether দিলে কাজ হতো"
      - "শুধু private key-ওয়ালা contract account-ই internet ব্যবহার করতে পারে"
    explanation: execution অবশ্যই deterministic হতে হবে। node-গুলো transaction আবার চালায়, বহু বছর পরেও, তাই বাইরের ডেটাকে transaction-এর ভেতরে করেই আসতে হয়।
exercise:
  prompt: >
    একটি transaction-এ কোনো slot প্রথমবার পড়লে প্রতিটি `sload` কলে 2,100 gas লাগে, তার পরে 100। লুপটি বারবার slot 0
    পড়ে। `total` এমনভাবে বদলান যাতে slot-টি মাত্র একবার পড়া হয়। ফলাফল একই থাকতে হবে।
  hint: "লুপের আগে মানটি একটি local variable-এ কপি করুন, তারপর ভেরিয়েবলটি ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনি লিখবেন Solidity, কিন্তু Ethereum Solidity চালায় না। সে চালায় **bytecode**, Ethereum Virtual Machine-এ, অর্থাৎ
EVM-এ। যন্ত্রটি কী করে জানলে অনেক অদ্ভুত ব্যাপার পরিষ্কার হয়ে যায়: কেন এক লাইনের খরচ 22,100 gas আর আরেকটির 3, কেন
"private" ডেটা প্রকাশ্য, কেন একটি contract কোনো web API কল করতে পারে না, আর কেন ভেরিয়েবলের ক্রম গুরুত্বপূর্ণ।

## সহজ ব্যাখ্যা

EVM হলো একটি ছোট কম্পিউটার, যা একটি specification হিসেবে বিদ্যমান। প্রতিটি node একই ইনপুটে একই bytecode চালায় এবং তাকে
হুবহু একই ফলাফল পেতে হয়। তাই EVM **deterministic**: internet নেই, ফাইল নেই, সত্যিকারের random সংখ্যা নেই, local ঘড়ি নেই।

এটি একটি **stack machine**। operation-গুলো তাদের ইনপুট নেয় stack-এর উপর থেকে এবং ফলাফল সেখানেই রাখে। প্রতিটি আইটেম একটি
256-bit word, আর stack-এ সর্বোচ্চ 1,024টি আইটেম থাকে। প্রোগ্রাম এই data area-গুলো ব্যবহার করে:

```text
              +--------------------------- একটি transaction --------------------------+
              |  একটি call                                                             |
 calldata --->|  +-----------+     +-----------------+     +----------------------+    |
 (ইনপুট,       |  |  stack    |<--->|  memory         |     | transient storage    |    |
  শুধু পড়া যায়)  |  |  256-bit  |     |  byte, বাড়ে,     |     | key->value, মোছে     |    |
              |  |  word     |     |  call শেষে থাকে না |     | transaction শেষে      |    |
              |  +-----+-----+     +-----------------+     +----------------------+    |
              +--------|---------------------------------------------------------------+
                       | SLOAD / SSTORE
                       v
              +------------------------------------------------+
              | storage: 32-byte key -> 32-byte value          |  স্থায়ী, প্রতি contract-এ একটি
              +------------------------------------------------+
```

Fusaka-র নিয়মে Ethereum mainnet-এর খরচ (ডিসেম্বর 2026-এ যাচাই করা):

| Operation | Gas |
|---|---|
| `ADD`, `SUB`, `PUSH1`, `MLOAD`, `MSTORE` | 3 (শেষ দুটির ক্ষেত্রে সাথে memory বাড়ার খরচ) |
| `MUL` | 5 |
| `KECCAK256` | 30 + প্রতি 32-byte word-এ 6 |
| `TLOAD`, `TSTORE` | 100 |
| `SLOAD`, একটি transaction-এ কোনো slot-এর প্রথম read ("cold") | 2,100 |
| `SLOAD`, আবার read ("warm") | 100 |
| `SSTORE`, zero থেকে non-zero, cold slot | 22,100 |
| `SSTORE`, non-zero থেকে অন্য non-zero, cold slot | 5,000 |

কোনো slot আবার zero করলে 4,800 gas refund পাওয়া যায়, আর মোট refund ব্যবহৃত gas-এর এক-পঞ্চমাংশে সীমিত। Glamsterdam
upgrade, যা এটি লেখার সময় test network-এ ছিল, নতুন state তৈরির দাম অনেক বাড়িয়ে দেয়। *সম্পর্কটা* একই থাকে: নতুন storage-ই
আপনার সবচেয়ে ব্যয়বহুল কাজ, বাকিদের থেকে অনেক এগিয়ে।

## বাস্তব জীবনের উপমা

ভাড়া করা রান্নাঘরে একজন রাঁধুনির কথা ভাবুন। **stack** হলো রাঁধুনির হাতে ধরা জিনিস: খুব দ্রুত, জায়গা খুব কম। **memory**
হলো কাজের টেবিল: রান্নার সময় কাজে লাগে, পরে পরিষ্কার করা হয়। **calldata** হলো কাগজে লেখা গ্রাহকের order: পড়া যায়,
বদলানো যায় না। **transient storage** হলো একটি whiteboard, যা পুরো order শেষ হলে মুছে ফেলা হয়। **storage** হলো জাদুঘরের
একটি তাক। সেখানে যা রাখবেন তা হাজার হাজার জাদুঘর চিরকাল রাখে ও পাহারা দেয়, তাই প্রতিটি বাক্সের জন্য অনেক দাম দিতে হয়
এবং কী ঢোকাবেন তা ভেবেচিন্তে ঠিক করেন।

## কোড উদাহরণ

আসল opcode নাম-ওয়ালা ছোট্ট একটি EVM। এই কয়েকটি operation-এর gas সংখ্যাগুলো আসল, তবে model-টি memory বাড়া, refund আর call
বাদ দিয়েছে।

```python
WORD = 2**256


class OutOfGas(Exception):
    pass


def run(program, storage, gas_limit):
    stack, warm, gas = [], set(), 0
    working = dict(storage)                       # changes count only if the program finishes

    def charge(amount):
        nonlocal gas
        gas += amount
        if gas > gas_limit:
            raise OutOfGas()

    def touch(slot):
        cost = 0 if slot in warm else 2100
        warm.add(slot)
        return cost

    try:
        for op, *arg in program:
            if op == "PUSH":
                charge(3); stack.append(arg[0] % WORD)
            elif op == "ADD":
                charge(3); stack.append((stack.pop() + stack.pop()) % WORD)
            elif op == "MUL":
                charge(5); stack.append((stack.pop() * stack.pop()) % WORD)
            elif op == "SLOAD":
                slot = stack.pop()
                charge(touch(slot) or 100); stack.append(working.get(slot, 0))
            elif op == "SSTORE":
                slot, value = stack.pop(), stack.pop()
                old = working.get(slot, 0)
                extra = touch(slot)
                charge(extra + (100 if value == old else 20000 if old == 0 else 2900))
                working[slot] = value
    except OutOfGas:
        return storage, gas_limit, "out of gas - state unchanged"
    return working, gas, "ok"


# counter = counter + 1, where counter lives in slot 0
increment = [("PUSH", 1), ("PUSH", 0), ("SLOAD",), ("ADD",), ("PUSH", 0), ("SSTORE",)]

print(run(increment, {}, 50_000))
print(run(increment, {0: 41}, 50_000))
print(run(increment, {0: 41}, 4_000))
```

## ধাপে ধাপে বিশ্লেষণ

1. `counter = counter + 1` হয়ে যায় ছয়টি operation। `SLOAD` slot পড়ে, `ADD` stack-এ কাজ করে, `SSTORE` লেখে।
2. প্রথম রান শুরু হয় 0 থেকে। read slot-টিকে warm করে (2,100)। write zero-কে non-zero করে (20,000)। প্রতিটি 3 gas-এর
   চারটি সস্তা operation মিলে মোট হয় 22,112।
3. দ্বিতীয় রান 41-কে 42 করে। বিদ্যমান মান বদলাতে লাগে 2,900, তাই মোট 5,012।
4. তৃতীয় রানে gas খুব কম। ফাংশনটি **পুরোনো** storage ফেরত দেয়, কিন্তু জানায় যে পুরো limit খরচ হয়েছে। ব্যবহারকারীরা
   একেই দেখেন "ব্যর্থ হলো, অথচ টাকা গেল" হিসেবে।
5. `% WORD` প্রতিটি ফলাফলকে 256 bit-এর মধ্যে রাখে। raw machine নীরবে wrap around করে। Solidity বাড়তি পরীক্ষা যোগ করে।

model-টি একটি slot-এ একবার write-এর জন্য। একই slot কয়েকবার লেখার আসল নিয়ম আরও লম্বা; দরকার হলে EIP-2200, EIP-2929 এবং
EIP-3529 পড়ুন।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি নম্বর দেওয়া slot ব্যবহার করা হয়েছিল। এটি দেখায় একই সমতল storage-এ একটি **mapping** কীভাবে জায়গা করে
নেয়। একটি contract-এর slot 0-তে আছে `owner`, আর slot 1-এ declare করা একটি `balances` mapping। আমরা Keccak-256-এর বদলি
হিসেবে SHA-256 ব্যবহার করছি, তাই slot নম্বরগুলো আসল Ethereum-এর মতো নয়।

```python
import hashlib


def slot_of(key, base_slot):
    data = key.to_bytes(32, "big") + base_slot.to_bytes(32, "big")
    return int.from_bytes(hashlib.sha256(data).digest(), "big")


BALANCES = 1                                   # the mapping's declared slot
storage = {0: 0xAD}                            # slot 0 holds the owner


def set_balance(who, amount):
    storage[slot_of(who, BALANCES)] = amount


def get_balance(who):
    return storage.get(slot_of(who, BALANCES), 0)


set_balance(0x1111, 50)
set_balance(0x2222, 70)
set_balance(0x1111, 40)
print("used slots:", len(storage))
print("balances:", get_balance(0x1111), get_balance(0x2222), get_balance(0x3333))
print("slot 1 itself:", storage.get(BALANCES, 0))
print("same key, mapping at slot 2:", storage.get(slot_of(0x1111, 2), 0))
```

এখানে নতুন যা আছে:

* কোনো key-তে না লেখা পর্যন্ত তার জন্য কিছুই রাখা হয় না। কখনো লেখা হয়নি এমন key পড়লে 0 আসে, তাই "নেই" আর "শূন্য" দেখতে
  একই।
* একই key-তে আবার লিখলে একই slot ব্যবহার হয়। এজন্যই সংখ্যাটি 3: owner আর দুটি balance।
* declare করা slot 1 খালি থাকে। সে কেবল hash-এ অংশ নেয়, যা দুটি mapping-কে আলাদা রাখে।
* আউটপুট হলো `used slots: 3`, তারপর `balances: 40 70 0`, `slot 1 itself: 0` এবং `same key, mapping at slot 2: 0`।

## ভেরিয়েবল কোথায় থাকে

আপনি যে ক্রমে ভেরিয়েবল declare করেন, Solidity সেই ক্রমে 0 থেকে slot নম্বর দেয়। পাশাপাশি থাকা ছোট ভেরিয়েবলগুলো 32 byte-এ
আঁটলে একটি slot ভাগ করে নেয়:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract Loose {            // 3 slots
    uint128 public a;       // slot 0 (16 bytes used)
    uint256 public b;       // slot 1 (does not fit next to a)
    uint128 public c;       // slot 2
}

contract Packed {           // 2 slots
    uint128 public a;       // slot 0
    uint128 public c;       // slot 0, next to a
    uint256 public b;       // slot 1
}
```

একটি **mapping**-এর একটি নির্দিষ্ট জায়গা থাকতে পারে না, কারণ প্রতিটি key-র জন্যই তার একটি সম্ভাব্য মান আছে। slot `p`-তে
থাকা একটি mapping-এর key `k`-এর মান রাখা হয় `keccak256(k . p)`-তে: pad করা key আর slot নম্বর জোড়া লাগিয়ে hash করা।
ফলাফল random-এর মতো দেখায়, তাই আলাদা আলাদা entry একে অপরের গায়ে পড়ে না। এ থেকেই বোঝা যায় mapping-এর কেন key-র কোনো
তালিকা নেই: যন্ত্রটি শুধু hash করা জায়গাগুলোতে মান রাখে।

## সাধারণ ভুলগুলো

* **লুপের ভেতরে একই slot বারবার পড়া।** আগে একটি local variable-এ কপি করুন।
* **chain-এর কারও দরকার নেই এমন জিনিস রাখা।** শুধু একটি ওয়েবসাইট পড়লে event অনেক সস্তা।
* **`private` ডেটা লুকায় ভাবা।** লুকায় না।
* **EVM-এর কাছে randomness বা বাইরের ডেটা চাওয়া।** তার কোনোটিই নেই। পরে আপনি oracle সম্পর্কে শিখবেন।
* **সবকিছু pack করা।** ভেরিয়েবলগুলো একসাথে পড়া বা লেখা হলে packing কাজে আসে। একটি slot-এ একা থাকা `uint8` কিছুই বাঁচায়
  না, কারণ যন্ত্রটি তবুও 256-bit word নিয়েই কাজ করে।
* **কোড সঠিক হওয়ার আগেই gas বাঁচানো।** আগে পরিষ্কার ও টেস্ট করা; তারপর মাপা; তারপর optimise করা।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড উদাহরণের `run` ব্যবহার করুন, gas limit `50_000`। প্রতিটি ফলাফলে থাকে storage, gas আর একটি বার্তা।

1. **গুণ করে রাখুন।** এমন প্রোগ্রাম লিখুন যা খালি storage-এর slot 0-তে `3 * 2` রাখে।
   *প্রত্যাশিত:* storage `{0: 6}` এবং `22114` gas।
2. **একই মান লিখুন।** `{0: 7}` দিয়ে শুরু করে slot 0-তে আবার 7 রাখুন। *প্রত্যাশিত:* `2206` gas, মান বদলানোর চেয়ে অনেক কম।
3. **আগে cold, পরে warm।** `{0: 5}` দিয়ে শুরু করুন। slot 0 দুবার পড়ে দুটি মান যোগ করুন, কিছু না রেখে।
   *প্রত্যাশিত:* `2209` gas এবং অপরিবর্তিত storage।

প্রোগ্রাম চালানোর আগে প্রতিটি লাইনের পাশে তার gas লিখে নিন। আপনার যোগফল ফলাফলের সাথে মিলিয়ে দেখুন।

## ছোট অ্যাসাইনমেন্ট

`run`-এ একটি `SUB` operation যোগ করুন (উপরের আইটেম থেকে দ্বিতীয় আইটেম বিয়োগ) এবং stack-এ আইটেম খুব কম থাকলে তার একটি
পরীক্ষা যোগ করুন। তারপর `slot1 = slot0 * 2 + slot0`-এর প্রোগ্রামটি দুইভাবে লিখুন: একটিতে দুটি `SLOAD`, আরেকটিতে উপরের
আইটেম কপি করার জন্য নতুন একটি `DUP` operation (3 gas)। gas তুলনা করুন এবং পার্থক্যটি ব্যাখ্যা করুন।

## সারসংক্ষেপ

* EVM হলো 256-bit word এবং 1,024টি stack আইটেমের সীমাওয়ালা একটি deterministic stack machine।
* storage স্থায়ী ও ব্যয়বহুল; memory, transient storage আর calldata অস্থায়ী ও সস্তা।
* একটি transaction-এ কোনো slot-এ প্রথম access cold (2,100 gas), পরের read warm (100)।
* declare করার ক্রমই slot ঠিক করে, আর পাশাপাশি ছোট ভেরিয়েবল একটি slot ভাগ করতে পারে।
* gas ফুরিয়ে গেলে পরিবর্তন বাতিল হয়, payment নয়।
