---
title: Transaction, ACID ও Isolation Level
objectives:
  - টাকা transfer-এর উদাহরণ দিয়ে ACID-এর চারটি বৈশিষ্ট্য ব্যাখ্যা করা।
  - BEGIN, COMMIT ও ROLLBACK দিয়ে স্টেটমেন্টগুলোকে একটি transaction-এ বাঁধা।
  - concurrency-র চিরচেনা anomaly-গুলোর নাম বলা (dirty read, non-repeatable read, phantom, lost update)।
  - SQLite, PostgreSQL ও Oracle-এর isolation level তুলনা করা।
quiz:
  - question: A অ্যাকাউন্ট থেকে টাকা কাটা হলো, তারপর B-তে যোগ হওয়ার আগেই সার্ভার ক্র্যাশ করল। কোন ACID বৈশিষ্ট্য নিশ্চিত করে যে restart-এর পর A টাকা ফেরত পাবে?
    options: ["Atomicity", "Consistency", "Isolation", "Durability"]
    explanation: Atomicity মানে একটি transaction-এর সব স্টেটমেন্ট কার্যকর হয় অথবা একটিও নয়। অসমাপ্ত transaction-টি recovery-র সময় rollback হয়।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: প্রথম দুটি insert এমন একটি transaction-এর অংশ যা rollback হয়েছে। তৃতীয়টি autocommit মোডে চলে এবং থেকে যায়, তাই 3 মানের একটি row বাকি থাকে।
  - question: Oracle ও PostgreSQL-এর ডিফল্ট isolation level কী?
    options: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"]
    explanation: দুটিরই ডিফল্ট READ COMMITTED - প্রতিটি স্টেটমেন্ট তার শুরুর আগে commit হওয়া ডেটা দেখে। দুটির কোনোটিই কখনো uncommitted ডেটা দেখায় না (কোনো dirty read নেই)।
  - question: দুজন কেরানি পড়লেন stock = 10, প্রত্যেকে একটি করে বিক্রি করে 9 লিখলেন। শেষে stock হলো 8-এর বদলে 9। এই anomaly-র নাম কী?
    options: ["Dirty read", "Phantom read", "Lost update", "Deadlock"]
    explanation: দ্বিতীয় লেখাটি প্রথমটিকে মুছে দিয়েছে। এড়ানোর উপায় atomic UPDATE ... SET stock = stock - 1, SELECT ... FOR UPDATE, অথবা একটি version column দিয়ে optimistic locking।
  - question: এই পাইথন প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: ROLLBACK TO শুধু savepoint-এর পরের কাজ বাতিল করে, এখানে 20-এর insert। transaction খোলাই থাকে, তাই 30 যোগ হয় এবং COMMIT 10 ও 30 রাখে।
  - question: "আপনি চালালেন UPDATE stock SET qty = qty - 1 WHERE item = 'pen' AND qty >= 1 এবং জানাল 0টি row বদলেছে। প্রোগ্রামের কী সিদ্ধান্ত নেওয়া উচিত?"
    options:
      - "ডেটাবেস ক্র্যাশ করেছে"
      - "যথেষ্ট stock ছিল না (বা এমন কোনো item নেই), তাই বিক্রি এগোনো চলবে না"
      - "update সফল হয়েছে, আর কিছু করার নেই"
      - "কোনো row না বদলানো পর্যন্ত স্টেটমেন্টটি বারবার চালাতে হবে"
    explanation: যাচাই ও পরিবর্তন একটি atomic স্টেটমেন্টেই হয়। 0টি row বদলানো মানে শর্তটি মিথ্যা ছিল, তাই প্রোগ্রামকে অর্ডারটি বাতিল বা rollback করতে হবে।
exercise:
  prompt: >
    একটি দলের সিট বুকিং হতে হবে all-or-nothing: কোনো একটি সিট আগে থেকে নেওয়া থাকলে দলের কারও বুকিং হবে না।
    প্রোগ্রামটি সিট 12A দুবার বুক করে, তাই বুকিং ব্যর্থ হয় - কিন্তু টেবিলে দুটি row থেকে যায়। insert-গুলোকে একটি
    transaction-এ মুড়ে দিন (BEGIN, সফল হলে COMMIT, এরর হলে ROLLBACK), যাতে প্রোগ্রামটি `booking failed` এবং তারপর `0`
    প্রিন্ট করে।
  hint: লুপের আগে "BEGIN", পরে "COMMIT", আর except ব্লকের ভেতরে "ROLLBACK" execute করুন।
---

## কেন এটা গুরুত্বপূর্ণ

ব্যবসার বেশিরভাগ কাজ এমন কয়েকটি স্টেটমেন্ট, যেগুলোর অর্থ হয় একসাথে: এক অ্যাকাউন্ট থেকে টাকা নিয়ে আরেকটিতে যোগ করা;
অর্ডার তৈরি করা ও stock কমানো; invoice ও তার লাইনগুলো insert করা। মাঝপথে প্রোগ্রাম ক্র্যাশ করলে, নেটওয়ার্ক কেটে গেলে বা
কোনো constraint ভাঙলে অর্ধেক কাজ কখনোই থেকে যাওয়া চলবে না। আর শত শত ব্যবহারকারী একসাথে এ কাজ করলে তাঁরা যেন একে অন্যের
পরিবর্তন মাড়িয়ে না যান।

**Transaction** দুটি সমস্যারই সমাধান। ব্যাংকগুলো রিলেশনাল ডেটাবেসে ভরসা করে এর কারণেই, আর "ACID ব্যাখ্যা করুন" এবং "আপনি কোন
isolation level ব্যবহার করেন?" প্রতিটি backend পদের প্রচলিত ইন্টারভিউ প্রশ্ন।

## সহজ ব্যাখ্যা

transaction হলো কয়েকটি স্টেটমেন্টের একটি দল, যাকে ডেটাবেস **কাজের একটি একক** হিসেবে দেখে:

```sql norun
BEGIN;                                            -- start (Oracle starts one implicitly)
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;                                           -- make it permanent ... or ROLLBACK; to undo everything
```

এর নিশ্চয়তাগুলোকে বলে **ACID**:

| অক্ষর | বৈশিষ্ট্য | অর্থ |
|---|---|---|
| A | Atomicity | সব স্টেটমেন্ট ঘটে, অথবা একটিও নয় |
| C | Consistency | আগে ও পরে constraint বজায় থাকে; ডেটাবেস এক বৈধ অবস্থা থেকে আরেক বৈধ অবস্থায় যায় |
| I | Isolation | একসাথে চলা transaction-গুলো একে অন্যের অর্ধসমাপ্ত কাজ দেখে না |
| D | Durability | COMMIT ফিরে আসার পর পরিবর্তনটি ক্র্যাশ হলেও টিকে থাকে (ডিস্কের log-এ লেখা) |

Isolation-এর **level** আছে, কারণ নিখুঁত isolation-এ performance-এর দাম দিতে হয়। প্রতিটি level কম anomaly অনুমোদন করে:

```text
 Level              Dirty read   Non-repeatable read   Phantom read
 ----------------   ----------   -------------------   ------------
 READ UNCOMMITTED   সম্ভব          সম্ভব                    সম্ভব
 READ COMMITTED     -            সম্ভব                    সম্ভব
 REPEATABLE READ    -            -                     সম্ভব (*)
 SERIALIZABLE       -            -                     -
 (*) PostgreSQL-এর REPEATABLE READ phantom-ও আটকায় (snapshot isolation)।
```

* **Dirty read** - অন্য transaction-এর uncommitted পরিবর্তন পড়া।
* **Non-repeatable read** - একই row দুবার পড়ে ভিন্ন মান পাওয়া।
* **Phantom** - কুয়েরি আবার চালিয়ে নতুন row হাজির হতে দেখা।
* **Lost update** - দুটি transaction একই মান পড়ে, বদলে, লেখে; একটি পরিবর্তন হারিয়ে যায়।

ডেটাবেসের ডিফল্ট: **Oracle** ও **PostgreSQL** ব্যবহার করে READ COMMITTED (Oracle-এ SERIALIZABLE ও READ ONLY-ও আছে; কোনোটিই
কখনো dirty read অনুমোদন করে না)। **SQLite** হলো SERIALIZABLE: একবারে একটি মাত্র writer ডেটাবেস lock ধরে রাখে, তাই
transaction-গুলো এমনভাবে আচরণ করে যেন একটার পর একটা চলেছে।

## বাস্তব জীবনের উপমা

transaction হলো এমন একটি মুভিং কোম্পানির সাথে বাসা বদলানো যারা কথা দেয় "সব অথবা কিছুই না": হয় আপনার সব আসবাব নতুন ফ্ল্যাটে
পৌঁছাবে, নয়তো ট্রাক ফিরে যাবে এবং সব আগের জায়গায় ফিরবে। খাট এক ফ্ল্যাটে আর তোশক আরেক ফ্ল্যাটে - এমন কখনো হবে না
(atomicity)। ডেলিভারি নোটে সই করার পর, কাল বৃষ্টি হলেও আসবাব থেকে যাবে (durability)। আর বদল চলার সময় প্রতিবেশীরা আপনার
অর্ধেক খালি ফ্ল্যাট দেখতে পায় না (isolation)।

## কোড উদাহরণ

পাইথনের `sqlite3` দিয়ে commit ও rollback-এর একটি runnable ডেমো। `isolation_level=None` connection-টিকে autocommit মোডে রাখে,
যাতে transaction কখন শুরু ও শেষ হবে তা **আমরাই** ঠিক করি:

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance INTEGER NOT NULL CHECK (balance >= 0))")
db.execute("INSERT INTO accounts VALUES (1, 'Rina', 1000), (2, 'Sami', 200)")

def show(label):
    rows = db.execute("SELECT owner, balance FROM accounts ORDER BY id").fetchall()
    total = sum(b for _, b in rows)
    print(f"{label:22} {rows}  total={total}")

def transfer(src, dst, amount):
    db.execute("BEGIN")
    try:
        db.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, dst))
        db.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, src))
        db.execute("COMMIT")
        return "committed"
    except sqlite3.IntegrityError as e:
        db.execute("ROLLBACK")
        return f"rolled back ({e})"

show("start")
print(transfer(1, 2, 300)); show("after 300 Rina->Sami")
print(transfer(2, 1, 900)); show("after 900 Sami->Rina")
```

## ধাপে ধাপে বিশ্লেষণ

1. দুটি অ্যাকাউন্ট শুরু হয় 1000 ও 200 দিয়ে - মোট 1200, যা কখনো বদলানো চলবে না।
2. `transfer(1, 2, 300)` `BEGIN` দিয়ে transaction শুরু করে, Sami-র সাথে 300 যোগ করে, Rina থেকে 300 কাটে, তারপর `COMMIT`
   করে। মোট এখনো 1200।
3. `transfer(2, 1, 900)` প্রথমে Rina-র সাথে 900 **যোগ** করে - স্টেটমেন্টটি সফল হয়। তারপর Sami থেকে 900 কাটতে চায়, যাঁর আছে
   মাত্র 500। `CHECK (balance >= 0)` constraint ভেঙে যায়।
4. transaction না থাকলে Rina বাড়তি 900 রেখে দিতেন এবং শূন্য থেকে টাকা তৈরি হতো। দুটি স্টেটমেন্টই এক transaction-এ থাকায়
   `ROLLBACK` প্রথম update-টিও বাতিল করে। মোট এখনো 1200।
5. খেয়াল করুন, সমস্যাটি ধরেছে constraint (consistency), কিন্তু আগেই সফল হওয়া স্টেটমেন্টটি বাতিল করতে পেরেছে শুধু
   transaction (atomicity)। তারা দল হিসেবে কাজ করে।
6. Oracle-এ SQL-এর জন্য কোনো `BEGIN` নেই: প্রথম DML স্টেটমেন্টেই transaction নিজে থেকে শুরু হয় এবং `COMMIT` বা `ROLLBACK`-এ
   শেষ হয়। Oracle-এ `CREATE TABLE`-এর মতো DDL আপনা থেকেই commit করে। PostgreSQL-এ DDL-ও transactional এবং rollback করা যায়।

## আরেকটি উদাহরণ

একটি অনলাইন অর্ডারের দুটি অংশ: যেসব item গ্রাহককে পেতেই হবে, আর একটি ঐচ্ছিক extra (কার্ডসহ gift wrap)। extra-টি stock-এ না
থাকলে পুরো অর্ডার হারাতে চাই না - শুধু extra-টুকু। **savepoint** হলো transaction-এর ভেতরে একটি bookmark, যা ঠিক এটাই করতে
দেয়। উদাহরণটি `UPDATE`-এর ভেতরেই stock যাচাই করে lost update-ও ঠেকায়।

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER NOT NULL)")
db.execute("CREATE TABLE order_lines (item TEXT, qty INTEGER)")
db.execute("INSERT INTO stock VALUES ('mouse', 5), ('keyboard', 1), ('gift wrap', 0)")

def reserve(item, qty):
    cur = db.execute("UPDATE stock SET qty = qty - ? WHERE item = ? AND qty >= ?", (qty, item, qty))
    if cur.rowcount == 0:
        return False
    db.execute("INSERT INTO order_lines VALUES (?, ?)", (item, qty))
    return True

db.execute("BEGIN")
print("mouse:", reserve("mouse", 2))
print("keyboard:", reserve("keyboard", 1))

db.execute("SAVEPOINT extras")
db.execute("INSERT INTO order_lines VALUES ('greeting card', 1)")
if not reserve("gift wrap", 1):
    db.execute("ROLLBACK TO extras")
    print("extras dropped")
db.execute("RELEASE extras")
db.execute("COMMIT")

print(db.execute("SELECT item, qty FROM order_lines").fetchall())
print(db.execute("SELECT item, qty FROM stock ORDER BY item").fetchall())
```

এখানে নতুন যা আছে:

* `SAVEPOINT extras` একটি জায়গা চিহ্নিত করে; `ROLLBACK TO extras` শুধু তার পরের কাজ বাতিল করে। greeting card-এর লাইনটি
  উধাও হয়, mouse ও keyboard থেকে যায়।
* `RELEASE extras` bookmark-টি সরিয়ে দেয়। শেষ `COMMIT`-এর আগে কিছুই স্থায়ী নয়।
* `WHERE item = ? AND qty >= ?` এক স্টেটমেন্টেই যাচাই ও পরিবর্তন করে, আর `rowcount` প্রোগ্রামকে জানায় কাজ হলো কি না। আলাদা
  পড়া ও লেখার ফাঁকে অন্য কোনো transaction ঢুকে পড়তে পারে না।
* আউটপুট: `mouse: True`, `keyboard: True`, `extras dropped`, তারপর `[('mouse', 2), ('keyboard', 1)]` এবং
  `[('gift wrap', 0), ('keyboard', 0), ('mouse', 3)]`।
* Oracle ও PostgreSQL-ও `SAVEPOINT` ও `ROLLBACK TO` সমর্থন করে।

## সাধারণ ভুলগুলো

* **বহুধাপের কাজে autocommit-এর ওপর ভরসা করা।** প্রতিটি স্টেটমেন্ট একা commit হয়; মাঝখানে ব্যর্থ হলে অর্ধেক কাজ থেকে যায়।
* **এররের পর ROLLBACK ভুলে যাওয়া।** transaction খোলা থাকে, lock ধরে রাখে, আর পরের স্টেটমেন্টগুলো এর ভেতরেই চলে।
* **দীর্ঘ transaction।** ব্যবহারকারী বা web call-এর অপেক্ষায় transaction খোলা রাখলে lock ধরা থাকে এবং অন্যেরা আটকে যায়। ধীর
  কাজটা আগে করুন, তারপর একটি ছোট transaction খুলুন।
* **অ্যাপ্লিকেশন কোডে read-modify-write।** `stock = select...; stock -= 1; update...` থেকে lost update হয়। ব্যবহার করুন
  `UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0` অথবা `SELECT ... FOR UPDATE` (Oracle, PostgreSQL)।
* **সব ডেটাবেস একই আচরণ করে ধরে নেওয়া।** পাইথনের `sqlite3` মডিউল ঐতিহাসিকভাবে DML-এর আগে নিজে থেকে transaction খুলত; পাইথন
  3.12 একটি `autocommit` attribute যোগ করেছে। আপনার driver-এর ডকুমেন্টেশন পড়ুন।
* **Deadlock।** দুটি transaction উল্টো ক্রমে row lock করে অনন্তকাল অপেক্ষা করে। ডেটাবেস একটিকে থামিয়ে দেয়; আপনার কোডের আবার
  চেষ্টা করা উচিত। সব সময় একই সামঞ্জস্যপূর্ণ ক্রমে row lock করুন।

## নিজে চেষ্টা করুন

`shop` ডেটাসেটে তিনটি অনুশীলন। একটি অনুশীলনের সব স্টেটমেন্ট playground-এ রেখে একসাথে রান করুন।

1. **একটি বিপর্যয় ফিরিয়ে আনুন।** `BEGIN`, `payments`-এর সব row delete করুন, গুনুন, `ROLLBACK`, তারপর আবার গুনুন।
   *প্রত্যাশিত:* transaction-এর ভেতরে `0` এবং rollback-এর পরে `12`।
2. **একটি পরিবর্তন রেখে দিন।** `BEGIN`, পণ্য 5-এর stock 1 কমান, `COMMIT`, তারপর এর stock select করুন। *প্রত্যাশিত:* `11`।
3. **অর্ধেক rollback।** `BEGIN`, পণ্য 8-এর stock 0 করুন, একটি savepoint বানান, পণ্য 9-এর stock 0 করুন, savepoint-এ rollback
   করুন, তারপর `COMMIT`। *প্রত্যাশিত:* পণ্য 8-এর stock `0`, আর পণ্য 9-এর তখনো `500`।

প্রতিবার রান করার আগে যে মান আশা করছেন তা লিখে রাখুন। ভুল হলে খুঁজে বের করুন transaction আসলে কোন স্টেটমেন্টে শুরু বা শেষ
হয়েছিল।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণটি বাড়ান: একটি `transfers` ইতিহাস টেবিল যোগ করুন এবং দুটি update-এর সাথে **একই transaction-এর ভেতরে** প্রতিটি সফল
transfer-এর জন্য একটি row insert করুন। তারপর ইতিহাস insert-টি ব্যর্থ করান (যেমন একটি `NOT NULL` column খালি রেখে) এবং প্রমাণ
করুন যে কোনো balance বদলায়নি। শেষে দুই বাক্যে লিখুন আপনার পরীক্ষার প্রতিটি অংশ ACID-এর কোন অক্ষরটি দেখায়।

## সারসংক্ষেপ

* transaction হলো কাজের একটি একক: `BEGIN`, স্টেটমেন্ট, তারপর `COMMIT` বা `ROLLBACK`।
* ACID = Atomicity, Consistency, Isolation, Durability।
* isolation level নিরাপত্তার বিনিময়ে concurrency দেয়; anomaly হলো dirty, non-repeatable ও phantom read এবং lost update।
* Oracle ও PostgreSQL-এর ডিফল্ট READ COMMITTED; SQLite একটি মাত্র writer নিয়ে SERIALIZABLE-এর মতো আচরণ করে।
* transaction ছোট রাখুন, এরর হলে সব সময় rollback করুন, আর deadlock-এর শিকার হলে আবার চেষ্টা করুন।
* এরপর: **normalisation** - টেবিল এমনভাবে ডিজাইন করা যাতে সামঞ্জস্যপূর্ণ ডেটা সামঞ্জস্যপূর্ণ রাখা সহজ হয়।
