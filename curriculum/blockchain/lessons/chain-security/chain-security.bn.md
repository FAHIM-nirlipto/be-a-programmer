---
title: "Smart contract security: একজন reviewer-এর মতো ভাবুন"
objectives:
  - reentrancy ব্যাখ্যা করা এবং checks-effects-interactions ও guard দিয়ে তা ঠিক করা।
  - access control-এর অভাব, অনিরাপদ tx.origin যাচাই, oracle manipulation আর যাচাই না করা call চিনতে পারা।
  - এলোমেলো না পড়ে একটি নির্দিষ্ট ক্রমে অচেনা contract review করা।
  - severity, impact, প্রমাণ আর সমাধানসহ একটি finding লেখা।
  - শুধু নিজের contract-এ, অথবা স্পষ্ট আমন্ত্রণ আছে এমন contract-এ অনুশীলন করা।
quiz:
  - question: একটি withdraw ফাংশন কোন ক্রমে কাজ করা উচিত?
    options:
      - "টাকা পাঠান, তারপর balance হালনাগাদ করুন, তারপর balance যাচাই করুন"
      - "balance হালনাগাদ করুন, তারপর টাকা পাঠান, তারপর যাচাই করুন caller-এর অনুমতি ছিল কি না"
      - "শর্তগুলো যাচাই করুন, state হালনাগাদ করুন, তারপর বাইরের address-কে কল করুন"
      - "যেকোনো ক্রমই নিরাপদ, কারণ একটি transaction atomic"
    explanation: Checks, effects, interactions। বাইরের কোড চলার সময় state আগে থেকেই সঠিক থাকে, তাই আবার ভেতরে কল করে কোনো লাভ হয় না।
  - question: এই মডেলটি পাঠানোর পরে credit হালনাগাদ করে। এটি কী প্রিন্ট করে?
    explanation: nested call-গুলোর সময় credit তখনো 10, তাই সেটি 0 হওয়ার আগেই 10-এর তিনটি payment বেরিয়ে যায়।
  - question: একটি lending contract একটি ছোট pool-এর বর্তমান দাম ব্যবহার করে। কোন বর্ণনাটি সবচেয়ে ভালো finding?
    options:
      - "একটি transaction-এই দাম সরানো যায়, তাই attacker ভুল মূল্যের বিপরীতে ঋণ নিতে পারে; manipulation-resistant oracle ব্যবহার করুন"
      - "pool ছোট, তাই gas অনেক বেশি লাগবে"
      - "কোডে tx.origin ব্যবহার করা উচিত, যাতে কেবল আসল মানুষই pool-এর দামের বিপরীতে ঋণ নিতে পারে, কোনো attacking contract কখনো নয়"
      - "এটা নিরাপদ, কারণ Solidity 0.8 overflow যাচাই করে"
    explanation: ভালো finding কারণ, impact আর সমাধান বলে। ভুল ইনপুট মানের বিরুদ্ধে overflow check কিছুই করে না।
  - question: আপনি একজন অপরিচিত ব্যক্তির live contract-এ একটি গুরুতর bug পেলেন। আপনার কী করা উচিত?
    options:
      - "নিজেই bug-টি ব্যবহার করে টাকা নিরাপদ address-এ সরান, কী করেছেন তা প্রকাশ করুন, তারপর প্রজেক্টের মালিকদের কাছে পুরস্কার চান"
      - "exploit করবেন না। প্রজেক্টের security policy বা bug bounty খুঁজুন, আর সেই পথে গোপনে রিপোর্ট করুন"
      - "সবাই যাতে জানে সে জন্য exploit প্রকাশ্যে পোস্ট করুন"
    explanation: ভালো উদ্দেশ্য আপনাকে অনুমতি দেয় না। গোপনে রিপোর্ট করুন, প্রকাশিত নিয়ম মানুন, আর কোনো নিরাপদ পথ না থাকলে পরামর্শ নিন।
  - question: fee হিসাব হয় integer division দিয়ে। এটি কী প্রিন্ট করে?
    explanation: integer division ভাগশেষ ফেলে দেয়, তাই দুভাবেই 199-এর fee হয় 1, আর 33-এর 3 শতাংশে কিছুই দিতে হয় না। reviewer যাচাই করেন rounding থেকে কার লাভ হচ্ছে।
  - question: একটি contract-এর withdraw-তে nonReentrant আছে, কিন্তু withdraw টাকা পাঠানোর সময়, খাতা হালনাগাদের আগে, অন্য একটি contract তার balance পড়ে। কোনটি সত্য?
    options:
      - "guard আপনাআপনি সব পাঠককে আটকায়"
      - "EVM-এ call চলাকালে পড়া অসম্ভব"
      - "guard অন্য contract-টিকে সাহায্য করে না; external call-এর আগে state হালনাগাদ করুন"
      - "Solidity 0.8 call চলাকালে যেকোনো read-এ revert করে"
    explanation: guard শুধু একই contract-এর guarded ফাংশনে ঢোকা থামায়। একটি view ফাংশন তখনো অর্ধেক হালনাগাদ সংখ্যা ফেরত দিতে পারে, যা অন্য contract বিশ্বাস করে ফেলতে পারে।
exercise:
  prompt: >
    এই মডেলের `set_price`-এ কোনো access control নেই, তাই অপরিচিত ব্যক্তির call সফল হয়। একটি যাচাই যোগ করুন, যাতে শুধু owner
    এটি কল করতে পারে। অপরিচিতের call-এ `Revert("not owner")` raise হতে হবে।
  hint: "দাম বদলানোর আগে sender-কে self.owner-এর সাথে তুলনা করুন, আর না মিললে Revert raise করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

contract হলো একটি প্রকাশ্য প্রোগ্রাম, যা মূল্যবান সম্পদ ধরে রাখে, যে কারও call গ্রহণ করে, আর প্রায়ই patch করা যায় না। যে
ভুল ওয়েবসাইটে ছোট একটা bug হতো, সেটাই একটি transaction-এ contract খালি করে দিতে পারে, আর কেউ "undo" চাপতে পারে না।

এই লেসন attack শেখায় সেগুলো প্রতিরোধ করার জন্য। এখানকার প্রতিটি উদাহরণ আপনার নিজের একটি ছোট মডেলে চলে। প্রকাশিত কোনো
programme স্পষ্টভাবে অনুমতি না দিলে অন্যের contract-এ এই কৌশল প্রয়োগ করবেন না। live contract ভেঙে ঢোকা অপরাধ হতে পারে, কোড
"অনুমতি" দিলেও।

## সহজ ব্যাখ্যা

বেশিরভাগ গুরুতর bug আসে চারটি বিষয়ের কোনো একটি নিয়ে ভুল ধারণা থেকে:

| ধারণা | আসলে যা ঘটতে পারে | bug-এর পরিবার |
|---|---|---|
| "এটা শুধু আমরাই কল করব" | যে কেউ যেকোনো public বা external ফাংশন কল করতে পারে | access control |
| "টাকা পাঠানোর সময় কিছুই ঘটে না" | প্রাপকের কোড চলে, আর আপনাকে আবার কল করতে পারে | reentrancy |
| "এই দাম সত্যি" | কেউ এটা সরাতে পারে, অথবা দামটি পুরোনো হতে পারে | oracle manipulation |
| "call-টি কাজ করেছে" | low-level call চুপচাপ `false` ফেরত দিতে পারে | unchecked calls |

2026-এর OWASP Smart Contract Top 10 প্রথমে রাখে access control, তারপর business logic, oracle manipulation, flash loan,
input validation-এর অভাব, unchecked external call, arithmetic error, reentrancy, integer overflow ও underflow, এবং proxy
ও upgrade সমস্যা। তালিকাটি ব্যবহার করুন কী খুঁজবেন তার স্মারক হিসেবে, পূর্ণাঙ্গ checklist হিসেবে নয়।

### Reentrancy

contract যখন `call` দিয়ে ETH পাঠায়, তখন আপনার ফাংশন এগোনোর **আগেই** প্রাপকের কোড চলে। আপনার হিসাব তখনো হালনাগাদ না হলে
প্রাপক আবার `withdraw` কল করতে পারে, আর আপনার contract তখনো বিশ্বাস করে যে তার টাকা পাওনা আছে।

```text
 Vault.withdraw()                    Attacker contract
   1. credit 10, ঠিক আছে
   2. 10 পাঠাও  ---------------->  receive() চলে
                                       আবার withdraw() কল করে
   1. credit তখনো 10, ঠিক আছে <-----
   2. 10 পাঠাও  ---------------->  receive() চলে
                                       ...
   3. credit = 0   (অনেক দেরি)
```

সমাধান হলো ক্রমে একটি পরিবর্তন: পাঠানোর **আগে** credit 0 করুন।

## বাস্তব জীবনের উপমা

একজন ব্যাংক কর্মচারী আগে নগদ টাকা দেন, পরে খাতায় লেখেন। চালাক গ্রাহক টাকা নিয়ে কলম কাগজ ছোঁয়ার আগেই আবার জিজ্ঞেস করেন,
"আমার account-এ কত আছে?" খাতা তখনো পুরোনো সংখ্যাটাই দেখায়। সৎ কর্মচারী আগে লেখেন, পরে টাকা দেন। payment ব্যর্থ হলে লাইনটি
কেটে দেওয়া হয়, revert যা করে।

## কোড উদাহরণ

```python
class Revert(Exception):
    pass

class Vault:
    def __init__(self, safe):
        self.safe, self.credit, self.cash = safe, {}, 0

    def deposit(self, who, amount):
        self.credit[who] = self.credit.get(who, 0) + amount
        self.cash += amount

    def withdraw(self, who, receive):
        amount = self.credit.get(who, 0)              # check
        if amount == 0 or self.cash < amount:
            raise Revert("nothing to pay")
        if self.safe:
            self.credit[who] = 0                      # effect first
        self.cash -= amount
        receive(amount)                               # interaction: outside code runs here
        if not self.safe:
            self.credit[who] = 0                      # effect last: the bug

def simulate(safe):
    vault, got = Vault(safe), []
    vault.deposit("honest", 90)
    vault.deposit("mallory", 10)

    def receive(amount):
        got.append(amount)
        try:
            vault.withdraw("mallory", receive)        # calls back in
        except Revert:
            pass

    vault.withdraw("mallory", receive)
    return sum(got), vault.cash

print("unsafe order: mallory got %d, vault has %d left" % simulate(False))
print("safe order:   mallory got %d, vault has %d left" % simulate(True))
```

একই সমাধান Solidity-তে, সাথে দ্বিতীয় স্তর হিসেবে একটি guard:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SafeVault is ReentrancyGuard {
    mapping(address => uint256) public credit;

    error NothingToWithdraw();
    error SendFailed();

    function deposit() external payable {
        credit[msg.sender] += msg.value;
    }

    function withdraw() external nonReentrant {
        uint256 amount = credit[msg.sender];                  // checks
        if (amount == 0) revert NothingToWithdraw();
        credit[msg.sender] = 0;                               // effects
        (bool ok, ) = msg.sender.call{value: amount}("");     // interactions
        if (!ok) revert SendFailed();
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. Mallory 10 deposit করে। সৎ user-দের আছে 90।
2. অনিরাপদ vault-এ Mallory-র credit 10 থাকা অবস্থায় `receive` চলে, তাই প্রতিটি nested call যাচাই পাস করে। সে 100 পায় আর
   vault খালি হয়ে যায়।
3. নিরাপদ vault-এ `receive` চলার সময় credit আগে থেকেই 0। nested call revert করে, আর Mallory পায় শুধু নিজের 10।
4. Solidity-তে `ok` যাচাই করা হয়। পাঠানো ব্যর্থ হলে revert credit-ও ফিরিয়ে দেয়, তাই user কিছু হারায় না।
5. `nonReentrant` **একই** contract-এর guarded ফাংশনে দ্বিতীয়বার ঢোকা আটকায়। আপনার অর্ধেক হালনাগাদ state পড়ে এমন অন্য
   contract-কে এটি রক্ষা করে না, তাই ক্রমটাও ঠিক রাখুন।

### contract কীভাবে review করবেন

1. **উদ্দেশ্য বুঝুন।** contract কী প্রতিশ্রুতি দেয় তা সহজ ভাষায় লিখে ফেলুন।
2. **asset আর role-এর তালিকা করুন।** কী হারাতে পারে? কে pause, mint, upgrade বা withdraw করতে পারে?
3. **প্রতিটি external ও public ফাংশনের তালিকা করুন।** প্রতিটির জন্য: কে কল করতে পারে, কোন মান দিয়ে, কোন state-এ?
4. **প্রতিটি external call অনুসরণ করুন।** call-টি হওয়ার সময় কী কী ইতিমধ্যে হালনাগাদ হয়েছে? ফলাফল কি যাচাই হয়?
5. **সংখ্যাগুলো যাচাই করুন।** rounding কোন দিকে, decimals, শূন্য, সর্বোচ্চ মান, আর গুণের আগে ভাগ।
6. **invariant লিখে টেস্ট করুন।** তারপর Slither-এর মতো একটি static analyser চালান। tool pattern খোঁজে; আপনার business rule
   বোঝে না।
7. **finding লিখুন।** অন্য কাউকে পড়তে দিন।

একটি finding-এ এই অংশগুলো দরকার: title, severity (**impact** আর **likelihood** থেকে), কোডের কোথায়, ব্যাখ্যা, প্রমাণ হিসেবে
একটি ছোট টেস্ট, আর প্রস্তাবিত সমাধান।

## আরেকটি উদাহরণ

একটি prize contract-কে তিনজন বিজয়ীকে টাকা দিতে হবে। প্রথম version একটি লুপে সবাইকে দেয়। একজন বিজয়ী এমন একটি contract, যা
সব সময় টাকা নিতে অস্বীকার করে। এই মডেলটি push করে দেওয়া আর প্রত্যেক বিজয়ীকে নিজে pull করতে দেওয়ার তুলনা করে।

```python
class Revert(Exception):
    pass


def receive(name, amount, paid):
    if name == "grumpy":
        raise Revert(f"{name} refuses the money")
    paid[name] = paid.get(name, 0) + amount


def push_all(prizes):
    paid = {}
    try:
        for name, amount in prizes.items():
            receive(name, amount, paid)
    except Revert as error:
        return {}, str(error)        # a revert undoes every earlier payment too
    return paid, "ok"


def claim(prizes, name, paid):
    amount = prizes.get(name, 0)
    if amount == 0:
        return "nothing to claim"
    prizes[name] = 0                 # effect first
    try:
        receive(name, amount, paid)
    except Revert as error:
        prizes[name] = amount        # the revert restores this winner only
        return str(error)
    return "ok"


prizes = {"ana": 50, "grumpy": 30, "bob": 20}
print("push:", push_all(prizes))
paid = {}
for name in ["ana", "grumpy", "bob", "ana"]:
    print(name, "->", claim(prizes, name, paid))
print(paid, prizes)
```

এখানে নতুন যা আছে:

* এখানকার attack কিছু চুরি করে না। আটকে দেয়। একে বলে **denial of service**।
* push লুপে একজন খারাপ প্রাপক পুরো payment ব্যর্থ করে দেয়, এমনকি যারা কোনো ভুল করেনি তাদেরও।
* pull payment-এ প্রত্যেক বিজয়ীর আলাদা transaction, তাই ব্যর্থতা যে ঘটিয়েছে তার কাছেই থাকে।
* `ana`-র দ্বিতীয় claim পায় `nothing to claim`, কারণ টাকা সরার আগেই তার পরিমাণ 0 করা হয়েছিল।
* আউটপুট হলো `push: ({}, 'grumpy refuses the money')`, তারপর `ana -> ok`, `grumpy -> grumpy refuses the money`,
  `bob -> ok` আর `ana -> nothing to claim`, এবং শেষে `{'ana': 50, 'bob': 20} {'ana': 0, 'grumpy': 30, 'bob': 0}`।

## সাধারণ ভুলগুলো

* **`tx.origin` দিয়ে authorise করা।** এটি হলো যে account transaction শুরু করেছে, সরাসরি caller নয়। `msg.sender` ব্যবহার করুন।
* **শুধু `withdraw` সুরক্ষিত করা।** একই balance ব্যবহার করে এমন দ্বিতীয় ফাংশন দিয়ে আবার ভেতরে ঢোকা যেতে পারে।
* **লুপে অনেক মানুষকে টাকা পাঠানো।** একজন প্রাপক যে সব সময় revert করে, সবাইকে আটকে দেয়। প্রত্যেককে নিজে withdraw করতে দিন।
* **`address(this).balance`-এর উপর নির্ভর করা।** অন্যরা জোর করে contract-এ ETH ঢোকাতে পারে। নিজের হিসাব রাখুন।
* **block ডেটাকে random number হিসেবে ব্যবহার করা।** block producer-রা একে প্রভাবিত করতে পারে, আর সবাই এটি অনুমান বা পড়তে পারে।
* **একটি audit কোডকে নিরাপদ করে দেয় বলে বিশ্বাস করা।** audit হলো একটি version-এর, সীমিত সময়ের জন্য review।

## নিজে চেষ্টা করুন

উপরের মডেলগুলোর নিজের একটি কপি ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. `simulate`-এ সৎ user-কে `90`-এর বদলে `40` deposit করতে দিন। *Expected:* অনিরাপদ vault Mallory-কে `50` দেয় আর `0` রাখে,
   আর নিরাপদ vault `10` দিয়ে `40` রাখে।
2. একটি fee হলো `amount * 3 // 100`। `33` আর `34`-এর fee প্রিন্ট করুন। *Expected:* `0` আর `1`। তারপর একটি বাক্যে লিখুন,
   একজন user কীভাবে এর অপব্যবহার করতে পারে।
3. `owner`-ওয়ালা একটি ছোট ক্লাসে `pause(caller)` যোগ করুন, আর এরপর `withdraw`-কে `Revert("paused")` raise করান। অপরিচিত কেউ
   pause করতে পারবে না। *Expected:* অপরিচিত পায় `not owner`, আর owner pause করার পর withdrawal পায় `paused`।

কোড কী নিষেধ করবে বলে আশা করেছিলেন, তা লিখে রাখুন। review সেই বাক্য আর কোড যা অনুমতি দেয় তার মধ্যকার ফাঁক খুঁজে বের করে।

## ছোট অ্যাসাইনমেন্ট

পাইথন vault-এ `transfer(who, to, amount)` যোগ করুন, যা user-দের মধ্যে credit সরায়। vault-টিকে আবার অনিরাপদ করুন এবং Mallory-কে
`receive`-এর ভেতর থেকে `withdraw`-এর বদলে এক বন্ধুর কাছে `transfer` কল করতে দিন। দুজনে মিলে এখন কত নিতে পারে? দেখান যে আগে
credit বসালে এটাও থামে। তারপর উপরের সব অংশসহ এটিকে একটি finding হিসেবে লিখুন।

## সারসংক্ষেপ

* ধরে নিন প্রতিটি public ফাংশন একজন অপরিচিত ব্যক্তি সম্ভাব্য সবচেয়ে খারাপ মান দিয়ে কল করে।
* checks, effects, interactions মানুন। দ্বিতীয় স্তর হিসেবে reentrancy guard যোগ করুন।
* দাম, token আর call-এর ফলাফল অবিশ্বস্ত ইনপুট।
* একটি নির্দিষ্ট ক্রমে review করুন: উদ্দেশ্য, asset, role, ফাংশন, call, সংখ্যা, invariant।
* নিজের কোডে অনুশীলন করুন, গোপনে রিপোর্ট করুন, আর অনুমতি ছাড়া অন্যের contract-এ কখনো টেস্ট করবেন না।
