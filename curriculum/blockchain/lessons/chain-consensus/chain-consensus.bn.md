---
title: Consensus এবং finality
objectives:
  - মালিকবিহীন একটি নেটওয়ার্কে consensus-এ অংশ নেওয়ার কেন একটি খরচ থাকা দরকার তা ব্যাখ্যা করা।
  - proof of work আর proof of stake তুলনা করা।
  - fork, reorganisation আর fork-choice rule বর্ণনা করা।
  - একটি transaction-কে settled ধরার আগে অ্যাপ্লিকেশনের কতক্ষণ অপেক্ষা করা উচিত তা ঠিক করা।
quiz:
  - question: একটি public chain কেন সোজাসুজি "এক কম্পিউটার, এক ভোট" ব্যবহার করতে পারে না?
    options:
      - "বিভিন্ন দেশের কম্পিউটারের টাকা নিয়ে ভোট দেওয়ার অনুমতি নেই"
      - "একজন মানুষই দশ লক্ষ ভুয়া node চালু করতে পারে"
      - "ভোট খুব বেশি দ্রুত হয়ে যেত"
      - "node-গুলোর কোনো নাম নেই"
    explanation: ভুয়া পরিচয় দিয়ে আক্রমণকে বলে Sybil attack। proof of work প্রভাবকে বাঁধে computing-এর কাজের সাথে; proof of stake বাঁধে জমা রাখা অর্থের সাথে।
  - question: এই toy ভোটে মোট stake-এর অন্তত দুই-তৃতীয়াংশকে একমত হতে হবে। কী প্রিন্ট হয়?
    explanation: 90-এর দুই-তৃতীয়াংশ হলো 60। পূর্ণ সংখ্যায় তুলনা করলে (voted * 3 >= total * 2) rounding-এর ভুল এড়ানো যায়।
  - question: একজন আক্রমণকারী একটি proof-of-work chain-এর বেশিরভাগ mining power নিয়ন্ত্রণ করে। সে কোনটি করতে পারে না?
    options:
      - "সাম্প্রতিক block-গুলো নিজের block দিয়ে বদলে দিতে"
      - "নিজের বানানো block থেকে কিছু transaction বাদ দিতে"
      - "আপনার signature ছাড়া আপনার account থেকে খরচ করতে"
      - "নিজের সাম্প্রতিক একটি payment উল্টে দিতে"
    explanation: block producer-রা ক্রম আর অন্তর্ভুক্তি বেছে নেয়। তারা আপনার key-র বৈধ signature বানাতে পারে না, আর অন্য node-গুলো অবৈধ block বাতিল করে।
  - question: Ethereum-এর proof of stake-এ "finalized" মানে কী?
    options:
      - "block-টি বাতিল করতে হলে আক্রমণকারীকে মোট staked ETH-এর অন্তত এক-তৃতীয়াংশ খোয়াতে হবে"
      - "একজন validator block-টিতে sign করে নেটওয়ার্কে তার সব প্রতিবেশীর কাছে পাঠিয়েছে"
      - "block-টির বয়স 12 সেকেন্ড"
      - "আপনার wallet একটি সবুজ টিক দেখাচ্ছে"
    explanation: finality-র জন্য stake-এর দুই-তৃতীয়াংশের ভোট লাগে। দুটি পরস্পরবিরোধী finalized chain হতে হলে অন্তত এক-তৃতীয়াংশকে দুটিতেই ভোট দিতে হবে, যা প্রমাণ করা যায় এবং যার শাস্তি হয়।
  - question: প্রতিটি সংখ্যা একটি block-এর work। এটি কী প্রিন্ট করে?
    explanation: chain b ছোট, কিন্তু তার 12-র বিপরীতে 16 একক work আছে, তাই fork-choice rule সেটিকেই অনুসরণ করে।
  - question: payment-টি একটি block-এ দেখা যেতেই আপনার দোকান order-টিকে paid চিহ্নিত করেছিল। একটি reorganisation সেই block-টি সরিয়ে দিল। ভালোভাবে বানানো একটি অ্যাপ্লিকেশন কী করবে?
    options:
      - "কিছুই না, কারণ একবার block-এ থাকা transaction কখনো অদৃশ্য হতে পারে না"
      - "order-টিকে আবার waiting অবস্থায় নেবে এবং payment-টি আবার অন্তর্ভুক্ত হয় কি না দেখবে"
      - "গ্রাহকের account থেকে payment-টি আবার পাঠাবে"
      - "order আর গ্রাহক দুটোই মুছে ফেলবে"
    explanation: finality-র আগ পর্যন্ত অন্তর্ভুক্তি উল্টে যেতে পারে। অ্যাপ্লিকেশনকে তার নিজের state ফিরিয়ে নিতে পারতে হবে। গ্রাহকের হয়ে সে sign করতে পারে না।
exercise:
  prompt: >
    toy miner-টি সম্পূর্ণ করুন। সবচেয়ে ছোট nonce খুঁজুন (0 থেকে শুরু করে), যার জন্য `block:<nonce>`-এর SHA-256 hash
    তিনটি শূন্য দিয়ে শুরু হয়। nonce এবং hash-এর প্রথম 6টি অক্ষর প্রিন্ট করুন।
  hint: "`while not digest.startswith(\"000\"):` ব্যবহার করুন এবং লুপের ভেতরে digest আবার হিসাব করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

দুই মহাদেশের দুটি সৎ node প্রায় একই মুহূর্তে দুটি বৈধ block পেতে পারে। দুটিই সঠিক। কিন্তু পরেরটি হতে পারে কেবল একটি।
আবার কিছু node সৎ নয়: তারা একই coin দুবার খরচ করতে চায়। **consensus** হলো সেই নিয়মগুলো, যা সবাইকে একটি ইতিহাসে নিয়ে
আসে। অ্যাপ্লিকেশন ডেভেলপারদের জন্য এটি প্রতিদিনের প্রশ্ন: *পণ্যটা আমি কখন পাঠাতে পারি?*

## সহজ ব্যাখ্যা

consensus-এর দুটি কাজ, আর দুটিকে আলাদা করে রাখলে বুঝতে সুবিধা হয়:

1. **পরের block কে প্রস্তাব করতে পারবে?** এতে খরচ থাকতেই হবে, নইলে একজনই দশ লক্ষ ভুয়া ভোটার বানিয়ে ফেলবে।
2. **একাধিক chain থাকলে আমরা কোনটি অনুসরণ করব?** এটিই **fork-choice rule**।

**Proof of work (PoW)**, যা Bitcoin ব্যবহার করে: block প্রস্তাব করতে হলে এমন একটি সংখ্যা (একটি **nonce**) খুঁজে বের করতে
হয়, যাতে block-এর hash একটি target-এর চেয়ে ছোট হয়। কোনো shortcut নেই, তাই কোটি কোটি সংখ্যা চেষ্টা করতে হয়। ফলাফল যাচাই
করতে লাগে একটি মাত্র hash। node-গুলো সেই বৈধ chain অনুসরণ করে যার মোট work সবচেয়ে বেশি। Bitcoin প্রতি 2,016 block পরপর
target সমন্বয় করে, যেন ওই সময়কালটি দুই সপ্তাহ হয়, অর্থাৎ প্রতি block প্রায় 10 মিনিট।

**Proof of stake (PoS)**, যা Ethereum সেপ্টেম্বর 2022 থেকে ব্যবহার করছে: **validator**-রা জামানত হিসেবে ETH lock করে।
protocol প্রতিটি time slot-এর জন্য random-ভাবে তাদের একজনকে block প্রস্তাব করতে বেছে নেয়, আর অন্যরা তাতে ভোট দেয়। কোনো
validator পরস্পরবিরোধী দুটি block বা ভোটে sign করলে তাকে দোষী প্রমাণ করা যায় এবং সে জামানতের একটি অংশ হারায়। একে বলে
**slashing**।

```text
 একটি fork এবং একটি reorganisation

             +--> [ B3 ] --> [ B4 ]              4টি block, মোট weight কম
 [1] --> [2]-|
             +--> [ C3 ]====================>    3টি block, মোট weight বেশি  <- node-রা এটিই বেছে নেয়

 B3 আর B4 এখন "orphaned"। এদের transaction হারায়নি: বৈধগুলো পরের কোনো block-এ রাখা যায়।
 কিন্তু B4 দেখে যে অ্যাপ আগেই "payment complete" বলে দিয়েছিল, সে ভুল করেছিল।
```

Ethereum-এর সংখ্যাগুলো (ethereum.org থেকে, ডিসেম্বর 2026-এ যাচাই করা): একটি **slot** 12 সেকেন্ড, 32টি slot-এ একটি
**epoch**, আর validator হতে অন্তত 32 ETH লাগে। প্রতিটি epoch-এর প্রথম block একটি **checkpoint**। দুটি checkpoint-এর
মধ্যকার একটি link-এ যখন staked ETH-এর দুই-তৃতীয়াংশ ভোট দেয়, তখন নতুনটি **justified** হয় আর পুরোনোটি **finalized** হয়।

## বাস্তব জীবনের উপমা

একদল বন্ধু chat-এ একটি রেস্টুরেন্ট বাছাই করছে। PoW হলো এমন নিয়ম যে কোনো প্রস্তাব গোনা হবে কেবল তখনই, যখন তার সাথে খুব
কঠিন একটি ধাঁধার সমাধান জোড়া থাকবে: chat ভরিয়ে ফেলা তখন ব্যয়বহুল, আর যে প্রস্তাবের পেছনে সবচেয়ে বেশি ধাঁধা, সেটি
জেতে। ধাঁধা যত যোগ হয়, আপনার আস্থা তত ধীরে ধীরে বাড়ে।

PoS হলো সবার আগে একটি জামানত জমা দেওয়ার মতো। লটারিতে একজন প্রস্তাব দেয়, আর বাকিরা হ্যাঁ বা না-তে sign করে।
দুই-তৃতীয়াংশ sign করলে টেবিল বুক হয়ে যায়। কেউ দুটি আলাদা রেস্টুরেন্টের জন্য sign করলে জামানত হারায়, কারণ দুটি
signature-ই তার প্রমাণ।

## কোড উদাহরণ

প্রথমে এমন কাজ, যা করা কঠিন কিন্তু যাচাই করা সহজ:

```python
import hashlib


def digest(prev, data, nonce):
    return hashlib.sha256(f"{prev}|{data}|{nonce}".encode()).hexdigest()


def mine(prev, data, zeros):
    nonce = 0
    while not digest(prev, data, nonce).startswith("0" * zeros):
        nonce += 1
    return nonce


for zeros in (1, 2, 3, 4):
    nonce = mine("genesis", "rina pays omar 30", zeros)
    ok = digest("genesis", "rina pays omar 30", nonce).startswith("0" * zeros)
    print(f"{zeros} zeros: {nonce + 1:>6} hashes to find, 1 hash to check -> {ok}")
```

দ্বিতীয়ত, stake ভোটিংয়ের একটি toy সংস্করণ। এতে Ethereum-এর finality-র কেবল সবচেয়ে গুরুত্বপূর্ণ ধারণাটি রাখা হয়েছে:

```python
STAKE = {"ada": 40, "ben": 35, "chi": 25}
TOTAL = sum(STAKE.values())


def supermajority(voters):
    return 3 * sum(STAKE[v] for v in set(voters)) >= 2 * TOTAL


def process(epochs):
    justified = finalized = 0                       # checkpoint 0 is genesis
    for number, voters in enumerate(epochs, start=1):
        if supermajority(voters):
            if justified == number - 1:             # the checkpoint before is justified too
                finalized = justified
            justified = number
        print(f"epoch {number}: votes={sorted(voters)} justified={justified} finalized={finalized}")


process([["ada", "ben", "chi"], ["ada", "ben"], ["ada", "chi"], ["ada", "ben"], ["ada", "ben", "chi"]])
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম প্রোগ্রামে প্রতিটি বাড়তি hex শূন্য খোঁজার কাজকে *গড়ে* প্রায় 16 গুণ লম্বা করে। কোনো একটি ফলাফল ভাগ্যবান বা
   দুর্ভাগা হতে পারে। যাচাইয়ে সবসময় লাগে একটি hash।
2. পুরোনো কোনো block নতুন করে লিখতে হলে আক্রমণকারীকে সেটির এবং তার পরের প্রতিটি block-এর work আবার করতে হবে, সৎ miner-রা
   নতুন block যোগ করার চেয়েও দ্রুত। সাধারণ hash chain-এ এই সাহায্যটিরই অভাব ছিল।
3. দ্বিতীয় প্রোগ্রামে ভোটের ওজন হয় stake অনুযায়ী। `set(voters)` নিশ্চিত করে যে দুবার ভোট দিলে দুবার গোনা হবে না।
4. আমরা পূর্ণ সংখ্যায় `3 * votes >= 2 * total` তুলনা করি। টাকা বা ভোটের হিসাবে কখনো floating point ব্যবহার করবেন না।
5. epoch 3-এ Ada আর Chi-র আছে 100-র মধ্যে মাত্র 65, তাই কিছুই justified হয় না। chain বাড়তে থাকে, কিন্তু finality অপেক্ষা
   করে।
6. epoch 4 justified, কিন্তু তার আগের checkpoint নয়, তাই নতুন কিছু final হয় না। epoch 5-এ ভোট ফিরে আসে, আর checkpoint 4
   final হয়ে যায়। পুরোনো checkpoint 3 যেহেতু 4-এর ইতিহাসের অংশ, তাই সেটিও final।

আসল Ethereum-এ finality চারটির বেশি epoch ধরে থেমে থাকলে একটি **inactivity leak** ভোট না-দেওয়া validator-দের stake ধীরে ধীরে
কমাতে থাকে, যতক্ষণ না সক্রিয়দের হাতে আবার দুই-তৃতীয়াংশ আসে।

## আরেকটি উদাহরণ

একটি দোকান Rina-র payment একটি block-এ দেখে "paid" দেখিয়েছিল। এরপর বেশি ভারী একটি branch এল। এই প্রোগ্রামটি মোট weight
অনুযায়ী branch বেছে নেয় এবং হিসাব করে অ্যাপ্লিকেশনকে কোন transaction-গুলো আবার unpaid ধরতে হবে। `#`-এর পরের সংখ্যাটি
প্রেরকের nonce।

```python
# each block: (name, work, transactions)
branch_b = [("B2", 10, ["rina->shop 30 #7", "omar->sadia 5 #2"]),
            ("B3", 10, []),
            ("B4", 10, ["sadia->tareq 2 #0"])]
branch_c = [("C2", 20, ["omar->sadia 5 #2"]),
            ("C3", 20, ["rina->rina2 30 #7"])]


def total_work(branch):
    return sum(work for _, work, _ in branch)


def transactions(branch):
    return [tx for _, _, txs in branch for tx in txs]


best = max((branch_b, branch_c), key=total_work)
print("work B:", total_work(branch_b), "C:", total_work(branch_c), "-> follow", best[-1][0])

used = {(tx.split("->")[0], tx.split("#")[1]) for tx in transactions(best)}
for tx in transactions(branch_b):
    if tx not in transactions(best):
        key = (tx.split("->")[0], tx.split("#")[1])
        print(f"{tx}: {'replaced, never valid again' if key in used else 'back to pending'}")
```

এখানে নতুন যা আছে:

* branch B-তে block বেশি (2টির বিপরীতে 3টি), কিন্তু work কম (40-এর বিপরীতে 30), তাই node-রা C অনুসরণ করে।
* যে transaction দুই branch-এই আছে, যেমন Omar-এরটি, সেটি অন্তর্ভুক্তই থাকে। অ্যাপের জন্য কিছু বদলায় না।
* Sadia-র payment শুধু বাদ পড়েছে। পরের কোনো block-এ এটি রাখা যায়।
* Rina নিজের দ্বিতীয় account-এ payment পাঠাতে nonce 7 আবার ব্যবহার করেছে। এটি **double spend**: দোকানের payment-টি এই
  chain-এ আর কখনো অন্তর্ভুক্ত হতে পারবে না।
* আউটপুট হলো `work B: 30 C: 40 -> follow C3`, তারপর `rina->shop 30 #7: replaced, never valid again` এবং
  `sadia->tareq 2 #0: back to pending`।

## একটি transaction কখন settled?

| অবস্থা | মানে | যুক্তিসঙ্গত ব্যবহার |
|---|---|---|
| Pending | কিছু node দেখেছে, কোনো block-এ নেই | "waiting" দেখান, কোনো প্রতিশ্রুতি নয় |
| Included | tip-এর একটি block-এ আছে | "received" দেখান, তখনো উল্টে যেতে পারে |
| Deeper (PoW) | উপরে আরও block জমেছে | প্রতিটি block-এ ঝুঁকি কমে, কখনো ঠিক শূন্য হয় না |
| Finalized (PoS) | stake-এর দুই-তৃতীয়াংশ ভোট দিয়েছে | বেশি মূল্যের পণ্য ছেড়ে দিন |

Ethereum-এ finality-তে সাধারণত প্রায় দুই epoch বা একটু বেশি সময় লাগে: 2 x 32 x 12 সেকেন্ড মানে 12.8 মিনিট। একটি কফি শপ
একটি block পরেই সামান্য ঝুঁকি নিতে পারে। একটি exchange-এর finality পর্যন্ত অপেক্ষা করা উচিত। ঝুঁকিতে থাকা মূল্য অনুযায়ী
বেছে নিন, আর নিয়মটি লিখে রাখুন।

## সাধারণ ভুলগুলো

* **"সবচেয়ে লম্বা chain জেতে।"** জেতে সেই chain যার জমা *work* (বা stake-এর ভোট) সবচেয়ে বেশি, যার block সবচেয়ে বেশি সে নয়।
  সহজ block দিয়ে লম্বা chain বানানো সস্তা।
* **"51% যে কারও coin চুরি করতে পারে।"** সংখ্যাগরিষ্ঠ ক্ষমতা ক্রম বদলাতে, censor করতে আর সাম্প্রতিক payment উল্টাতে
  পারে। আপনার signature জাল করতে বা সৎ node-দের অবৈধ block মানাতে পারে না।
* **একটি confirmation-কেই final ধরা।** আপনার ডেটাবেসকে অবশ্যই এটি undo করতে পারতে হবে।
* **ধরে নেওয়া যে finality সবসময় সময়মতো হবে।** এমন সফটওয়্যার লিখুন যা দেরি সামলাতে পারে।
* **"PoS মানে ধনীরাই chain-এর মালিক।"** stake block বাছাইয়ে ওজন দেয়, কিন্তু প্রতিটি node তবুও নিয়ম যাচাই করে। কেন্দ্রীভূত
  stake censorship-এর বাস্তব ঝুঁকি, তাই এড়িয়ে না গিয়ে সৎভাবে আলোচনা করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড উদাহরণের দুটি প্রোগ্রামের ফাংশনগুলো ব্যবহার করুন।

1. **stake গুনুন।** `supermajority(["ben", "chi"])` এবং `supermajority(["ada", "ben"])` প্রিন্ট করুন। আগে দুটোই কাগজে হিসাব
   করুন। *প্রত্যাশিত:* `False`, তারপর `True`।
2. **দুটি ভালো epoch।** `process([["ada", "ben"], ["ada", "ben"]])` কল করুন। *প্রত্যাশিত:* epoch 2-এর পরে
   `justified=2 finalized=1`।
3. **গড় মাপুন।** `range(50)`-এর প্রতিটি `i`-এর জন্য `("genesis", f"tx {i}", 2)` mine করুন এবং `nonce + 1`টি hash গুনুন।
   গড়, সবচেয়ে ছোট আর সবচেয়ে বড় সংখ্যাটি প্রিন্ট করুন। *প্রত্যাশিত:* `224.0 5 653`; তত্ত্ব অনুযায়ী গড় 256, তবে আলাদা আলাদা
   অনুসন্ধানে পার্থক্য অনেক হয়।

প্রতিটি অনুশীলনের জন্য এক বাক্যে বলুন, আসল নেটওয়ার্ক এই ফলাফল দিয়ে কী করত। এতে খেলনা উদাহরণটি protocol-এর সাথে যুক্ত হয়।

## ছোট অ্যাসাইনমেন্ট

একটি অনলাইন দোকানের জন্য `settled(value, status, depth)` ফাংশন লিখুন। এটি `ship`, `wait` বা `ask a human` ফেরত দেবে। তিনটি
মূল্যস্তর ব্যবহার করুন এবং প্রতিটি নিয়ম একটি comment-এ ব্যাখ্যা করুন। তারপর `process`-কে এমনভাবে বাড়ান যাতে কোনো validator
একই epoch-এ দুটি আলাদা checkpoint-এ ভোট দিলে তাকে slashable হিসেবে জানানো হয় এবং তার ভোট গোনা না হয়।

## সারসংক্ষেপ

* consensus উত্তর দেয় কে প্রস্তাব করতে পারবে আর কোন chain অনুসরণ করা হবে।
* PoW প্রস্তাবকে ব্যয়বহুল করে গণনার মাধ্যমে; PoS করে এমন জামানতের মাধ্যমে যা ধ্বংস করা যায়।
* fork choice সবচেয়ে ভারী বৈধ chain বেছে নেয়, সবচেয়ে লম্বাটি নয়।
* finality মানে, উল্টাতে হলে প্রমাণযোগ্য এবং অত্যন্ত ব্যয়বহুল একটি আক্রমণ লাগবে।
* অ্যাপ্লিকেশনের উচিত ঝুঁকিতে থাকা মূল্যের সাথে মানানসই অপেক্ষার নিয়ম বেছে নেওয়া, এবং reorganisation-এর জন্য প্রস্তুত থাকা।
