---
title: Mapping, event এবং error
objectives:
  - mapping দিয়ে contract state-এর model বানানো এবং mapping-এর সীমাবদ্ধতা জানা।
  - নিয়মগুলো স্পষ্টভাবে বলতে modifier আর custom error ব্যবহার করা।
  - এমন event emit করা যা frontend আর indexer খুঁজে নিতে পারে।
  - একটি ফাংশনকে checks, effects, interactions ক্রমে সাজানো এবং কেন তা ব্যাখ্যা করা।
quiz:
  - question: একটি Solidity mapping-এর সব key-র তালিকা কীভাবে পাবেন?
    options:
      - "mapping.keys()"
      - "পারবেন না; key-গুলো রাখা হয় না"
      - "0 থেকে mapping.length পর্যন্ত লুপ চালিয়ে প্রতিটি key পড়বেন"
      - "delete ব্যবহার করবেন, যা key-গুলো ফেরত দেয়"
    explanation: key-গুলো রাখা হয় না। প্রতিটি মান তার key-র hash-এর জায়গায় বসে, তাই mapping-এর কোনো length বা তালিকা নেই।
  - question: এই model অনুপস্থিত key পড়ে Solidity mapping-এর মতো করে। এটি কী প্রিন্ট করে?
    explanation: অজানা key পড়লে টাইপের zero value পাওয়া যায়। Solidity-তে বা এই model-এ, কোনোটিতেই error হয় না।
  - question: যে ফাংশন একজন ব্যবহারকারীকে টাকা দেয় তার নিরাপদ ক্রম কী?
    options:
      - "টাকা পাঠানো, balance যাচাই, balance হালনাগাদ"
      - "balance হালনাগাদ, টাকা পাঠানো, balance যাচাই"
      - "টাকা পাঠানো, balance হালনাগাদ, ফলাফল যাচাই"
      - "balance যাচাই, balance হালনাগাদ, টাকা পাঠানো"
    explanation: checks, effects, interactions। external call শুরু হওয়ার সময় contract-এর নিজের state আগে থেকেই সঠিক থাকতে হবে।
  - question: একটি contract একটি দাম-সহ event emit করল। আরেকটি contract কি পরে সেই event পড়তে পারে?
    options:
      - "হ্যাঁ, event.read() দিয়ে"
      - "হ্যাঁ, তবে শুধু একই block-এ এবং parameter-টি indexed হলে"
      - "না। log হলো chain-এর বাইরের প্রোগ্রামের জন্য; contract সেগুলো পড়তে পারে না"
    explanation: log রাখা হয় receipt-এ, contract-এর state-এ নয়। কোনো contract-এর মানটি লাগলে তা storage-এ রাখুন।
  - question: একটি ধাপ ব্যর্থ হয় এবং snapshot ফিরিয়ে আনা হয়। কী প্রিন্ট হয়?
    explanation: revert কলটির প্রতিটি পরিবর্তন বাতিল করে, শুধু শেষটি নয়।
  - question: share পাঠানোর আগেই শূন্য করা হচ্ছে। এটি কী প্রিন্ট করে?
    explanation: প্রথম claim share-টি নিয়ে শূন্য রেখে যায়। দ্বিতীয় claim এবং অজানা নামটি দুটোই শূন্য পায়।
  - question: একটি contract একটি লুপে 500 জন বিজয়ীকে টাকা দেয়, আর একজন বিজয়ীর contract টাকা নিতে অস্বীকার করে। ব্যর্থ হলে লুপটি revert করে। ফল কী?
    options:
      - "বাকি 499 জন টাকা পায়, শুধু ওই একজন বাদ পড়ে"
      - "তার আগের বিজয়ীরা টাকা রেখে দেয়, আর বাকিরা কিছুই পায় না"
      - "কেউই টাকা পায় না, তাই প্রত্যেক বিজয়ীকে নিজের ভাগ নিজে claim করতে দেওয়া ভালো"
      - "নেটওয়ার্ক অস্বীকারকারী contract-টিকে সরিয়ে দেয়"
    explanation: revert পুরো কলটি বাতিল করে, একই লুপে আগে করা payment-গুলোসহ। pull pattern প্রতিটি ব্যর্থতাকে আলাদা রাখে।
exercise:
  prompt: >
    অনুপস্থিত `only_owner` নিয়মটি যোগ করুন। কোনো অচেনা লোক `set_price` কল করলে তাকে
    `revert NotOwner(omar)` পেতে হবে, এবং দাম বদলাবে না।
  hint: "পরীক্ষাটি ফাংশন কল করার লাইনের আগে বসবে, যেমন Solidity modifier-এ _;-এর আগের কোড।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি contract-এর কঙ্কাল একই: কার কাছে কী আছে তার একটি mapping, কে তা বদলাতে পারবে সেই নিয়ম, কী ঘটল তা
দুনিয়াকে জানানোর event, আর কখনো কখনো অন্য কাউকে টাকা পাঠানো। এই কঙ্কালটি সঠিকভাবে লিখতে পারলে Ethereum-এর বেশিরভাগ
contract আপনি পড়তে পারবেন। আর payment-টি ভুল ক্রমে লিখলে আপনি smart contract-এর ইতিহাসের সবচেয়ে কুখ্যাত বাগটি তৈরি করবেন।

## সহজ ব্যাখ্যা

* **mapping** হলো একটি lookup table: `mapping(address => uint256) balances`। সম্ভাব্য প্রতিটি key শুরু থেকেই আছে এবং
  তার মান শূন্য। এর কোনো length নেই, আর এর উপর লুপ চালানো যায় না।
* **modifier** একটি ফাংশনকে একটি পুনরাবৃত্ত নিয়ম দিয়ে মুড়ে দেয়। `_;` চিহ্নটি দেখায় ফাংশনের body কোথায় চলবে।
* **custom error** ব্যর্থতার কারণের নাম দেয় এবং মান বহন করতে পারে: `error NotOwner(address caller)`। এটি সাধারণত টেক্সট
  বার্তার চেয়ে সস্তা, আর প্রোগ্রাম এটি decode করতে পারে।
* **event** transaction receipt-এ একটি log entry লেখে। সর্বোচ্চ তিনটি parameter `indexed` হতে পারে, যাতে প্রোগ্রাম
  সেগুলো দিয়ে খুঁজতে পারে।

বাইরের দুনিয়াকে ছোঁয় এমন ফাংশনের ভেতরের ক্রম হলো **checks, effects, interactions**:

```text
 withdraw(amount)

   1. CHECKS         কলারের কি অনুমতি আছে? balance যথেষ্ট?          ব্যর্থ -> revert
          |
   2. EFFECTS        balances[caller] -= amount                    আমাদের হিসাব এখন সঠিক
          |          emit Withdrawn(...)
          v
   3. INTERACTIONS   caller.call{value: amount}("")  ----->  কলারের কোড চলে এখানে
                                                             সে আবার withdraw() কল করতে পারে:
                                                             ধাপ 1 নতুন balance দেখে -> নিরাপদ
```

কোনো contract-এ ether পাঠালে সেই contract-এর কোড চলে। ওই সময়ে আপনার ফাংশন শেষ হয়নি। আপনার হিসাব যদি তখনো পুরোনো balance
দেখায়, দ্বিতীয় একটি কল আবার পরীক্ষায় পাস করবে। এটিই **reentrancy**।

## বাস্তব জীবনের উপমা

একটি cloakroom আপনার কোটের বিনিময়ে একটি টিকিট দেয়। সাবধানী কর্মী টিকিটটি নেন, খাতায় লাইনটি কেটে দেন, তারপর কোট দেন।
অসাবধানী কর্মী আগে কোট দেন আর বলেন "আপনি চলে গেলে খাতা হালনাগাদ করব"। চটপটে একজন দর্শনার্থী খাতা হালনাগাদ হওয়ার আগেই
একই টিকিট আবার দেখায়। সাবধানী কর্মী বেশি দ্রুত বা শক্তিশালী নন। কেবল তার ধাপগুলোর ক্রম ভালো।

event হলো cloakroom-এর বাইরের নোটিশ বোর্ড: সবাই পড়তে পারে, কিন্তু ভেতরের কর্মী কখনো পড়েন না।

## contract-টি

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract SavingsClub {
    address public immutable owner;
    bool public paused;
    mapping(address => uint256) public balances;

    event Deposited(address indexed member, uint256 amount);
    event Withdrawn(address indexed member, uint256 amount);

    error NotOwner(address caller);
    error Paused();
    error NothingSent();
    error InsufficientBalance(uint256 requested, uint256 available);
    error PaymentFailed();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner(msg.sender);
        _;                                      // the function body runs here
    }

    constructor() {
        owner = msg.sender;
    }

    function setPaused(bool value) external onlyOwner {
        paused = value;
    }

    function deposit() external payable {
        if (paused) revert Paused();
        if (msg.value == 0) revert NothingSent();
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external {
        uint256 available = balances[msg.sender];
        if (amount > available) revert InsufficientBalance(amount, available);   // checks

        balances[msg.sender] = available - amount;                               // effects
        emit Withdrawn(msg.sender, amount);

        (bool ok, ) = msg.sender.call{value: amount}("");                        // interactions
        if (!ok) revert PaymentFailed();
    }
}
```

ডিজাইনের একটি খুঁটিনাটি: `paused` deposit থামায়, কিন্তু withdraw থামায় না। যে owner অন্যের টাকা আটকে দিতে পারেন, তিনি
একটি ঝুঁকি, যা ব্যবহারকারীদের জানা উচিত।

## কোড উদাহরণ

একই contract একটি পাইথন model হিসেবে। `call` আগে state কপি করে রাখে এবং error হলে ফিরিয়ে আনে, EVM যেমন করে।

```python
import copy


class Revert(Exception):
    pass


class SavingsClub:
    def __init__(self):
        self.state = {"balances": {}, "cash": 0}
        self.logs = []

    def call(self, function, *args):
        """Run one call. On a revert, restore the state and the logs."""
        snapshot, log_count = copy.deepcopy(self.state), len(self.logs)
        try:
            return function(*args)
        except Revert:
            self.state, self.logs = snapshot, self.logs[:log_count]
            raise

    def deposit(self, sender, value):
        if value == 0:
            raise Revert("NothingSent()")
        balances = self.state["balances"]
        balances[sender] = balances.get(sender, 0) + value
        self.state["cash"] += value
        self.logs.append(("Deposited", sender, value))

    def withdraw(self, sender, amount, receive):
        available = self.state["balances"].get(sender, 0)
        if amount > available:                                              # checks
            raise Revert(f"InsufficientBalance({amount}, {available})")
        self.state["balances"][sender] = available - amount                 # effects
        self.state["cash"] -= amount
        self.logs.append(("Withdrawn", sender, amount))
        if not receive(amount):                                             # interactions
            raise Revert("PaymentFailed()")


def attempt(club, label, function, *args):
    try:
        club.call(function, *args)
        print(f"{label}: ok")
    except Revert as error:
        print(f"{label}: revert {error}")


club = SavingsClub()
attempt(club, "rina deposits 100", club.deposit, "rina", 100)
attempt(club, "omar deposits 0", club.deposit, "omar", 0)
attempt(club, "rina withdraws 30", club.withdraw, "rina", 30, lambda amount: True)
attempt(club, "rina withdraws 90", club.withdraw, "rina", 90, lambda amount: True)
attempt(club, "wallet refuses 20", club.withdraw, "rina", 20, lambda amount: False)
print(club.state)
print(club.logs)
```

## ধাপে ধাপে বিশ্লেষণ

1. `balances.get(sender, 0)` mapping-এর নিয়মটি নকল করে: অজানা address-এর balance শূন্য।
2. 90-এর পরীক্ষাটি ব্যর্থ হয়, কারণ বাকি আছে মাত্র 70। error দুটি সংখ্যাই বহন করে, তাই frontend একটি সহায়ক বার্তা দেখাতে
   পারে।
3. শেষ চেষ্টায় payment ব্যর্থ হওয়ার আগেই balance কমিয়ে 50 করা হয়েছিল এবং একটি log লেখা হয়েছিল। revert **দুটোই** ফিরিয়ে
   দেয়। এজন্যই interaction-এর আগে effect রাখা নিরাপদ: payment ব্যর্থ হলে সবকিছু বাতিল হয়।
4. চূড়ান্ত log-এ মাত্র দুটি entry। ব্যর্থ কল কোনো event রেখে যায় না।
5. আসল Solidity-তে আপনাকে snapshot-এর কোড লিখতে হয় না। EVM প্রতিটি কলের জন্য তা করে দেয়।

## আরেকটি উদাহরণ

তিনজন সদস্যকে একটি পুরস্কারের টাকা দিতে হবে, আর Omar-এর account এমন একটি contract যা ether নিতে অস্বীকার করে। এই model দুটি
ডিজাইন তুলনা করে: একটি লুপ যা সবাইকে টাকা দেয়, এবং **pull** pattern, যেখানে প্রত্যেক সদস্য নিজের ভাগ নিজে claim করে।

```python
class Revert(Exception):
    pass


def send(name, amount):
    return name != "omar"                        # Omar's contract refuses ether


def push_all(owed):
    for name, amount in owed.items():
        if not send(name, amount):
            raise Revert(f"PaymentFailed({name})")


def claim(owed, name):
    amount = owed.get(name, 0)
    if amount == 0:
        raise Revert("NothingOwed()")            # checks
    owed[name] = 0                               # effects
    if not send(name, amount):                   # interactions
        owed[name] = amount                      # a revert would restore this
        raise Revert(f"PaymentFailed({name})")
    return amount


owed = {"rina": 40, "omar": 25, "sadia": 35}
try:
    push_all(owed)
except Revert as error:
    print("push: revert", error)

for name in ["rina", "omar", "sadia", "rina"]:
    try:
        print(name, "claimed", claim(owed, name))
    except Revert as error:
        print(name, "revert", error)
print(owed)
```

এখানে নতুন যা আছে:

* লুপে একটি ব্যর্থতা পুরো কলটি revert করে। chain-এ ঠিক আগে করা Rina-র payment-ও বাতিল হয়, আর আবার চেষ্টা করলেও একইভাবে
  ব্যর্থ হয়।
* claim পদ্ধতিতে Omar-এর সমস্যা Omar-এরই থাকে। Rina আর Sadia তাদের নিজ নিজ transaction-এ টাকা পায়।
* পাঠানোর আগে share শূন্য করা দ্বিতীয় claim-ও আটকায়।
* আউটপুট হলো `push: revert PaymentFailed(omar)`, `rina claimed 40`, `omar revert PaymentFailed(omar)`,
  `sadia claimed 35`, `rina revert NothingOwed()` এবং শেষে `{'rina': 0, 'omar': 25, 'sadia': 0}`।

## কাজের event

প্রতিটি event-এর প্রথম **topic** হলো তার signature-এর Keccak-256 hash, যেমন `Deposited(address,uint256)`। indexed
parameter-গুলো পরের topic। বাকি সবকিছু যায় data অংশে। তাই একটি ওয়েবসাইট একটি node-কে বলতে পারে "সব `Deposited` log দাও
যেখানে `member` এই address"। ভালো অভ্যাস:

* state-এর প্রতিটি গুরুত্বপূর্ণ পরিবর্তনের জন্য একটি event emit করুন;
* মানুষ যা দিয়ে খোঁজে তা index করুন, যেমন address ও id, পরিমাণ নয়;
* মনে রাখুন reorganisation-এ একটি log অদৃশ্য হতে পারে, তাই যে পড়ছে তাকে তা সামলাতে হবে।

## সাধারণ ভুলগুলো

* **state হালনাগাদের আগে external call।** ক্রম বদলান, অথবা দ্বিতীয় স্তর হিসেবে ভালোভাবে review করা একটি reentrancy guard
  ব্যবহার করুন। পরের একটি security লেসনে আরও গভীরে যাওয়া হবে।
* **`call`-এর ফলাফল উপেক্ষা করা।** ব্যর্থ হলে এটি `false` ফেরত দেয়, নিজে থেকে revert করে না।
* **একটি লুপে অনেককে টাকা দেওয়া।** একজন প্রাপক অস্বীকার করলেই সবাই আটকে যায়, আর লম্বা তালিকায় একটি transaction-এর সীমার
  চেয়ে বেশি gas লাগতে পারে। প্রত্যেককে নিজের ভাগ নিজে তুলতে দিন (**pull** pattern)।
* **`delete` দিয়ে পুরো mapping খালি হবে ভাবা।** `delete balances[key]` একটি entry reset করে। পুরো mapping মোছা যায় না।
* **modifier-এর ভেতরে বড় logic লুকানো।** modifier ছোট রাখুন। Solidity 0.9.0 থেকে এগুলো আর `virtual` হতে বা override করা
  যায় না।
* **event-কে storage হিসেবে ব্যবহার করা।** contract এগুলো পড়তে পারে না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড উদাহরণের পাইথন `SavingsClub` model আর `attempt` ব্যবহার করুন, প্রতিবার নতুন একটি club নিয়ে।

1. **ঢোকানো আর তোলা।** Sadia 50 জমা দিয়ে তারপর 50 তুলে নেয়। `club.state` প্রিন্ট করুন।
   *প্রত্যাশিত:* `{'balances': {'sadia': 0}, 'cash': 0}`।
2. **একটা বেশি।** Rina 100 জমা দিয়ে 101 তোলার চেষ্টা করে। বার্তাটি এবং `len(club.logs)` প্রিন্ট করুন।
   *প্রত্যাশিত:* `revert InsufficientBalance(101, 100)` এবং `1`।
3. **একটি pause যোগ করুন।** state-এ `"paused": False` রাখুন এবং তা true হলে `deposit` যেন `Paused()` raise করে। 10 জমা দিন,
   flag-টি সেট করুন, আবার জমা দেওয়ার চেষ্টা করুন, তারপর 10 তুলুন। *প্রত্যাশিত:* `ok`, `revert Paused()`, `ok`।

প্রতিটি অনুশীলনে আপনি যে ফাংশনটি কল করলেন, তার checks, effects আর interaction-এর নাম বলুন।

## ছোট অ্যাসাইনমেন্ট

একটি "ticket sale" contract-এর পাইথন model লিখুন। State: `owner`, `price`, `sold` (address থেকে সংখ্যার mapping) এবং প্রতি
address-এ সর্বোচ্চ 3টি টিকিট। তিনটি custom error, একটি event এবং owner-এর জন্য একটি `withdraw` রাখুন। প্রতিটি error-এর
জন্য একটি করে ব্যর্থ হওয়ার ক্ষেত্র পরীক্ষা করুন এবং যাচাই করুন যে state বদলায়নি। তারপর একই contract Solidity-তে লিখে
Remix-এ compile করুন।

## সারসংক্ষেপ

* mapping অজানা key-র জন্য শূন্য দেয়, আর এর কোনো length, key-র তালিকা বা সম্পূর্ণ delete নেই।
* modifier পুনরাবৃত্ত পরীক্ষাগুলো রাখে; custom error ঠিক কী ভুল হলো তা বলে।
* event হলো chain-এর বাইরের প্রোগ্রামের জন্য খোঁজার যোগ্য log। contract সেগুলো পড়তে পারে না।
* checks, effects, interactions ক্রম ব্যবহার করুন, কারণ external call অন্য কারও কোড চালাতে পারে।
* revert কলটির সব state পরিবর্তন আর log বাতিল করে।
