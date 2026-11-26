---
id: fund-operators
title: Operators and Expressions
module: fund-operators
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-variables-types]
objectives:
  - Use arithmetic operators including //, % and **.
  - Compare values and combine conditions with and, or and not.
  - Predict the result of an expression using operator precedence.
  - Use augmented assignment such as += and -=.
challenges: [fund-operators-ch-fix-average, fund-operators-ch-predict-precedence]
quiz:
  - type: output
    question: What does this print?
    code: |
      print(2 + 3 * 4)
    answer: "14"
    explanation: Multiplication has higher precedence than addition, so 3 * 4 is computed first.
  - type: output
    question: What does this print?
    code: |
      print(17 % 5, 17 // 5)
    answer: "2 3"
    explanation: 17 divided by 5 is 3 with remainder 2. // gives the 3, % gives the 2.
  - type: choice
    question: Which expression is True when n is an even number?
    options: ["n / 2 == 0", "n % 2 == 0", "n // 2 == 1", "n ** 2 == 0"]
    answer: 1
    explanation: An even number leaves no remainder when divided by 2, so n % 2 is 0.
  - type: output
    question: What does this print?
    code: |
      age = 20
      print(age >= 18 and age < 65, not age > 18)
    answer: "True False"
    explanation: Both comparisons are True so `and` gives True. age > 18 is True, and `not` flips it to False.
  - type: choice
    question: After `score = 10` and `score += 5`, what is score?
    options: ["5", "10", "15", "105"]
    answer: 2
    explanation: score += 5 is shorthand for score = score + 5.
exercise:
  prompt: >
    A shop gives 10% discount and then charges 5% tax on the discounted price. For a price of 200 the customer
    should pay `189.0`. The program below prints the wrong number because of operator precedence. Add parentheses
    so it prints `189.0`.
  language: python
  starter: |
    price = 200
    final = price - price * 10 / 100 * 1.05
    print(final)
  expectedOutput: "189.0"
  hint: "First compute the discounted price as one group: (price - price * 10 / 100). Then multiply that group by 1.05."
  solution: |
    price = 200
    final = (price - price * 10 / 100) * 1.05
    print(final)
---

## Why it matters

Variables store values; **operators** do something with them. Every calculation in software - the total of a
cart, the remaining battery time, whether a password is long enough, whether a user is old enough to sign up -
is an *expression* built from values and operators. Getting the order of operations wrong does not crash your
program. It quietly produces the wrong answer, which is far worse: a wrong invoice looks exactly like a correct
one.

## The simple explanation

An **expression** is any piece of code that produces a value: `3 + 4`, `price * qty`, `age >= 18`.
An **operator** is the symbol in the middle.

**Arithmetic operators** produce numbers:

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` `-` `*` | add, subtract, multiply | `6 * 7` | `42` |
| `/` | true division (always float) | `7 / 2` | `3.5` |
| `//` | floor division (whole part) | `7 // 2` | `3` |
| `%` | remainder (modulo) | `7 % 2` | `1` |
| `**` | power | `2 ** 10` | `1024` |

**Comparison operators** produce a `bool`: `==` (equal), `!=` (not equal), `<`, `<=`, `>`, `>=`.
Note the double `==`: a single `=` stores a value, a double `==` asks a question.

**Logical operators** combine booleans: `and` (both must be true), `or` (at least one), `not` (flip).

**Precedence** decides what is calculated first, just like in school maths. From highest to lowest:
`**`, then `*` `/` `//` `%`, then `+` `-`, then comparisons, then `not`, `and`, `or`. When in doubt, add
parentheses - they cost nothing and make your intent obvious to the next reader.

## Real-world analogy

A recipe says "mix the flour and sugar, then add two eggs". If you add the eggs to only the sugar first, you have
followed the same steps in a different order and got a different cake. Precedence rules are the kitchen's
agreement about which step happens first; parentheses are you writing "do this bit first" on the recipe card so
nobody has to remember the agreement.

## Visual explanation

How Python evaluates `total = 2 + 3 * 4 ** 2 > 40 and True`:

```text
 2 + 3 * 4 ** 2 > 40 and True
         \_____/
           16            ** first (highest)
     \_______/
        48               then *
 \___________/
      50                 then +
 \________________/
       True              then comparison 50 > 40
 \_________________________/
            True         and last
```

## Code example

```python
items = 3
unit_price = 250
discount_percent = 10

subtotal = items * unit_price
discount = subtotal * discount_percent / 100
total = subtotal - discount
print("subtotal:", subtotal)
print("discount:", discount)
print("total:", total)

minutes = 135
print(minutes // 60, "hours and", minutes % 60, "minutes")

print(2 ** 8)                 # 256
print(10 == 10.0)             # True: equal values, different types
print("apple" < "banana")     # True: text compares alphabetically

age = 19
has_ticket = False
print(age >= 18 and has_ticket)   # False
print(age >= 18 or has_ticket)    # True
print(0 < age < 120)              # Python allows chained comparisons

points = 10
points += 5        # 15
points *= 2        # 30
points -= 1        # 29
print(points)
```

## Step-by-step walkthrough

1. `items * unit_price` is `750`, stored in `subtotal`.
2. `subtotal * discount_percent / 100` is evaluated left to right because `*` and `/` share a precedence level:
   `750 * 10` is `7500`, then `/ 100` gives `75.0` (a float, because `/` always returns one).
3. `total` becomes `675.0`. Mixing an int and a float gives a float.
4. `135 // 60` is `2` and `135 % 60` is `15`. These two together split a quantity into units - you will use this
   pattern for time, money and pagination.
5. `10 == 10.0` is `True`: comparison looks at the numeric value.
6. Strings compare character by character using their Unicode order, so `"apple" < "banana"` is `True`.
7. `and` needs both sides true; `has_ticket` is `False`, so the result is `False`. `or` needs only one.
8. `0 < age < 120` means `0 < age and age < 120`. Java does not allow this shortcut.
9. `+=`, `*=` and `-=` are *augmented assignments*: read the variable, apply the operator, store it back.

Java uses the same operators with two differences worth knowing: `/` between two ints is integer division, and
the logical operators are written as symbols:

```java norun
int total = 7 / 2;                 // 3 in Java (both ints) - Python gives 3.5
double exact = 7 / 2.0;            // 3.5
boolean canEnter = age >= 18 && hasTicket;   // && is Python's and, || is or, ! is not
int power = (int) Math.pow(2, 8);  // no ** operator in Java
```

## Common mistakes

* **`=` vs `==`.** `if score = 10:` is a `SyntaxError` in Python. Use `==` to compare.
* **Forgetting precedence.** `a + b + c / 3` divides only `c`. Write `(a + b + c) / 3` for an average.
* **Expecting `/` to give an int.** `10 / 2` is `5.0`. Use `//` when you need a whole number such as a page count
  or an index.
* **Floats are not exact.** `0.1 + 0.2 == 0.3` is `False`. Compare with a tolerance (`abs(x - y) < 1e-9`) or use
  `round()` before comparing.
* **`%` with negative numbers.** In Python `-7 % 3` is `2` (the result takes the sign of the divisor). Java gives
  `-1`. If you port code between languages, test negative inputs.
* **Writing `x == 1 or 2`.** This does not mean "x is 1 or 2"; it is `(x == 1) or 2`, which is always truthy.
  Write `x == 1 or x == 2`, or `x in (1, 2)`.

## Mini assignment

Write a "pizza party calculator". Store the number of people, slices each person eats and slices per pizza in
variables. Calculate and print:

1. the total slices needed,
2. how many **whole** pizzas that fills (`//`) and how many slices are left over (`%`),
3. how many pizzas to actually order - if there is any remainder you need one more pizza. (Hint: there is a
   one-line trick using `-(-a // b)`, but first try it with `+` and a comparison.)
4. a `bool` that says whether the party fits a budget, using `and` to check both cost and pizza count.

## Summary

* Arithmetic: `+ - * /` plus `//` (whole part), `%` (remainder) and `**` (power). `/` always returns a float.
* Comparisons (`== != < <= > >=`) produce booleans; `and`, `or`, `not` combine them.
* Precedence: `**` → `* / // %` → `+ -` → comparisons → `not` → `and` → `or`. Parentheses override everything.
* `x += 1` is shorthand for `x = x + 1`.
* Next you will learn how a program **takes input and prints output** neatly.
