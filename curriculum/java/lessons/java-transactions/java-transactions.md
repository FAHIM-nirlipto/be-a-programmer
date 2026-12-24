---
id: java-transactions
title: Database Transactions
module: java-transactions
order: 1
difficulty: intermediate
minutes: 50
language: sql
prerequisites: [java-sql]
objectives:
  - Explain what a transaction is and what each letter of ACID means.
  - Use BEGIN, COMMIT, ROLLBACK and SAVEPOINT in SQL.
  - Control transactions from JDBC with setAutoCommit(false), commit() and rollback().
  - Describe isolation levels and the anomalies they prevent, and what Spring's @Transactional does.
challenges: [java-transactions-ch-stock-transfer, java-transactions-ch-rollback-delete]
quiz:
  - type: choice
    question: A money transfer debits account A and credits account B. The server crashes between the two updates. Which ACID property makes sure A is not debited alone?
    options: ["Atomicity", "Consistency", "Isolation", "Durability"]
    answer: 0
    explanation: Atomicity means all statements of a transaction take effect, or none do.
  - type: choice
    question: In JDBC, what is the default commit mode of a new Connection?
    options: ["Manual - you must always call commit()", "Auto-commit - every statement is its own transaction", "Read-only", "Serializable"]
    answer: 1
    explanation: Auto-commit is on by default. Call setAutoCommit(false) to group several statements into one transaction.
  - type: output
    question: "On the shop dataset (Wireless Mouse has stock 60), what is the final stock?"
    code: |
      BEGIN;
      UPDATE products SET stock = stock - 10 WHERE sku = 'EL-001';
      ROLLBACK;
      SELECT stock FROM products WHERE sku = 'EL-001';
    answer: "60"
    explanation: ROLLBACK undoes everything since BEGIN, so the stock is back to 60.
  - type: choice
    question: Transaction T1 reads a row, T2 updates and commits it, and T1 reads it again and sees a different value. What is this anomaly called?
    options: ["Dirty read", "Non-repeatable read", "Phantom read", "Lost transaction"]
    answer: 1
    explanation: The same row read twice inside one transaction returns different committed values. REPEATABLE READ prevents it.
  - type: choice
    question: In Spring, a @Transactional service method throws a RuntimeException. What happens by default?
    options:
      - "The transaction is committed"
      - "The transaction is rolled back"
      - "Spring retries the method"
      - "Nothing; @Transactional only works on controllers"
    answer: 1
    explanation: Spring rolls back on unchecked exceptions (RuntimeException and Error) by default. Checked exceptions commit unless you set rollbackFor.
  - type: output
    question: "On the shop dataset (Wireless Mouse has stock 60), what is the final stock after this script?"
    code: |
      BEGIN;
      UPDATE products SET stock = stock - 10 WHERE sku = 'EL-001';
      SAVEPOINT s1;
      UPDATE products SET stock = stock - 20 WHERE sku = 'EL-001';
      ROLLBACK TO s1;
      COMMIT;
      SELECT stock FROM products WHERE sku = 'EL-001';
    answer: "50"
    explanation: ROLLBACK TO s1 undoes only what happened after the savepoint. The first update stays and is committed, so 60 - 10 = 50.
  - type: choice
    question: Two staff members open the same product, both see price 1200 and both save a new price. With a version column checked in the UPDATE, what happens to the second save?
    options:
      - "It silently overwrites the first"
      - "It updates 0 rows, so the application can tell the user the data has changed"
      - "The database deletes the product"
      - "Both prices are stored in the same row"
    answer: 1
    explanation: The first save increases the version. The second still asks for the old version, matches no row, and the application sees an update count of 0. This is optimistic locking.
exercise:
  prompt: >
    An in-memory bank transfers money between accounts. `transfer` debits first and credits second, but if the
    target account does not exist the debit has already happened - money disappears. Make `transfer` atomic: if
    anything fails, restore the original balances (an in-memory "rollback"). For the given input the program must
    print `rina=500 omar=300 total=800` after the failed transfer and `rina=400 omar=400 total=800` after the good
    one.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        static final Map<String, Integer> accounts = new LinkedHashMap<>();

        static void transfer(String from, String to, int amount) {
            accounts.put(from, accounts.get(from) - amount);
            if (!accounts.containsKey(to)) throw new IllegalArgumentException("no account " + to);
            accounts.put(to, accounts.get(to) + amount);
        }

        static void print() {
            int total = accounts.values().stream().mapToInt(Integer::intValue).sum();
            System.out.println("rina=" + accounts.get("rina") + " omar=" + accounts.get("omar") + " total=" + total);
        }

        public static void main(String[] args) {
            accounts.put("rina", 500);
            accounts.put("omar", 300);
            try {
                transfer("rina", "zara", 100);
            } catch (IllegalArgumentException e) {
                // the failed transfer must leave no trace
            }
            print();
            transfer("rina", "omar", 100);
            print();
        }
    }
  expectedOutput: |
    rina=500 omar=300 total=800
    rina=400 omar=400 total=800
  hint: Take a snapshot (new HashMap<>(accounts)) before changing anything; in a catch block restore it and rethrow.
  solution: |
    import java.util.*;

    public class Main {
        static final Map<String, Integer> accounts = new LinkedHashMap<>();

        static void transfer(String from, String to, int amount) {
            Map<String, Integer> snapshot = new LinkedHashMap<>(accounts);   // "BEGIN"
            try {
                accounts.put(from, accounts.get(from) - amount);
                if (!accounts.containsKey(to)) throw new IllegalArgumentException("no account " + to);
                accounts.put(to, accounts.get(to) + amount);
                // reaching the end = "COMMIT"
            } catch (RuntimeException e) {
                accounts.clear();                                            // "ROLLBACK"
                accounts.putAll(snapshot);
                throw e;
            }
        }

        static void print() {
            int total = accounts.values().stream().mapToInt(Integer::intValue).sum();
            System.out.println("rina=" + accounts.get("rina") + " omar=" + accounts.get("omar") + " total=" + total);
        }

        public static void main(String[] args) {
            accounts.put("rina", 500);
            accounts.put("omar", 300);
            try {
                transfer("rina", "zara", 100);
            } catch (IllegalArgumentException e) {
                // the failed transfer must leave no trace
            }
            print();
            transfer("rina", "omar", 100);
            print();
        }
    }
---

## Why it matters

Real operations are rarely one SQL statement. Placing an order inserts the order, inserts its items, reduces stock
and records a payment. If the server crashes, the network drops or a constraint fails halfway through, you must
never be left with an order without items or stock reduced for a cancelled order. **Transactions** make a group of
statements behave as one: all of it happens, or none of it does. Every Spring service method that writes data runs
inside a transaction, and "what does `@Transactional` do?" is one of the most common Java interview questions.

## The simple explanation

A **transaction** is a unit of work started with `BEGIN` and ended with either `COMMIT` (make it permanent) or
`ROLLBACK` (undo everything since `BEGIN`). A `SAVEPOINT` marks a point you can roll back to without abandoning the
whole transaction.

Databases promise **ACID**:

* **Atomicity** - all or nothing.
* **Consistency** - the data moves from one valid state to another; constraints (`CHECK`, `FOREIGN KEY`,
  `UNIQUE`) hold at commit.
* **Isolation** - concurrent transactions do not see each other's half-finished work (to a configurable degree).
* **Durability** - once committed, the data survives a crash.

**Isolation levels** trade safety for concurrency. From weakest to strongest:

| Level | Dirty read | Non-repeatable read | Phantom read |
|---|---|---|---|
| READ UNCOMMITTED | possible | possible | possible |
| READ COMMITTED (PostgreSQL, Oracle default) | prevented | possible | possible |
| REPEATABLE READ (MySQL InnoDB default) | prevented | prevented | possible* |
| SERIALIZABLE | prevented | prevented | prevented |

\*PostgreSQL's REPEATABLE READ also prevents phantoms. A **dirty read** sees uncommitted data; a
**non-repeatable read** sees a row change between two reads; a **phantom** is a new row appearing in a repeated
range query. SQLite (used in this sandbox) runs transactions serializably.

In **JDBC**, every statement auto-commits by default. To group statements, call `setAutoCommit(false)`, then
`commit()` or `rollback()`. In **Spring**, `@Transactional` on a service method does exactly that for you.

## Real-world analogy

Buying a flat involves the buyer's bank sending money and the land office transferring the title. Nobody accepts
"the money left but the title did not move". So both happen at a single signing meeting: either everyone signs and
the deal is committed, or someone refuses and everything goes back to how it was - nobody keeps half a deal. A
savepoint is like agreeing "the furniture part can be renegotiated" without cancelling the whole purchase.

## Visual explanation

```text
 BEGIN
   UPDATE products SET stock = stock - 2 WHERE id = 4        (stock 60 -> 58, invisible to others)
   INSERT INTO orders ...                                    (order 17, invisible)
   INSERT INTO order_items ...  -- fails: CHECK quantity > 0
 ROLLBACK  --> stock back to 60, order 17 never existed

 BEGIN --> ... --> COMMIT --> changes durable and visible to everyone
```

## Code example

Commit: move 5 units of stock from the Mouse to a new order line, as one unit of work (shop dataset):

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

Rollback: a cancelled bulk price change leaves no trace:

```sql dataset=shop
BEGIN;
UPDATE products SET price = price * 2 WHERE category_id = 2;
SELECT name, price FROM products WHERE category_id = 2 ORDER BY id;
ROLLBACK;

SELECT name, price FROM products WHERE category_id = 2 ORDER BY id;
```

Savepoint: keep the first change, undo only the second:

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

The same transfer pattern with JDBC (needs a database driver, so `norun`):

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

And the Spring version you will write in the Spring stage:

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

## Step-by-step walkthrough

1. In the first example, three statements run between `BEGIN` and `COMMIT`. The final query shows the Mouse stock
   is now `55` and order 17 has its line - all three changes landed together.
2. In the second example, the `SELECT` *inside* the transaction sees the doubled prices (a transaction sees its own
   changes). After `ROLLBACK`, the second `SELECT` shows the original prices.
3. In the savepoint example, the stock increase before the savepoint survives (`20`), the delete after it is undone,
   and all 12 payments remain.
4. The JDBC method turns auto-commit off, runs both statements, and commits only if both succeed. The
   `stock >= ?` condition plus checking `executeUpdate() == 1` is a safe way to avoid overselling.
5. Any exception triggers `rollback()` and is rethrown so the caller knows. `finally` restores the connection's
   auto-commit mode - important when connections are returned to a pool.
6. Spring's `@Transactional` generates the same begin/commit/rollback around the method through a proxy.

## Another worked example

The earlier examples protected a change from **failing halfway**. There is a second danger: two people editing the
same row, where the later save silently destroys the earlier one (a **lost update**). A common protection is
**optimistic locking**: every row carries a version number, and an update succeeds only if the version is still the
one you read.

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

What is new here:

* The condition `AND version = 1` turns "save my change" into "save my change **only if nobody else saved first**".
* `changes()` is SQLite's count of rows changed by the last statement. In JDBC it is the number returned by
  `executeUpdate()`.
* The first update changes `1` row. The second changes `0` rows, without any error, so the application **must check
  the count** and tell the user to reload.
* The final row has price `1300` and version `2`: the first admin's change survived.
* No lock is held while a person is looking at the screen. JPA offers the same idea with the `@Version` annotation.

## Common mistakes

* **Forgetting `setAutoCommit(false)`.** Each statement commits on its own; a later failure cannot undo earlier ones.
* **Swallowing the exception after rollback** (or never rolling back). The caller thinks the order succeeded.
* **Long transactions.** Holding locks while calling a slow external API blocks other users. Do remote calls
  before or after the transaction.
* **`@Transactional` on a private method or a method called from the same class.** Spring's proxy is bypassed and
  no transaction starts.
* **Expecting checked exceptions to roll back in Spring.** By default they commit; use
  `@Transactional(rollbackFor = Exception.class)` if needed.
* **Read-modify-write without protection.** `SELECT stock` in Java, subtract, then `UPDATE` can lose updates under
  concurrency. Update atomically in SQL (`stock = stock - ?`) or use locking/optimistic versioning.

## Try it yourself

Three short drills. The first two use the `shop` dataset in the SQL Playground.

1. **Undo a delete.** In one script: `BEGIN`, delete all rows of `payments`, `ROLLBACK`, then count the payments.
   *Expected:* `12`.
2. **Half and half.** `BEGIN`, add `5` to the stock of `BK-003`, create a savepoint, add `100` more, roll back to the
   savepoint and `COMMIT`. *Expected:* the stock of `BK-003` is `5`.
3. **No overdraft.** In the exercise's `transfer`, also throw when the balance is smaller than the amount. Try to
   send `900` from `rina` (balance `500`) and catch the error. *Expected:* `rina=500 omar=300 total=800`.

After every experiment, run a `SELECT` to check the data itself rather than trusting that the script did what you
meant.

## Mini assignment

On the `shop` dataset write a transaction that cancels order 13: set its status to `CANCELLED`, put the ordered
quantity back into product stock with a correlated `UPDATE`, and delete its payment - then `COMMIT` and verify with
SELECTs. Repeat it with `ROLLBACK` instead and verify nothing changed. Finally write (in your IDE, with
`sqlite-jdbc`) the JDBC version of the cancel operation with `setAutoCommit(false)`, and throw an exception after
the second statement to prove the rollback works.

## Summary

* A transaction groups statements into one all-or-nothing unit: `BEGIN` ... `COMMIT` / `ROLLBACK`.
* ACID: atomicity, consistency, isolation, durability; isolation levels trade anomalies for concurrency.
* JDBC: `setAutoCommit(false)`, `commit()`, `rollback()` in a try/catch; restore the mode afterwards.
* Spring's `@Transactional` does this declaratively and rolls back on unchecked exceptions.
* Next: **REST API fundamentals** - exposing these operations over HTTP.
