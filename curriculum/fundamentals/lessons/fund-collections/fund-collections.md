---
id: fund-collections
title: "Collections: Dictionaries and Sets"
module: fund-collections
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-strings]
objectives:
  - Store and look up values by key with a dictionary.
  - Count and group things with a dictionary and the get() method.
  - Remove duplicates and test membership quickly with a set.
  - Choose between a list, a dictionary and a set for a given problem.
challenges: [fund-collections-ch-unique-visitors, fund-collections-ch-debug-word-count]
quiz:
  - type: output
    question: What does this print?
    code: |
      ages = {"Rina": 21, "Tom": 30}
      ages["Rina"] = 22
      ages["Ali"] = 19
      print(len(ages), ages["Rina"])
    answer: "3 22"
    explanation: Assigning to an existing key replaces its value; assigning to a new key adds an entry.
  - type: choice
    question: What does `stock["mango"]` do when the dictionary has no key "mango"?
    options: ["Returns None", "Returns 0", "Raises KeyError", "Adds mango with value 0"]
    answer: 2
    explanation: Square-bracket lookup of a missing key raises KeyError. Use stock.get("mango", 0) for a default.
  - type: output
    question: What does this print?
    code: |
      tags = {"python", "java", "python", "sql"}
      print(len(tags))
    answer: "3"
    explanation: A set keeps only unique values, so the second "python" is ignored.
  - type: output
    question: What does this print?
    code: |
      a = {1, 2, 3}
      b = {2, 3, 4}
      print(sorted(a & b), sorted(a - b))
    answer: "[2, 3] [1]"
    explanation: "& is the intersection (in both sets); - is the difference (in a but not in b)."
  - type: choice
    question: You need to look up a product's price by its code thousands of times. Which structure fits best?
    options: ["a list of prices", "a dictionary from code to price", "a set of codes", "a string"]
    answer: 1
    explanation: A dictionary maps each key to a value and finds it in constant time on average.
  - type: output
    question: What does this print?
    code: |
      marks = {}
      for name, score in [("Mim", 40), ("Raj", 35), ("Mim", 45)]:
          marks[name] = marks.get(name, 0) + score
      print(marks)
    answer: "{'Mim': 85, 'Raj': 35}"
    explanation: get returns 0 for a new name. Mim appears twice, so 40 and 45 are added. Keys keep the order in which they were first inserted.
  - type: choice
    question: You must remember which invoice numbers were already processed and check each new one quickly. What fits best?
    options: ["A list", "A set", "A string joined with commas", "A separate variable for each number"]
    answer: 1
    explanation: Only presence matters, and a set answers "is it there?" in about the same time however large it grows.
exercise:
  prompt: >
    The program reads one line of words. Print each distinct word with how many times it appears, in the order
    the words first appear, as `word count`. For `red blue red green blue red` the output is three lines -
    `red 3`, `blue 2`, `green 1`.
  language: python
  input: "red blue red green blue red\n"
  starter: |
    words = input().split()
    counts = {}
    for w in words:
        counts[w] = 1
    for word, n in counts.items():
        print(word, n)
  expectedOutput: |
    red 3
    blue 2
    green 1
  hint: Instead of always storing 1, add 1 to the current count - counts.get(w, 0) + 1.
  solution: |
    words = input().split()
    counts = {}
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    for word, n in counts.items():
        print(word, n)
---

## Why it matters

Lists are great when order matters and you access items by position. But many questions are about **keys**,
not positions: "What is the price of product `P-104`?", "How many times did each word appear?", "Has this email
already registered?". Searching a list for the answer means checking items one by one. A **dictionary** answers
"what belongs to this key?" and a **set** answers "have I seen this before?" almost instantly, even with millions
of entries. JSON from web APIs, configuration files and database rows are all shaped like dictionaries, so you
will use them constantly.

## The simple explanation

A **dictionary** (`dict`) stores **key → value** pairs:

```python
prices = {"rice": 65, "oil": 180, "salt": 35}
print(prices["oil"])            # look up by key -> 180
prices["sugar"] = 120           # add a new pair
prices["rice"] = 70             # replace an existing value
print(prices)
print("salt" in prices, len(prices))
```

* Keys must be **unique** and **immutable** (strings, numbers, tuples). Values can be anything, even other
  dictionaries or lists.
* `d[key]` raises `KeyError` when the key is missing; `d.get(key, default)` returns the default instead.
* Since Python 3.7 dictionaries remember **insertion order**.
* Loop with `for key in d`, `for value in d.values()` or `for key, value in d.items()`.
* Remove with `del d[key]` or `d.pop(key)`.

A **set** stores **unique** values with no order and no duplicates:

```python
visitors = {"ana", "bo", "ana", "cy"}
visitors.add("dee")
print(len(visitors), "bo" in visitors)
print(sorted(visitors))
```

Sets support the maths operations you may remember from school: union `a | b`, intersection `a & b`,
difference `a - b`. Turn a list into a set to drop duplicates: `set(items)`. Note that `{}` is an empty
**dictionary**; an empty set is written `set()`.

## Real-world analogy

A dictionary is a phone's contact list: you search by **name** (the key) and get the **number** (the value).
You never scroll through numbers hoping to recognise one, and two contacts cannot have exactly the same name
without one replacing the other. A set is the guest list at a wedding gate: the guard only needs to answer "is
this name on the list?", and writing the same name twice does not invite that person twice.

## Visual explanation

How a dictionary finds a key without searching every entry - a *hash table*:

```text
  prices = {"rice": 65, "oil": 180, "salt": 35}

  hash("oil") -> some big number -> bucket 5     (computed, not searched)

   bucket  0   1   2   3   4       5        6   7
         +---+---+---+---+---+-----------+---+---------+
         |   |   |   |   |   | oil: 180  |   | salt:35 |  ...  rice: 65 in another bucket
         +---+---+---+---+---+-----------+---+---------+

  list search for "oil":  check 1, check 2, check 3 ...   -> slower as data grows   O(n)
  dict lookup for "oil":  compute hash, jump to bucket   -> about the same speed   O(1) on average
```

This is also why keys must be immutable: if a key could change after it was stored, its hash - and therefore its
bucket - would change, and the dictionary could no longer find it.

## Code example

```python
text = "to be or not to be that is the question"

# 1. counting with get()
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts["to"], counts["be"], counts.get("maybe", 0))

# 2. the most common word
best = max(counts, key=counts.get)
print("most common:", best, counts[best])

# 3. grouping: words by their first letter
groups = {}
for word in text.split():
    groups.setdefault(word[0], []).append(word)
print(groups["t"])

# 4. a dictionary of records
student = {"name": "Mitu", "marks": [78, 91, 85], "city": "Khulna"}
print(f"{student['name']} from {student['city']} averages {sum(student['marks']) / 3:.1f}")

# 5. sets: duplicates and comparisons
monday = {"ana", "bo", "cy"}
tuesday = {"bo", "cy", "dee"}
print("both days:", sorted(monday & tuesday))
print("only monday:", sorted(monday - tuesday))
print("anyone:", sorted(monday | tuesday))
print("unique letters:", len(set("mississippi")))
```

## Step-by-step walkthrough

1. `counts.get(word, 0) + 1` reads the current count (0 if the word is new) and stores one more. This single line
   is the **counting pattern** - learn it by heart.
2. `max(counts, key=counts.get)` loops over the keys but compares them by their values.
3. `setdefault(key, [])` returns the existing list for that key, or inserts an empty list first; `.append` then
   adds the word. That is the **grouping pattern**.
4. A dictionary can describe one record with named fields - exactly the shape of JSON objects you will receive
   from APIs later.
5. `&`, `-` and `|` compare two sets in one line, which would take nested loops with lists.
6. `set("mississippi")` keeps the unique letters `m`, `i`, `s`, `p` - 4.

Java calls these `HashMap` and `HashSet`; the ideas are identical:

```java norun
Map<String, Integer> counts = new HashMap<>();
for (String word : text.split(" ")) {
    counts.put(word, counts.getOrDefault(word, 0) + 1);   // same counting pattern
}
Set<String> visitors = new HashSet<>(List.of("ana", "bo", "ana"));
System.out.println(visitors.size());                       // 2
```

## Another worked example

A small shop processes orders. A dictionary holds the stock, a set remembers which customers bought something, and
every order is checked **before** the stock changes.

```python
stock = {"pen": 10, "notebook": 3, "bag": 1}
orders = [
    ("Asha", "pen", 4),
    ("Bimal", "notebook", 5),
    ("Asha", "bag", 1),
    ("Chitra", "eraser", 1),
]

buyers = set()
rejected = []
for customer, item, qty in orders:
    if item not in stock:
        rejected.append(f"{customer}: no such item {item}")
    elif stock[item] < qty:
        rejected.append(f"{customer}: only {stock[item]} {item} left")
    else:
        stock[item] -= qty
        buyers.add(customer)

print(stock)
print("buyers:", sorted(buyers))
for reason in rejected:
    print(reason)

low = [name for name, left in stock.items() if left < 2]
print("reorder:", low)
```

What is new here:

* `item not in stock` checks the key first, so an unknown product is reported instead of raising `KeyError`.
* A value is updated in place with `stock[item] -= qty`, but only after the check, so the stock can never become
  negative.
* Asha has one successful order for pens and one for the bag, yet appears once: `buyers: ['Asha']`.
* The stock prints as `{'pen': 6, 'notebook': 3, 'bag': 0}`, then two rejection lines
  (`Bimal: only 3 notebook left` and `Chitra: no such item eraser`) and finally `reorder: ['bag']`.

## Common mistakes

* **`KeyError` when counting.** `counts[word] += 1` fails the first time a word appears, because there is no old
  value to add to. Use `counts.get(word, 0) + 1` (or `collections.Counter`).
* **Expecting `{}` to be a set.** It is an empty dict. Use `set()`.
* **Using a list as a key.** `{[1, 2]: "x"}` raises `TypeError: unhashable type: 'list'`. Use a tuple `(1, 2)`.
* **Relying on set order.** Sets have no defined order; sort them before printing if order matters.
* **Changing a dictionary while looping over it.** Adding or deleting keys inside `for k in d:` raises
  `RuntimeError`. Loop over `list(d)` instead.
* **Searching a list in a loop when a set would do.** `if email in email_list` inside a big loop is slow; build
  `email_set = set(email_list)` once.

## Try it yourself

Three short drills.

1. **Count letters.** Count the letters of `"banana"` in a dictionary and print it.
   *Expected:* `{'b': 1, 'a': 3, 'n': 2}`.
2. **Common friends.** For `{"ali", "bela", "chad"}` and `{"bela", "chad", "dina"}` print the shared names, sorted.
   *Expected:* `['bela', 'chad']`.
3. **Flip a dictionary.** Turn `{"BD": "Dhaka", "JP": "Tokyo"}` into city → country code and look up `"Tokyo"`.
   *Expected:* `JP`.

Ask yourself for each drill: do I need order, a key, or only "is it there"? The answer picks the structure.

## Mini assignment

Write a "class register" program. Store two lists of student names: those who attended on Sunday and those who
attended on Monday (include some names in both, and one name written twice by mistake). Using sets, print who
came on both days, who came on only one day, and how many different students came in total. Then build a
dictionary that maps each student to the number of days they attended, and print it sorted by name.

## Summary

* A dictionary maps unique keys to values: `d[key]`, `d.get(key, default)`, `d.items()`.
* The counting pattern `d[k] = d.get(k, 0) + 1` and the grouping pattern `setdefault(k, []).append(x)` solve many
  everyday problems.
* A set stores unique values and supports `in`, `|`, `&`, `-` very quickly.
* Keys and set members must be immutable (hashable).
* Next you will learn to handle things going wrong with **error handling**.
