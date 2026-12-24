---
title: "Smart contract টেস্টিং: unit, fuzz, invariant ও fork টেস্ট"
objectives:
  - সফলতা, ব্যর্থতা, event আর state পরিবর্তন যাচাই করে এমন unit test লেখা।
  - একটি উদাহরণকে property-তে রূপ দেওয়া এবং fuzzer দিয়ে counterexample খোঁজানো।
  - একটি contract-এর invariant বলা এবং random call-এর ক্রম দিয়ে সেগুলো টেস্ট করা।
  - কখন fork test কাজে লাগে তা ঠিক করা এবং সেটিকে reproducible রাখা।
  - Foundry আর Hardhat 3 তুলনা করা এবং দুটোরই মৌলিক কমান্ডগুলো চালানো।
quiz:
  - question: "একটি vault contract-এর invariant কোন বাক্যটি?"
    options:
      - "5 deposit করলে balance হয় 5"
      - "যেকোনো ক্রমের call-এর পরেও vault-এ অন্তত সব user balance-এর যোগফলের সমান টাকা থাকে"
      - "owner হলো Alice"
      - "withdraw প্রথম টেস্টে 50,000-এর কম gas খরচ করে, আর পরের প্রতিটি টেস্টে তার চেয়েও কম"
    explanation: invariant-কে সম্ভাব্য প্রতিটি call-ক্রমের পরে সত্য থাকতে হয়। প্রথম option-টি মাত্র একটি উদাহরণ।
  - question: এই খেলনা fuzzer যাচাই করে যে একটি পরিমাণ ভাগ করলে কিছু হারায় না। এটি কী প্রিন্ট করে?
    explanation: জোড় পরিমাণগুলো পাস করে। প্রথম বিজোড় পরিমাণ 7 ভাগ হয় 3 আর 3-এ, ফলে এক unit হারিয়ে যায়। হাতে বাছা উদাহরণ প্রায়ই গোল সংখ্যা হয় এবং এটা ধরতে পারে না।
  - question: fork test-এ লোকে block number pin করে কেন?
    options:
      - "কারণ fork শুধু পুরোনো block-এ কাজ করে"
      - "যাতে টেস্টটি mainnet-এ কম gas দেয়"
      - "যাতে টেস্টটি আসল transaction পাঠাতে পারে"
      - "যাতে টেস্টটি প্রতিবার রান করার সময় একই chain state দেখে"
    explanation: block pin না করলে রান থেকে রানে live state বদলায়, আর আপনার কোড না বদলালেও টেস্ট ব্যর্থ হতে পারে। fork স্থানীয়, আসল chain-কে কখনো বদলায় না।
  - question: আপনার contract-এর line coverage 100%। এতে কী প্রমাণ হয়?
    options:
      - "টেস্ট চলাকালে প্রতিটি লাইন অন্তত একবার রান করেছে, তবে ফলাফল যাচাই হয়েছে কি না সে বিষয়ে কিছুই নয়"
      - "contract-এ কোনো bug নেই"
      - "contract আসল টাকার জন্য প্রস্তুত, কারণ অপ্রত্যাশিত আচরণ করার মতো কোনো লাইন বাকি নেই"
    explanation: coverage দেখায় কী টেস্ট করা হয়নি। কোনো কাজের assertion ছাড়া রান হওয়া লাইন তখনো অপ্রমাণিত।
  - question: এই campaign শুধু সফল call-গুলো জমা রাখে। এটি কী প্রিন্ট করে?
    explanation: তিনটি withdraw balance-এর চেয়ে বেশি চায় এবং বাদ পড়ে, তাই শুধু deposit সফল হয়। আসল campaign-এ বেশিরভাগ call এভাবে revert করলে সেটি প্রায় কিছুই টেস্ট করে না।
  - question: একটি টেস্ট প্রত্যাশিত fee হিসাব করে সেই একই formula দিয়ে যা contract ব্যবহার করে। এটা দুর্বল কেন?
    options:
      - "টেস্টটি দ্বিগুণ ধীরে চলে"
      - "formula ভুল হলে টেস্টও একই ভুল করে এবং তবুও পাস করে"
      - "Foundry টেস্টের ভেতরে arithmetic করতে দেয় না"
    explanation: টেস্ট তখনই কাজের, যখন সে আলাদাভাবে সঠিক উত্তরটা জানে। একটি property যাচাই করুন, যেমন fee আর payout মিলে amount-এর সমান, অথবা হাতে হিসাব করা মান ব্যবহার করুন।
exercise:
  prompt: >
    নিচের fuzzer random পরিমাণ দিয়ে `check` কল করে, কিন্তু property-টি শুধু বলে fee ঋণাত্মক নয়। এর জায়গায় আরও শক্ত
    property বসান - fee আর payout যোগ করলে amount-এর সমান হতে হবে - যাতে bug-টি ধরা পড়ে। `pay` বদলাবেন না।
  hint: "`fee + payout == amount` তুলনাটি return করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

সাধারণ ওয়েবসাইটে শুক্রবার release করা bug সোমবার ঠিক করা যায়। deploy করা contract বদলানো হয়তো অসম্ভব, আর প্রথম ঘণ্টা
থেকেই তাতে অন্য মানুষের টাকা থাকতে পারে। attacker-রা bytecode পড়তে পারে, আপনার contract নিজের মেশিনে কপি করে লাখ লাখ
ইনপুট দিয়ে চেষ্টা করতে পারে। তারা করার আগেই আপনার টেস্টের সেটা করা উচিত।

টেস্টিং প্রমাণ করে না যে contract নিখুঁত। এটা আপনাকে প্রমাণ জোগায়, আর কোথায় প্রমাণ নেই তা জানায়।

## সহজ ব্যাখ্যা

কাজের টেস্ট চার ধরনের। প্রতিটি আগেরটির চেয়ে বড় একটি প্রশ্ন করে।

```text
 ধরন          প্রশ্ন                                              ইনপুট কে বাছে
 ----------   -----------------------------------------------   -------------------------
 unit         এই call কি আমার প্রত্যাশিত কাজটা করে?               আপনি, একটি উদাহরণ
 fuzz         যেকোনো ইনপুটে কি এই নিয়ম টেকে?                      tool, অনেক ইনপুট
 invariant    যেকোনো ক্রমের call-এর পরেও কি এই নিয়ম টেকে?           tool, অনেক ক্রম
 fork         আসল deploy করা contract-এর সাথে কি কাজ করে?         আপনি, chain-এর একটি কপিতে
```

* **unit test** একটি state সাজায়, একটি call করে এবং ফলাফল যাচাই করে।
* **fuzz test** parameter নেয়। tool সেগুলোতে random ও চরম মান বসায় এবং কোনো ইনপুটে ব্যর্থ হলে জানায়; সেই ইনপুটকে বলে
  **counterexample**।
* **invariant test** random ক্রমে অনেক ফাংশন কল করে এবং call-গুলোর পরে একটি নিয়ম যাচাই করে। এটি এমন bug ধরে যার জন্য তিন-চার
  ধাপ লাগে।
* **fork test** আসল নেটওয়ার্কের state আপনার মেশিনে কপি করে। টেস্ট আসল contract ব্যবহার করতে পারে, কিন্তু সব পরিবর্তন
  স্থানীয়ই থাকে।

ব্যর্থতার পথটাও সব সময় টেস্ট করুন। প্রতিটি ফাংশনের জন্য প্রশ্ন করুন: কে এটা কল করতে পারবে না, আর কোন মানে এটার ব্যর্থ হওয়া
উচিত?

## বাস্তব জীবনের উপমা

একটি নতুন সেতু টেস্ট করার কথা ভাবুন। unit test একটি গাড়ি পার করে। fuzz test সব রকম ওজনের যান পাঠায়, অদ্ভুতগুলোসহ।
invariant test সারা সপ্তাহ মিশ্র যানবাহন চালায় আর বারবার জিজ্ঞেস করে, "সেতুটা কি এখনো সমান আছে?" fork test আজকের পানির
উচ্চতাসহ আসল নদীর একটি কপি বানিয়ে সেখানে সেতুটি পরীক্ষা করে।

## কোড উদাহরণ

এটি একটি Foundry টেস্ট ফাইল। Foundry-তে টেস্ট লেখা হয় Solidity-তে, আর `test` দিয়ে শুরু হওয়া ফাংশনগুলো রান হয়।

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {Vault} from "../src/Vault.sol";

contract VaultTest is Test {
    Vault vault;
    address alice = makeAddr("alice");

    function setUp() public {          // runs before every test
        vault = new Vault();
        vm.deal(alice, 100 ether);     // local test money
    }

    function test_DepositUpdatesBalance() public {
        vm.prank(alice);               // the next call comes from alice
        vault.deposit{value: 3 ether}();
        assertEq(vault.balanceOf(alice), 3 ether);
    }

    function test_RevertWhen_WithdrawTooMuch() public {
        vm.prank(alice);
        vm.expectRevert();             // better: pass the exact custom error
        vault.withdraw(1 ether);
    }

    function testFuzz_DepositThenWithdraw(uint256 amount) public {
        amount = bound(amount, 1, 100 ether);
        vm.startPrank(alice);
        vault.deposit{value: amount}();
        vault.withdraw(amount);
        vm.stopPrank();
        assertEq(alice.balance, 100 ether);
        assertEq(vault.balanceOf(alice), 0);
    }
}
```

পরের প্রোগ্রামটি সাধারণ পাইথনে invariant testing-এর ধারণাটি দেখায়। vault-টিতে ইচ্ছে করে একটি bug রাখা আছে, আর random ক্রম
সেটা খুঁজে বের করে।

```python
import random

class Vault:
    def __init__(self, buggy):
        self.buggy, self.credit, self.cash = buggy, {}, 0

    def deposit(self, who, amount):
        self.credit[who] = self.credit.get(who, 0) + amount
        self.cash += amount

    def withdraw(self, who, amount):
        if self.credit.get(who, 0) < amount:
            return
        self.credit[who] -= amount
        self.cash -= amount

    def move(self, sender, to, amount):
        a, b = self.credit.get(sender, 0), self.credit.get(to, 0)
        if a < amount:
            return
        if self.buggy:                       # reads both, then writes both
            self.credit[sender] = a - amount
            self.credit[to] = b + amount     # wrong when sender == to
        else:
            self.credit[sender] = a - amount
            self.credit[to] = self.credit.get(to, 0) + amount

def solvent(vault):
    return vault.cash >= sum(vault.credit.values())

def campaign(buggy, runs=200, depth=20):
    rng = random.Random(7)                   # fixed seed: the same result every time
    people = ["ana", "bob"]
    for run in range(runs):
        vault, history = Vault(buggy), []
        for _ in range(depth):
            call = rng.choice(["deposit", "withdraw", "move"])
            args = [rng.choice(people)] + ([rng.choice(people)] if call == "move" else []) + [rng.randint(1, 9)]
            getattr(vault, call)(*args)
            history.append((call, *args))
            if not solvent(vault):
                return f"broken after {len(history)} calls, last call {history[-1]}"
    return f"held for {runs} runs"

print("buggy:", campaign(True))
print("fixed:", campaign(False))
```

## ধাপে ধাপে বিশ্লেষণ

1. `setUp` প্রতিটি টেস্টকে একটি নতুন contract দেয়, তাই এক টেস্ট অন্যটিকে প্রভাবিত করতে পারে না।
2. `vm.prank` আর `vm.deal` হলো **cheatcode**। এগুলো শুধু টেস্ট environment-এ কাজ করে: একটি caller বদলায়, অন্যটি balance
   বসায়।
3. `bound` একটি random সংখ্যাকে কাজের সীমার ভেতরে নিয়ে আসে। বেশিরভাগ ইনপুট ফেলে দেওয়ার চেয়ে এটা ভালো।
4. পাইথন মডেলে `campaign` অনেকগুলো vault চালু করে এবং প্রতিটিতে 20টি random call করে।
5. প্রতিটি call-এর পরে সে `solvent` যাচাই করে। কেউ নিজের কাছেই credit সরালে buggy vault ভেঙে পড়ে: কোনোটি লেখার আগেই দুটো
   মান পড়া হয়েছিল, তাই শূন্য থেকে credit তৈরি হয়।
6. দুজন আলাদা মানুষ নিয়ে লেখা কোনো এক-call-এর unit test এটা ধরতে পারত না। ব্যর্থ হওয়া history থেকে আপনি হুবহু জানেন কীভাবে
   সমস্যাটি আবার ঘটানো যায়। bug ঠিক করার আগে সেটি একটি unit test-এ কপি করুন।

### Foundry-তে invariant

invariant ফাংশনের নাম `invariant_` দিয়ে শুরু হয়। সাধারণত আপনি Foundry-কে একটি **handler** দেন: একটি ছোট contract, যা
যুক্তিসঙ্গত সীমার ভেতরের ইনপুট দিয়ে আপনার contract কল করে এবং "ghost" ভেরিয়েবলে মোট হিসাব রাখে। `setUp`-এ
`targetContract` Foundry-কে handler-টি দেখিয়ে দেয়। December 2026-এ যাচাই করা Foundry reference অনুযায়ী ডিফল্ট হলো 500
call গভীরতার 256টি run, আর handler-এর ভেতরে revert হলে টেস্ট ব্যর্থ হয় না। শেষ কথাটির দিকে খেয়াল রাখুন: প্রায় সব call
revert করলে আপনার campaign কিছুই টেস্ট করছে না।

### প্রধান দুটি tool

| | Foundry | Hardhat 3 |
|---|---|---|
| টেস্ট লেখা হয় | Solidity-তে | Solidity, বা TypeScript/JavaScript-এ |
| নতুন প্রজেক্ট | `forge init my_project` | `npx hardhat --init` |
| টেস্ট চালানো | `forge test` (trace-এর জন্য `-vvv` যোগ করুন) | `npx hardhat test` |
| Fuzz ও invariant test | built in | Solidity test-এর জন্য built in |
| Local chain | `anvil` | built-in simulated network |
| Gas | `forge test --gas-report`, `forge snapshot` | gas statistics সাথেই আছে |

Hardhat 3-এর জন্য Node.js 22.13 বা তার পরের version লাগে। contract-এর নিয়মের জন্য Solidity test, আর আপনার frontend যে
দীর্ঘ পথ ব্যবহার করবে তার জন্য TypeScript test ব্যবহার করুন। অনেক টিম দুটো tool-ই ব্যবহার করে।

fork test-এ block pin করুন:
`forge test --fork-url $RPC_URL --fork-block-number 18000000`।

## আরেকটি উদাহরণ

একজন দোকান মালিক আপনাকে টেস্ট করতে বললেন যে শুধু owner-ই দাম বদলাতে পারে। একটি দুর্বল টেস্ট শুধু দেখে "কোনো একটা error
হয়েছে", আর সেটি ভুল কারণেও পাস করতে পারে। এই মডেলটি একই call-গুলোর উপর দুই ধরনের যাচাই চালায়।

```python
class NotOwner(Exception):
    pass


class BadPrice(Exception):
    pass


class Shop:
    def __init__(self, owner):
        self.owner, self.price = owner, 10

    def set_price(self, caller, price):
        if price <= 0:
            raise BadPrice()
        if caller != self.owner:
            raise NotOwner()
        self.price = price


def outcome(caller, price):
    shop = Shop("alice")
    try:
        shop.set_price(caller, price)
    except (NotOwner, BadPrice) as error:
        return type(error).__name__
    return "ok"


cases = [("alice", 25, "ok"), ("mallory", 25, "NotOwner"), ("mallory", 0, "NotOwner")]
for caller, price, expected in cases:
    got = outcome(caller, price)
    weak = (got == "ok") == (expected == "ok")   # only asks "did it fail?"
    print(caller, price, got, "weak", weak, "exact", got == expected)
```

এখানে নতুন যা আছে:

* কেসগুলো একটি টেবিল। আরেকজন caller বা আরেকটি মান যোগ করতে লাগে এক লাইন, আরেকটি ফাংশন নয়।
* প্রতিটি কেস নিজের `Shop` বানায়, যা `setUp`-এর কাজটা করে।
* তৃতীয় কেসটি টেস্টের উদ্দেশ্যের চেয়ে ভিন্ন কারণে ব্যর্থ হয়: owner যাচাইয়ের আগে দাম যাচাই চলে। দুর্বল টেস্ট পাস করে এটা
  লুকিয়ে ফেলে; নির্দিষ্ট টেস্ট সেটা জানিয়ে দেয়।
* টেস্টটি মীমাংসা করার মতো একটি প্রশ্ন খুঁজে পেয়েছে। এখানে আপনি owner যাচাইটি আগে সরাতেন, যাতে বাইরের কেউ আর কিছু জানতে না
  পারে।
* আউটপুট হলো `alice 25 ok weak True exact True`, তারপর `mallory 25 NotOwner weak True exact True`, তারপর
  `mallory 0 BadPrice weak True exact False`।

## সাধারণ ভুলগুলো

* **শুধু সফলতার টেস্ট।** access control না থাকলেও সব happy-path টেস্ট পাস করে।
* **খালি `expectRevert`।** call-টি অন্য কারণে revert করতে পারে। যে error আশা করছেন, তার সঠিক নাম দিন।
* **low-level call-এর ফলাফল উপেক্ষা করা।** `call` `false` ফেরত দেয় এবং টেস্ট থামায় না, তাই ফলাফল assert করুন।
* **contract-এর formula টেস্টে কপি করা।** দুটোতে একই ভুল থাকবে। বরং একটি property যাচাই করুন।
* **pin ছাড়া fork।** এটি হঠাৎ হঠাৎ ভাঙে এবং টিমকে লাল টেস্ট অগ্রাহ্য করতে শেখায়।
* **100% coverage-কে লক্ষ্য বানানো।** একটি `require` মুছে টেস্ট চালান। কিছুই ব্যর্থ না হলে একটি টেস্ট কম আছে।

## নিজে চেষ্টা করুন

উপরের পাইথন মডেলগুলো ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. `Shop` মডেলে owner যাচাইটি দাম যাচাইয়ের উপরে নিন এবং টেবিলটি আবার চালান। *Expected:* তিনটি লাইনই `exact True` দিয়ে শেষ
   হবে।
2. vault-এর জন্য `campaign(True, runs=50, depth=1)` আর `campaign(False, runs=50, depth=1)` কল করুন। *Expected:* দুটোই
   `held for 50 runs` ফেরত দেবে, কারণ খালি vault-এ একটি call দিয়ে credit তৈরি করা যায় না।
3. `half = lambda n: (n // 2, n - n // 2)`-এর জন্য একটি property check লিখুন: দুই অংশ যোগ করলে `n` হয় এবং তাদের পার্থক্য
   সর্বোচ্চ 1। 0 থেকে 999 পর্যন্ত প্রতিটি `n` দিয়ে চেষ্টা করে ব্যর্থতার সংখ্যা প্রিন্ট করুন। *Expected:* `0`।

যে টেস্ট কখনো ব্যর্থ হয়নি, সে এখনো তেমন কিছু প্রমাণ করেনি। একবার ইচ্ছে করে কোড ভেঙে টেস্টটিকে লাল হতে দেখুন।

## ছোট অ্যাসাইনমেন্ট

পাইথন vault-এ একটি `fee` যোগ করুন: `move` প্রেরকের কাছ থেকে 1 unit নিয়ে `vault.fees`-এ রাখে। কোড লেখার আগে নতুন invariant
ঠিক করুন (এখন `cash` কিসের সমান হতে হবে?)। তারপর একটি bug বসান, যেমন প্রেরকের কাছ থেকে fee বিয়োগ করতে ভুলে যাওয়া, আর
যাচাই করুন যে আপনার campaign সেটা ধরে। হাতে হিসাব করে যে সবচেয়ে ছোট ব্যর্থ ক্রমটি বানাতে পারেন তা লিখে রাখুন।

## সারসংক্ষেপ

* unit test উদাহরণ যাচাই করে, fuzz test নিয়ম যাচাই করে, invariant test call-ক্রম জুড়ে নিয়ম যাচাই করে, আর fork test আসল
  contract-এর সাথে integration যাচাই করে।
* কাকে ফিরিয়ে দিতে হবে আর কোন মানে ব্যর্থ হতে হবে, তা সঠিক error-সহ টেস্ট করুন।
* handler আর `bound` random call-গুলোকে কাজের রাখে। নিশ্চিত হতে revert গুনুন।
* প্রতিটি counterexample-কে স্থায়ী unit test বানান।
* coverage ফাঁক দেখায়। নিরাপত্তা দেখায় না।
