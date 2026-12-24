---
title: ডেটাবেস Transaction
objectives:
  - transaction কী এবং ACID-এর প্রতিটি অক্ষরের অর্থ ব্যাখ্যা করা।
  - SQL-এ BEGIN, COMMIT, ROLLBACK ও SAVEPOINT ব্যবহার করা।
  - JDBC থেকে setAutoCommit(false), commit() ও rollback() দিয়ে transaction নিয়ন্ত্রণ করা।
  - isolation level ও সেগুলো যে anomaly ঠেকায় তা, এবং Spring-এর @Transactional কী করে তা বর্ণনা করা।
quiz:
  - question: একটি টাকা transfer অ্যাকাউন্ট A থেকে টাকা কাটে এবং B-তে জমা করে। দুটি update-এর মাঝখানে server crash করল। কোন ACID বৈশিষ্ট্য নিশ্চিত করে যে শুধু A থেকে টাকা কাটা থাকবে না?
    options: ["Atomicity", "Consistency", "Isolation", "Durability"]
    explanation: Atomicity মানে একটি transaction-এর সব statement কার্যকর হবে, অথবা কোনোটিই হবে না।
  - question: JDBC-তে নতুন Connection-এর default commit mode কী?
    options: ["Manual - সবসময় commit() কল করতে হবে", "Auto-commit - প্রতিটি statement নিজেই একটি transaction", "Read-only", "Serializable"]
    explanation: auto-commit default ভাবে চালু থাকে। একাধিক statement একটি transaction-এ আনতে setAutoCommit(false) কল করুন।
  - question: "shop dataset-এ (Wireless Mouse-এর stock 60) শেষ পর্যন্ত stock কত?"
    explanation: ROLLBACK BEGIN-এর পর থেকে সবকিছু বাতিল করে, তাই stock আবার 60।
  - question: Transaction T1 একটি row পড়ল, T2 সেটি update করে commit করল, এবং T1 আবার পড়ে ভিন্ন মান দেখল। এই anomaly-র নাম কী?
    options: ["Dirty read", "Non-repeatable read", "Phantom read", "Lost transaction"]
    explanation: এক transaction-এর ভেতরে একই row দুবার পড়ে ভিন্ন committed মান পাওয়া যাচ্ছে। REPEATABLE READ এটি ঠেকায়।
  - question: Spring-এ একটি @Transactional service মেথড RuntimeException ছোড়ল। default ভাবে কী হয়?
    options:
      - "transaction commit হয়"
      - "transaction rollback হয়"
      - "Spring মেথডটি আবার চেষ্টা করে"
      - "কিছুই না; @Transactional শুধু controller-এ কাজ করে"
    explanation: Spring default ভাবে unchecked exception-এ (RuntimeException ও Error) rollback করে। rollbackFor না দিলে checked exception-এ commit হয়।
  - question: "shop dataset-এ (Wireless Mouse-এর stock 60) এই script-এর পর শেষ stock কত?"
    explanation: ROLLBACK TO s1 শুধু savepoint-এর পরের কাজ বাতিল করে। প্রথম update টিকে থাকে ও commit হয়, তাই 60 - 10 = 50।
  - question: দুজন কর্মী একই product খুললেন, দুজনই দাম 1200 দেখলেন এবং দুজনই নতুন দাম save করলেন। UPDATE-এ version কলাম যাচাই করলে দ্বিতীয় save-এর কী হয়?
    options:
      - "এটি চুপচাপ প্রথমটি মুছে নিজেরটি লিখে দেয়"
      - "এটি 0টি row update করে, তাই অ্যাপ্লিকেশন ব্যবহারকারীকে জানাতে পারে যে ডেটা বদলে গেছে"
      - "ডেটাবেস product-টি মুছে দেয়"
      - "দুটি দামই একই row-তে জমা হয়"
    explanation: প্রথম save version বাড়িয়ে দেয়। দ্বিতীয়টি তখনো পুরনো version চায়, কোনো row মেলে না, আর অ্যাপ্লিকেশন update count 0 দেখে। এটাই optimistic locking।
exercise:
  prompt: >
    একটি in-memory ব্যাংক অ্যাকাউন্টগুলোর মধ্যে টাকা পাঠায়। `transfer` আগে কাটে, পরে জমা করে; কিন্তু গন্তব্য অ্যাকাউন্ট না
    থাকলে কাটার কাজটা আগেই হয়ে গেছে - টাকা হাওয়া। `transfer`-কে atomic করুন: কিছু fail করলে আগের ব্যালান্স ফিরিয়ে দিন
    (একটি in-memory "rollback")। দেওয়া ইনপুটে প্রোগ্রামকে ব্যর্থ transfer-এর পর `rina=500 omar=300 total=800` এবং সফলটির
    পর `rina=400 omar=400 total=800` প্রিন্ট করতে হবে।
  hint: কিছু বদলানোর আগে একটি snapshot (new HashMap<>(accounts)) নিন; catch ব্লকে সেটি ফিরিয়ে দিয়ে আবার ছুড়ুন।
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তবের কাজ খুব কমই একটিমাত্র SQL statement-এ হয়। একটি order দেওয়া মানে order insert করা, তার item insert করা, stock
কমানো এবং payment নথিভুক্ত করা। মাঝপথে server crash করলে, network কেটে গেলে বা কোনো constraint fail করলে, item ছাড়া order
কিংবা বাতিল order-এর জন্য কমে থাকা stock - এমন অবস্থায় কখনোই পড়া চলবে না। **Transaction** একগুচ্ছ statement-কে একটি
হিসেবে আচরণ করায়: হয় সবটা ঘটে, নয়তো কিছুই না। ডেটা লেখে এমন প্রতিটি Spring service মেথড একটি transaction-এর ভেতরে চলে,
আর "`@Transactional` কী করে?" জাভা ইন্টারভিউয়ের সবচেয়ে সাধারণ প্রশ্নগুলোর একটি।

## সহজ ব্যাখ্যা

**transaction** হলো কাজের একটি একক, যা `BEGIN` দিয়ে শুরু হয় এবং `COMMIT` (স্থায়ী করা) বা `ROLLBACK` (`BEGIN`-এর পরের
সবকিছু বাতিল) দিয়ে শেষ হয়। `SAVEPOINT` এমন একটি বিন্দু চিহ্নিত করে, যেখানে পুরো transaction ত্যাগ না করেই ফিরে যাওয়া যায়।

ডেটাবেস **ACID**-এর প্রতিশ্রুতি দেয়:

* **Atomicity** - সবটা অথবা কিছুই না।
* **Consistency** - ডেটা এক বৈধ অবস্থা থেকে আরেক বৈধ অবস্থায় যায়; commit-এর সময় constraint (`CHECK`, `FOREIGN KEY`,
  `UNIQUE`) বহাল থাকে।
* **Isolation** - একসাথে চলা transaction একে অন্যের অসমাপ্ত কাজ দেখে না (configure করা যায় এমন মাত্রায়)।
* **Durability** - একবার commit হলে ডেটা crash-এর পরেও টিকে থাকে।

**Isolation level** concurrency-র বিনিময়ে নিরাপত্তা দেয়। দুর্বল থেকে শক্তিশালী:

| Level | Dirty read | Non-repeatable read | Phantom read |
|---|---|---|---|
| READ UNCOMMITTED | সম্ভব | সম্ভব | সম্ভব |
| READ COMMITTED (PostgreSQL, Oracle default) | ঠেকানো হয় | সম্ভব | সম্ভব |
| REPEATABLE READ (MySQL InnoDB default) | ঠেকানো হয় | ঠেকানো হয় | সম্ভব* |
| SERIALIZABLE | ঠেকানো হয় | ঠেকানো হয় | ঠেকানো হয় |

\*PostgreSQL-এর REPEATABLE READ phantom-ও ঠেকায়। **dirty read** মানে commit না হওয়া ডেটা দেখা;
**non-repeatable read** মানে দুবার পড়ার মাঝে একটি row বদলে যাওয়া দেখা; **phantom** হলো পুনরায় চালানো range query-তে নতুন
একটি row হাজির হওয়া। SQLite (এই sandbox-এ ব্যবহৃত) transaction গুলো serializable ভাবে চালায়।

**JDBC**-তে প্রতিটি statement default ভাবে auto-commit হয়। একাধিক statement একত্র করতে `setAutoCommit(false)` কল করুন, তারপর
`commit()` বা `rollback()`। **Spring**-এ service মেথডের উপর `@Transactional` আপনার হয়ে ঠিক এটাই করে।

## বাস্তব জীবনের উপমা

ফ্ল্যাট কেনায় ক্রেতার ব্যাংক টাকা পাঠায় আর ভূমি অফিস মালিকানা হস্তান্তর করে। "টাকা গেল কিন্তু মালিকানা এলো না" - এটা কেউ
মেনে নেয় না। তাই দুটোই ঘটে একটি স্বাক্ষর বৈঠকে: হয় সবাই সই করে এবং চুক্তি commit হয়, নয়তো কেউ রাজি না হলে সবকিছু আগের
অবস্থায় ফেরে - অর্ধেক চুক্তি কেউ রাখে না। savepoint হলো সম্পূর্ণ কেনাবেচা বাতিল না করে "আসবাবের অংশটা নতুন করে দরদাম করা
যাবে" বলে রাখা।

## ছবিতে ব্যাখ্যা

```text
 BEGIN
   UPDATE products SET stock = stock - 2 WHERE id = 4        (stock 60 -> 58, অন্যদের কাছে অদৃশ্য)
   INSERT INTO orders ...                                    (order 17, অদৃশ্য)
   INSERT INTO order_items ...  -- fail: CHECK quantity > 0
 ROLLBACK  --> stock আবার 60, order 17 কখনো ছিলই না

 BEGIN --> ... --> COMMIT --> পরিবর্তন স্থায়ী এবং সবার কাছে দৃশ্যমান
```

## কোড উদাহরণ

Commit: Mouse-এর stock থেকে 5টি একটি নতুন order line-এ সরানো, কাজের একটি একক হিসেবে (shop dataset):

```sql dataset=shop
BEGIN;
UPDATE products SET stock = stock - 5 WHERE sku = 'EL-001';
INSERT INTO orders (id, customer_id, ordered_at, status) VALUES (17, 3, '2025-09-01 10:00:00', 'NEW');
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (17, 4, 5, 1200.00);
COMMIT;

SELECT p.sku, p.stock, oi.order_id, oi.quantity
FROM products p
JOIN order_items oi ON oi.product_id = p.id
WHERE p.sku = 'EL-001' AND oi.order_id = 17;
```

Rollback: বাতিল করা একটি গণ-মূল্য পরিবর্তন কোনো চিহ্ন রাখে না:

```sql dataset=shop
BEGIN;
UPDATE products SET price = price * 2 WHERE category_id = 2;
SELECT name, price FROM products WHERE category_id = 2 ORDER BY id;
ROLLBACK;

SELECT name, price FROM products WHERE category_id = 2 ORDER BY id;
```

Savepoint: প্রথম পরিবর্তন রাখুন, শুধু দ্বিতীয়টি বাতিল করুন:

```sql dataset=shop
BEGIN;
UPDATE products SET stock = stock + 20 WHERE sku = 'BK-003';
SAVEPOINT before_cleanup;
DELETE FROM payments WHERE method = 'CASH_ON_DELIVERY';
ROLLBACK TO before_cleanup;
COMMIT;

SELECT (SELECT stock FROM products WHERE sku = 'BK-003') AS sql_book_stock,
       (SELECT COUNT(*) FROM payments) AS payments;
```

একই transfer প্যাটার্ন JDBC দিয়ে (একটি database driver লাগে, তাই `norun`):

```java norun
public void placeOrder(Connection con, long productId, int qty, long customerId) throws SQLException {
    boolean oldAutoCommit = con.getAutoCommit();
    con.setAutoCommit(false);                                   // BEGIN
    try (PreparedStatement stock = con.prepareStatement(
                 "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?");
         PreparedStatement order = con.prepareStatement(
                 "INSERT INTO orders (customer_id, ordered_at, status) VALUES (?, datetime('now'), 'NEW')")) {
        stock.setInt(1, qty);
        stock.setLong(2, productId);
        stock.setInt(3, qty);
        if (stock.executeUpdate() != 1) {
            throw new IllegalStateException("Not enough stock");
        }
        order.setLong(1, customerId);
        order.executeUpdate();
        con.commit();                                           // COMMIT
    } catch (SQLException | RuntimeException e) {
        con.rollback();                                         // ROLLBACK
        throw e;
    } finally {
        con.setAutoCommit(oldAutoCommit);
    }
}
```

আর Spring ধাপে যে Spring সংস্করণটি লিখবেন:

```java norun
@Service
public class OrderService {
    @Transactional                       // begin before, commit after, roll back on RuntimeException
    public Order placeOrder(PlaceOrderRequest req) {
        productRepository.decreaseStock(req.productId(), req.quantity());
        return orderRepository.save(new Order(req.customerId(), req.productId(), req.quantity()));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম উদাহরণে `BEGIN` ও `COMMIT`-এর মাঝে তিনটি statement চলে। শেষ query দেখায় Mouse-এর stock এখন `55` এবং order 17-এর
   line আছে - তিনটি পরিবর্তনই একসাথে কার্যকর হয়েছে।
2. দ্বিতীয় উদাহরণে transaction-এর *ভেতরের* `SELECT` দ্বিগুণ দাম দেখে (একটি transaction নিজের পরিবর্তন দেখে)। `ROLLBACK`-এর
   পর দ্বিতীয় `SELECT` আসল দাম দেখায়।
3. savepoint উদাহরণে savepoint-এর আগের stock বাড়ানো টিকে থাকে (`20`), পরের delete বাতিল হয়, আর 12টি payment-ই থেকে যায়।
4. JDBC মেথডটি auto-commit বন্ধ করে, দুটি statement চালায়, এবং দুটোই সফল হলে তবেই commit করে। `stock >= ?` শর্তের সাথে
   `executeUpdate() == 1` যাচাই হলো overselling এড়ানোর নিরাপদ উপায়।
5. যেকোনো exception `rollback()` ঘটায় এবং আবার ছোড়া হয়, যাতে caller জানতে পারে। `finally` connection-এর auto-commit mode
   আগের মতো করে - connection pool-এ ফেরত যাওয়ার সময় এটি গুরুত্বপূর্ণ।
6. Spring-এর `@Transactional` একটি proxy-র মাধ্যমে মেথডের চারপাশে একই begin/commit/rollback তৈরি করে।

## আরেকটি উদাহরণ

আগের উদাহরণগুলো একটি পরিবর্তনকে **মাঝপথে fail করা** থেকে বাঁচিয়েছে। আরেকটি বিপদ আছে: দুজন একই row এডিট করছেন, আর পরের
save আগেরটিকে চুপচাপ নষ্ট করে দিচ্ছে (**lost update**)। এর একটি প্রচলিত প্রতিরক্ষা হলো **optimistic locking**: প্রতিটি
row-তে একটি version নম্বর থাকে, আর update সফল হয় শুধু তখনই, যখন version আপনার পড়া মানটিই আছে।

```sql dataset=shop
ALTER TABLE products ADD COLUMN version INTEGER NOT NULL DEFAULT 1;

-- both admins opened the Mouse page and read version 1
BEGIN;
UPDATE products SET price = 1300, version = version + 1
WHERE sku = 'EL-001' AND version = 1;
SELECT changes() AS rows_by_first_admin;
COMMIT;

BEGIN;
UPDATE products SET price = 1100, version = version + 1
WHERE sku = 'EL-001' AND version = 1;
SELECT changes() AS rows_by_second_admin;
COMMIT;

SELECT price, version FROM products WHERE sku = 'EL-001';
```

এখানে নতুন যা আছে:

* `AND version = 1` শর্তটি "আমার পরিবর্তন save করো"-কে বদলে দেয় "আমার পরিবর্তন save করো **শুধু যদি আর কেউ আগে save না করে
  থাকে**"-তে।
* `changes()` হলো SQLite-এ শেষ statement-এ বদলানো row-এর সংখ্যা। JDBC-তে এটিই `executeUpdate()`-এর রিটার্ন করা সংখ্যা।
* প্রথম update `1`টি row বদলায়। দ্বিতীয়টি বদলায় `0`টি, কোনো error ছাড়াই, তাই অ্যাপ্লিকেশনকে **সংখ্যাটি যাচাই করতেই হবে**
  এবং ব্যবহারকারীকে reload করতে বলতে হবে।
* শেষ row-তে দাম `1300` আর version `2`: প্রথম admin-এর পরিবর্তন টিকে গেছে।
* মানুষ যখন স্ক্রিন দেখছেন তখন কোনো lock ধরে রাখা হয় না। JPA `@Version` annotation দিয়ে একই ধারণা দেয়।

## সাধারণ ভুলগুলো

* **`setAutoCommit(false)` ভুলে যাওয়া।** প্রতিটি statement নিজে নিজে commit হয়; পরের ব্যর্থতা আগেরগুলো ফেরাতে পারে না।
* **rollback-এর পর exception গিলে ফেলা** (বা কখনো rollback-ই না করা)। caller ভাবে order সফল হয়েছে।
* **লম্বা transaction।** ধীর বাইরের API কল করার সময় lock ধরে রাখলে অন্য ব্যবহারকারীরা আটকে যান। remote কল transaction-এর
  আগে বা পরে করুন।
* **private মেথডে বা একই ক্লাসের ভেতর থেকে কল করা মেথডে `@Transactional`।** Spring-এর proxy পাশ কাটানো হয় এবং কোনো
  transaction শুরু হয় না।
* **Spring-এ checked exception-এ rollback আশা করা।** default ভাবে commit হয়; দরকারে
  `@Transactional(rollbackFor = Exception.class)` ব্যবহার করুন।
* **সুরক্ষা ছাড়া read-modify-write।** জাভায় `SELECT stock` করে বিয়োগ করে `UPDATE` করলে concurrency-তে update হারাতে পারে।
  SQL-এই atomic ভাবে update করুন (`stock = stock - ?`), অথবা locking/optimistic versioning ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি SQL Playground-এর `shop` dataset-এ।

1. **delete ফিরিয়ে আনুন।** এক script-এ: `BEGIN`, `payments`-এর সব row মুছুন, `ROLLBACK`, তারপর payment গুনুন।
   *প্রত্যাশিত:* `12`।
2. **অর্ধেক-অর্ধেক।** `BEGIN`, `BK-003`-এর stock-এ `5` যোগ করুন, একটি savepoint বানান, আরও `100` যোগ করুন, savepoint-এ
   rollback করে `COMMIT` করুন। *প্রত্যাশিত:* `BK-003`-এর stock `5`।
3. **ওভারড্রাফট নয়।** exercise-এর `transfer`-এ ব্যালান্স পাঠানো অঙ্কের চেয়ে কম হলেও exception ছুড়ুন। `rina` (ব্যালান্স
   `500`) থেকে `900` পাঠানোর চেষ্টা করে error-টি catch করুন। *প্রত্যাশিত:* `rina=500 omar=300 total=800`।

প্রতিটি পরীক্ষার পর একটি `SELECT` চালিয়ে ডেটা নিজে যাচাই করুন; script আপনার ভাবনা অনুযায়ীই কাজ করেছে বলে ধরে নেবেন না।

## ছোট অ্যাসাইনমেন্ট

`shop` dataset-এ order 13 বাতিল করার একটি transaction লিখুন: status `CANCELLED` করুন, একটি correlated `UPDATE` দিয়ে order
করা পরিমাণ product stock-এ ফিরিয়ে দিন, তার payment মুছুন - তারপর `COMMIT` করে SELECT দিয়ে যাচাই করুন। এর বদলে `ROLLBACK`
দিয়ে আবার করুন এবং কিছুই বদলায়নি তা যাচাই করুন। শেষে (IDE-তে `sqlite-jdbc` দিয়ে) বাতিল করার কাজটির JDBC সংস্করণ
`setAutoCommit(false)` সহ লিখুন, এবং rollback যে কাজ করে তা প্রমাণ করতে দ্বিতীয় statement-এর পর একটি exception ছুড়ুন।

## সারসংক্ষেপ

* transaction একাধিক statement-কে একটি "সবটা অথবা কিছুই না" একক বানায়: `BEGIN` ... `COMMIT` / `ROLLBACK`।
* ACID: atomicity, consistency, isolation, durability; isolation level concurrency-র বিনিময়ে anomaly মেনে নেয়।
* JDBC: try/catch-এ `setAutoCommit(false)`, `commit()`, `rollback()`; পরে mode আগের মতো করুন।
* Spring-এর `@Transactional` এটি declarative ভাবে করে এবং unchecked exception-এ rollback করে।
* এরপর: **REST API-র মৌলিক ধারণা** - এই কাজগুলো HTTP-র মাধ্যমে উন্মুক্ত করা।
