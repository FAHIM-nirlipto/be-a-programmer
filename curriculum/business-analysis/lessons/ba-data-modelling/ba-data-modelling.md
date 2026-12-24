---
id: ba-data-modelling
title: "Data Modelling for Analysts"
module: ba-data-modelling
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ba-use-cases-uml]
objectives:
  - "Find entities, attributes and relationships in what people tell you."
  - "Read and draw an ER diagram with cardinality and optionality, and resolve many-to-many relationships."
  - "Write a data dictionary that ends discussions about the meaning of a field."
  - "Check real data against the model and name the kind of quality problem."
challenges: [ba-data-modelling-ch-missing-profile, ba-data-modelling-ch-where-is-the-fee]
quiz:
  - type: choice
    question: "\"A buyer places many orders. Each order belongs to one buyer.\" What kind of relationship is that?"
    options:
      - "One-to-one"
      - "Many-to-many"
      - "One-to-many"
      - "There is no relationship, only two lists"
    answer: 2
    explanation: "One buyer, many orders. Always read a relationship in both directions, because each direction is a separate question for the business."
  - type: choice
    question: "An order contains several styles, and a style appears in several orders. How do you model that?"
    options:
      - "With an entity between them, such as \"order line\", which holds the quantity"
      - "With the columns style_1, style_2 and style_3 in the order"
      - "With a list of order numbers in the style"
      - "With a copy of the style for each order"
    answer: 0
    explanation: "A many-to-many relationship is resolved with an entity in the middle. It is also the natural home of facts about the pair, such as quantity and agreed price."
  - type: choice
    question: "What does \"optional\" mean in a relationship such as \"an order has zero or more shipments\"?"
    options:
      - "The developers may leave the shipment out of the first release"
      - "An order can exist without a shipment, for example before the first delivery"
      - "The user can switch shipments off in the settings"
      - "A shipment can exist without an order"
    answer: 1
    explanation: "Zero at the shipment end says that an order may have none. Whether a shipment can exist without an order is the other direction, and it needs its own answer."
  - type: output
    question: "What does this print?"
    code: |
      countries = ["Germany", "DE", "germany", "Spain"]
      print(len(set(countries)), len(set(c.lower() for c in countries)))
    answer: "4 3"
    explanation: "For a program these are four different texts. Lower case merges Germany and germany, but DE stays different: only an agreed list of allowed values solves that."
  - type: choice
    question: "Which entry of a data dictionary is the most useful one?"
    options:
      - "ship_by: the ship-by date"
      - "ship_by: DATE, NOT NULL, stored in the table order_line"
      - "ship_by: important, please always fill in correctly"
      - "ship_by: last day on which the goods must leave the factory, agreed with the buyer; not the day of arrival"
    answer: 3
    explanation: "A definition says what the value means and what it does not mean. Repeating the name explains nothing, and the data type alone does not say which day is meant."
  - type: output
    question: "Every order line with a quantity of None or below 1 is wrong. What does this print?"
    code: |
      quantities = [1200, None, -50, 0, 800]
      wrong = [q for q in quantities if q is None or q < 1]
      print(len(wrong), "of", len(quantities))
    answer: "3 of 5"
    explanation: "None is a completeness problem, -50 and 0 are validity problems. All three make the total quantity unreliable."
  - type: choice
    question: "In the current data every order has at most one payment. What can you conclude?"
    options:
      - "Payment and order should become one table"
      - "The business rule is \"one payment per order\""
      - "So far nobody has paid in two parts; whether it is allowed is still a question for the business"
      - "The data is incomplete and cannot be used for modelling"
    answer: 2
    explanation: "Data shows what has happened, not what is allowed. Use it to prepare the question, and let the owner of the rule answer it."
exercise:
  prompt: |
    The buyer list of the factory seems to contain four buyers. Two people typed it, so the same name appears with different capital letters and with a space at the end. Change the marked line so that such copies count as **one**
    buyer. The program should print `different buyers: 2`.
  language: python
  starter: |
    buyers = ["Nordic Wear", "nordic wear ", "Lumen Mode", "NORDIC WEAR"]

    names = set()
    for buyer in buyers:
        names.add(buyer)          # change this line

    print("different buyers:", len(names))
  expectedOutput: "different buyers: 2"
  hint: "buyer.strip() removes spaces at both ends and .lower() makes all letters small. You can write one after the other."
  solution: |
    buyers = ["Nordic Wear", "nordic wear ", "Lumen Mode", "NORDIC WEAR"]

    names = set()
    for buyer in buyers:
        names.add(buyer.strip().lower())

    print("different buyers:", len(names))
---

## Why it matters

Jamuna Stitch, a fictional garments factory, gets a new system for order tracking. The form for an order has a field "shipped on". It looks harmless. In the third week an order of 5,000 shirts leaves the factory in three parts, on three days. The clerk enters
the first date. Two weeks later he overwrites it. The buyer in Hamburg asks where his 1,800 missing shirts are, and the system answers "shipped".

The mistake is not in the form. Someone assumed "one order, one shipment" and nobody said it aloud. Such assumptions are cheap to correct in a drawing, and very expensive once there are ten thousand records and six reports. A **data model** makes them visible,
so that the people who know the business can say: "No, that is not how it works."

## The simple explanation

A data model describes **which things the business keeps information about** and how they belong together. For the analyst it is a conceptual model: no table names, no indexes, only meaning.

* An **entity** is a kind of thing with its own identity: buyer, order, style, shipment. One particular buyer is an *instance*.
* An **attribute** is a fact about an entity: the name of the buyer, the ship-by date.
* An **identifier** tells instances apart: the order number, not the name of the buyer.
* A **relationship** connects entities and is read as a sentence in both directions.

Each end of a relationship answers two questions. **How many at most?** One or many: the *cardinality*. **Is none allowed?** Zero or at least one: the *optionality*.

When you listen to people, nouns are candidates for entities, and verbs between them are candidates for relationships. "The *buyer* places an *order* for several *styles*. We ship it in *parts*." Then test each noun: do we need facts about it over time? "Factory gate" is a noun too,
but nobody stores anything about it.

**Many-to-many** needs an entity in the middle. An order contains many styles, a style appears in many orders. Where does the quantity go? It belongs neither to the order nor to the style, but to the pair: the **order line**.

A **data dictionary** then says for each attribute what it means, which values are allowed, whether it may be empty and who is responsible.

## Real-world analogy

A data model is the seating plan of a wedding hall, not the photo of the party. The plan says: every table has a number, a table has up to ten seats, a guest sits on one seat, a seat may stay empty. You can discover on paper that the family of the groom does not fit in.

The photo shows who sits there today. It is useful to check the plan. But from a photo in which no table has more than eight guests you cannot conclude that ten are forbidden.

## Visual explanation

```text
 +-----------+  places      +-----------+  contains    +--------------+   is for   +----------+
 |  BUYER    |||----------o<|  ORDER    |||----------|<|  ORDER LINE  |>o--------|||  STYLE   |
 | buyer no  |              | order no  |              | quantity     |            | style no |
 | name      |              | ordered on|              | price        |            | name     |
 | country   |              +-----------+              | ship by      |            +----------+
 +-----------+                                         +--------------+
                                                              ||
                                                              |  is delivered by
  End of a line:                                              o
   ||   exactly one                                           ^
   |<   one or many                                    +---------------+  belongs to  +-------------+
   o<   zero or many                                   | SHIPMENT LINE |>|----------|||  SHIPMENT   |
   o|   zero or one                                    | pieces        |              | shipped on  |
                                                       +---------------+              | container   |
                                                                                      +-------------+
```

Read the line on the left in both directions. "A buyer places **zero or many** orders": a new buyer can be registered before his first order. "An order belongs to **exactly one** buyer." If the sales manager says, "Sometimes two buyers share an order," you have
just saved a lot of money.

The date "shipped on" has moved. It is now a fact about a shipment, and the three partial deliveries have a place.

## Code example

A drawing says how the data should be. Before old data moves into a new system, check how it is. The rules come from the data dictionary. Here is a part of it:

```text
Field      Meaning                                                 Allowed                     Empty?   Owner
line no    Number of the order line, "order-position"              unique                      no       Sales
style no   Product to be sewn, without colour and size             must exist in STYLE         no       Design
quantity   Ordered pieces, not packed pieces                       whole number from 1         no       Sales
ship by    Last day on which the goods must leave the factory      date YYYY-MM-DD             no       Planning
country    Country of delivery, not the head office of the buyer   name from the country list  no       Sales
```

```python
# line no, style no, quantity, ship by, country
lines = [
    ("1001-1", "TS-10", 1200, "2025-09-10", "Germany"),
    ("1001-2", "TS-11", 800, "2025-09-10", "DE"),
    ("1002-1", "HD-04", None, "2025-10-02", "Germany"),
    ("1003-1", "TS-10", -50, "2025-08-15", "Spain"),
    ("1003-1", "TS-10", 500, "2025-08-15", "Spain"),
    ("1004-1", "PL-20", 650, "15/10/2025", "Spain"),
]
styles = {"TS-10", "TS-11", "HD-04"}
countries = {"Germany", "Spain"}

seen, bad_lines = set(), 0
for number, style, quantity, ship_by, country in lines:
    problems = []
    if number in seen:
        problems.append("uniqueness: number used twice")
    if quantity is None:
        problems.append("completeness: quantity is empty")
    elif quantity < 1:
        problems.append(f"validity: quantity {quantity}")
    if ship_by[4] != "-":
        problems.append(f"validity: date {ship_by}")
    if country not in countries:
        problems.append(f"validity: country {country}")
    if style not in styles:
        problems.append(f"integrity: unknown style {style}")
    seen.add(number)
    bad_lines += len(problems) > 0
    for problem in problems:
        print(number, "|", problem)
print(bad_lines, "of", len(lines), "lines need a decision")
```

## Step-by-step walkthrough

1. `lines` is an export from the old spreadsheet. `styles` and `countries` are the reference lists from the dictionary.
2. Each `if` is one line of the dictionary, turned into a question with yes or no.
3. The word before the colon names the **dimension** of quality. *Completeness*: is the value there? *Validity*: does it have an allowed form? *Uniqueness*: does it exist only once? *Integrity*: does the thing that it points to exist?
4. The result: `5 of 6 lines need a decision`. This is typical for a first look at a spreadsheet that nobody has checked before.
5. The program says "decision", not "error". For `DE` the answer is easy. For `-50` you have to ask. Perhaps it is a typing mistake, perhaps sales used negative lines for cancellations. Then the model lacks a concept.

Two dimensions are missing here because no program can see them in one list. *Accuracy*: is the quantity really 1,200? You find out only by comparing with the signed contract. *Timeliness*: is the ship-by date still the current one?

## Another worked example

You can also question an existing database. The shop from the SQL lessons has orders and payments. Does an order have exactly one payment? Count the payments for each order, then count how often each number occurs.

```sql dataset=shop
WITH per_order AS (
    SELECT o.id,
           COUNT(p.id) AS payments
    FROM orders AS o
    LEFT JOIN payments AS p ON p.order_id = o.id
    GROUP BY o.id
)
SELECT payments,
       COUNT(*) AS orders
FROM per_order
GROUP BY payments;
```

What is new here:

* **The data answers in numbers of cases.** 4 orders have no payment, 12 have one. So "zero" really occurs: the relationship is optional on the side of the payment.
* **`LEFT JOIN` keeps the zeros.** With a normal join the four orders without a payment would disappear, and you would believe that every order is paid.
* **No order has two payments.** This does *not* prove the rule "at most one". Ask: "May a customer pay in two parts? What if the first payment fails?"
* **Bring the numbers to the meeting.** "Four orders have no payment. Which of them should worry us?" gets better answers than "Please explain the payment process".

## Common mistakes

* **Modelling the old form.** The spreadsheet has the columns `style1`, `style2`, `style3`, so the model gets them too. Ask what happens with the fourth.
* **Overwriting instead of remembering.** If somebody asks "since when?" or "what was it before?", the fact needs its own entity with a date.
* **One word, two meanings.** Sales says "order" for the contract, production says it for the sewing job. Write both definitions down and give one of them another name.
* **A name as identifier.** Two buyers may have the same name, and one buyer may change it. Use a number that means nothing.
* **Storing what can be calculated.** Age, total and "is late" change without anybody typing. Store the birth date and the ship-by date, and write the formula into the dictionary.
* **`Empty` without a meaning.** Not known, not applicable and not yet decided are three different things. Agree on how each is recorded.
* **Drawing tables too early.** Data types and indexes are the job of the developers. In a workshop they only frighten the people whose knowledge you need.

## Try it yourself

1. **Read aloud.** "STUDENT exactly one ---- zero or many LOAN zero or many ---- exactly one BOOK COPY." *Expected:* a student has zero or many loans, a loan belongs to exactly one student; a loan is for exactly one copy, a copy can
   have zero or many loans over time.
2. **Check another relationship.** In the SQL example replace the payments by order items: `LEFT JOIN order_items AS i ON i.order_id = o.id` and `COUNT(i.order_id) AS payments`. *Expected:* 7 orders with 1 item, 8 with 2 and 1 with 3. There is no order without items.
3. **Find the entity.** "Each machine is repaired now and then. We want to know how often, by whom and for how much." Somebody proposes a field "last repair" in MACHINE. *Expected:* a new entity REPAIR with date, technician and cost; a machine has zero or many
   repairs.

Drill 1 is worth repeating with every diagram you draw. Read both directions to somebody from the business and wait for "well, except when...".

## Mini assignment

Take a paper form or a spreadsheet from your surroundings: a clinic register, a tuition fee list, a tailor's order book. Find three to six entities, and draw them with their relationships and the signs from the picture. Write at least one many-to-many relationship and resolve it.

Then write a data dictionary for the eight most important attributes: meaning (also what is *not* meant), allowed values, may it be empty, owner. Take ten real or invented records and check them against it by hand or with the program. Close with three
questions to the owner of the data. Each question should name a concrete record.

## Summary

* A data model shows the things a business keeps facts about, and how they belong together. It makes hidden assumptions visible.
* Each relationship has a maximum (one or many) and a minimum (zero or one) at each end. Read it in both directions.
* A many-to-many relationship gets an entity in the middle, which holds the facts about the pair.
* A data dictionary defines meaning, allowed values, emptiness and owner.
* Completeness, validity, uniqueness, integrity, accuracy and timeliness are names for different problems with different cures.
* Data shows what has happened, not what is allowed. Next you will ask it bigger questions: **SQL for business questions**.
