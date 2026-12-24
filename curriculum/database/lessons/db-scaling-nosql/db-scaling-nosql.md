---
id: db-scaling-nosql
title: Scaling a Database and Choosing a Data Model
module: db-scaling-nosql
order: 1
difficulty: advanced
minutes: 50
language: sql
prerequisites: [db-execution-plans]
objectives:
  - Name the steps to a faster database in a sensible order and say what each step costs.
  - Explain read replicas and replication lag, and make sure users see their own changes.
  - Tell partitioning from sharding and judge whether a shard key is good.
  - Compare relational, key-value, document, wide-column and graph databases and choose one for a given case.
challenges: [db-scaling-nosql-ch-read-router, db-scaling-nosql-ch-result-day]
quiz:
  - type: choice
    question: A page got slow after the orders table grew to 5 million rows. What should you do first?
    options:
      - "Split the table over four servers"
      - "Look at the execution plan and the indexes of the slow query"
      - "Move the orders to a document database"
      - "Add two read replicas"
    answer: 1
    explanation: Five million rows are little for one server if the query can use an index. Adding machines to a full table scan only gives you more machines that scan.
  - type: choice
    question: A user changes her address, the page reloads, and the old address is shown. Two seconds later it is right. What is the most likely cause?
    options:
      - "The UPDATE was rolled back and then repeated"
      - "The page was read from a replica that had not received the change yet"
      - "The index on the address column is broken"
      - "The table is partitioned by date"
    answer: 1
    explanation: This is replication lag. Send a user's own reads to the primary for a short time after a write, or wait until the replica has caught up.
  - type: choice
    question: What is the main difference between partitioning and sharding?
    options:
      - "Partitioning is for reading, sharding is for writing"
      - "Partitions are pieces of one table inside one database; shards are separate databases on separate servers"
      - "Partitioning needs NoSQL, sharding needs SQL"
      - "There is none; the words mean the same"
    answer: 1
    explanation: The words are sometimes mixed in daily use, but the difference matters. With partitions you keep joins, constraints and transactions in one database. With shards you lose much of that.
  - type: choice
    question: A wallet app has 20 million accounts. Almost every query is about one account. Which shard key is best?
    options:
      - "The date of the transaction"
      - "The type of the transaction (send, receive, bill)"
      - "The account id"
      - "The city of the customer"
    answer: 2
    explanation: The account id has many values, spreads the load, and keeps the data of one account together. A date sends all of today's writes to one shard, a type has only a few values, and big cities make hot shards.
  - type: output
    question: What does this print?
    code: |
      import zlib
      def shard(key, count):
          return zlib.crc32(key.encode()) % count
      ids = [f"cust-{n}" for n in range(1000)]
      moved = sum(shard(i, 4) != shard(i, 5) for i in ids)
      print(moved > 700)
    answer: "True"
    explanation: With "hash modulo number of shards", about four out of five keys change their place when a fifth shard is added. That is why large systems use many small buckets or consistent hashing.
  - type: choice
    question: In a document database, an order is stored together with its lines. Why is the product's price copied into each line?
    options:
      - "Because document databases have no numbers"
      - "Because the price at the time of the order must not change when the product's price changes"
      - "Because it makes the document easier to index"
      - "It is a mistake; it should always be a reference"
    answer: 1
    explanation: Some copies are facts about the past and belong in the document. The relational shop schema does the same with order_items.unit_price.
  - type: choice
    question: A network fault separates two data centres that hold the same data. What does the CAP theorem say about this moment?
    options:
      - "The system must either refuse some requests or accept that the two sides may give different answers"
      - "All data is lost unless there is a third data centre"
      - "A NoSQL database keeps both sides correct and available"
      - "Transactions become slower but nothing else changes"
    answer: 0
    explanation: While the connection is broken you can keep consistency or availability, not both. When the network works, you do not have to make this choice.
---

## Why it matters

A successful product has a pleasant problem: more users, more data, and one day a database that cannot keep up. In that
week people suggest expensive things. "We need sharding." "Let us move to NoSQL, it scales." Sometimes they are right.
More often one missing index was the reason, and the company has bought itself a year of extra work. This lesson gives you
the tools for scaling in the order in which you should reach for them, with the price of each, and a clear way to choose a
data model.

## The simple explanation

**The ladder.** Climb it from the bottom. Each step costs more than the one before and is harder to undo.

| Step | Helps with | Price |
|---|---|---|
| 1. Fix queries and indexes | almost everything | a few hours of work |
| 2. Bigger server | everything, up to a limit | money, one short interruption |
| 3. Cache | the same reads again and again | old data, deciding when to throw it away |
| 4. Read replicas | many reads | replication lag |
| 5. Partitioning | very large tables, deleting old data | more planning; queries need the partition key |
| 6. Sharding | writes and data too big for one server | joins, transactions and reports become difficult |

**Replication.** One server, the **primary**, takes all writes and sends the changes to one or more **replicas**, which
answer reads. Usually this is **asynchronous**: the primary does not wait, so a replica is a little behind. This delay is
the **replication lag**. Replicas also help when the primary fails, but they are no backup: a wrong `DELETE` is copied too.

**Partitioning** splits one table inside one database into pieces, for example one per month (**range**), one per region
(**list**) or by a **hash**. A query with the partition key in its `WHERE` reads only the pieces it needs (**partition
pruning**). Removing a year of old data becomes a quick `DROP` of a partition instead of a `DELETE` of millions of rows.

**Sharding** puts the pieces on different servers. The **shard key** decides where a row lives. A good key has many
different values, spreads the load evenly, and stands in almost every query.

**NoSQL** is a collective name for databases with another data model:

| Model | Data looks like | Good for | Example |
|---|---|---|---|
| relational | tables and relations | rules, transactions, questions you do not know yet | PostgreSQL, Oracle |
| key-value | key and value | sessions, caches, counters | Redis |
| document | nested JSON | things that are read and written as a whole | MongoDB |
| wide-column | rows under a partition key, sorted | huge streams of writes, known queries | Cassandra |
| graph | nodes and edges | "who is connected to whom, over how many steps?" | Neo4j |

Many of these give up joins or strict consistency between machines in order to spread out easily. If a value may be
different for a moment on different servers and becomes equal later, we speak of **eventual consistency**.

## Real-world analogy

A popular restaurant has one kitchen. First the cook tidies up the workplace (indexes). Then the owner buys a bigger stove
(bigger server). Ready portions of the most popular dish wait on the counter (cache). Waiters answer questions about the
menu from printed copies (replicas), and if the soup of the day has just changed, a copy may be wrong for some minutes.
The storeroom gets labelled shelves (partitions). Only when all this is not enough does the owner open a second branch
(shards). From then on, "how much rice do we have in total?" needs a phone call to every branch.

## Visual explanation

```text
 REPLICATION: same data, several copies         SHARDING: different data on each server

          writes                                         router: hash(customer_id)
            |                                         /            |            \
       +---------+                               +--------+   +--------+   +--------+
       | primary |                               | shard 0|   | shard 1|   | shard 2|
       +---------+                               | c1  c7 |   | c2  c4 |   | c3  c9 |
        /       \   changes, a little later      +--------+   +--------+   +--------+
 +---------+ +---------+
 | replica | | replica |  <- reads              orders of c4   -> ask shard 1 only
 +---------+ +---------+                        all of today   -> ask EVERY shard, add up
```

## Code example

SQLite is one file on one machine, so we simulate the servers in Python. The program compares two shard keys and then shows
what happens when a fifth server arrives.

```python
import zlib
from collections import Counter

orders = [{"id": n, "customer": f"cust-{n * 7 % 500}", "city": "Dhaka" if n % 10 < 6 else "Sylhet" if n % 10 < 8 else "Khulna"}
          for n in range(10_000)]

def h(key):
    return zlib.crc32(key.encode())

# 1) which key spreads the rows evenly over 4 shards?
for key in ("customer", "city"):
    load = Counter(h(o[key]) % 4 for o in orders)
    print(key, "biggest shard:", f"{max(load.values()) / len(orders):.0%}", "| shards used:", len(load))

# 2) how many shards must answer?
print("one customer:", len({h(o["customer"]) % 4 for o in orders if o["customer"] == "cust-7"}), "shard")
print("one city    :", len({h(o["customer"]) % 4 for o in orders if o["city"] == "Khulna"}), "shards")

# 3) a fifth shard: hash % shards, compared with a table of buckets
customers = {o["customer"] for o in orders}
moved = sum(h(c) % 4 != h(c) % 5 for c in customers)
print("moved with % :", f"{moved / len(customers):.0%}")

old = {bucket: bucket % 4 for bucket in range(1000)}
new = {bucket: 4 if bucket % 5 == 0 else server for bucket, server in old.items()}
moved = sum(old[h(c) % 1000] != new[h(c) % 1000] for c in customers)
print("moved with buckets:", f"{moved / len(customers):.0%}")
```

## Step-by-step walkthrough

1. `zlib.crc32` turns a text into a number that is the same in every run and on every machine. Python's own `hash()` of a
   string changes with each start of the program, so it must never decide where data is stored.
2. With the key `customer`, the biggest shard holds 25% of the rows, which is ideal. With `city` there are only three
   values: Dhaka and a second city land on the same shard, which now holds 80%, and two shards stay empty. That is a
   **hot shard**.
3. All orders of one customer lie on one shard, so that page asks one server. "All orders from Khulna" must ask all four and
   combine the answers (**scatter-gather**). Every shard key makes some questions cheap and others expensive.
4. `% 4` and `% 5` agree for only a few keys. With a fifth server, most customers would have to move while the shop is open.
5. With 1000 fixed **buckets**, a customer never changes the bucket. A small table says which server owns each bucket, and
   the new server takes over one bucket in five. Only about a fifth of the data moves (18% here instead of 79%). **Consistent hashing** follows the
   same idea.

## Another worked example

The other big decision is the shape of the data. In the shop dataset an order is spread over four tables. A document
database would keep it as **one** document. SQLite can build that document for us:

```sql dataset=shop
SELECT json_object(
         'order_id', o.id,
         'status', o.status,
         'customer', json_object('id', c.id, 'name', c.name),
         'lines', (SELECT json_group_array(json_object('product', p.name, 'qty', oi.quantity, 'price', oi.unit_price))
                   FROM order_items oi JOIN products p ON p.id = oi.product_id
                   WHERE oi.order_id = o.id)
       ) AS document
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.id = 12;

-- a question across all orders: easy with tables
SELECT p.name, SUM(oi.quantity) AS sold
FROM order_items oi JOIN products p ON p.id = oi.product_id
GROUP BY p.id, p.name
ORDER BY sold DESC, p.name
LIMIT 3;
```

What is new here:

* The document holds everything that the order page needs. One read, no join, and the whole order can live on one shard.
* The lines are **embedded**, because they belong to this order only and there are few of them. The customer is
  **referenced** by `id`, with a copy of the name for display. If the customer changes the name, somebody must update the
  copies or accept the old name.
* A list that can grow without end, such as all orders of a customer, should not be embedded. The document would become
  larger with every sale.
* The second query asks across all orders and does not care about the document. With tables it is four lines; with documents
  every order has to be opened. The top three are Dotted Notebook A5 with 15, Gel Pen Pack with 7 and Coffee Mug with 5
  (cancelled orders are included here).
* You do not always have to choose. PostgreSQL, Oracle, MySQL and SQLite can store JSON in a column next to ordinary ones.

## Common mistakes

* **Sharding too early.** It is the step that is hardest to undo. Ask for the numbers first: rows, reads and writes per
  second, and the plan of the slowest query.
* **Sending every read to a replica.** The user saves, reloads and sees old data. Decide for each page whether a delay is
  acceptable. A bank balance before a payment is read from the primary.
* **Treating replicas as backups.** They copy mistakes within seconds.
* **A date as the only shard key.** All new rows go to the newest shard; the others sleep.
* **"NoSQL has no schema, so we need no design."** The schema moves into your code, and old documents with old fields stay
  there for years. You design around the queries, often more carefully than with tables.
* **Choosing by fashion.** Payments, stock and enrolments need transactions and rules. A relational database is the sensible
  default until a measured need says otherwise.

## Try it yourself

Three short drills. The first two run in the Python playground, the third needs only paper.

1. **An even key?** Give 10,000 orders the key `order-<n>` for `n` from 0 to 9999, spread them over 8 shards with
   `zlib.crc32(key.encode()) % 8`, and print whether the biggest shard holds less than 15%. *Expected:* `True`.
2. **Partition pruning.** Sales lie in 36 monthly partitions with 2 million rows each. Calculate how many rows a query reads
   for one quarter of a year, with and without the month in its `WHERE`. *Expected:* `6000000 72000000`.
3. **Embed or reference?** Decide for a blog post: its tags, its author, its comments (up to 50,000). *Expected:* embed the
   tags; reference the author, perhaps with a copy of the name; reference the comments, because the list has no limit.

For every drill, say the price aloud as well: what becomes harder with this decision?

## Mini assignment

A fictional clinic chain, "Shanti Clinic", has 12 branches. It stores 3 million appointments, adds 4,000 a day, and keeps lab
results as PDF files with a few values. The booking page is slow every morning at nine. Management has heard that "MongoDB
is faster". Write one page: which three numbers you would measure first, which steps of the ladder you would try and in which
order, whether any data fits another model than the relational one, and which shard key you would choose **if** it ever
became necessary. Name the price of each step.

## Summary

* Climb the ladder from the bottom: queries and indexes, a bigger server, cache, replicas, partitions, shards.
* Replicas multiply reads, not writes, and they lag behind. Read your own writes from the primary.
* Partitions divide a table within one database; shards divide data between servers.
* A good shard key has many values, spreads the load and appears in nearly every query.
* Choose a data model from the questions you will ask and the rules you must keep, not from fashion.
* Next: the **Oracle** stage, starting with Oracle SQL.
