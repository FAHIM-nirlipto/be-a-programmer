---
title: Solidity-র মৌলিক বিষয়
objectives:
  - state, constructor আর ফাংশনসহ একটি ছোট Solidity contract পড়া ও লেখা।
  - একটি ফাংশনের জন্য সঠিক visibility আর mutability বেছে নেওয়া।
  - msg.sender, msg.value আর tx.origin-এ কী থাকে তা ব্যাখ্যা করা।
  - integer division, overflow আর default value নিয়ে ভুল এড়ানো।
quiz:
  - question: Rina contract A-কে কল করল, আর A কল করল contract B-কে। B-এর ভেতরে msg.sender কী?
    options:
      - "Rina-র address"
      - "B-এর address"
      - "A-এর address"
      - "zero address"
    explanation: msg.sender হলো সরাসরি কলার। এখানে Rina হলো tx.origin, যা অনুমতি যাচাইয়ে কখনো ব্যবহার করা উচিত নয়।
  - question: ধনাত্মক সংখ্যায় Solidity-র integer division পাইথনের // এর মতো কাজ করে। এটি কী প্রিন্ট করে?
    explanation: আগে ভাগ করলে মানটি হারিয়ে যায়। আগে গুণ করুন, শেষে ভাগ করুন।
  - question: কোন কীওয়ার্ড বলে যে একটি ফাংশন state পড়ে কিন্তু বদলায় না?
    options: ["view", "pure", "payable", "external"]
    explanation: view state পড়তে পারে। pure পড়তেও পারে না। payable ether গ্রহণ করতে দেয়, আর external হলো কে কল করতে পারবে সে বিষয়ে।
  - question: Solidity 0.8 বা তার পরের সংস্করণে একটি uint8 ভেরিয়েবলে 255 আছে, আর সাধারণ কোড 1 যোগ করল। কী হবে?
    options:
      - "নীরবে 0 হয়ে যায়"
      - "256 হয়ে যায়"
      - "compiler টাইপ বদলে uint16 করে দেয়"
      - "কলটি একটি Panic error দিয়ে revert করে"
    explanation: সংস্করণ 0.8.0 থেকে arithmetic default-ভাবেই checked। unchecked block-এর ভেতরে হলে এটি ঘুরে 0 হয়ে যেত।
  - question: 100-র একটি payment 3333 basis point করে তিনটি সমান ভাগে ভাগ করা হলো। এটি কী প্রিন্ট করে?
    explanation: প্রতিটি ভাগ 33.33, যা নিচের দিকে গোল হয়ে 33। এক একক বেঁচে যায়, আর সেটির কী হবে তা contract-কেই ঠিক করতে হবে।
  - question: একটি ফাংশন payable চিহ্নিত নয়। একজন কলার কলের সাথে 1 ether পাঠাল। কী হবে?
    options:
      - "ফাংশনটি চলে এবং ether contract-এ থেকে যায়"
      - "ফাংশনটি চলে এবং ether পরে ফেরত দেওয়া হয়"
      - "কলটি revert করে, তাই ether স্থানান্তরিত হয় না"
      - "ether owner-এর কাছে চলে যায়"
    explanation: payable নয় এমন ফাংশনে পাঠানো মান শূন্য কি না সেই পরীক্ষা compiler নিজেই যোগ করে। revert transfer-টিও বাতিল করে।
exercise:
  prompt: >
    checked uint8 যোগের একটি model বানান। `checked_add` সম্পূর্ণ করুন, যাতে ফলাফল 8 bit-এ (0 থেকে 255) না আঁটলে এটি
    `Panic("0x11")` raise করে। arithmetic overflow-এর আসল Solidity panic code হলো 0x11।
  hint: "আগে যোগফল বের করুন, 255-এর সাথে তুলনা করুন, এবং return করার আগে exception raise করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

Ethereum এবং এর সাথে সামঞ্জস্যপূর্ণ chain-গুলোতে contract লেখার সবচেয়ে বেশি ব্যবহৃত ভাষা Solidity। দেখতে এটি
জাভাস্ক্রিপ্ট বা জাভার মতো, আর এটাই ফাঁদ। পরিচিত bracket-গুলোর পেছনে নিয়ম আলাদা: প্রতিটি ফাংশন যেকোনো অচেনা লোক কল করতে
পারে, দশমিক সংখ্যা নেই, আর deploy হয়ে যাওয়া ভুল চিরকাল থেকে যেতে পারে। এই লেসন আপনাকে contract পড়ার শব্দভান্ডার এবং
সাবধানে লেখার অভ্যাস দেবে।

**সংস্করণ।** Solidity 0.9.0 প্রকাশিত হয়েছে 8 ডিসেম্বর 2026-এ, আর 0.8.39 নভেম্বর 2026-এ। আমাদের contract-গুলো
`pragma solidity ^0.8.39;` ব্যবহার করে, কারণ আপনি যেসব library ও tutorial পাবেন তার বেশিরভাগ 0.8-এর জন্য লেখা। 0.9.0 যে
ফিচারগুলো সরিয়েছে, এই লেসনের কোথাও তা ব্যবহার করা হয়নি। এই অ্যাপের sandbox-এ Solidity চলে না, তাই আমরা আসল Solidity দেখাই
এবং একই আচরণের একটি পাইথন model চালাই। contract-টি নিজে চালাতে Remix ওয়েবসাইট তার built-in local VM-সহ ব্যবহার করুন।

## সহজ ব্যাখ্যা

একটি **contract** হলো একটি address-এ বসবাসকারী অবজেক্টের মতো। এর আছে state variable (storage-এ), ফাংশন, আর একটি
**constructor**, যা deploy-এর সময় একবারই চলে।

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract TipJar {
    address public immutable owner;     // set one time in the constructor
    uint256 public tipCount;            // starts at 0 automatically
    uint256 public constant FEE_BPS = 250;   // 250 basis points = 2.5 %

    constructor() {
        owner = msg.sender;             // the account that deploys the contract
    }

    function tip() external payable {
        require(msg.value > 0, "Send some ether");
        tipCount += 1;
    }

    function feeFor(uint256 amount) public pure returns (uint256) {
        return amount * FEE_BPS / 10_000;    // multiply first, divide last
    }

    function balance() external view returns (uint256) {
        return address(this).balance;   // in wei
    }

    function withdraw() external {
        require(msg.sender == owner, "Not the owner");
        (bool ok, ) = payable(owner).call{value: address(this).balance}("");
        require(ok, "Transfer failed");
    }
}
```

```text
 কে কল করতে পারে?          private      internal      public      external
 -------------------------------------------------------------------------
 এই contract                হ্যাঁ           হ্যাঁ            হ্যাঁ           শুধু this.f()
 child contract             না           হ্যাঁ            হ্যাঁ           শুধু this.f()
 বাকি সবাই                   না           না             হ্যাঁ           হ্যাঁ

 সে কী করতে পারে?          pure: state পড়ে না        view: শুধু পড়ে
                          payable: ether নিতে পারে     (কিছু লেখা নেই): state বদলাতে পারে
```

সাধারণ টাইপগুলো: `uint256` (পূর্ণ সংখ্যা, ঋণাত্মক নয়), `int256`, `bool`, `address`, `bytes32`, `string`, অ্যারে, `struct`
এবং `enum`। `uint` হলো `uint256`-এর সংক্ষিপ্ত নাম। ব্যবহারযোগ্য কোনো দশমিক টাইপ নেই; পরিমাণগুলো সবচেয়ে ছোট এককের পূর্ণ
সংখ্যা। `null`-ও নেই: প্রতিটি ভেরিয়েবল একটি zero value দিয়ে শুরু হয় (`0`, `false`, zero address, খালি স্ট্রিং)।

## বাস্তব জীবনের উপমা

contract হলো খোলা রাস্তায় রাখা একটি vending machine। যে কেউ বাটন টিপতে পারে (public ও external ফাংশন)। কিছু দরজা খোলে
শুধু মালিকের চাবিতে (`msg.sender`-এর পরীক্ষা)। ভেতরের যন্ত্রপাতি বাইরে থেকে ছোঁয়া যায় না (internal ও private ফাংশন),
কিন্তু সামনেটা কাচের: যে কেউ ভেতরে দেখতে পারে। পাশে দাঁড়িয়ে কেউ বলবে না "বাটনটা এ কাজের জন্য নয়"। বাটনের কোনো
combination টাকার বাক্স খুলে দিলে কেউ না কেউ তা খুঁজে বের করবে।

## কোড উদাহরণ

`TipJar`-এর একটি পাইথন model। নতুন ডেভেলপারদের যেগুলো অবাক করে সেগুলো এতে দেখা যায়: `msg.sender`, `msg.value` এবং revert।

```python
class Revert(Exception):
    pass


class TipJar:
    FEE_BPS = 250

    def __init__(self, sender):                  # constructor
        self.owner = sender
        self.tip_count = 0
        self.balance = 0

    def tip(self, sender, value):                # external payable
        if value <= 0:
            raise Revert("Send some ether")
        self.balance += value
        self.tip_count += 1

    def fee_for(self, amount):                   # public pure
        return amount * self.FEE_BPS // 10_000

    def withdraw(self, sender):                  # external
        if sender != self.owner:
            raise Revert("Not the owner")
        paid, self.balance = self.balance, 0
        return paid


def send(label, action):
    try:
        print(label, "->", action())
    except Revert as error:
        print(label, "-> reverted:", error)


jar = TipJar(sender="rina")
send("omar tips 500 ", lambda: jar.tip("omar", 500))
send("omar tips 0   ", lambda: jar.tip("omar", 0))
send("fee for 999   ", lambda: jar.fee_for(999))
send("omar withdraws", lambda: jar.withdraw("omar"))
send("rina withdraws", lambda: jar.withdraw("rina"))
print("tips:", jar.tip_count, "balance:", jar.balance)
```

## ধাপে ধাপে বিশ্লেষণ

1. Solidity-তে আপনি `msg.sender`-কে argument হিসেবে পাঠান না। EVM এটি দেয়, আর কলার তা জাল করতে পারে না। model-এ দৃশ্যমান
   করার জন্য আমরা হাতে করে পাঠাচ্ছি।
2. `owner` হলো `immutable`: constructor-এ লেখা হয় এবং deploy হওয়া কোডের অংশ হয়ে যায়, তাই পড়া সস্তা। `constant` মান
   ঠিক হয় compile করার সময়।
3. `tip` হলো `payable`। এই শব্দটি না থাকলে ফাংশনে ether পাঠানো কল revert করে।
4. `require(condition, message)` শর্ত false হলে revert করে। **revert** কলটির সব state পরিবর্তন বাতিল করে এবং অব্যবহৃত gas
   ফেরত দেয়।
5. `feeFor(999)` দেয় 24, 24.975 নয়। integer division ভাগশেষ ফেলে দেয়। rounding-এর পার্থক্যটি কে পাবে তা ঠিক করুন এবং
   একটি comment-এ লিখে রাখুন।
6. `withdraw` ব্যবহার করে `call{value: ...}("")` এবং `ok` যাচাই করে। পুরোনো `transfer` আর `send` compiler সংস্করণ 0.8.31 থেকে
   deprecated।

এই contract-এর `withdraw` শুধু owner-কে টাকা দেয়। যখন *অন্য* মানুষকে টাকা দেবেন, তখন ধাপগুলোর ক্রম অত্যন্ত গুরুত্বপূর্ণ
হয়ে ওঠে। সেটি পরের লেসনের একটি প্রধান বিষয়।

## আরেকটি উদাহরণ

তিনজন একটি ছোট দোকান contract-এর প্রতিটি payment ভাগ করে নেয়। ভাগগুলো basis point-এ লেখা। পূর্ণ সংখ্যায় হিসাব করলে
ভাগগুলোর যোগফল প্রায়ই payment-এর সমান হয় না, তাই বাকিটা কে পাবে তা contract-কে বলতে হয়। এই পাইথন model constructor-এ তার
ইনপুটও যাচাই করে।

```python
class Revert(Exception):
    pass


class Splitter:
    def __init__(self, sender, shares):                # constructor
        if sum(shares.values()) != 10_000:
            raise Revert("Shares must add up to 10000")
        if sender not in shares:
            raise Revert("The owner needs a share")
        self.owner = sender
        self.shares = dict(shares)
        self.owed = {name: 0 for name in shares}

    def pay(self, value):                              # external payable
        if value <= 0:
            raise Revert("Send some ether")
        parts = {name: value * bps // 10_000 for name, bps in self.shares.items()}
        parts[self.owner] += value - sum(parts.values())    # the rest goes to the owner
        for name, part in parts.items():
            self.owed[name] += part
        return parts


splitter = Splitter("rina", {"rina": 5000, "omar": 3333, "sadia": 1667})
print(splitter.pay(1000))
print(splitter.pay(7))
print("owed:", splitter.owed, "total:", sum(splitter.owed.values()))

try:
    Splitter("rina", {"rina": 5000, "omar": 4000})
except Revert as error:
    print("deploy reverted:", error)
```

এখানে নতুন যা আছে:

* **constructor** খারাপ setting প্রত্যাখ্যান করতে পারে। এটি revert করলে contract কখনো তৈরিই হয় না।
* প্রতিটি ভাগ নিচের দিকে গোল হয়, তাই যোগফল payment-এর চেয়ে কম হতে পারে। বাড়তি এককগুলো owner পায়, আর কোনো wei
  মালিকবিহীন থাকে না।
* contract শুধু লিখে রাখে কে কত পাবে। এখনো কিছু পাঠানো হয় না।
* আউটপুট হলো `{'rina': 501, 'omar': 333, 'sadia': 166}`, তারপর `{'rina': 4, 'omar': 2, 'sadia': 1}`, তারপর
  `owed: {'rina': 505, 'omar': 335, 'sadia': 167} total: 1007` এবং
  `deploy reverted: Shares must add up to 10000`।

## msg.sender এবং tx.origin

Rina যদি contract A-কে কল করে, আর A কল করে contract B-কে, তাহলে B-এর ভেতরে `msg.sender` হলো **A** এবং `tx.origin` হলো
**Rina**। কখনো `require(tx.origin == owner)` লিখবেন না। একটি খারাপ contract অপেক্ষা করতে পারে যতক্ষণ না owner তাকে কল করে,
তারপর আপনার contract-কে কল করে; `tx.origin` তখনো owner, তাই পরীক্ষাটি পাস করে। `msg.sender` ব্যবহার করুন।

## Data location

string, অ্যারে আর struct-এর ক্ষেত্রে মানটি কোথায় থাকবে তা বলে দিতে হয়: `calldata` (read-only ইনপুট, external ফাংশনের
parameter-এর জন্য সাধারণত সেরা পছন্দ), `memory` (একটি অস্থায়ী কপি) অথবা `storage` (স্থায়ী state-এর একটি reference)।
`Item memory x = items[0];` লিখে `x` বদলালে আপনি কেবল একটি কপি বদলান।

## সাধারণ ভুলগুলো

* **সংবেদনশীল ফাংশনে access check না রাখা।** প্রতিটি external ফাংশনের জন্য জিজ্ঞেস করুন: "এখন কোনো অচেনা লোক এটি কল করলে কী হবে?"
* **গুণের আগে ভাগ করা।** ছোট পরিমাণের জন্য ফলাফল প্রায়ই শূন্য হয়।
* **`unchecked`-কে গতি বাড়ানোর বাটন ভাবা।** এটি overflow check সরিয়ে দেয়। overflow যে অসম্ভব তা প্রমাণ করতে পারলেই কেবল
  ব্যবহার করুন।
* **শূন্যকে "পাওয়া যায়নি" ধরা।** অজানা মানও শূন্য হিসেবেই পড়া হয়। পার্থক্যটা গুরুত্বপূর্ণ হলে আলাদা একটি flag রাখুন।
* **visibility বেশি খোলা রাখা।** `private` বা `external` দিয়ে শুরু করুন, কেবল দরকার হলে আরও খুলুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড উদাহরণের পাইথন `TipJar` model ব্যবহার করুন, আর প্রতিটি অনুশীলনের জন্য নতুন একটি `jar` বানান।

1. **ছোট পরিমাণ।** `fee_for(10_000)` আর `fee_for(39)` প্রিন্ট করুন। *প্রত্যাশিত:* `250`, তারপর `0`।
2. **দুবার withdraw।** Omar-কে 300 এবং পরে 200 tip দিতে দিন। Rina-কে দুবার withdraw করতে দিন এবং দুটি ফলাফলই প্রিন্ট করুন।
   *প্রত্যাশিত:* `500`, তারপর `0`।
3. **ন্যূনতম tip।** `tip` এমনভাবে বদলান যাতে মান 100-র কম হলে `Tip too small` দিয়ে revert করে। আগে 99, তারপর 100 tip দিন।
   *প্রত্যাশিত:* প্রথম কলটি সেই বার্তাসহ revert করে, এবং শেষে `tip_count` হয় `1`।

প্রতিটি অনুশীলনের পর বলুন, একই নিয়মের জন্য Solidity-তে আপনি কোন `require` লাইনটি লিখতেন।

## ছোট অ্যাসাইনমেন্ট

Remix-এ local VM-এ `TipJar` deploy করুন। দ্বিতীয় একটি test account থেকে কিছু মান দিয়ে `tip` কল করুন, তারপর সেখান থেকেই
`withdraw` চেষ্টা করুন এবং error-টি পড়ুন। এরপর নিজে একটি `Counter` contract লিখুন: `increment()` সবার জন্য, `reset()` শুধু
owner-এর জন্য, আর সর্বোচ্চ সীমা 100। একই contract একটি পাইথন ক্লাস হিসেবে লিখুন এবং তাতে সীমাটি পরীক্ষা করুন।

## সারসংক্ষেপ

* একটি contract-এর আছে স্থায়ী state, একবার চলা একটি constructor, আর এমন ফাংশন যেগুলো যে কেউ কল করার চেষ্টা করতে পারে।
* visibility বলে কে কল করতে পারে; `view`, `pure` আর `payable` বলে ফাংশন কী করতে পারে।
* `msg.sender` হলো সরাসরি কলার এবং অনুমতি যাচাইয়ের সঠিক ভিত্তি।
* সংখ্যাগুলো integer: আগে গুণ, শেষে ভাগ। সংস্করণ 0.8.0 থেকে overflow হলে revert হয়।
* `require` একটি কল থামায় এবং তার পরিবর্তনগুলো বাতিল করে।
