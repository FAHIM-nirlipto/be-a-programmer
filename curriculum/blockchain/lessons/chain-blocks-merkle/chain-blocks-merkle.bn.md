---
title: Block এবং Merkle tree
objectives:
  - block header আর block body-র পার্থক্য বর্ণনা করা।
  - transaction-এর একটি লিস্ট থেকে Merkle root তৈরি করা।
  - অল্প কয়েকটি hash দিয়ে কাজ করে এমন Merkle proof তৈরি ও যাচাই করা।
  - leaf আর inner node কেন আলাদাভাবে hash করা উচিত তা ব্যাখ্যা করা।
quiz:
  - question: একটি পূর্ণ binary Merkle tree-তে একটি block-এর 1,024টি transaction আছে। একটি transaction-এর proof-এ কয়টি sibling hash লাগে?
    options: ["1", "1,023", "512", "10"]
    explanation: প্রতিটি ধাপে লিস্ট অর্ধেক হয়। 1,024 হলো 2-এর 10 ঘাত, তাই 10টি level আছে এবং প্রতি level-এ একটি করে sibling hash লাগে।
  - question: একা পড়ে যাওয়া শেষ node যদি অপরিবর্তিত অবস্থায় উপরে উঠে যায়, তাহলে 5টি leaf-এর এই লিস্টে কয়টি level লাগে?
    explanation: 5টি node হয় 3টি, তারপর 2টি, তারপর 1টি। একা পড়া node-টিও পরের level-এ গোনা হয়।
  - question: একটি light client-এর কাছে শুধু block header আছে। একটি বৈধ Merkle proof তাকে কী জানায়?
    options:
      - "transaction-টি ওই root-এর অধীনের সেটে আছে"
      - "transaction-টি final এবং আর কখনো বাতিল হতে পারে না"
      - "block-টি নেটওয়ার্কের প্রতিটি নিয়ম মেনেছে"
    explanation: proof শুধু অন্তর্ভুক্তি (membership) সম্পর্কে বলে। header-টি সম্মত, final chain-এর অংশ কি না, সেটি consensus-এর প্রশ্ন।
  - question: সতর্ক ডিজাইনে leaf আর inner node hash করার সময় প্রথমে আলাদা একটি byte কেন যোগ করা হয়?
    options:
      - "এতে hashing দ্রুত হয়"
      - "যারা শুধু block header download করে তাদের কাছ থেকে transaction লুকায়"
      - "কেউ যাতে একটি inner node-কে leaf বলে চালিয়ে দিতে না পারে"
      - "এতে tree ছোট হয়"
    explanation: এই domain separation না থাকলে জোড়া লাগানো দুটি child hash-কে একটি leaf-এর "data" হিসেবে দেখানো যেত, যা একটি মিথ্যা proof দেয়।
  - question: এটি কী প্রিন্ট করে? (hash করার বদলে স্ট্রিং জোড়া লাগানো হচ্ছে, আর একা পড়া node কপি করা হচ্ছে।)
    explanation: তিনটি আইটেমে কোডটি c-কে কপি করে, তাই চার আইটেমের লিস্টের মতো হুবহু একই tree তৈরি হয়। এটিই duplicate trap।
  - question: একটি server একটি block body-র দুটি transaction-এর ক্রম অদলবদল করল। body থেকে হিসাব করা Merkle root-এর কী হবে?
    options:
      - "একই থাকবে, কারণ transaction-এর সেট একই"
      - "আলাদা হয়ে যাবে, তাই header-এর সাথে আর মিলবে না"
      - "শুধু block-এর সময় বদলাবে"
    explanation: leaf-গুলো অবস্থান অনুযায়ী জোড়া বাঁধে, আর H(left + right) ও H(right + left) আলাদা, তাই root ক্রমকেও ধারণ করে।
exercise:
  prompt: >
    একটি toy tree-র জন্য `merkle_root` সম্পূর্ণ করুন, যা hash করার বদলে স্ট্রিং জোড়া লাগায়, যাতে আকৃতিটি দেখতে পান।
    পাশাপাশি দুটিকে `(left+right)` হিসেবে জোড়া দিন। একা পড়া শেষ node অপরিবর্তিত অবস্থায় উপরে উঠবে।
  hint: "level[i + 1] পড়ার আগে `if i + 1 < len(level)` পরীক্ষা করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি ফোন বড় কোনো chain-এর প্রতিটি transaction রাখতে পারে না। তবু ফোনের মালিক জানতে চায়: "আমার payment কি block
1,000-এ আছে?" server-এর মুখের কথায় ভরসা করলে সেই মধ্যস্থতাকারীই ফিরে আসে। একটি **Merkle tree** থাকলে server কয়েকশ byte
দিয়েই উত্তরটি *প্রমাণ* করতে পারে। একই ধারণা ব্যবহার হয় airdrop লিস্ট, rollup, bridge, Git-এর মতো সিস্টেম আর backup
টুলে।

## সহজ ব্যাখ্যা

একটি block-এর দুটি অংশ:

* **body**: transaction-এর লিস্ট। এটি বড় হতে পারে।
* **header**: একটি ছোট সারাংশ। এতে থাকে আগের block-এর hash, একটি সময়, এবং এক বা একাধিক **root**: বড় ডেটা সেটের
  প্রতিনিধিত্বকারী একক hash।

Bitcoin-এর header মাত্র 80 byte এবং তাতে transaction-গুলোর জন্য একটি Merkle root থাকে। Ethereum-এর execution block
header-এ কয়েকটি root থাকে: একটি transaction-এর, একটি receipt (ফলাফল)-এর, আর একটি পুরো state-এর। Ethereum এগুলো বানায়
সম্পর্কিত একটি কাঠামো, **Merkle Patricia trie** দিয়ে, যা key দিয়ে খোঁজাও সমর্থন করে। এখানে আমরা সহজতর binary tree
শিখব।

বানাতে হলে প্রতিটি transaction hash করুন। তারপর hash-গুলো জোড়ায় জোড়ায় hash করতে থাকুন যতক্ষণ না একটি বাকি থাকে:

```text
                       ROOT = H(AB + CD)              <- block header-এ যায়
                      /                 \
              AB = H(A + B)          CD = H(C + D)
               /        \              /        \
          A = H(t1)  B = H(t2)    C = H(t3)  D = H(t4)

   t3 যে আছে তার proof:   D (ডান পাশে), AB (বাম পাশে)

   যাচাই:  C  = H(t3)
           CD = H(C + D)        proof-এর D ব্যবহার করে
           R  = H(AB + CD)      proof-এর AB ব্যবহার করে
           R == ROOT ?          ROOT আসে header থেকে
```

যাচাইকারী কখনো t1, t2 বা t4 দেখে না। 4টি transaction-এ লাভ সামান্য। দশ লক্ষ transaction-এ লাগে মাত্র 20টি hash, কারণ
প্রতিটি level সংখ্যাটিকে অর্ধেক করে।

## বাস্তব জীবনের উপমা

1,024টি দলের একটি ফুটবল টুর্নামেন্টে 1,023টি ম্যাচ হয়। একটি দল সত্যিই ফাইনালে উঠেছিল কি না যাচাই করতে সব ফলাফল লাগে
না। লাগে ওই দলের দশটি ম্যাচ: প্রতি রাউন্ডে একটি। Merkle proof হলো একজন খেলোয়াড় থেকে বিজয়ী পর্যন্ত সেই ছোট পথ। header
শুধু বিজয়ীকে রাখে, আর কোথাও কোনো ফলাফল বদলালে অন্য বিজয়ী বেরিয়ে আসত।

## কোড উদাহরণ

আমরা একটি prefix byte যোগ করি: leaf-এর জন্য `0x00` আর inner node-এর জন্য `0x01`। certificate transparency standard
RFC 6962-ও একই নিয়ম ব্যবহার করে। কোনো level-এ node-এর সংখ্যা বিজোড় হলে শেষটি অপরিবর্তিত অবস্থায় উপরে উঠে যায়।

```python
import hashlib


def leaf(data: str) -> bytes:
    return hashlib.sha256(b"\x00" + data.encode()).digest()


def node(left: bytes, right: bytes) -> bytes:
    return hashlib.sha256(b"\x01" + left + right).digest()


def build_levels(items):
    levels = [[leaf(x) for x in items]]
    while len(levels[-1]) > 1:
        level, nxt = levels[-1], []
        for i in range(0, len(level), 2):
            pair = level[i:i + 2]
            nxt.append(node(*pair) if len(pair) == 2 else pair[0])
        levels.append(nxt)
    return levels


def make_proof(levels, index):
    proof = []
    for level in levels[:-1]:
        sibling = index ^ 1                       # 0<->1, 2<->3, 4<->5 ...
        if sibling < len(level):
            side = "R" if sibling > index else "L"
            proof.append((side, level[sibling]))
        index //= 2
    return proof


def verify(data, proof, root):
    current = leaf(data)
    for side, sibling in proof:
        current = node(current, sibling) if side == "R" else node(sibling, current)
    return current == root


txs = ["rina->omar 30", "omar->sadia 25", "sadia->rina 5", "omar->rina 1", "rina->tareq 9"]
levels = build_levels(txs)
root = levels[-1][0]
print("root:", root.hex()[:16], "levels:", [len(x) for x in levels])

proof = make_proof(levels, 2)
print("proof for tx 2:", [(side, h.hex()[:8]) for side, h in proof])
print("real transaction   :", verify("sadia->rina 5", proof, root))
print("changed transaction:", verify("sadia->rina 500", proof, root))
print("proof size of last :", len(make_proof(levels, 4)))
```

## ধাপে ধাপে বিশ্লেষণ

1. `leaf` আর `node` আলাদা prefix ব্যবহার করে, তাই leaf-এর hash-কে কখনো inner node ভাবা সম্ভব নয়।
2. `build_levels` প্রতিটি level রেখে দেয়। শেষ level-এ থাকে একটি আইটেম: root।
3. `make_proof`-এ `index ^ 1` পাশেরটিকে খুঁজে দেয়। index 2-এর জন্য সেটি 3; index 5-এর জন্য 4।
4. proof প্রতিটি পাশের hash কোন **side**-এ তা রাখে। `H(left + right)` আর `H(right + left)` আলাদা, তাই side গুরুত্বপূর্ণ।
5. `index //= 2` পরের level-এ parent-এর অবস্থানে নিয়ে যায়।
6. শেষ transaction-টির দুটি level-এ কোনো পাশের node নেই। সে একা উপরে ওঠে এবং তার proof-এ মাত্র একটি hash থাকে।
7. `verify`-এর লাগে ডেটা, proof আর একটি **বিশ্বস্ত root**। পুরো block তার কখনোই লাগে না।

root যদি proof-এর সেই একই server থেকে আসে, তাহলে যাচাইটি মূল্যহীন: server দুটোই বানিয়ে দিতে পারে। root আসতে হবে এমন
header থেকে, যা আপনি consensus-এর মাধ্যমে গ্রহণ করেছেন।

## আরেকটি উদাহরণ

duplicate trap নিজের চোখে দেখলে বিশ্বাস করা সহজ হয়। এই প্রোগ্রামটি একা পড়া node-এর জন্য দুটি আলাদা নিয়মে Merkle root
হিসাব করে: Bitcoin-এর "শেষটি কপি করো", আর আমাদের "উপরে তুলে দাও"। তারপর একটি সঠিক লিস্টের সাথে এমন একটি লিস্ট তুলনা
করে যেখানে শেষ payment-টি দুবার আছে।

```python
import hashlib


def sha(data: bytes) -> bytes:
    return hashlib.sha256(data).digest()


def root(items, duplicate_last):
    level = [sha(b"\x00" + x.encode()) for x in items]
    while len(level) > 1:
        if len(level) % 2 == 1 and duplicate_last:
            level = level + [level[-1]]
        nxt = []
        for i in range(0, len(level), 2):
            pair = level[i:i + 2]
            nxt.append(sha(b"\x01" + pair[0] + pair[1]) if len(pair) == 2 else pair[0])
        level = nxt
    return level[0]


honest = ["pay rina 5", "pay omar 7", "pay sadia 9"]
padded = honest + ["pay sadia 9"]                 # the last payment appears twice

for name, rule in (("duplicate last", True), ("move up", False)):
    print(f"{name:14} same root: {root(honest, rule) == root(padded, rule)}")
```

এখানে নতুন যা আছে:

* লিস্ট দুটি আলাদা: দ্বিতীয়টি Sadia-কে দুবার টাকা দেয়। duplicate নিয়মে তবুও দুটির root একই, কারণ প্রোগ্রাম নিজেই সেই
  একই কপি বানিয়ে নেয়।
* তাই ওই root-ওয়ালা header আপনাকে বলে না body-তে কোন লিস্টটি আছে। node-কে আলাদা একটি পরীক্ষা দিয়ে পুনরাবৃত্ত
  transaction বাতিল করতে হয়।
* "উপরে তুলে দাও" নিয়ম কখনো নিজে থেকে ডেটা বানায় না, তাই দুটি root আলাদা হয়।
* আউটপুট হলো `duplicate last same root: True` এবং তারপর `move up        same root: False`।

## বিজোড় level এবং duplicate trap

Bitcoin বিজোড় level অন্যভাবে সামলায়: শেষ hash-টিকে তার নিজের একটি কপির সাথে জোড়া দেয়। এর একটি পার্শ্বপ্রতিক্রিয়া
আছে। `[a, b, c]` আর `[a, b, c, c]` লিস্ট দুটি **একই root** দেয়। দুটি আলাদা লিস্টের কখনো একই root হওয়া উচিত নয়, তাই
Bitcoin node-দের duplicate transaction-এর জন্য বাড়তি একটি পরীক্ষা লাগে। একা পড়া node-কে উপরে তুলে দিলে, যেমনটা আমরা
করি, এই সমস্যা হয় না। নিজের ডিজাইনের জন্য শিক্ষা: বিজোড় সংখ্যা, খালি লিস্ট আর leaf prefix কীভাবে সামলাবেন তা লিখে
রাখুন, এবং পরীক্ষা করুন।

## সাধারণ ভুলগুলো

* **side ভুলে যাওয়া।** proof হলো (side, hash)-এর একটি লিস্ট, নয়তো side হিসাব করার জন্য leaf-এর index জানতে হবে।
* **prover-এর দেওয়া root বিশ্বাস করা।** root নিন স্বাধীন, গৃহীত কোনো header থেকে।
* **byte-এর বদলে hex টেক্সট hash করা।** `sha256("ab12")` আর `sha256(bytes.fromhex("ab12"))` আলাদা। একটি বেছে নিন এবং লিখে
  রাখুন।
* **"included" মানে "settled" ভাবা।** final হওয়ার আগে block-টি তখনো বদলে যেতে পারে।
* **অনুপস্থিতি প্রমাণ করা সহজ ভাবা।** সাধারণ Merkle proof দেখায় যে কিছু একটা *আছে*। কিছু যে *নেই* তা দেখাতে sorted tree
  বা key-ভিত্তিক trie লাগে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোড উদাহরণের `build_levels`, `make_proof` আর `verify` ব্যবহার করুন।

1. **সবচেয়ে ছোট tree।** `["a"]`-র tree বানান। level-গুলোর আকার, index 0-এর proof-এর দৈর্ঘ্য এবং `verify`-এর ফলাফল
   প্রিন্ট করুন। *প্রত্যাশিত:* `[1]`, `0` এবং `True`।
2. **একটি পূর্ণ tree।** `"t0"` থেকে `"t7"` পর্যন্ত আটটি transaction-এর tree বানান। level-গুলোর আকার এবং আটটি index-এর
   proof দৈর্ঘ্যগুলোর set প্রিন্ট করুন। *প্রত্যাশিত:* `[8, 4, 2, 1]` এবং `{3}`।
3. **side নিয়ে মিথ্যা বলুন।** পাঁচটি transaction-এর index 2-এর proof নিন, প্রথম ধাপের side `"R"` থেকে `"L"` করে দিন, এবং
   আসল transaction-টি যাচাই করুন। *প্রত্যাশিত:* `False`।

কোনো proof ব্যর্থ হলে `verify`-এর ভেতরে প্রতিটি `current` মান প্রিন্ট করুন এবং `levels`-এর মানগুলোর সাথে মিলিয়ে দেখুন।
প্রথম অমিলটিই ভুল ধাপটি দেখিয়ে দেবে।

## ছোট অ্যাসাইনমেন্ট

`prove_all(items)` লিখুন, যা tree বানায় এবং প্রতিটি আইটেমের proof যাচাই করে। 1 থেকে 9টি আইটেমের লিস্টের জন্য এটি চালান।
তারপর `leaf` আর `node` থেকে prefix সরিয়ে দিন, এবং একটি inner node-কে leaf হিসেবে চালানোর চেষ্টা করুন: দুটি leaf hash-এর
জোড়া লাগানো byte-কে "data" হিসেবে দিন (এর জন্য `leaf`-এর এমন একটি সংস্করণ লাগবে যা byte নেয়)। prefix ফিরিয়ে আনুন এবং
নিশ্চিত করুন যে চালাকিটি আর কাজ করে না।

## সারসংক্ষেপ

* header হলো ছোট সারাংশ; transaction থাকে body-তে।
* Merkle root একটি মাত্র hash, যা প্রতিটি transaction এবং তাদের ক্রমের উপর নির্ভর করে।
* একটি proof-এ লাগে প্রায় log2(n)টি sibling hash, প্রতিটি তার side-সহ।
* leaf আর node-এর জন্য আলাদা prefix ব্যবহার করুন, এবং বিজোড় সংখ্যায় কী হবে তা নির্ধারণ করুন।
* proof কোনো root-এর অধীনে অন্তর্ভুক্তি দেখায়। root-এর উপর আস্থা আসে consensus থেকে।
