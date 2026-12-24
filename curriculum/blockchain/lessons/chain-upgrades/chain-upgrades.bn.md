---
title: "Deployment আর upgrade: proxy, storage ও নিয়ন্ত্রণ"
objectives:
  - script, নিরাপদ key আর source verification দিয়ে পুনরাবৃত্তিযোগ্য deployment প্রস্তুত করা।
  - logic বদলানোর সময় state ধরে রাখতে proxy কীভাবে delegatecall ব্যবহার করে তা ব্যাখ্যা করা।
  - storage layout বদলালে ডেটা কীভাবে নষ্ট হয় তা অনুমান করা।
  - constructor-এর জায়গায় সুরক্ষিত initializer ব্যবহার করা।
  - upgrade কে নিয়ন্ত্রণ করে, এবং multisig ও timelock কীভাবে সেই ঝুঁকি কমায় তা বলা।
quiz:
  - question: proxy থাকলে user-দের balance কোথায় রাখা থাকে?
    options:
      - "proxy-র storage-এ, যদিও কোড আসে implementation থেকে"
      - "implementation-এর storage-এ, কারণ যে কোড সেগুলো বদলায় তা ওখানে"
      - "দুই contract-এ অর্ধেক করে"
      - "যে transaction proxy deploy করেছিল তাতে"
    explanation: delegatecall caller-এর storage-এ implementation-এর কোড চালায়। কোড বদলালেও state থেকে যায়।
  - question: version 2 শুরুতে একটি ভেরিয়েবল যোগ করে। এই মডেলটি কী প্রিন্ট করে?
    explanation: নাম সরেছে, কিন্তু রাখা মান সরেনি। এখন প্রতিটি ভেরিয়েবল পাশেরটির পুরোনো মান পড়ে।
  - question: upgradeable contract-এর user-দের timelock কেন সাহায্য করে?
    options:
      - "এটি প্রতিটি transaction সস্তা করে"
      - "এটি নতুন version-এ bug আটকায়, কারণ অপেক্ষার সময় compiler storage layout যাচাই করে"
      - "upgrade শেষ না হওয়া পর্যন্ত এটি নতুন কোড লুকিয়ে রাখে"
      - "upgrade প্রস্তাব আর চালানোর মধ্যে এটি একটি প্রকাশ্য বিলম্ব রাখে, যাতে মানুষ যাচাই করতে বা সরে যেতে পারে"
    explanation: বিলম্বটি প্রতিক্রিয়া জানানোর সময় দেয়। নতুন কোড ভালো কি না সে বিচার এটি করে না।
  - question: আপনার UUPS implementation UUPSUpgradeable inherit করে। কোন ফাংশনটি আপনাকে সুরক্ষিত করতে হবে?
    options:
      - "receive"
      - "_authorizeUpgrade, যেমন onlyOwner দিয়ে"
      - "proxiableUUID, সেটি মুছে দিয়ে"
    explanation: implementation কে বদলাতে পারবে তা ঠিক করে _authorizeUpgrade। যাচাই না থাকলে যে কেউ logic বদলে দিতে পারত।
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু শেষে যোগ করলে প্রতিটি পুরোনো নাম তার পুরোনো জায়গায় থাকে। ক্রম বদলানো আর সরিয়ে ফেলা দুটোই layout ভাঙে।
  - question: একটি deployment script এক transaction-এ proxy বানায় আর দ্বিতীয় transaction-এ initialize কল করে। ঝুঁকিটা কী?
    options:
      - "দুই transaction-এর মাঝখানে অন্য কেউ initialize কল করে owner হয়ে যেতে পারে"
      - "দ্বিতীয় transaction বিনা খরচের, তাই হারিয়ে যেতে পারে"
      - "proxy বানানোর একদিন না পেরোলে তাকে কল করা যায় না"
    explanation: pending transaction দেখা যায়, আর proxy তৈরি হয়ে গেলেই প্রকাশ্য। proxy বানানোর সময়ই initialize call-টি data হিসেবে দিয়ে দিন।
exercise:
  prompt: >
    এই contract-এর version 2 layout-এর শুরুতে `paused` ঢুকিয়েছে, তাই `owner` ভুল slot পড়ে। শুধু `V2` বদলান, যাতে পুরোনো মানগুলো
    ঠিক থাকে আর নতুন ভেরিয়েবলটি সবার শেষে আসে।
  hint: "version 1-এর নামগুলো একই জায়গায় রাখুন আর নতুনটি শেষে যোগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি contract address-এর কোড সাধারণত একই থাকে। এটি user-দের কাছে একটি প্রতিশ্রুতি: নিয়ম বদলাবে না। এটি আবার একটি সমস্যাও,
কারণ প্রতিটি টিমই bug খুঁজে পায়। **upgrade pattern** আপনাকে logic বদলানোর পথ দেয়, কিন্তু প্রতিশ্রুতিটি দুর্বল করে। যে
contract upgrade করতে পারে, সে প্রতিটি নিয়ম বদলাতে পারে, টাকার মালিক কে সেটাসহ।

তাই এই বিষয়ের দুটি অংশ: কারিগরি অংশ (ডেটা নষ্ট করবেন না) আর মানবিক অংশ (এই ক্ষমতা কার হাতে?)।

## সহজ ব্যাখ্যা

**proxy** হলো একটি ছোট contract, যা ডেটা ধরে রাখে এবং যার address user-রা চেনে। সে প্রতিটি call একটি **implementation**-এ
পাঠিয়ে দেয়, অর্থাৎ যে contract-এ কোড থাকে। proxy `delegatecall` ব্যবহার করে, যার মানে: *তোমার কোড চালাও, কিন্তু আমার
storage-এর উপর*।

```text
  user ---- call ----> +-----------------+  delegatecall   +---------------------+
                       | Proxy           |---------------->| Implementation v1   |
                       | storage:        |                 | শুধু কোড             |
                       |  slot 0: owner  |                 +---------------------+
                       |  slot 1: fee    |  upgrade-এর পরে  +---------------------+
                       |  implementation |---------------->| Implementation v2   |
                       +-----------------+                 +---------------------+
```

compiler নাম জমা রাখে না। সে শুধু অবস্থান জানে: `owner` হলো slot 0, `fee` হলো slot 1। version 2 ক্রম বদলালে নতুন কোড ভুল
নামে পুরোনো মান পড়ে। তাই layout-এর নিয়ম কড়া: ক্রম বদলাবেন না, type বদলাবেন না, কিছু সরাবেন না, আর নতুন ভেরিয়েবল কেবল শেষে
যোগ করুন।

### এখানে constructor কাজ করে না

constructor একবারই চলে, implementation deploy করার সময়, আর সে লেখে **implementation-এর** storage-এ। proxy সেই মান কখনো দেখে
না। upgradeable contract একটি সাধারণ ফাংশন ব্যবহার করে, সাধারণত যার নাম `initialize`, যা কেবল একবার চলতে পারে। proxy যে
transaction-এ তৈরি হয় সেই একই transaction-এ এটি কল করুন। নইলে কোনো অপরিচিত ব্যক্তি আগে কল করে owner হয়ে যেতে পারে।

### প্রচলিত দুই ধরনের proxy

| | Transparent proxy | UUPS proxy |
|---|---|---|
| upgrade কোড থাকে | proxy-তে | implementation-এ |
| কে upgrade করতে পারে | একটি `ProxyAdmin` contract-এর owner | `_authorizeUpgrade` যাকে অনুমতি দেয় |
| Deployment | বেশি ব্যয়বহুল | সস্তা; OpenZeppelin-এর বর্তমান সুপারিশ |
| বিশেষ বিপদ | admin-এর নিয়ন্ত্রণ হারানো | কার্যকর upgrade কোড ছাড়া নতুন version, বা `_authorizeUpgrade`-এ কোনো যাচাই না থাকা |

## বাস্তব জীবনের উপমা

proxy হলো একটি স্থায়ী ঠিকানার দোকানের কাউন্টার আর তালা দেওয়া ফাইল ক্যাবিনেট। implementation হলো কর্মচারী। কাল আপনি কর্মচারী
বদলাতে পারেন, ক্যাবিনেট থেকেই যায়। কিন্তু নতুন কর্মচারীকে একই ড্রয়ার নম্বরগুলো জানতে হবে। সে যদি ভাবে 1 নম্বর ড্রয়ারে
"দাম" আছে, অথচ সেখানে আছে "মালিক", তাহলে পূর্ণ আত্মবিশ্বাসে উল্টোপাল্টা পড়বে। আর কর্মচারী বদলানোর অধিকার যার হাতে, দোকান
তারই নিয়ন্ত্রণে।

## কোড উদাহরণ

এই মডেলটি proxy, initializer আর একটি storage collision দেখায়।

```python
class Revert(Exception):
    pass

class LogicV1:
    layout = ["owner", "fee"]

    def initialize(self, s, sender, owner):
        if s.get("initialized"):
            raise Revert("already initialized")
        s["initialized"] = True
        self.write(s, "owner", owner)
        self.write(s, "fee", 25)

    def write(self, s, name, value):
        s[self.layout.index(name)] = value

    def read(self, s, name):
        return s.get(self.layout.index(name), 0)

class LogicV2Bad(LogicV1):
    layout = ["paused", "owner", "fee"]      # inserted at the front

class LogicV2Good(LogicV1):
    layout = ["owner", "fee", "paused"]      # added at the end

class Proxy:
    def __init__(self, logic, owner):
        self.storage, self.logic = {}, logic
        self.logic.initialize(self.storage, "deployer", owner)   # same step as creation

    def read(self, name):
        return self.logic.read(self.storage, name)               # "delegatecall": proxy storage

for new_logic in (LogicV2Bad(), LogicV2Good()):
    proxy = Proxy(LogicV1(), "rina")
    proxy.logic = new_logic
    print(type(new_logic).__name__, {n: proxy.read(n) for n in ["owner", "fee", "paused"]})
    try:
        proxy.logic.initialize(proxy.storage, "mallory", "mallory")
    except Revert as error:
        print("  second initialize:", error)
```

OpenZeppelin 5.x-সহ Solidity-তে মূল অংশগুলো দেখতে এমন:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Initializable} from "@openzeppelin/contracts/proxy/utils/Initializable.sol";
import {UUPSUpgradeable} from "@openzeppelin/contracts/proxy/utils/UUPSUpgradeable.sol";
import {OwnableUpgradeable} from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract FeeBox is Initializable, OwnableUpgradeable, UUPSUpgradeable {
    uint256 public fee;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();                 // nobody can initialize the bare implementation
    }

    function initialize(address owner_) external initializer {
        __Ownable_init(owner_);
        fee = 25;                               // not in the field declaration
    }

    function _authorizeUpgrade(address) internal override onlyOwner {}
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `Proxy` তার storage বানিয়েই `initialize` কল করে, তাই কোনো অপরিচিত ব্যক্তি আগে সেখানে পৌঁছাতে পারে না।
2. `LogicV2Bad`-এ `paused` slot 0 পড়ে আর দেখায় `rina`। `owner` পড়ে slot 1 আর দেখায় `25`। কিছুই crash করেনি, আর এই কারণেই
   bug-টি বিপজ্জনক।
3. `LogicV2Good`-এ পুরোনো মানগুলো ঠিক থাকে আর `paused` শুরু হয় 0 থেকে।
4. দুই version-এই দ্বিতীয় `initialize` ব্যর্থ হয়, কারণ flag-টি proxy-তে সেভ করা।
5. Solidity-তে constructor-এ থাকে শুধু `_disableInitializers()`, যা implementation-কেই lock করে। 25 মানটি `initialize`-এ বসানো
   হয়, কারণ field declaration-এ দেওয়া মান constructor-এর অংশ।

### সতর্ক একটি deployment

1. compiler আর library-র version pin করুন। OpenZeppelin 5.x-এর ফাইলগুলো `pragma solidity ^0.8.20` ব্যবহার করে, তাই 0.8.20
   থেকে শুরু করে 0.8 compiler গ্রহণ করে, কিন্তু December 2026-এ release হওয়া Solidity 0.9.0 গ্রহণ করে না।
2. একটি deployment script লিখুন, আর script-টি নিজেই local chain-এ টেস্ট করুন।
3. আগে simulate করুন। Foundry-তে `forge script script/Deploy.s.sol` শুধু simulate করে।
   `--rpc-url $RPC_URL --broadcast --account deployer` যোগ করলে একটি encrypted keystore দিয়ে sign করা transaction পাঠায়।
4. একটি testnet-এ deploy করুন। Ethereum-এর documentation application-এর জন্য Sepolia সুপারিশ করে। সেখানে source code verify
   করুন।
5. প্রতিটি setting আবার পড়ে দেখুন: owner, fee, যুক্ত address। address আর commit লিখে রাখুন।
6. ownership deployer account থেকে সরিয়ে নিন।

Hardhat বা Foundry-র জন্য OpenZeppelin-এর Upgrades plugin ব্যবহার করুন। এগুলো storage layout তুলনা করে এবং অনিরাপদ upgrade
আটকায়।

### ক্ষমতা কার হাতে?

* **multisig** হলো এমন contract, যার কয়েকটি approval লাগে, যেমন 5 জনের মধ্যে 3 জন। একটি চুরি যাওয়া laptop যথেষ্ট নয়।
* **timelock** অনুমোদিত কাজকে চালানোর আগে একটি প্রকাশ্য সময় অপেক্ষা করায়।
* **pause** জরুরি অবস্থায় ঝুঁকিপূর্ণ কাজ থামায়। কে এটা ব্যবহার করতে পারে তা জানান, আর user-দের জন্য বেরিয়ে আসার নিরাপদ পথ রাখুন।
* **কোনো upgrade-ই না রাখা** একটি আসল বিকল্প। এটি সহজ, আর user-রা যাচাই করতে পারে। মূল্য হলো, bug হলে নতুন contract আর
  migration লাগে।

আপনি কোনটি বেছেছেন তা user-দের জানান। একজন মানুষ যদি আজ রাতেই কোড বদলে দিতে পারে, তাহলে "আমাদের contract decentralised"
কথাটি মিথ্যা।

## আরেকটি উদাহরণ

একটি টিম চায় কোনো একজন ব্যক্তি যেন তাদের contract upgrade করতে না পারে। এই মডেলে 3 জন signer-এর মধ্যে 2 জনের approval লাগে,
তারপর পরিবর্তনটি চলার আগে 48 ঘণ্টার একটি প্রকাশ্য অপেক্ষা।

```python
SIGNERS = {"ana", "bob", "cara"}
DELAY = 48                                   # hours


class Upgrades:
    def __init__(self):
        self.version, self.approvals, self.ready_at = "v1", {}, {}

    def approve(self, who, version, now):
        if who not in SIGNERS:
            return "not a signer"
        voters = self.approvals.setdefault(version, set())
        voters.add(who)
        if len(voters) >= 2 and version not in self.ready_at:
            self.ready_at[version] = now + DELAY
        return f"{len(voters)} of 2"

    def execute(self, version, now):
        if version not in self.ready_at:
            return "not approved"
        if now < self.ready_at[version]:
            return f"wait {self.ready_at[version] - now} hours"
        self.version = version
        del self.ready_at[version], self.approvals[version]
        return "upgraded"


box = Upgrades()
print(box.approve("ana", "v2", now=0))
print(box.approve("ana", "v2", now=1))
print(box.approve("mallory", "v2", now=2))
print(box.approve("bob", "v2", now=5))
print(box.execute("v2", now=40))
print(box.execute("v2", now=53), box.version)
print(box.execute("v2", now=54))
```

এখানে নতুন যা আছে:

* approval-গুলো একটি **set**, তাই একজন signer দুবার ক্লিক করলেও একবারই গোনা হয়।
* ঘড়ি চালু হয় দ্বিতীয় approval এলে, প্রথম প্রস্তাবে নয়। সেটা ঘণ্টা 5, তাই পরিবর্তনটি তৈরি হয় ঘণ্টা 53-এ।
* approval আর execution আলাদা ধাপ। মাঝের ফাঁকে user-রা নতুন কোড পড়তে পারে।
* ব্যবহৃত approval মুছে ফেলা হয়, তাই একই সিদ্ধান্ত দ্বিতীয়বার চালানো যায় না।
* আউটপুট হলো `1 of 2`, `1 of 2`, `not a signer`, `2 of 2`, `wait 13 hours`, `upgraded v2` আর `not approved`, প্রতি লাইনে একটি।

## সাধারণ ভুলগুলো

* **constructor বা field declaration-এ মান বসানো।** proxy সেগুলো দেখে না। constant-এ সমস্যা নেই।
* **`initialize` খোলা রাখা**, proxy-তে বা implementation-এ।
* **base contract-এ ভেরিয়েবল যোগ করা।** এতে child contract-এর প্রতিটি ভেরিয়েবল সরে যায়। namespaced storage (ERC-7201) বা
  storage gap ব্যবহার করুন।
* **শুধু নতুন version-টি আলাদা করে টেস্ট করা।** upgrade টেস্ট করুন: v1 deploy করুন, ডেটা লিখুন, upgrade করুন, তারপর ডেটা পড়ুন।
* **upgrade key রোজকার laptop-এ রাখা,** অথবা এমন `.env` ফাইলে paste করা যা শেষে Git-এ চলে যায়।
* **admin লুকানো।** upgrade ক্ষমতার কথা README-তে লিখুন।

## নিজে চেষ্টা করুন

উপরের মডেলগুলো ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. একটি নতুন `Upgrades()` box বানান, `now=10`-এ `bob` আর `cara`-কে `"v3"` approve করতে দিন, তারপর `execute("v3", now=57)` কল
   করুন। *Expected:* `wait 1 hours`।
2. `safe_layout(old, new)` লিখুন, যা কেবল `new[:len(old)] == old` হলে `True` ফেরত দেয়। `LogicV1`-এর বিপরীতে `LogicV2Bad` আর
   `LogicV2Good`-এর layout দিয়ে টেস্ট করুন। *Expected:* `False`, তারপর `True`।
3. যে proxy কখনো initialize হয়নি তার storage খালি। `s = {}` দিয়ে শুরু করুন, `"mallory"`-কে sender আর owner করে একটি
   `LogicV1()`-এর `initialize` কল করুন, তারপর `owner` পড়ুন। *Expected:* `mallory`, আর এ কারণেই proxy তৈরি আর `initialize` এক
   ধাপে থাকা উচিত।

কোনো upgrade পড়ার সময় দুটি তালিকা দেখুন: ভেরিয়েবলগুলো ক্রমানুসারে, আর যারা বাটন চাপতে পারে সেই মানুষেরা।

## ছোট অ্যাসাইনমেন্ট

মডেলটিতে একটি আসল পরিবর্তন যোগ করুন: version 2 fee রাখে basis point-এ, তাই পুরোনো মান 25-কে 2500 হতে হবে। এমন একটি `migrate`
ফাংশন লিখুন যা কেবল একবার, এবং কেবল owner চালাতে পারে। তারপর লিখে উত্তর দিন: upgrade আর migration-এর মাঝখানে কোনো user contract
কল করলে কী হয়, আর দুটোই কীভাবে একটি transaction-এ ঘটানো যায়?

## সারসংক্ষেপ

* proxy address আর ডেটা ধরে রাখে; কোড দেয় implementation।
* storage খোঁজা হয় অবস্থান দিয়ে। শুধু শেষে যোগ করুন, কখনো ক্রম বা type বদলাবেন না।
* একবার চলে এমন `initialize` ব্যবহার করুন, আর implementation lock করুন।
* প্রতিটি deployment script করুন, simulate করুন, টেস্ট করুন, verify করুন আর লিখে রাখুন।
* upgrade key আপনার security-র অংশ। multisig আর timelock ব্যবহার করুন, আর এ বিষয়ে user-দের সত্য বলুন।
