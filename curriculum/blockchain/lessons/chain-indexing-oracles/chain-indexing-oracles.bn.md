---
title: "Event, indexing আর oracle"
objectives:
  - event-কে searchable off-chain ডেটাবেসের উৎস হিসেবে ব্যবহার করা।
  - chain reorganisation ধরা এবং বাদ পড়া block-গুলো undo করা।
  - contract কেন ওয়েব পেজ আনতে পারে না, আর oracle তার বদলে কী করে তা ব্যাখ্যা করা।
  - oracle-এর উত্তর ব্যবহার করার আগে তার চিহ্ন, বয়স, decimals আর বিশ্বাসযোগ্যতা যাচাই করা।
quiz:
  - question: একটি contract একটি event emit করল। অন্য কোনো contract কি পরে সেই event পড়তে পারবে?
    options:
      - "হ্যাঁ, emit keyword দিয়ে"
      - "হ্যাঁ, তবে শুধু একই block-এ, কারণ পরের block এলে node পুরোনো log মুছে ফেলে"
      - "না। log হলো chain-এর বাইরের software-এর জন্য, তাই যে contract-এর ডেটাটি দরকার তাকে সেটা storage-এ রাখতে হবে"
      - "না, কারণ event encrypted থাকে"
    explanation: contract log পড়তে পারে না। event storage-এর চেয়ে সস্তা, কারণ এগুলো কেবল off-chain পাঠকদের জন্য।
  - question: indexer নতুন block-এর parent hash-কে তার সেভ করা শেষ block-এর সাথে তুলনা করে। এটি কী প্রিন্ট করে?
    explanation: c3 আর b2 block নতুন block-এর ancestor নয়, তাই নতুনটি প্রয়োগ করার আগে দুটোই undo করতে হবে।
  - question: lending contract-এর জন্য একটি মাত্র trading pool-এর বর্তমান দাম খারাপ oracle কেন?
    options:
      - "একটি বড় trade সেটিকে কিছুক্ষণের জন্য সরিয়ে দিতে পারে, আর lending contract ভুল দামটিই বিশ্বাস করবে"
      - "pool কোনো সংখ্যা রাখে না"
      - "এটি পড়তে একটি পূর্ণ block-এর চেয়েও বেশি gas লাগে, তাই lending contract-এর সব সময় gas ফুরিয়ে যাবে"
    explanation: attacker একটি transaction-এর মধ্যেই দাম সরিয়ে, ব্যবহার করে, আবার ফিরিয়ে দিতে পারে। flash loan থাকায় মূলধন জোগাড় সহজ।
  - question: একটি price feed একটি ধনাত্মক সংখ্যা ফেরত দিল, যা শেষ হালনাগাদ হয়েছে নয় ঘণ্টা আগে। feed-টি সাধারণত প্রতি ঘণ্টায় হালনাগাদ হয়। আপনার contract-এর কী করা উচিত?
    options:
      - "ব্যবহার করা, কারণ সংখ্যাটি ধনাত্মক"
      - "নিরাপদ থাকতে দ্বিগুণ করা"
      - "একটি event emit করে ওই দামেই এগিয়ে যাওয়া"
      - "এর ভিত্তিতে কাজ করতে অস্বীকার করা, অথবা পরিকল্পিত safe mode-এ যাওয়া"
    explanation: পুরোনো দাম অনেক ভুল হতে পারে। ভুল ডেটার ভিত্তিতে কাজ করার চেয়ে কাজটি থামিয়ে দেওয়া সাধারণত নিরাপদ।
  - question: তিনজন reporter উত্তর দিল, আর তাদের একজন বেশ ভুল। এটি কী প্রিন্ট করে?
    explanation: sort করা লিস্ট হলো 99, 101, 5000, তাই median 101। গড় হলো 5200-কে 3 দিয়ে ভাগ, যাকে একটি ভুল রিপোর্ট সত্য থেকে অনেক দূরে ঠেলে দিয়েছে।
  - question: একটি indexer event-গুলো ডেটাবেসে রাখে। একটি block-এর event সেভ করার পর, কিন্তু block-টিকে processed হিসেবে সেভ করার আগে সেটি crash করল। event দুবার গোনা এড়াবেন কীভাবে?
    options:
      - "প্রতিবার genesis block থেকে শুরু করা"
      - "event আর processed block একই database transaction-এ সেভ করা"
      - "contract-এ প্রতিটি event-কে indexed করা"
    explanation: একটি transaction থাকলে দুটো পরিবর্তন হয় একসাথে ঘটে, নয়তো একটিও ঘটে না। তাই restart-এর পরে indexer একটি সামঞ্জস্যপূর্ণ অবস্থান দেখে।
exercise:
  prompt: >
    feed উত্তর দেয় 8 decimals-এ, কিন্তু প্রোগ্রামটি উত্তরটিকে 18 decimals ধরে নেয়। `to_18` ঠিক করুন, যাতে এটি feed-এর নিজের
    decimals সংখ্যা অনুযায়ী scale করে। এক unit-এর দাম 2,000.5, তাই 3 unit-এর মূল্য 6001.5 প্রিন্ট হতে হবে।
  hint: "10-এর (18 - decimals) ঘাত দিয়ে গুণ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

contract একটি কাজে ভালো: নিজের state-এ নিয়ম প্রয়োগ করা। প্রতিটি product-এর দরকার এমন দুটি কাজে সে দুর্বল। সে "গত বছরের
আমার সব payment দেখাও, নতুনটা আগে"-র উত্তর দিতে পারে না, আর chain-এর বাইরে কী ঘটেছে, যেমন কোনো দাম বা আবহাওয়া, তা জানতে
পারে না।

প্রথম সমস্যাটি সমাধান করে **indexer**। দ্বিতীয়টি করে **oracle**। দুটোই এমন নতুন software যোগ করে যা ভুল হতে পারে, তাই
এগুলো কীভাবে ব্যর্থ হয় তা আপনাকে জানতে হবে।

## সহজ ব্যাখ্যা

**event** হলো একটি লাইন, যা contract transaction log-এ লেখে। একটি সাধারণ event-এর সর্বোচ্চ তিনটি parameter `indexed`
চিহ্নিত করা যায়, যা সেগুলোকে searchable করে। **indexer** হলো এমন একটি প্রোগ্রাম, যা ক্রমানুসারে block পড়ে, চেনা
event-গুলো বেছে নেয়, আর একটি সাধারণ ডেটাবেসে সেভ করে, যেখান থেকে আপনার ওয়েবসাইট কুয়েরি করতে পারে।

**oracle** বাইরের তথ্য contract-এ নিয়ে আসে। EVM-কে প্রতিটি node-এ একই ফলাফল দিতে হয়, তাই contract কোনো ওয়েব address কল
করতে পারে না: দুটি node দুটি আলাদা উত্তর পেতে পারত। বরং কেউ একজন একটি transaction-এ ডেটা chain-এ পাঠায়, আর আপনার contract
সেখান থেকে পড়ে।

```text
   বাইরের জগৎ                        chain                          আপনার সার্ভার
  +--------------+   transaction  +----------------+   events   +-----------+    +---------+
  | data sources |--------------->| oracle contract|            |  indexer  |--->| database|
  +--------------+                +-------+--------+            +-----^-----+    +----+----+
                                          | read                      |               |
                                  +-------v--------+                  |          +----v----+
                                  | your contract  |------------------+          | website |
                                  +----------------+                             +---------+
```

### Reorganisation

সবচেয়ে নতুন block-গুলো এখনো নিশ্চিত নয়। মাঝে মাঝে নেটওয়ার্ক সেগুলোকে অন্য একটি branch দিয়ে প্রতিস্থাপন করে। একে বলে
**reorg**। আপনার indexer যদি বাদ পড়া block-এর কোনো payment সেভ করে থাকে, তাহলে আপনার ডেটাবেসে এমন কিছু আছে যা কখনো ঘটেনি।
সঠিক indexer এটা ধরতে পারে, কারণ নতুন block-এর **parent hash** সেভ করা শেষ block-এর সাথে মেলে না।

দুটি প্রতিরক্ষা একসাথে ভালো কাজ করে:

* **Undo।** সাম্প্রতিক প্রতিটি block উল্টে দেওয়ার মতো তথ্য রাখুন, তারপর parent না মেলা পর্যন্ত পিছিয়ে যান।
* **অপেক্ষা।** গুরুত্বপূর্ণ কাজে, যেমন পণ্য পাঠানোয়, শুধু সেই block ব্যবহার করুন যাকে নেটওয়ার্ক finalised বলে। viem-এ
  `toBlock: 'finalized'` দিয়ে log চাইতে পারেন।

## বাস্তব জীবনের উপমা

indexer এমন একজন লাইব্রেরিয়ানের মতো, যিনি সংবাদপত্র ছাপা চলার সময়ই তার catalogue লিখছেন। মাঝে মাঝে প্রেস থেকে ফোন আসে,
"শেষ দুই পৃষ্ঠা ফেলে দিন, এই যে নতুন পৃষ্ঠা"। ভালো লাইব্রেরিয়ান আগে পুরোনো catalogue card সরান। আর oracle হলো নোটিশ বোর্ডে
বার্তাবাহকের লিখে যাওয়া থার্মোমিটারের রিডিং। বোর্ড নিজে কিছুই মাপে না। বিশ্বাস করার আগে সংখ্যার পাশে লেখা সময়টা দেখুন।

## কোড উদাহরণ

এই indexer একটি reorg সামলায়। ছোট রাখার জন্য hash-গুলো এখানে সাধারণ label।

```python
class Indexer:
    def __init__(self):
        self.blocks = []          # list of (hash, transfers), oldest first
        self.balance = {}

    def _change(self, transfers, sign):
        for sender, to, amount in transfers:
            self.balance[sender] = self.balance.get(sender, 0) - sign * amount
            self.balance[to] = self.balance.get(to, 0) + sign * amount

    def add(self, block_hash, parent, transfers):
        undone = []
        while self.blocks and self.blocks[-1][0] != parent:
            old_hash, old_transfers = self.blocks.pop()
            self._change(old_transfers, -1)
            undone.append(old_hash)
        self._change(transfers, +1)
        self.blocks.append((block_hash, transfers))
        note = f" (undid {', '.join(undone)})" if undone else ""
        print(f"added {block_hash}{note}: {self.balance}")

index = Indexer()
index.add("A1", None, [("bank", "rina", 100)])
index.add("B1", "A1", [("rina", "karim", 60)])
index.add("B2", "A1", [("rina", "karim", 10)])     # the network chose B2, not B1
index.add("C2", "B2", [("karim", "rina", 5)])
```

Chainlink ধাঁচের একটি price feed contract-এর এভাবে পড়া উচিত। interface-টি Chainlink-এর বর্তমান API reference-এর সাথে মেলে।

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IPriceFeed {
    function decimals() external view returns (uint8);
    function latestRoundData()
        external view
        returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound);
}

contract PriceReader {
    IPriceFeed public immutable feed;
    uint256 public immutable maxAge;      // choose it from the feed's documented heartbeat

    error BadAnswer(int256 answer);
    error StalePrice(uint256 updatedAt);

    constructor(IPriceFeed feed_, uint256 maxAge_) {
        feed = feed_;
        maxAge = maxAge_;
    }

    function price18() public view returns (uint256) {
        (, int256 answer, , uint256 updatedAt, ) = feed.latestRoundData();
        if (answer <= 0) revert BadAnswer(answer);
        if (block.timestamp - updatedAt > maxAge) revert StalePrice(updatedAt);
        uint8 d = feed.decimals();
        require(d <= 18, "unsupported decimals");
        return uint256(answer) * 10 ** (18 - d);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `add` নতুন block-এর parent-কে সেভ করা শেষ hash-এর সাথে তুলনা করে। মিললে কিছুই undo হয় না।
2. `B2` এলে দেখা যায় তার parent `A1`, কিন্তু সেভ করা শেষ block `B1`। লুপটি `B1` সরিয়ে তার transfer-গুলো উল্টোভাবে প্রয়োগ
   করে।
3. তারপর `B2` প্রয়োগ হয়। Karim-এর আছে 10, 70 নয়। যে indexer শুধু যোগ করে সে 70 দেখাত।
4. Solidity কোডে `answer` হলো `int256`, তাই শূন্য বা ঋণাত্মক মান সম্ভব, এবং তা ফিরিয়ে দেওয়া হয়।
5. `updatedAt` থেকে বয়স পাওয়া যায়। প্রতিটি feed-এর হালনাগাদের নিজস্ব নিয়ম আছে, তাই `maxAge` প্রতিটি feed-এর জন্য আলাদা করে
   ঠিক করতে হয়; সবার জন্য কোনো একটি magic number নয়।
6. `decimals()` feed থেকে পড়া হয় এবং উত্তরটি 18 decimals-এ scale করা হয়। `answeredInRound` field-টি deprecated, তাই কোড
   সেটি অগ্রাহ্য করে।

### oracle-এর নকশা বেছে নেওয়া

| নকশা | শক্তি | দুর্বলতা |
|---|---|---|
| একজন বিশ্বস্ত প্রেরক | সহজ ও সস্তা | একটি চুরি যাওয়া key পুরো ডেটা নিয়ন্ত্রণ করে |
| অনেক reporter, median উত্তর | একজন মিথ্যাবাদী ফলাফল সরাতে পারে না | আপনাকে দলটি ও তাদের নিয়ম বিশ্বাস করতে হয় |
| pool থেকে time-weighted average | দীর্ঘ সময় ধরে সরানো ব্যয়বহুল | সাড়া ধীর, pool ছোট হলে দুর্বল |
| pool-এর বর্তমান দাম | কিছুই সেটআপ করতে হয় না | একটি transaction-এর মধ্যেই সরানো যায় |

oracle-এর একটি "বন্ধ হয়ে গেলে" সমস্যাও আছে: ভালো দাম না পাওয়া গেলে আপনার contract কী করবে তা এখনই ঠিক করুন। user-দের
সাধারণত তখনো নিরাপদে ঋণ শোধ বা টাকা তোলার সুযোগ থাকা উচিত।

### Tool

একটি node connection আর একটি ডেটাবেস দিয়ে আপনি নিজেই ছোট indexer লিখতে পারেন। একটি প্রচলিত বিকল্প হলো The Graph: আপনি
একটি **subgraph** বর্ণনা করেন একটি manifest (কোন contract আর কোন event), একটি GraphQL schema (কোন ডেটা) আর mapping (event
কীভাবে ডেটা হয়) দিয়ে।

## আরেকটি উদাহরণ

একটি ফসল বীমা contract-এর একটি গ্রামের বৃষ্টিপাত দরকার। পাঁচজন reporter সময়ের ছাপসহ একটি করে রিডিং পাঠায়। এই মডেল পুরোনো
রিডিং ফেলে দেয়, বাকিগুলোর **median** নেয়, আর খুব কম রিডিং থাকলে উত্তর দিতে অস্বীকার করে।

```python
def median(values):
    ordered = sorted(values)
    middle = len(ordered) // 2
    if len(ordered) % 2:
        return ordered[middle]
    return (ordered[middle - 1] + ordered[middle]) // 2


def rainfall(reports, now, max_age=3600, minimum=3):
    fresh = [mm for mm, at in reports.values() if mm >= 0 and now - at <= max_age]
    if len(fresh) < minimum:
        return f"no answer: only {len(fresh)} fresh reports"
    return median(fresh)


NOW = 10_000
reports = {
    "r1": (40, 9_900),
    "r2": (42, 9_500),
    "r3": (41, 5_000),
    "r4": (900, 9_990),      # a broken or dishonest reporter
    "r5": (-1, 9_999),
}

print("fresh median:", rainfall(reports, NOW))
print("an hour later:", rainfall(reports, NOW + 3600))
values = [mm for mm, _ in reports.values()]
print("plain average:", sum(values) // len(values))
```

এখানে নতুন যা আছে:

* অদ্ভুত মানটি কত বড় তা median গ্রাহ্য করে না। `900` বদলে `9_000_000` করলেও একই উত্তর আসে।
* ওই একজন reporter সাধারণ গড়কে অনেক দূরে টেনে নেয়, তাই রিপোর্ট জোড়া দেওয়ার জন্য গড় দুর্বল পদ্ধতি।
* জোড়া দেওয়ার **আগে** প্রতিটি রিপোর্টের বয়স আর চিহ্ন যাচাই করা হয়। `r3` বেশি পুরোনো আর `r5` অসম্ভব।
* অস্বীকার করাও একটি ফলাফল। "no answer"-এর জন্য contract-এর একটি পরিকল্পিত পথ দরকার।
* আউটপুট হলো `fresh median: 42`, তারপর `an hour later: no answer: only 0 fresh reports`, তারপর `plain average: 204`।

## সাধারণ ভুলগুলো

* **সবচেয়ে নতুন block-কে final ধরা।** সাম্প্রতিক ডেটাকে "confirming" হিসেবে দেখান।
* **event-এর block number-কে unique key বানানো।** reorg-এর পরে একই নম্বরে অন্য block থাকতে পারে। block hash-এর সাথে log index
  ব্যবহার করুন।
* **restart-এর পরে একই event দুবার process করা।** শেষ block আর তার ডেটা একই database transaction-এ সেভ করুন।
* **event বা private ভেরিয়েবলে গোপন তথ্য লুকানো।** chain-এর সব ডেটা প্রকাশ্য।
* **বয়স যাচাই না করে দাম পড়া।** এটা ভুলে যাওয়া সহজ, কারণ যেদিন দরকার পড়ে সেদিনের আগে পর্যন্ত রোজই এটা কাজ করে।
* **decimals গুলিয়ে ফেলা।** feed আর token-এর মান প্রায়ই আলাদা হয়।

## নিজে চেষ্টা করুন

উপরের `Indexer` আর `rainfall` ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. চারটি `add` কলের পরে `index.add("C3", "B2", [])` কল করুন। *Expected:* লাইনটিতে `undid C2` লেখা থাকবে, আর `karim`-এর আবার
   `10` হবে।
2. `rainfall(reports, NOW, max_age=3600, minimum=4)` কল করুন। *Expected:* `no answer: only 3 fresh reports`।
3. `check(answer, updated_at, now, max_age)` লিখুন, যা এই ক্রমে যাচাই করে `bad answer`, `stale` বা `ok` ফেরত দেয়। একটি শূন্য
   দাম, একটি পুরোনো দাম আর একটি ভালো দাম টেস্ট করুন। *Expected:* `bad answer`, `stale`, `ok`।

বাইরে থেকে আসা প্রতিটি সংখ্যার জন্য প্রশ্ন করুন, কে এটা বদলাতে পারে, এটা কত পুরোনো হতে পারে, আর এটা না পাওয়া গেলে কী হবে।

## ছোট অ্যাসাইনমেন্ট

পাইথন indexer-এ `safe_balance(who, depth)` যোগ করুন, যা শেষ `depth` সংখ্যক block না গুনে balance ফেরত দেয়। তারপর একটি ছোট
টেস্ট লিখুন: সবচেয়ে নতুন block-এ rina 50 পায়, depth 1 দিয়ে `safe_balance` সেটা দেখায় না, আর আরেকটি block-এর পরে দেখায়। শেষে
তিনটি বাক্যে লিখুন, দোকান যখন এমন একটি payment দেখে যা এখনো নিরাপদ নয়, তখন তার কী করা উচিত।

## সারসংক্ষেপ

* event হলো chain-এর বাইরের software-এর জন্য সস্তা প্রকাশ্য log। contract এগুলো পড়তে পারে না।
* indexer log-কে searchable ডেটাবেসে পরিণত করে, আর তাকে বাদ পড়া block undo করতে হয়।
* oracle বাইরের ডেটা ভেতরে আনে। এটি আস্থাকে অন্য কারও কাছে সরিয়ে দেয়; আস্থার দরকার দূর করে না।
* চিহ্ন, বয়স, decimals আর বিশ্বাসযোগ্যতা যাচাই করুন, আর feed যেদিন থেমে যাবে সেদিনের পরিকল্পনা রাখুন।
* একটি pool-এর বর্তমান দামকে কখনো সত্য হিসেবে ব্যবহার করবেন না।
