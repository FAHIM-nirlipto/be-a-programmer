---
id: ba-sql-analysis
title: "SQL for Business Questions"
module: ba-sql-analysis
order: 1
difficulty: intermediate
minutes: 55
language: sql
prerequisites: [ba-data-modelling]
objectives:
  - "Turn a vague question into a definition with measure, population, period and grain."
  - "Write a query in small steps that somebody else can read and check."
  - "Recognise double counting, lost rows and wrong date limits before the number leaves your desk."
  - "Report a result with its definition, its check and its limits."
challenges: [ba-sql-analysis-ch-city-revenue, ba-sql-analysis-ch-average-order]
quiz:
  - type: choice
    question: "The manager asks: \"How many active customers do we have?\" What do you do first?"
    options:
      - "Count all rows in the customers table"
      - "Ask what \"active\" should mean and which decision depends on the number"
      - "Send three different numbers so that the manager can choose one"
      - "Ask the developers for a column named active"
    answer: 1
    explanation: "Without a definition every number is right and wrong at the same time. The decision behind the question usually tells you which definition is needed."
  - type: choice
    question: "What is the grain of a query result?"
    options:
      - "The number of decimal places"
      - "The time the query needs"
      - "What one row stands for, for example one order or one order item"
      - "The column by which the result is sorted"
    answer: 2
    explanation: "Say it in a sentence: \"one row is one order\". Most wrong sums come from adding a value on a different grain than the one it belongs to."
  - type: choice
    question: "You join orders with their items and then add up the delivery fee, which is stored once per order. What happens?"
    options:
      - "The fee is counted once for every item of the order"
      - "The fee of orders with several items is lost"
      - "SQL reports an error because the grain is different"
      - "Nothing, the sum stays correct"
    answer: 0
    explanation: "An order with three items appears in three rows, each carrying the full fee. SQL sees nothing wrong with that. Add up first, then join."
  - type: output
    question: "An order with a delivery fee of 60 taka has three items. After the join each row carries the fee. What does this print?"
    code: |
      rows = [("order 1", "book", 60), ("order 1", "pen", 60), ("order 1", "lamp", 60)]
      print(sum(fee for _, _, fee in rows))
    answer: "180"
    explanation: "The customer paid 60. Three rows with the same fee add up to 180, which is the double counting that joins cause."
  - type: choice
    question: "`ordered_at` holds date and time. Which condition finds all orders of July 2025?"
    options:
      - "`ordered_at BETWEEN '2025-07-01' AND '2025-07-31'`"
      - "`ordered_at > '2025-07-01' AND ordered_at < '2025-07-31'`"
      - "`ordered_at <= '2025-07-31'`"
      - "`ordered_at >= '2025-07-01' AND ordered_at < '2025-08-01'`"
    answer: 3
    explanation: "An order at 15:00 on 31 July is later than the plain date 2025-07-31, so BETWEEN loses nearly the whole last day. From the first day up to, but not including, the first day of the next month is safe."
  - type: output
    question: "Two managers calculate the share of returning customers. What does this print?"
    code: |
      returning = 3
      print(f"{returning / 10:.0%} {returning / 9:.0%}")
    answer: "30% 33%"
    explanation: "Ten customers are registered, nine of them have ever ordered. Both numbers are correct, but they answer different questions. Always name the base."
  - type: choice
    question: "Your query says 41,100 taka. The accountant's report says 41,100 taka for the same period. What does this check prove?"
    options:
      - "The query is right in all future periods, too"
      - "Your definition and hers agree for this period, which makes a mistake much less likely"
      - "Nothing, because two people can make the same mistake"
      - "The definition of revenue is no longer needed in the report"
    answer: 1
    explanation: "Comparing with an independent source is the strongest check you have. It is not a proof for ever, and the reader still needs the definition."
exercise:
  prompt: |
    "What share of our customers comes back?" The team agreed on this definition: customers with at least two orders, divided by the customers who have **ordered at least once**. The program divides by all registered customers, including one who
    never bought anything. Repair the marked line so that it prints `3 of 9 customers came back (33%)`.
  language: python
  starter: |
    # customer: number of orders that were not cancelled
    orders = {
        "Arif": 4, "Bristy": 2, "Chandni": 1, "Dipu": 1, "Eva": 1,
        "Fuad": 2, "Gulshan": 1, "Habib": 1, "Ishrat": 1, "Jamil": 0,
    }

    returning = sum(1 for n in orders.values() if n >= 2)
    base = len(orders)                                    # repair this line

    print(f"{returning} of {base} customers came back ({returning / base:.0%})")
  expectedOutput: "3 of 9 customers came back (33%)"
  hint: "The line above counts everybody with n >= 2. Which condition describes a customer who has ordered at least once?"
  solution: |
    # customer: number of orders that were not cancelled
    orders = {
        "Arif": 4, "Bristy": 2, "Chandni": 1, "Dipu": 1, "Eva": 1,
        "Fuad": 2, "Gulshan": 1, "Habib": 1, "Ishrat": 1, "Jamil": 0,
    }

    returning = sum(1 for n in orders.values() if n >= 2)
    base = sum(1 for n in orders.values() if n >= 1)

    print(f"{returning} of {base} customers came back ({returning / base:.0%})")
---

## Why it matters

Monday, ten o'clock, management meeting of Padma Bazar, a fictional online shop. "What was our revenue so far?" Sales says 56,100 taka. Finance says 41,100. The warehouse says 32,400. For the next forty minutes nobody talks about the business, only about whose
number is wrong.

None of them is wrong. Sales added up all orders. Finance added up the money that arrived. The warehouse added up what was delivered. Each of them answered a different question, and nobody had written the question down.

SQL is not the difficult part of this story. An analyst who can define the question, write a readable query and check the result ends such meetings in two minutes.

## The simple explanation

Between a vague question and a useful answer there are five steps:

1. **Decision.** What will you do differently, depending on the answer? If nothing, the question can wait.
2. **Definition.** Fix four things in writing: the **measure** (what is added or counted), the **population** (which cases belong, which do not), the **period** (from when to when, by which date) and the **grain** (what one row stands for).
3. **Query.** Build it in small steps and look at the rows after each step.
4. **Check.** Compare with something that you did not calculate in the same way.
5. **Answer.** One sentence, the number, the definition, the limits.

The definition as a filled-in question sheet:

```text
QUESTION SHEET 12                                         asked by: Management, 1 September 2025
Original question   "What was our revenue so far?"
Decision behind it  Can we pay the deposit for a second warehouse from our own money?
Measure             Sum of quantity x unit price of the order items, in taka
Population          Orders with money received: PAID, SHIPPED, DELIVERED. Not NEW, not CANCELLED.
Period              Orders placed from 2025-01-01 up to and including 2025-08-31, by ordered_at
Grain               One row per order, then one total
Check               Must be equal to the sum of the payments table
Limits              Without delivery costs and returns; revenue is not profit
```

For the decision about a deposit only money that has arrived counts. With another decision, "How many parcels must the warehouse handle?", another definition would be right.

## Real-world analogy

Ask three people how many guests came to a wedding. The host counts invitations, the cook counts plates, the guard at the gate counts heads. The children ate from their parents' plates, some guests came late, and the driver ate as well but was not invited.

You cannot settle the argument by counting again. You settle it by asking what the number is for. If you have to pay the cook, count plates.

## Visual explanation

```text
 customers ----< orders ----< order_items          1 customer : many orders : many items
                    |
                    +------o payments              0 or 1 payment per order (in this data)

 GRAIN                 one row is ...              safe to add up here
 orders                one order                   number of orders
 order_items           one product in an order     quantity x unit_price
 payments              one payment                 amount

 orders JOIN order_items JOIN payments:

   order 8 | book    | 1,770      <- the same payment
   order 8 | guide   | 1,770      <- the same payment
   order 8 | pens    | 1,770      <- the same payment      SUM(amount) = 5,310 instead of 1,770
```

Before you add up a column, put your finger on it and ask: "How often does this value appear for one real thing?"

## Code example

First step: bring everything to one row per order. Second step: look at **all** groups, also at those you want to leave out later. Then nobody can say afterwards that you forgot something.

```sql dataset=shop
WITH order_value AS (                             -- one row per order
    SELECT o.id,
           o.status,
           SUM(i.quantity * i.unit_price) AS taka
    FROM orders AS o
    JOIN order_items AS i ON i.order_id = o.id
    WHERE o.ordered_at >= '2025-01-01'
      AND o.ordered_at <  '2025-09-01'            -- first day that no longer belongs
    GROUP BY o.id, o.status
)
SELECT status,
       COUNT(*)  AS orders,
       SUM(taka) AS total_taka
FROM order_value
GROUP BY status
ORDER BY total_taka DESC;
```

## Step-by-step walkthrough

1. `WITH order_value AS (...)` gives the intermediate result a name. You can run the inner part alone and compare three orders by hand. That takes two minutes and finds most mistakes.
2. The value comes from `unit_price` in the order item, the price at the time of the order. The price in `products` is today's price and would rewrite history.
3. The period ends with `<` the first day **after** it. An order on 31 August at 15:00 belongs to it, although its text is "larger" than `2025-08-31`.
4. The result has five lines: `DELIVERED` 32,400 with 8 orders, `CANCELLED` 11,300 with 2, `PAID` 5,150, `NEW` 3,700 and `SHIPPED` 3,550 with 2 orders each.
5. Now the argument of Monday morning is a simple addition. All lines: **56,100** (sales). Delivered, shipped and paid: **41,100** (finance). Only delivered: **32,400** (warehouse).

Something else catches the eye. Two cancelled orders are worth 11,300 taka, a fifth of everything that was ordered. Nobody had asked about that. A good analyst mentions it in one sentence, and does not hide it on page four.

## Another worked example

Now the check from the question sheet. The sum of the payments must be 41,100. A colleague joins the payments with the items, because he wants to show the products later, and gets something else.

```sql dataset=shop
SELECT 'payments joined with items' AS method,
       COUNT(*)      AS rows_used,
       SUM(p.amount) AS taka
FROM payments AS p
JOIN order_items AS i ON i.order_id = p.order_id

UNION ALL

SELECT 'payments alone',
       COUNT(*),
       SUM(amount)
FROM payments;
```

What is new here:

* **67,620 instead of 41,100.** Both queries run without an error. SQL adds what you give it, and the join has copied payments: 22 rows instead of 12.
* **Count the rows after each join.** If the number grows, ask whether your measure can stand it. `rows_used` in the result is a cheap alarm.
* **Two ways, one number.** Items and payments are different tables, filled by different steps. That both give 41,100 is strong evidence for the definition *and* the query.
* **`DISTINCT` is not the cure.** `SUM(DISTINCT amount)` would also delete real payments that happen to have the same amount. Bring each table to the right grain first, then join.

The answer to the management fits into four lines:

```text
We have received 41,100 taka for 12 orders from January to August 2025.
Definition: orders that are paid, shipped or delivered. Delivery costs and returns are not included.
Checked: the total agrees with the payments table.
Also noticed: two cancelled orders were worth 11,300 taka. Shall I look into the reasons?
```

## Common mistakes

* **Starting with SELECT.** Half an hour of typing saves you two minutes of asking.
* **Not naming the base of a percentage.** "30% come back" can mean 30% of all registered customers or 30% of all buyers.
* **Losing rows quietly.** A normal join drops customers without orders. If the question is "how many per city", the cities with zero belong to the answer. Use `LEFT JOIN`.
* **Condition in the wrong place.** After a `LEFT JOIN`, a `WHERE` on the right table throws the zeros out again. Put the condition into `ON`.
* **Averages of averages.** An average per city, averaged again, gives a city with one customer the same weight as Dhaka.
* **Cause from a coincidence.** Orders fell after the price change. They also fell after Eid. The query shows *that*, not *why*.
* **A number without a definition.** In three months nobody remembers it, not even you. Save the question sheet and the query together.

## Try it yourself

1. **Write the definition.** "How many customers have we lost?" Fix population, period and measure. *Expected:* something like "customers with at least one order that was not cancelled, but none in the last 90 days before 31 August 2025". The number
   of days must have a reason, for example the usual gap between two orders.
2. **Change the period.** In the first query set the start to `2025-07-01`. *Expected:* three lines with one order each: `DELIVERED` 4,300, `NEW` 1,800, `CANCELLED` 1,500. Then change the end to `<= '2025-07-30'`: only `DELIVERED` is left. The new order
   is from August, but the cancelled one was placed on 30 July. Explain why it is missing.
3. **Check somebody else.** A report says: "Our average payment is 3,425 taka." *Expected:* 41,100 / 12 = 3,425, so the arithmetic is right. Better questions are: does one payment of 9,500 pull the average up, and does the reader think that this is the average
   value of *all* orders?

For drill 2 look at the time of order 15. Text with a time is longer than the plain date, and therefore comes after it.

## Mini assignment

Ask a person who runs something (a shop, a club, a school office) for a question that they would really like to have answered. Fill in a question sheet with them. Notice which word turns out to be unclear; there is always one.

If you cannot get their data, transfer the question to one of the datasets `shop`, `school` or `hr` in the SQL playground. Write the query in two steps with `WITH`, count the rows after each step, and check the result in a second way. Then write the
answer in at most five lines: result, definition, check, limits, and one thing that you noticed. Read it to the person and ask: "What will you do now?"

## Summary

* First the decision, then the definition, then SQL. Measure, population, period and grain belong on paper.
* One question can have several correct numbers. The purpose decides which one is needed.
* Bring data to one grain before you join and add up. Growing row counts are a warning.
* Use half-open periods: from the first day up to, but not including, the next one.
* Check with an independent source, and deliver the number together with definition and limits.
* A single number answers one question. Next you will show numbers regularly to many people: **KPIs, reports and dashboards**.
