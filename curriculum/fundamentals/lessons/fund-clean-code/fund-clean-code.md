---
id: fund-clean-code
title: Clean and Readable Code
module: fund-clean-code
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [fund-problem-solving]
objectives:
  - Choose names that tell the reader what a value means, including its unit.
  - Split a long function into small functions that each do one job.
  - Write comments that explain why, and replace comments that only repeat the code.
  - Refactor in small steps and prove with checks that the behaviour did not change.
challenges: [fund-clean-code-ch-library-late-fee, fund-clean-code-ch-which-refactor-changed]
quiz:
  - type: choice
    question: What does refactoring mean?
    options:
      - "Adding a feature while you clean up the code around it"
      - "Changing the inner structure of code without changing what it does for its callers"
      - "Rewriting a program from the beginning in a newer language"
      - "Making code shorter, whatever happens to the results"
    answer: 1
    explanation: The structure changes, the behaviour stays. Keeping new features out of the same step is what makes it possible to check that nothing broke.
  - type: choice
    question: A variable holds the time in seconds after which a login expires. Which name helps the next reader most?
    options: ["t", "data", "login_timeout_seconds", "the_variable_for_the_login_time_out_value_that_is_used_below"]
    answer: 2
    explanation: It names the meaning and the unit. t and data say nothing; the last one is long without adding information.
  - type: output
    question: What does this print?
    code: |
      def add_bonus(marks):
          marks.append(5)
          return sum(marks)

      scores = [10, 20]
      print(add_bonus(scores))
      print(add_bonus(scores))
    answer: |
      35
      40
    explanation: The function changes the caller's list, so the second call sees 10, 20, 5 and adds another 5. A function that calculates should not change its input as a side effect; sum(marks) + 5 would give 35 both times.
  - type: choice
    question: Which comment is worth keeping?
    options:
      - "`count += 1  # add 1 to count`"
      - "`# loop over the orders` above `for order in orders:`"
      - "`# The bank rejects transfers above 200000 taka, so we split them here.`"
      - "`# old version, maybe needed later` above twenty lines of commented-out code"
    answer: 2
    explanation: It gives a reason that the code cannot show. The first two repeat the line below them, and old code belongs in the Git history.
  - type: output
    question: What does this print?
    code: |
      def shipping(weight, is_express):
          if weight <= 0:
              return "invalid"
          if is_express:
              return "express"
          return "normal"

      print(shipping(0, True))
      print(shipping(2, False))
    answer: |
      invalid
      normal
    explanation: The guard clause at the top handles the bad weight and leaves the function, so is_express is not looked at in the first call.
  - type: choice
    question: You want to clean up a function that has no tests and that nobody fully understands. What comes first?
    options:
      - "Rename everything in one go and see whether somebody complains"
      - "Record what it returns today for a set of normal and unusual inputs, so that you can compare after every step"
      - "Delete the parts that look unnecessary"
      - "Add a comment that says 'do not touch'"
    answer: 1
    explanation: The recorded results are your safety net. They show what the code does today, even if some of it turns out to be a bug that you then discuss separately.
  - type: choice
    question: Two functions happen to contain the same line `price * 15 / 100`. One calculates VAT, the other a staff discount. Should they share one function?
    options:
      - "Yes, the same line must never appear twice"
      - "Not automatically - they follow two different business rules that may change separately"
      - "Yes, and the shared function should be called calculate"
      - "No, because functions make a program slow"
    answer: 1
    explanation: Duplication is a problem when one rule is written in two places. Two rules that are equal by chance today should not be tied together, or a change in the VAT rate would silently change the discount.
exercise:
  prompt: >
    The function below decides about a loan of a library book. It works, but it uses nested conditions and nobody
    can say what `a`, `b` and `c` mean. A new rule arrives: members who owe MORE than 50 taka may not borrow either.
    First rewrite the function with clear names and guard clauses (return early for each refusal), then add the rule as
    one more guard clause that returns `pay first`. Check the refusals in this order: not a member, too many books, debt.
  language: python
  starter: |
    def f(a, b, c):
        if a:
            if b < 3:
                return "ok"
            else:
                return "too many books"
        else:
            return "not a member"

    print(f(True, 1, 0))
    print(f(False, 0, 0))
    print(f(True, 3, 80))
    print(f(True, 2, 80))
    print(f(True, 2, 50))
  expectedOutput: |
    ok
    not a member
    too many books
    pay first
    ok
  hint: "Start with: if not is_member: return \"not a member\". After three guards of this kind the last line is simply return \"ok\"."
  solution: |
    MAX_BOOKS = 3
    MAX_DEBT_TAKA = 50

    def loan_decision(is_member, borrowed_books, debt_taka):
        if not is_member:
            return "not a member"
        if borrowed_books >= MAX_BOOKS:
            return "too many books"
        if debt_taka > MAX_DEBT_TAKA:
            return "pay first"
        return "ok"

    print(loan_decision(True, 1, 0))
    print(loan_decision(False, 0, 0))
    print(loan_decision(True, 3, 80))
    print(loan_decision(True, 2, 80))
    print(loan_decision(True, 2, 50))
---

## Why it matters

Code is written once and read many times: by a reviewer, by the colleague who fixes a bug while you are on holiday, and
by you in three months, when you have forgotten everything. The computer does not care whether a variable is called `t`
or `total_taka`. The people do. Unclear code costs time every day, and it causes bugs, because a person who
misunderstands a line changes it in the wrong way. The good news: readability is not an art for geniuses. It consists of
a few habits, and you can practise all of them on the programs you have already written.

## The simple explanation

**Clean code** is code whose purpose a colleague can see without asking you. Four habits do most of the work.

**1. Names that carry meaning.**

| Instead of | Better | Why |
|---|---|---|
| `d` | `days_late` | says what is counted |
| `timeout` | `timeout_seconds` | the unit is visible |
| `flag` | `is_member` | reads like a yes/no question |
| `check(order)` | `has_enough_stock(order)` | says what is checked and that the answer is yes or no |
| `1000` in the middle of a formula | `DISCOUNT_STARTS_ABOVE = 1000` | a **magic number** gets a name and one home |

**2. Small functions with one job.** If you need "and" to describe a function ("adds up the order *and* prints it *and*
saves it"), it has several jobs. Separate calculating from printing in particular: a function that returns a value can be
checked and reused.

**3. Comments that say why.** The code already says *what* happens. Comment on the reason, the source of a rule, or a
trap. If a comment explains what a block does, a function with a good name often replaces it.

**4. Straight paths.** Handle the special cases first and leave the function (**guard clauses**). The normal case then
stands at the end without deep indentation.

**Refactoring** means improving this inner structure **without changing the behaviour**. The word is important: if the
result changes, it is a bug fix or a feature, and it deserves its own step and its own commit.

A safe refactoring has a fixed rhythm: *record what the code does now → change one small thing → compare → commit →
next small thing*.

## Real-world analogy

Think of the kitchen of a restaurant with two shifts. The evening cook finds jars labelled "powder 1" and "the red one".
Every dish takes longer, and one day sugar goes into the soup. In the well-kept kitchen every jar says what is inside and
until when it is good, knives hang in the same place, and a note on the oven says: "Runs 10 degrees too hot - set it
lower." Nobody wrote "this is an oven" on the oven. Good names are the labels, small functions are the separate work
stations, and the note on the oven is a proper comment: it tells you what you cannot see. Tidying up the kitchen does not
change the menu - that is refactoring.

## Visual explanation

```text
 BEFORE: one function, four jobs          AFTER: four small pieces, each with a name

 calc(l, f)                               order_total(items, is_member)
 +--------------------------------+          |
 | loop over things               |          +--> subtotal(items)          which items count?
 |   skip some of them  (why?)    |          |
 | add up                         |          +--> member_discount(amount)  how much is taken off?
 | if flag, if over 1000,         |                   |
 |   take something off           |                   +--> DISCOUNT_STARTS_ABOVE, DISCOUNT_PERCENT
 +--------------------------------+                        (the rule has one home)

 The rhythm of a safe refactoring:

   record results --> one small change --> same results? -- yes --> commit --> next change
                             ^                   |
                             +--- undo it <- no -+
```

## Code example

`calc` was found in the program of a shop. It works. The new version does the same, and the last part proves it.

```python
def calc(l, f):
    t = 0
    for x in l:
        if x[2] == 1:
            t = t + x[0] * x[1]
    if f == True:
        if t > 1000:
            t = t - t * 10 / 100
    return t


DISCOUNT_STARTS_ABOVE = 1000        # taka
DISCOUNT_PERCENT = 10

def subtotal(items):
    total = 0
    for price, quantity, in_stock in items:
        if in_stock:
            total += price * quantity
    return total

def member_discount(amount):
    if amount <= DISCOUNT_STARTS_ABOVE:
        return 0
    return amount * DISCOUNT_PERCENT / 100

def order_total(items, is_member):
    amount = subtotal(items)
    if is_member:
        amount -= member_discount(amount)
    return amount


orders = [
    [],
    [(200, 2, 1), (150, 1, 1)],
    [(500, 2, 1)],                  # exactly 1000
    [(600, 2, 1), (300, 5, 0)],     # the second item is not in stock
]
for items in orders:
    for is_member in (True, False):
        old = calc(items, is_member)
        new = order_total(items, is_member)
        print(old, new, "same" if old == new else "DIFFERENT")
```

## Step-by-step walkthrough

1. **Read before you change.** `l` holds items, `x[0] * x[1]` is price times quantity, `x[2]` tells whether the item is in
   stock and `f` whether the customer is a member. All of this had to be guessed from the calling code - which is the
   problem.
2. **Names first.** Unpacking the tuple as `price, quantity, in_stock` replaces three index numbers with three meanings.
   Renaming is the cheapest refactoring, and it makes the next step visible.
3. **Constants.** 1000 and 10 are business rules. With a name at the top of the file, a change of the rule touches one line.
4. **Extract functions.** `subtotal` and `member_discount` can now be read, reused and checked alone. `order_total` reads
   almost like the rule itself: subtotal, minus discount for members.
5. **Guard clause.** `member_discount` first says when there is no discount. The normal calculation needs no indentation.
6. **Prove it.** The loop runs both versions with four orders, each as member and as non-member. All eight lines end with
   `same`; the member with the order above 1000 gets `1080.0 1080.0 same`. The orders were chosen with care: empty, small,
   *exactly* 1000 and with an item that must be skipped.
7. **Finish.** Only when everything is `same` do we delete `calc`. Two versions of one rule must not live side by side.

## Another worked example

The first example split a long function. This one flattens a deep one and uses **every possible input** as the safety net,
which works when only a few values exist.

```python
def message_nested(is_open, has_ticket, age):
    if is_open:
        if has_ticket:
            if age >= 12:
                return "welcome"
            else:
                return "only with an adult"
        else:
            return "buy a ticket"
    else:
        return "closed"

def message(is_open, has_ticket, age):
    if not is_open:
        return "closed"
    if not has_ticket:
        return "buy a ticket"
    # The insurance of the museum does not cover children under 12 alone.
    if age < 12:
        return "only with an adult"
    return "welcome"

checked = 0
different = 0
for is_open in (True, False):
    for has_ticket in (True, False):
        for age in (0, 11, 12, 13, 80):
            checked += 1
            if message_nested(is_open, has_ticket, age) != message(is_open, has_ticket, age):
                different += 1
print("checked:", checked, "different:", different)
```

What is new here:

* Each condition was turned round (`is_open` became `not is_open`, `age >= 12` became `age < 12`) and moved up. The `else`
  that stood far away from its `if` is now directly below its reason.
* When you turn a comparison round, the border must stay on the correct side. That is why the ages 11, 12 and 13 are all
  in the list. With `age <= 12` the check would report `different: 1`.
* The comment gives a reason that no code can show: why 12? A person who wants to change the number now knows whom to ask.
* 2 x 2 x 5 combinations give `checked: 20 different: 0`. For a yes/no parameter you can always test both values.

## Common mistakes

* **Mixing refactoring with new behaviour.** If the result changes, you no longer know whether it was intended. Two steps,
  two commits.
* **The big rewrite.** Three days of changes without running anything end in an evening of searching. Take steps of a few
  minutes.
* **Names that lie.** `get_total` that also deletes old orders is worse than a bad name. The name must cover everything the
  function does.
* **Comments that go out of date.** `# 5% discount` above a line with 10 is a trap. Update the comment, or let a constant
  carry the information.
* **Splitting too much.** Fifteen functions of one line force the reader to jump around. Extract a piece when it has a
  meaning that deserves a name.
* **Clever one-liners.** A line that needs three minutes to understand has saved nothing. Fewer characters is not the goal.
* **Cleaning up the whole neighbourhood.** Improve the code you touch for your task. A 60-file style change hides the two
  lines that the reviewer needs to see.

## Try it yourself

Three drills. Check after each that the output has not changed.

1. **Rename.** Give `def p(a, b): return a * b * 1.15` a function name, two parameter names and a constant (it adds 15
   percent VAT). *Expected:* a call with 100 and 2 still prints the same value as before, `229.99999999999997`. (That odd
   value comes from how computers store decimals. It is today's behaviour, so the refactoring keeps it.)
2. **Remove the side effect.** Rewrite `add_bonus` from the quiz so that two calls with the same list give the same
   result. *Expected:* `35` and `35`, and `scores` is still `[10, 20]`.
3. **Flatten.** Write `if a: (if b: "x" else "y") else "z"` as a function with guard clauses and compare both versions for
   all four combinations of `a` and `b`. *Expected:* 4 checked, 0 different.

Read the finished function aloud. If you stumble over a line, the next reader will as well.

## Mini assignment

Choose the longest program you wrote in this track.

1. Record its output for five inputs, including an unusual one, in a file.
2. List what disturbs you as a reader: names, magic numbers, repeated rules, functions with "and" in the description.
3. Make at least four small improvements. After each one, run the five inputs, compare, and commit with a message such as
   `Rename d to days_late` or `Extract late fee into a function`.
4. Give the result to someone who does not know the program and ask what one function does. Wherever they hesitate, improve
   once more.

Add the program with a short README to your GitHub portfolio. A small, tidy program with a clear history impresses more
than a large, confusing one.

## Summary

* Code is read more often than it is written, so write it for the reader.
* Names carry meaning and units; magic numbers become named constants with one home.
* Small functions do one job, guard clauses keep the normal path straight, comments explain why.
* Refactoring changes the structure, never the behaviour: record, one small change, compare, commit.
* Do not tidy more than your task needs, and do not mix cleaning with new features.
* This completes the Programming Foundations track. Whichever career track you choose next, you bring the two skills every
  team asks for: solving a problem step by step and leaving code that others can understand.
