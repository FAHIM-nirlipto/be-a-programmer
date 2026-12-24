---
title: "Layer 2: rollup, ডেটা আর bridge"
objectives:
  - একটি rollup কীভাবে main-chain transaction-এর খরচ অনেক user-এর মধ্যে ভাগ করে তা ব্যাখ্যা করা।
  - optimistic rollup আর validity (ZK) rollup তুলনা করা।
  - data availability মানে কী এবং rollup থেকে বেরিয়ে আসার জন্য কেন তা গুরুত্বপূর্ণ তা বলা।
  - rollup, sidechain আর bridge প্রত্যেকে কী ধরনের আস্থা চায় তার তালিকা করা।
quiz:
  - question: rollup-এর একটি transaction সাধারণত Ethereum-এর চেয়ে সস্তা কেন?
    options:
      - "rollup signature যাচাই করে না, তাই প্রতিটি transaction-এ Ethereum-এর চেয়ে কম কাজ আর কম ডেটা লাগে"
      - "rollup যোগ দেওয়ার জন্য user-দের টাকা দেয়"
      - "execution হয় অন্য জায়গায়, আর অনেক transaction মিলে compressed ডেটা প্রকাশের খরচ ভাগ করে"
      - "rollup-এর block কখনো জমা রাখা হয় না"
    explanation: main chain ডেটা রাখে আর ফলাফল settle করে। rollup-এর প্রতিটি transaction সে আবার execute করে না।
  - question: একটি batch-এর স্থির খরচ 90,000 unit, সাথে প্রতি transaction-এ 100 unit। এটি কী প্রিন্ট করে?
    explanation: স্থির খরচটি ভাগ হয়ে যায়। 900টি transaction থাকলে প্রতিটি দেয় নিজের ভাগের 100 আর নিজের ডেটার জন্য 100।
  - question: optimistic rollup থেকে সাধারণ withdrawal-এ প্রায় এক সপ্তাহ লাগে কেন?
    options:
      - "প্রকাশিত ফলাফল ভুল, তা প্রমাণ করার জন্য অন্যদের সময় দরকার"
      - "চাপ সীমিত রাখতে Ethereum প্রতিটি rollup থেকে সপ্তাহে কেবল একটি block নেয়"
      - "coin-গুলো আবার ছাপতে হয়"
    explanation: চ্যালেঞ্জ না হলে ফলাফল গৃহীত হয়। অপেক্ষার সময়টি সৎ যাচাইকারীদের ব্যবস্থা নেওয়ার সুযোগ দেয়।
  - question: একটি নেটওয়ার্ক শুধু ফলাফল Ethereum-এ পোস্ট করে আর transaction ডেটা রাখে একটি ছোট committee-র কাছে। বাড়তি ঝুঁকি কী?
    options:
      - "gas rollup-এর চেয়ে বেশি"
      - "সেখানে Solidity contract চলতে পারে না"
      - "নেটওয়ার্কটি proof ব্যবহার করতে পারে না"
      - "committee ডেটা আটকে রাখলে user-রা হয়তো নিজের balance প্রমাণ করে বেরিয়ে আসতে পারবে না"
    explanation: এটি data availability সমস্যা। rollup ডেটা Ethereum-এ প্রকাশ করে, যাতে যে কেউ state আবার তৈরি করতে পারে।
  - question: 3 তারিখে পোস্ট করা একটি batch-এর challenge period 7 দিন। এটি কী প্রিন্ট করে?
    explanation: সময়সীমা শেষ হয় দিন 10-এ। তার আগে ফলাফল চ্যালেঞ্জ করা যায়, তাই L1-এ তা final নয়।
  - question: একটি rollup-এর sequencer একদিন offline, কিন্তু ডেটা আর proof system কাজ করছে। সবচেয়ে ভালো বর্ণনা কোনটি?
    options:
      - "সব user-এর balance হারিয়ে গেছে"
      - "Ethereum-ও থেমে যায়"
      - "স্বাভাবিক পথে নতুন transaction আটকে থাকে, তবে user-রা হয়তো L1 দিয়ে পাঠাতে পারে, আর প্রকাশিত ডেটা থেকে state উদ্ধার করা যায়"
    explanation: sequencer থেমে যাওয়া মূলত liveness-এর সমস্যা। L1-এর ডেটা থেকে state আবার তৈরি করা যায়, আর অনেক rollup জোর করে transaction ঢোকানোর পথ দেয়।
exercise:
  prompt: >
    `cost_per_tx` ভুলে যায় যে batch-এর স্থির খরচ ভাগ হয়। এটি ঠিক করুন, যাতে প্রতিটি transaction নিজের ডেটার খরচ আর স্থির খরচের
    সমান ভাগ (উপরে round করা) দেয়।
  hint: "উপরে round করা integer division হলো (a + b - 1) // b।"
---

## কেন এটা গুরুত্বপূর্ণ

Ethereum main chain-এ প্রতিটি full node প্রতিটি transaction execute করে। এতে security শক্তিশালী হয়, আবার একটি block-এ কতটুকু
কাজ ধরবে তাও সীমিত থাকে। **Layer 2** (L2) নেটওয়ার্ক কাজটা অন্য জায়গায় সরিয়ে নেয়, আর main chain (**layer 1**, L1) ব্যবহার
করে ডেটা প্রকাশ ও ফলাফল settle করতে। আজ অনেক dApp L2-তে চলে, তাই আপনিও সম্ভবত কোনো L2-তে deploy করবেন।

fee কম, কিন্তু নতুন প্রশ্ন আসে। transaction-এর ক্রম কে ঠিক করে? operator উধাও হয়ে গেলে কি বেরিয়ে আসতে পারবেন? user জিজ্ঞেস
করার আগেই developer-এর এগুলোর উত্তর জানা উচিত।

## সহজ ব্যাখ্যা

**rollup** L1-এর বাইরে অনেক transaction execute করে, সেগুলোকে একটি **batch**-এ compress করে, আর batch-এর ডেটা ও ফলাফল হিসেবে
পাওয়া state L1-এ প্রকাশ করে।

```text
  users --> [ sequencer ]  transaction-এর ক্রম ঠিক করে ও execute করে (দ্রুত, সস্তা)
                 |
                 |  batch: compressed data + নতুন state root
                 v
  +---------------------------- Ethereum L1 --------------------------+
  |  data: যে কেউ এখান থেকে L2 state আবার তৈরি করতে পারে                  |
  |  proof system: state root গ্রহণ করা হবে কি না ঠিক করে                  |
  |  bridge contract: deposit ধরে রাখে, withdrawal পরিশোধ করে            |
  +-------------------------------------------------------------------+
```

নতুন state সঠিক, L1 তা জানে কীভাবে? দুটি উত্তর আছে:

| | Optimistic rollup | Validity (ZK) rollup |
|---|---|---|
| ধারণা | কেউ ভুল প্রমাণ না করলে ফলাফল গ্রহণ করো | গাণিতিক প্রমাণ থাকলেই কেবল ফলাফল গ্রহণ করো |
| কাকে কাজ করতে হয় | অন্তত একজন সৎ যাচাইকারীকে, সময়মতো | prover-কে, প্রতিটি batch-এর জন্য |
| L1-এ সাধারণ withdrawal | challenge period-এর প্রায় সাত দিন | L1-এ proof গৃহীত হওয়ার পরে |
| কঠিন অংশ | attack-এর মধ্যেও challenge game কাজ করতে হবে | proof system জটিল এবং বানানো ব্যয়বহুল |

### Data availability

সঠিক ফলাফলই যথেষ্ট নয়। operator-এর সাহায্য ছাড়া "আমার 5টি token আছে" প্রমাণ করতে state-এর পেছনের ডেটা লাগে। rollup এই ডেটা
L1-এ প্রকাশ করে। EIP-4844 থেকে এটি **blob** ব্যবহার করতে পারে: এক ধরনের সস্তা ডেটা, যা node-গুলো প্রায় 18 দিন পরে মুছে ফেলে।
যে যাচাই বা সেভ করতে চায় তার জন্য সময়টা যথেষ্ট। December 2025-এর Fusaka upgrade PeerDAS যোগ করে, যা নেটওয়ার্কের জন্য এই
ডেটা সামলানো আরও দক্ষ করে। contract একটি blob-এর ভেতরের বিষয়বস্তু পড়তে পারে না, শুধু তার commitment পড়তে পারে।

ডেটা অন্য কোথাও রাখা হলে সিস্টেমটি নির্ভর করে যে রাখে তার উপর। এমন নকশা কাজের হতে পারে, কিন্তু কঠোর অর্থে সেটি rollup নয়।

### Sidechain আর bridge

**sidechain** হলো নিজের validator-সহ একটি আলাদা chain। Ethereum তার ফলাফল যাচাই করে না। **bridge** দুটি chain জোড়া দেয়: এক
পাশে token lock করে আর অন্য পাশে তার প্রতিরূপ তৈরি করে। প্রতিরূপটি ঠিক ততটুকুই ভালো যতটুকু bridge-টি। lock করা token কেউ চুরি
করলে কপিগুলোর কোনো মূল্য থাকে না। bridge এক জায়গায় বিপুল পরিমাণ সম্পদ রাখে, আর এই ক্ষেত্রের কিছু সবচেয়ে বড় চুরির লক্ষ্য
হয়েছে।

## বাস্তব জীবনের উপমা

একটি ব্যস্ত আদালতের কথা ভাবুন। প্রতিটি ছোট বেচাকেনা বিচারকের কাছে না এনে বাজার নিজের রেকর্ড রাখে, আর দিনে একবার সব রসিদসহ
একটি সারাংশ নিয়ে আসে। optimistic বাজারে এক সপ্তাহের মধ্যে কেউ আপত্তি না করলে সারাংশটি বহাল থাকে। validity বাজারে একজন সনদধারী
গণিতবিদ প্রতিটি সারাংশের সাথে একটি প্রমাণে সই করেন। দুটোতেই রসিদ প্রকাশ্য হতে হবে। বাজার রসিদ লুকালে কেউ আপত্তি করতে পারে না,
আর কেউ প্রমাণ করতে পারে না তার কী আছে।

## কোড উদাহরণ

এই মডেলটি optimistic ধারণাটি দেখায়। একজন যাচাইকারী কাজটি আবার করে ভুল ফলাফলকে চ্যালেঞ্জ করে। এটি SHA-256 ব্যবহার করে,
Ethereum-এর Keccak-256 নয়।

```python
import hashlib
import json

def root(state):
    text = json.dumps(state, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def execute(state, txs):
    state = dict(state)
    for sender, to, amount in txs:
        if state.get(sender, 0) >= amount:
            state[sender] -= amount
            state[to] = state.get(to, 0) + amount
    return state

class L1Contract:
    PERIOD = 7

    def __init__(self, genesis):
        self.accepted = genesis          # the last final state, kept whole to stay simple
        self.batch = None

    def post(self, day, txs, claimed_root):
        self.batch = (day, txs, claimed_root)
        print(f"day {day}: batch posted, claimed root {claimed_root}")

    def challenge(self, day):
        posted, txs, claimed = self.batch
        if day >= posted + self.PERIOD:
            return print(f"day {day}: too late to challenge")
        correct = root(execute(self.accepted, txs))
        if correct != claimed:
            self.batch = None
            print(f"day {day}: challenge won, correct root is {correct}")
        else:
            print(f"day {day}: challenge failed, the claim was honest")

    def finalise(self, day):
        if self.batch is None:
            return print(f"day {day}: nothing to finalise")
        posted, txs, claimed = self.batch
        if day < posted + self.PERIOD:
            return print(f"day {day}: wait {posted + self.PERIOD - day} more day(s)")
        self.accepted, self.batch = execute(self.accepted, txs), None
        print(f"day {day}: final, state {self.accepted}")

genesis = {"rina": 10, "operator": 0}
txs = [("rina", "karim", 4)]

l1 = L1Contract(genesis)
l1.post(1, txs, root({"operator": 10}))       # the operator lies
l1.challenge(3)
l1.finalise(8)
l1.post(9, txs, root(execute(genesis, txs)))  # an honest batch
l1.challenge(10)
l1.finalise(12)
l1.finalise(16)
```

## ধাপে ধাপে বিশ্লেষণ

1. `root` পুরো state-কে একটি ছোট মানে পরিণত করে। L1 প্রতিটি balance নয়, এই মানটি রাখে।
2. operator transaction-গুলো প্রকাশ করে, কিন্তু ভুল ফলাফল দাবি করে।
3. দিন 3-এ একজন যাচাইকারী একই transaction execute করে ভিন্ন root পায়, তাই batch-টি সরানো হয়। এটা সম্ভব হয়েছে কেবল
   transaction-গুলো প্রকাশ্য ছিল বলে।
4. আসল সিস্টেম পুরো batch আবার L1-এ execute করে না। দুই পক্ষ মতভেদকে একটি ছোট ধাপে নামিয়ে আনে, আর L1 সেই ধাপটি যাচাই করে।
5. সৎ batch-টি চ্যালেঞ্জে টিকে যায় এবং পোস্ট হওয়ার সাত দিন পরে final হয়।
6. দিন 8-এর মধ্যে কেউ যাচাই না করলে ভুল ফলাফলটিই final হয়ে যেত। "Optimistic"-এর জন্য অন্তত একজন সৎ ও সজাগ যাচাইকারী দরকার।

### যেকোনো L2 সম্পর্কে যেসব প্রশ্ন করবেন

* **ডেটা কি L1-এ আছে?** operator ছাড়া কি state আবার তৈরি করা যায়?
* **আজই কি ফলাফল চ্যালেঞ্জ বা প্রমাণ করা যায়,** যে কেউ পারে, নাকি শুধু অনুমোদিত তালিকার লোক?
* **কে contract upgrade করতে পারে, আর কত দ্রুত?** অল্প কয়েকজনের তাৎক্ষণিক upgrade বাকি সব উত্তর বদলে দিতে পারে।
* **sequencer থেমে গেলে বা আমাকে অগ্রাহ্য করলে?** অনেক rollup L1 দিয়ে transaction পাঠাতে দেয়। বিলম্বটা কত তা দেখুন।
* **বের হব কীভাবে?** official bridge, নাকি অন্য ঝুঁকিওয়ালা একটি fast bridge?

ETHBEAT, আগে যার নাম ছিল L2BEAT, প্রতিটি প্রজেক্টের এ ধরনের তথ্য প্রকাশ করে। তাদের **Stage** 0 (এখনো মূলত কয়েকজন operator-এর
নিয়ন্ত্রণে) থেকে 2 (কোডের নিয়ন্ত্রণে, অনাকাঙ্ক্ষিত upgrade-এর আগে বেরিয়ে যাওয়ার অন্তত 30 দিন) পর্যন্ত। বর্তমান পেজটি দেখে
নিন, কারণ প্রজেক্টগুলো বদলায়।

### আপনার কোডে কী বদলায়

বেশিরভাগ Solidity কোড EVM-compatible L2-তে একইভাবে কাজ করে, তবু নেটওয়ার্কটির নিজস্ব documentation পড়ুন। block time আলাদা,
`block.number` আপনার ধারণামতো অর্থ নাও দিতে পারে, fee-তে L1 data-র একটি অংশ থাকে, আর কিছু opcode বা precompile ভিন্নভাবে আচরণ
করে। sequencer কিছু সময়ের জন্য থেমেও যেতে পারে, তাই দাম যাচাইয়ে সে জন্য পরিকল্পনা দরকার। শুধু local chain-এ নয়, L2-এর
testnet-এও টেস্ট করুন।

## আরেকটি উদাহরণ

একটি sequencer Sadia-র withdrawal অন্তর্ভুক্ত করতে অস্বীকার করছে। অনেক rollup user-কে L1-এর একটি queue-তে transaction রাখতে
দেয়, যা sequencer-কে নির্দিষ্ট সময়ের মধ্যে অন্তর্ভুক্ত করতেই হয়। এই মডেল 2 দিনের বিলম্ব ব্যবহার করে। আসল বিলম্ব নেটওয়ার্কভেদে
ভিন্ন।

```python
DELAY = 2                      # days the sequencer may wait


class Rollup:
    def __init__(self, blocked):
        self.blocked, self.queue, self.done = blocked, [], []

    def send_to_sequencer(self, who, action):
        if who in self.blocked:
            return "ignored"
        self.done.append((who, action))
        return "included"

    def send_through_l1(self, who, action, day):
        self.queue.append((day, who, action))
        return "queued on L1"

    def force(self, day):
        due = [item for item in self.queue if day >= item[0] + DELAY]
        for item in due:
            self.queue.remove(item)
            self.done.append(item[1:])
        return len(due)


net = Rollup(blocked={"sadia"})
print(net.send_to_sequencer("rina", "pay"))
print(net.send_to_sequencer("sadia", "withdraw"))
print(net.send_through_l1("sadia", "withdraw", day=1))
for day in (2, 3):
    print("day", day, "forced", net.force(day))
print(net.done)
```

এখানে নতুন যা আছে:

* censorship ভুল ফলাফলের চেয়ে ভিন্ন ধরনের ব্যর্থতা। যে transaction কখনো অন্তর্ভুক্তই হয় না, তাকে proof সাহায্য করে না।
* queue-টি L1-এ থাকে, তাই sequencer Sadia-র রিকোয়েস্ট মুছতে পারে না।
* বেরিয়ে আসার পথটি কাজ করে, কিন্তু ধীর এবং L1 gas খরচ হয়। user-দের দ্রুত withdrawal-এর প্রতিশ্রুতি দেওয়ার আগে বিলম্বটা পড়ে
  নিন।
* `force` প্রতিটি রিকোয়েস্ট চালানোর পরে সরিয়ে দেয়, তাই সেটি দুবার চলতে পারে না।
* আউটপুট হলো `included`, `ignored`, `queued on L1`, `day 2 forced 0`, `day 3 forced 1` আর
  `[('rina', 'pay'), ('sadia', 'withdraw')]`, প্রতি লাইনে একটি।

## সাধারণ ভুলগুলো

* **"এটা L2, তাই Ethereum-এর মতোই নিরাপদ।"** সেটা নির্ভর করে proof, ডেটা আর upgrade key-এর উপর।
* **প্রতিটি সস্তা chain-কে layer 2 বলা।** sidechain-এর নিজস্ব security।
* **L2 transaction-কে সঙ্গে সঙ্গে final দেখানো।** sequencer-এর উত্তর দ্রুত, কিন্তু batch L1-এ ওঠা এবং L1 finalise করা পর্যন্ত
  সেটি একটি প্রতিশ্রুতি।
* **bridge করা token-কে একই asset ধরা।** দুটি bridge একই নামে দুটি আলাদা token বানাতে পারে।
* **অন্য chain-এ একই contract address-এ token পাঠানো।** আপনার contract সেখানে নাও থাকতে পারে।
* **user-দের কাছ থেকে withdrawal বিলম্ব লুকানো।**

## নিজে চেষ্টা করুন

উপরের মডেলগুলো ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. স্থির খরচ 90,000 আর প্রতি transaction 100 ধরে, `n = 450`-এর জন্য `90_000 // n + 100` হিসাব করুন। *Expected:* `300`।
2. একটি নতুন `L1Contract` বানান, দিন 1-এ একটি সৎ batch পোস্ট করুন, তারপর `finalise(7)` কল করুন। *Expected:*
   `day 7: wait 1 more day(s)`।
3. `Rollup` মডেলে দিন 1-এ একটি আর দিন 4-এ একটি রিকোয়েস্ট queue করুন, তারপর `force(4)` কল করুন। *Expected:* `1`, আর একটি
   রিকোয়েস্ট queue-তে থেকে যায়।

যে নেটওয়ার্ক নিয়ে পড়বেন, প্রতিটির জন্য এক লাইন করে লিখুন: কে ক্রম ঠিক করে, কে যাচাই করে, কে upgrade করতে পারে, আর আপনি
কীভাবে বেরিয়ে আসবেন।

## ছোট অ্যাসাইনমেন্ট

কোনো প্রজেক্টে ব্যবহার করতে পারেন এমন একটি L2 বেছে নিন। তার official documentation আর ETHBEAT থেকে উপরের পাঁচটি প্রশ্নের উত্তর
দিন, আর প্রতিটি উত্তরের তারিখ ও লিংক দিন। শেষে user-দের জন্য "এই নেটওয়ার্ক ব্যবহার করলে আপনি কিসের উপর আস্থা রাখছেন" শিরোনামে
একটি অনুচ্ছেদ লিখুন।

## সারসংক্ষেপ

* rollup অন্য জায়গায় execute করে আর ডেটা ও settlement-এর জন্য L1 ব্যবহার করে, তাই অনেক user খরচ ভাগ করে।
* optimistic rollup চ্যালেঞ্জের জন্য অপেক্ষা করে; validity rollup proof দেয়।
* ডেটা available না থাকলে user-রা state যাচাই করতে বা নিজের সম্পদ প্রমাণ করতে পারে না।
* bridge করা token হলো bridge-এর উপর একটি দাবি।
* নেটওয়ার্ক বাছার আগে জিজ্ঞেস করুন, কে ক্রম ঠিক করতে, প্রমাণ করতে, upgrade করতে আর থামাতে পারে।
