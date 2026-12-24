---
title: "Token standard: ERC-20, ERC-721 এবং ERC-1155"
objectives:
  - token-কে ওয়ালেটে রাখা coin হিসেবে নয়, বরং একটি contract-এর ভেতরের ledger হিসেবে ব্যাখ্যা করা।
  - নির্দিষ্ট প্রয়োজন অনুযায়ী ERC-20, ERC-721 আর ERC-1155-এর মধ্যে বেছে নেওয়া।
  - approve আর transferFrom ধাপে ধাপে অনুসরণ করা, এবং unlimited allowance-এর ঝুঁকিটা বলা।
  - floating point ছাড়া decimals ব্যবহার করে মানুষের পড়ার মতো পরিমাণ আর base unit-এর মধ্যে রূপান্তর করা।
  - নিজে ledger না লিখে audit করা OpenZeppelin কোডের উপর token বানানো।
quiz:
  - question: একটি ERC-20 token-এর আপনার balance কোথায় রাখা থাকে?
    options:
      - "আপনার ওয়ালেট অ্যাপে, seed phrase দিয়ে encrypted অবস্থায়"
      - "আপনার account-এর nonce-এ"
      - "token contract-এর storage-এ, address থেকে পরিমাণের একটি mapping-এ"
      - "প্রতিটি block-এ, প্রত্যেক holder-এর জন্য নতুন করে কপি হয়ে"
    explanation: ledger রাখে token contract। আপনার ওয়ালেটে থাকে সেই key, যা দিয়ে আপনি contract-কে আপনার balance সরাতে বলতে পারেন।
  - question: এটি কী প্রিন্ট করে?
    explanation: contract পূর্ণসংখ্যার base unit রাখে। decimals 6 হলে 2,500,000 base unit মানে 2টি পূর্ণ token আর 500,000টি দশলক্ষাংশ, যা মানুষ 2.5 হিসেবে পড়ে।
  - question: Rina একটি shop contract-কে 100 token-এর approval দিল। এরপর shop 30-এর জন্য transferFrom কল করল। একটি সাধারণ ERC-20-তে বাকি allowance কত?
    options:
      - "70"
      - "100, কারণ allowance কখনো বদলায় না"
      - "0, কারণ একটি approval একবারই কাজ করে"
      - "30"
    explanation: transferFrom allowance খরচ করে। OpenZeppelin একটি ব্যতিক্রম রাখে - uint256-এর সর্বোচ্চ মানকে unlimited ধরা হয় এবং তা কমানো হয় না।
  - question: একটি game-এ 500 ধরনের item আছে, আর player-রা প্রায়ই একসাথে দশ ধরনের item পাঠায়। কোন standard সবচেয়ে ভালো মানায়?
    options:
      - "500টি আলাদা ERC-20 contract, যাতে প্রতিটি ধরনের item-এর নিজস্ব total supply থাকে"
      - "ERC-1155, অনেক id-ওয়ালা একটি contract, প্রতি id-তে একটি balance, আর batch transfer"
      - "ERC-721, প্রত্যেক player-এর জন্য একটি করে contract deploy করে"
    explanation: ERC-1155 বানানোই হয়েছে একটি contract-এ অনেক ধরনের token রাখার জন্য, আর এতে batch operation আছে।
  - question: এটি কী প্রিন্ট করে?
    explanation: নতুন approval পুরোনো মানকে প্রতিস্থাপন করে, তাই মান হয় 20, আর 15 খরচের পরে 5। key-টি একটি ক্রমযুক্ত জোড়া, তাই Rina shop-কে approve করলে উল্টো দিকে shop কিছুই পায় না।
  - question: আপনার contract এমন একটি token-এর deposit নেয় যা প্রতিটি transfer-এ fee কাটে। একজন user 100 পাঠাল। কত credit করতে হবে তা contract কীভাবে ঠিক করবে?
    options:
      - "100 credit করবে, কারণ function call-এ ওই পরিমাণই আছে"
      - "transfer-এর আগে ও পরে নিজের balance পড়বে এবং পার্থক্যটুকু credit করবে"
      - "100 credit করবে আর user-কে পরে fee পাঠাতে বলবে"
      - "decimals() কল করে পরিমাণকে সেটা দিয়ে ভাগ করবে"
    explanation: চাওয়া পরিমাণ আর পাওয়া পরিমাণ আলাদা হতে পারে। আসলে কত এল, তা শুধু contract-এর balance-এর পরিবর্তনই বলে।
exercise:
  prompt: >
    `to_base_units` floating point ব্যবহার করে, তাই কিছু পরিমাণে একটি base unit হারিয়ে যায়। এটিকে নতুন করে লিখুন যাতে
    শুধু টেক্সটের উপর integer দিয়ে কাজ হয়। তখন দুটি লাইনই একটি 18-decimal token-এর base unit-এর সঠিক সংখ্যা প্রিন্ট করবে।
  hint: 'টেক্সটটিকে "." দিয়ে ভাগ করুন, ভগ্নাংশ অংশের ডানে শূন্য বসিয়ে `decimals` সংখ্যক digit করুন, দুই অংশ জোড়া দিন, তারপর int() কল করুন।'
---

## কেন এটা গুরুত্বপূর্ণ

একটি token হতে পারে loyalty point, ভোট, টিকিট, কিংবা chain-এর বাইরের কোনো কিছুর উপর দাবি। ওয়ালেট, explorer আর অন্য
contract এমন token নিয়েও কাজ করতে পারে যা তারা আগে কখনো দেখেনি, কারণ বেশিরভাগ token একটি সাধারণ **standard** মেনে চলে:
ফাংশন আর event-এর একটি সম্মত তালিকা। standard মানলে সবকিছু জোড়া লাগে। সামান্য ভাঙলেই token আটকে যায় বা চুরি হয়।

token-ই প্রথম জায়গা যেখানে আপনার কোড এমন কিছু ধরে রাখে যা অন্য মানুষের কাছে মূল্যবান। তাই এই লেসন নতুন syntax-এর চেয়ে
সতর্ক হিসাব রাখা নিয়ে বেশি।

## সহজ ব্যাখ্যা

token হলো **একটি contract-এর ভেতরের টেবিল**। কার কাছে কত আছে তা contract রাখে, আর সঠিক ব্যক্তি চাইলে সে টেবিলটি
বদলায়। আপনার ওয়ালেটে কোনো token থাকে না। থাকে একটি key, আর সেই key দিয়ে contract-এর কাছে পাঠানো রিকোয়েস্টে sign করা হয়।

তিনটি standard বেশিরভাগ প্রয়োজন মেটায়:

| Standard | কী মডেল করে | মূল যে প্রশ্নের উত্তর দেয় |
|---|---|---|
| ERC-20 | একই রকম unit, যেমন point | `balanceOf(address)`: কতগুলো? |
| ERC-721 | আলাদা আলাদা item, যেমন নম্বর দেওয়া সিট | `ownerOf(tokenId)`: এটির মালিক কে? |
| ERC-1155 | একটি contract-এ অনেক ধরন | `balanceOf(address, id)`: এই ধরনের কতগুলো? |

ERC-20 token-এর unit-গুলো **fungible**: যেকোনো unit অন্য যেকোনোটির জায়গা নিতে পারে। ERC-721 token **non-fungible**:
12 নম্বর সিট আর 13 নম্বর সিট এক জিনিস নয়। একটি ERC-721 token-এর মালিক হওয়া শুধু সেটুকুই প্রমাণ করে যা contract বলে।
এতে আপনি আপনাআপনি copyright বা অন্য কোনো আইনি অধিকার পান না।

### Allowance

কোনো contract নিজে থেকে আপনার token নিতে পারে না। contract যাতে payment নিতে পারে, সে জন্য ERC-20 দুই ধাপে কাজ করে:

```text
 Rina                       Token contract                    Shop contract
  |  approve(shop, 100)          |                                 |
  |----------------------------->| allowance[Rina][shop] = 100     |
  |  buy(item)                   |                                 |
  |--------------------------------------------------------------->|
  |                              |   transferFrom(Rina, shop, 30)  |
  |                              |<--------------------------------|
  |                              | allowance -= 30                 |
  |                              | balance[Rina] -= 30             |
  |                              | balance[shop] += 30             |
```

allowance খুব ক্ষমতাশালী। আপনি যদি unlimited পরিমাণ approve করেন আর shop contract-এ bug থাকে, তাহলে ওই ধরনের আপনার সব
token ঝুঁকিতে পড়ে, পরে যেগুলো পাবেন সেগুলোসহ। যতটুকু লাগে ততটুকুই চান, তার বেশি নয়।

### Decimals

Solidity-তে ব্যবহারযোগ্য দশমিক সংখ্যা নেই, তাই contract পূর্ণসংখ্যা রাখে, যাদের **base unit** বলে। `decimals()` ফাংশন
user interface-কে জানায় দশমিক বিন্দুটা কোথায় বসবে। অনেক token 18 ব্যবহার করে, তবে সবাই নয়: কিছু পরিচিত token ব্যবহার করে
6। মানটা contract থেকে পড়ুন। কখনো ধরে নেবেন না।

## বাস্তব জীবনের উপমা

একটি খাতাওয়ালা cloakroom-এর কথা ভাবুন। কোট কখনো ঘর ছেড়ে যায় না, কর্মচারী শুধু প্রতিটি টিকিটের পাশে লেখা নাম বদলান।
ERC-721 হলো এই খাতা: প্রতি কোটে একটি লাইন। ERC-20 হলো point-এর খাতা: প্রতি ব্যক্তির জন্য একটি লাইন, সাথে একটি সংখ্যা। আর
allowance হলো কাউন্টারে রাখা সই করা চিরকুট: "আমার ভাই আমার সর্বোচ্চ তিনটি কোট সরাতে পারবে"। চিরকুটটি খরচ হয়ে যাওয়া বা
বাতিল করা পর্যন্ত বৈধ থাকে, আপনি ভুলে গেলেও।

## কোড উদাহরণ

এটি OpenZeppelin Contracts 5.x-এর উপর বানানো একটি আসল token। এই sandbox-এ এটি রান করা যায় না; Foundry বা Hardhat দিয়ে
compile করুন।

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract ClassPoints is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000 ether; // "ether" here only means 10**18

    error CapExceeded(uint256 wouldBe, uint256 cap);

    constructor(address owner_) ERC20("Class Points", "CPT") Ownable(owner_) {}

    function mint(address to, uint256 amount) external onlyOwner {
        uint256 next = totalSupply() + amount;
        if (next > MAX_SUPPLY) revert CapExceeded(next, MAX_SUPPLY);
        _mint(to, amount);
    }
}
```

এবার একই ledger একটি ছোট পাইথন মডেল হিসেবে, যা আপনি নিরাপদে রান করতে এবং ভাঙতে পারেন।

```python
class Revert(Exception):
    pass

MAX = 2**256 - 1

class Token:
    def __init__(self):
        self.balance, self.allowance, self.supply = {}, {}, 0

    def mint(self, to, amount):
        self.supply += amount
        self.balance[to] = self.balance.get(to, 0) + amount

    def _move(self, sender, to, amount):
        have = self.balance.get(sender, 0)
        if have < amount:
            raise Revert(f"insufficient balance: have {have}, need {amount}")
        self.balance[sender] = have - amount
        self.balance[to] = self.balance.get(to, 0) + amount

    def transfer(self, caller, to, amount):
        self._move(caller, to, amount)

    def approve(self, caller, spender, amount):
        self.allowance[(caller, spender)] = amount          # replaces the old value

    def transfer_from(self, caller, owner, to, amount):
        allowed = self.allowance.get((owner, caller), 0)
        if allowed < amount:
            raise Revert(f"insufficient allowance: have {allowed}, need {amount}")
        self._move(owner, to, amount)
        if allowed != MAX:
            self.allowance[(owner, caller)] = allowed - amount

token = Token()
token.mint("rina", 100)
token.approve("rina", "shop", 40)
token.transfer_from("shop", "rina", "shop", 30)
print(token.balance, "left to spend:", token.allowance[("rina", "shop")])
try:
    token.transfer_from("shop", "rina", "shop", 30)
except Revert as error:
    print("reverted:", error)
print("supply still matches:", sum(token.balance.values()) == token.supply)
```

## ধাপে ধাপে বিশ্লেষণ

1. `ClassPoints` পুরো ledger-টা পায় `ERC20` থেকে inherit করে। আমরা শুধু আমাদের নিজস্ব নিয়মটুকু লিখেছি: সর্বোচ্চ সীমাসহ mint।
2. `Ownable(owner_)` ঠিক করে কে mint করতে পারবে। OpenZeppelin 5.x-এ প্রথম owner আপনাকে স্পষ্টভাবে দিতে হয়।
3. পাইথন মডেলে `caller` হলো `msg.sender`-এর ভূমিকায়। আসল ফাংশন এটা কখনো parameter হিসেবে নেয় না, কারণ EVM নিজেই এটা
   দেয় এবং কেউ তা জাল করতে পারে না।
4. `transfer` caller-এর নিজের balance সরায়। `transfer_from` অন্য কারও balance সরায়, তাই আগে allowance যাচাই করে।
5. দ্বিতীয় call-টি ব্যর্থ হয়: allowance বাকি আছে 10 unit, অথচ লাগবে 30। Solidity-তে revert ওই call-এর করা সব পরিবর্তন
   ফিরিয়ে নেয়।
6. শেষ লাইনটি একটি **invariant** যাচাই করে, অর্থাৎ এমন নিয়ম যা সব সময় সত্য থাকতে হবে: সব balance যোগ করলে supply-এর সমান
   হয়। পরের লেসনে এই ধারণাটিই automatic test হয়ে উঠবে।

### যেসব token ঠিকমতো আচরণ করে না

কিছু পুরোনো ERC-20 token `transfer` থেকে কোনো মান ফেরত দেয় না। কিছু token fee কাটে, ফলে প্রাপক আপনার পাঠানোর চেয়ে কম
পায়। আপনার contract যদি এমন token নেয় যা আপনার নিয়ন্ত্রণে নেই, তাহলে OpenZeppelin-এর `SafeERC20` ব্যবহার করুন
(`safeTransfer`, `safeTransferFrom`, `forceApprove`), আর যেখানে পাওয়া পরিমাণটা গুরুত্বপূর্ণ, সেখানে আগে ও পরের balance
মেপে দেখুন। সবচেয়ে নিরাপদ পথ হলো যাচাই করা token-এর একটি ছোট তালিকা।

## আরেকটি উদাহরণ

একটি লাইব্রেরি পড়ার ঘরের নম্বর দেওয়া সিট দেয় ERC-721 ধাঁচের token হিসেবে। একজন সদস্য চান তাঁর বন্ধু তাঁর হয়ে **একটি**
সিট সরাতে পারুক, সবগুলো নয়। এই মডেলটি প্রতি id-র মালিকানা আর একটি মাত্র token-এর approval দেখায়।

```python
owner_of = {}      # token id -> owner
approved = {}      # token id -> the one address that may move it


def mint(to, token_id):
    if token_id in owner_of:
        raise ValueError(f"token {token_id} already exists")
    owner_of[token_id] = to


def approve(caller, spender, token_id):
    if owner_of.get(token_id) != caller:
        raise ValueError("only the owner may approve")
    approved[token_id] = spender


def transfer_from(caller, sender, to, token_id):
    if owner_of.get(token_id) != sender:
        raise ValueError(f"{sender} does not own token {token_id}")
    if caller != sender and approved.get(token_id) != caller:
        raise ValueError(f"{caller} is not allowed")
    approved.pop(token_id, None)      # an approval never follows the token
    owner_of[token_id] = to


mint("rina", 7)
mint("rina", 8)
approve("rina", "omar", 7)
transfer_from("omar", "rina", "sadia", 7)
for call in [("omar", "rina", "omar", 8), ("omar", "sadia", "omar", 7)]:
    try:
        transfer_from(*call)
    except ValueError as error:
        print("reverted:", error)
print(owner_of)
```

এখানে নতুন যা আছে:

* কোনো পরিমাণ নেই। প্রশ্নটা হলো "id 7-এর মালিক কে?", তাই টেবিলটি প্রতিটি id-কে একজন মালিকের সাথে জোড়ে।
* approval-টি একটি নির্দিষ্ট token id-র। Omar 7 নম্বর সিট সরাতে পারে, কিন্তু ওই একই approval 8 নম্বর সিট নিয়ে কিছুই বলে না।
* transfer হলে approval মুছে যায়। Sadia 7 নম্বর সিট পাওয়ার পর Omar পুরোনো অনুমতি দিয়ে সেটা ফিরিয়ে নিতে পারে না।
* আগে থেকে আছে এমন id mint করতে গেলে বাতিল হয়, কারণ প্রতিটি id-র কেবল একজন মালিক থাকতে পারে।
* আউটপুট হলো `reverted: omar is not allowed`, তারপর আবার `reverted: omar is not allowed`, তারপর `{7: 'sadia', 8: 'rina'}`।

## সাধারণ ভুলগুলো

* **ledger নিজে লেখা।** audit করা একটি library-র নির্দিষ্ট (pinned) release ব্যবহার করুন এবং শুধু নিজের নিয়মগুলো লিখুন।
* **18 decimals ধরে নেওয়া।** 6-decimal token-এর পরিমাণ তখন এক লাখ কোটি গুণ বেশি হয়ে যায়।
* **ডিফল্টভাবে unlimited approval চাওয়া।** সুবিধাজনক বটে, কিন্তু এতে একটি bug user-এর সবকিছু হারানোর কারণ হয়ে যায়।
* **না ভেবে একটি non-zero allowance-কে অন্য মানে বদলানো।** দ্রুত কাজ করা একজন spender আগে পুরোনো allowance, তারপর নতুনটাও
  খরচ করে ফেলতে পারে। আগে শূন্য করুন, অথবা প্রতিটি payment-এর জন্য ঠিক ততটুকুর approval ব্যবহার করুন।
* **কোনো contract-কে `_mint` দিয়ে ERC-721 mint করা।** `_safeMint` যাচাই করে যে গ্রহণকারী contract-এ `onERC721Received`
  আছে কি না। এটি একটি external call-ও, তাই আগে নিজের state হালনাগাদ করুন।
* **token contract-এর নিজের address-এ token পাঠানো।** বেশিরভাগ contract-এ তা ফেরত দেওয়ার কোনো উপায় থাকে না।

## নিজে চেষ্টা করুন

উপরের পাইথন মডেলগুলো ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. একটি token-এর decimals 6। float ছাড়া, `//`, `%` আর `zfill` ব্যবহার করে `12_345_678` base unit-কে মানুষের পড়ার মতো
   পরিমাণে প্রিন্ট করুন। *Expected:* `12.345678`।
2. `Token` মডেল দিয়ে `rina`-কে 50 mint করুন, `shop`-কে 20 approve করুন, তারপর `shop`-কে 5 approve করুন। allowance প্রিন্ট
   করুন। *Expected:* `5`, কারণ `approve` পুরোনো মানের সাথে যোগ করে না, মানটি প্রতিস্থাপন করে।
3. `Token` মডেল দিয়ে `rina`-কে 10 mint করুন, `shop`-কে `MAX` approve করুন, আর 4-এর জন্য একবার `transfer_from` কল করুন।
   `rina`-র balance এবং allowance এখনো `MAX` কি না তা প্রিন্ট করুন। *Expected:* `6 True`।

প্রতিটি call-এর জন্য মুখে বলুন caller কে এবং কার balance বদলাচ্ছে। token-এর বেশিরভাগ bug এই দুটো গুলিয়ে ফেলা থেকে আসে।

## ছোট অ্যাসাইনমেন্ট

পাইথন মডেলটিতে `burn(caller, amount)` যোগ করুন, যা caller-এর কাছ থেকে এবং supply থেকে unit সরিয়ে দেয়। তারপর
`batch_transfer(caller, items)` যোগ করুন, যেখানে হয় সব transfer হবে, নয়তো একটিও হবে না। তৃতীয় item ব্যর্থ হওয়ার কেসটি
টেস্ট করুন এবং নিশ্চিত হোন যে প্রথম দুটি ফিরিয়ে নেওয়া হয়েছে। শেষে একটি অনুচ্ছেদ লিখুন: লাইব্রেরির সদস্য কার্ডের জন্য আপনি
ERC-20, ERC-721, নাকি সাধারণ একটি ডেটাবেস ব্যবহার করবেন, এবং কেন?

## সারসংক্ষেপ

* token হলো একটি contract-এর ভেতরের ledger; ওয়ালেটে থাকে key, token নয়।
* ERC-20 একই রকম unit-এর জন্য, ERC-721 আলাদা আলাদা item-এর জন্য, ERC-1155 একটি contract-এ অনেক ধরনের জন্য।
* `approve` আর `transferFrom` মিলে একটি contract-কে payment সংগ্রহ করতে দেয়। allowance ছোট রাখুন।
* পরিমাণ হলো base unit-এ পূর্ণসংখ্যা। `decimals()` পড়ুন এবং কখনো floating point ব্যবহার করবেন না।
* audit করা কোড inherit করুন, আর অচেনা token-কে অবিশ্বস্ত ইনপুট হিসেবে দেখুন।
