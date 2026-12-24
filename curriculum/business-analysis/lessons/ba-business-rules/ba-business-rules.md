---
id: ba-business-rules
title: "Business Rules and Decision Tables"
module: ba-business-rules
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ba-user-stories]
objectives:
  - "Recognise business rules in notices, e-mails and habits, and write each one as a single clear statement."
  - "Build a decision table from conditions, rules and actions."
  - "Find missing and conflicting combinations before the code does, by hand and with a short program."
  - "Check ranges for gaps and overlaps, and agree on who may change a rule."
challenges: [ba-business-rules-ch-table-gaps, ba-business-rules-ch-ifs-to-table]
quiz:
  - type: choice
    question: "Which statement is a business rule?"
    options:
      - "The save button is at the bottom of the page."
      - "A student with two unpaid months may not sit the final exam."
      - "The system stores exam fees in a table."
      - "The school wants more students next year."
    answer: 1
    explanation: "It guides a decision and would still be true with paper and pencil. The others are a layout, a design decision and a goal."
  - type: output
    question: "A decision depends on four yes/no conditions. What does this print?"
    code: |
      conditions = 4
      print(2 ** conditions)
    answer: "16"
    explanation: "Every yes/no condition doubles the number of combinations: 2, 4, 8, 16. That is why long texts with four conditions almost always forget a case."
  - type: choice
    question: "In a decision table, what does a dash (-) in a condition column mean?"
    options:
      - "The value is unknown and must be asked"
      - "The condition is false"
      - "The rule is not finished"
      - "The rule applies whatever the value of this condition is"
    answer: 3
    explanation: "A dash means \"does not matter\". It makes a table shorter, but each dash covers several combinations, and that is where overlaps hide."
  - type: choice
    question: "Two rules match the same case and give different results. What should the analyst do first?"
    options:
      - "Show the owner of the rules a concrete case and ask which result is right"
      - "Let the developer choose the first rule in the list"
      - "Delete the newer rule, because the older one has worked for years"
      - "Take the average of the two results"
    answer: 0
    explanation: "A conflict is a business decision that nobody has made yet. A concrete case makes it easy to answer. The priority then becomes part of the table."
  - type: output
    question: "What does this print?"
    code: |
      rules = [("Y", "-", "free"), ("-", "Y", "half")]
      case = ("Y", "Y")
      for a, b, result in rules:
          if a in ("-", case[0]) and b in ("-", case[1]):
              print(result)
    answer: |
      free
      half
    explanation: "The first rule ignores the second condition and the second rule ignores the first, so both match. Two different results for one case: a conflict."
  - type: choice
    question: "\"Parcels up to 1 kg cost 60 taka, parcels from 1 kg cost 120 taka.\" What is the problem?"
    options:
      - "There is no price for parcels under 1 kg"
      - "The prices are too different"
      - "A parcel of exactly 1 kg has two prices"
      - "Weight must be given in grams"
    answer: 2
    explanation: "Both sentences include 1 kg. Write \"up to and including 1 kg\" and \"more than 1 kg\", so that each value belongs to exactly one range."
  - type: choice
    question: "Why keep rules in one table instead of spreading them over ten user stories?"
    options:
      - "Tables look more professional than text"
      - "A changed rule is changed in one place, and missing or conflicting cases become visible"
      - "User stories may not contain numbers"
      - "Developers cannot read text"
    answer: 1
    explanation: "Stories can refer to the table by its name. When the discount changes, nobody has to search through ten stories and hope to find all of them."
exercise:
  prompt: |
    The table below decides how much of the fee a family pays. For a family without any special condition no rule matches and the
    program prints `None`. Add **one** rule to the end of `rules`, so that this family pays 100 percent and the program prints `100`.
  language: python
  starter: |
    # teacher's child, low income, sibling -> percent of the fee
    rules = [
        ("Y", "-", "-", 0),
        ("N", "Y", "-", 50),
        ("N", "N", "Y", 75),
    ]

    def percent(case):
        for *conditions, result in rules:
            if all(c in ("-", value) for c, value in zip(conditions, case)):
                return result

    print(percent(("N", "N", "N")))
  expectedOutput: "100"
  hint: "The new line has the same form as the others: three conditions and a number. All three conditions are N in this case."
  solution: |
    # teacher's child, low income, sibling -> percent of the fee
    rules = [
        ("Y", "-", "-", 0),
        ("N", "Y", "-", 50),
        ("N", "N", "Y", 75),
        ("N", "N", "N", 100),
    ]

    def percent(case):
        for *conditions, result in rules:
            if all(c in ("-", value) for c, value in zip(conditions, case)):
                return result

    print(percent(("N", "N", "N")))
---

## Why it matters

Shapla Model School (fictional) has a notice on the wall: "Children of teachers pay no fee. Families with a low income pay half. Brothers and
sisters pay 75%." Everybody understands it. Then a clerk has a pupil in front of her whose brother goes to the same school **and** whose family
has a low income. Half? 75%? Both, so 37.5%? She asks the head teacher. Another clerk does not ask and decides differently.

People close such gaps every day without noticing. Software cannot. The developer must write *something* for that case, and if nobody told him what, he
invents a rule of your organisation on a Tuesday evening. Decision tables make those holes visible while a pencil can still fill them.

## The simple explanation

A **business rule** is a specific, testable instruction under the control of the business. It guides behaviour or a decision. It would be valid even if all
computers were switched off. The BABOK Guide separates two kinds:

* **Definitional rules** say what is true by definition or calculation: "A family has a low income if it earns less than 20,000 taka per month."
* **Behavioural rules** say what people must or must not do: "A clerk must not change a fee after the receipt has been printed." People can break them, so you
  also have to ask what happens then.

Write one rule per sentence, with defined words, and separate from the process and the screen. Give it an ID, an **owner** (who may change it?), a source and the
date from which it is valid.

When several conditions **together** decide a result, use a **decision table**:

| Rule | Teacher's child? | Low income? | Sibling at school? | Fee to pay |
|---|---|---|---|---|
| D1 | Y | - | - | 0% |
| D2 | N | Y | - | 50% |
| D3 | N | N | Y | 75% |
| D4 | N | N | N | 100% |

Each row is one rule, `-` means "does not matter". A good table is **complete** (every possible combination matches a row) and **free of conflicts** (no combination
gets two different results). For yes/no conditions you can check this by counting: 3 conditions give 2 x 2 x 2 = 8 combinations. D1 covers 4 of them, D2 covers 2, D3 and
D4 one each: 4 + 2 + 1 + 1 = 8.

If a table is read from top to bottom and the first match wins, say so on the table. The standard DMN (Decision Model and Notation) has a mark for it, the *hit policy*:
**U** for *unique*, where at most one rule may match, and **F** for *first*.

## Real-world analogy

Think of traffic lights at a crossing. For every combination of directions, exactly one signal must be right. If a combination was forgotten, two drivers wait forever. If
two directions are green at the same time, there is a crash. The engineer does not write an essay about good driving. He draws a table with all combinations and checks
every row.

A forgotten combination in your rules is a clerk who waits. A conflict is a crash between two clerks, or between a customer and your hotline.

## Visual explanation

```text
 The notice on the wall, tested with all 8 families        T = teacher's child
                                                           I = low income
   T I S      free(T)   half(I)   75%(S)    verdict        S = sibling
   Y Y Y        x         x         x       CONFLICT
   Y Y N        x         x                 CONFLICT
   Y N Y        x                   x       CONFLICT
   Y N N        x                           ok: 0%
   N Y Y                  x         x       CONFLICT   <- the clerk's pupil
   N Y N                  x                 ok: 50%
   N N Y                            x       ok: 75%
   N N N                                    MISSING    <- the normal family!
```

Three harmless sentences, eight families, only three clear answers. Notice the last row: the notice never says that everybody else pays the full fee. A person adds that
without thinking; a program does not.

## Code example

For three conditions a pencil is enough. For five it is 32 rows, and a short program is faster. It creates every combination and counts which rules match.

```python
from itertools import product

# teacher's child, low income, sibling -> result ("-" = does not matter)
notice = {
    "free for teachers' children": ("Y", "-", "-"),
    "half for low income": ("-", "Y", "-"),
    "75% for siblings": ("-", "-", "Y"),
}

def matches(pattern, case):
    return all(p == "-" or p == value for p, value in zip(pattern, case))

clear = 0
for case in product("YN", repeat=3):
    hits = [name for name, pattern in notice.items() if matches(pattern, case)]
    if len(hits) == 1:
        clear += 1
    elif not hits:
        print(" ".join(case), "MISSING")
    else:
        print(" ".join(case), "CONFLICT:", " / ".join(hits))
print("clear cases:", clear, "of 8")
```

## Step-by-step walkthrough

1. `notice` holds the three sentences as patterns. The first says "teacher's child: yes, the rest does not matter".
2. `product("YN", repeat=3)` creates all combinations from `Y Y Y` to `N N N`. Nobody can forget one.
3. `matches` compares a pattern with a case, position by position. A dash fits everything.
4. For every case the program collects the rules that match. Exactly one is good, none is a gap, more than one is a conflict.
5. The output shows four conflicts and one missing case, then `clear cases: 3 of 8`.

The program does not know the right answer. It gives you the list of questions for the head teacher. Ask with a concrete family, not with a table: "Karim's father is a farmer with 15,000 taka a
month, and his sister is in class 8. What do they pay?" She answers: "The most favourable rule counts, never two together." From this one sentence come the four rows D1 to D4 above. Then you
write down the decision:

```text
DECISION TABLE  Fee share                              Owner: head teacher
Valid from      1 January                              Hit policy: U (unique)
Defined words   Low income = less than 20,000 taka per month, shown by a certificate.
                Sibling = brother or sister enrolled at the school on the same day.
Decided         "The most favourable rule counts, never two together." Head teacher, 4 Nov.
Used in         FR-12 (calculate fee), FR-15 (print receipt), leaflet for parents
Open            What happens when the sister leaves the school in the middle of the year?
```

## Another worked example

Many rules use ranges instead of yes and no. Titas Courier, a fictional parcel service, prints this price list: "Up to 1 kg 60 taka. 1 to 5 kg 120 taka. Over 5 kg to 10 kg 200 taka." Test the
boundary values, and one value beyond the end.

```python
# from, from included?, to, to included?, price
prices = [
    (0, False, 1, True, 60),
    (1, True, 5, True, 120),
    (5, False, 10, True, 200),
]

def fits(weight, low, low_in, high, high_in):
    above = weight >= low if low_in else weight > low
    below = weight <= high if high_in else weight < high
    return above and below

for weight in (0.5, 1, 1.1, 5, 5.1, 10, 10.1):
    found = [price for *limits, price in prices if fits(weight, *limits)]
    note = "" if len(found) == 1 else "  <-- ask!"
    print(weight, "kg:", found, note)
```

What is new here:

* **Two questions come out.** `1 kg: [60, 120]` has two prices, and `10.1 kg: []` has none. All other values are fine, including 5 kg.
* **Only the boundaries matter.** Testing 2, 3 and 4 kg would prove nothing new. Test each boundary, a little below and a little above.
* **"From ... to" is ambiguous in every language.** Write "more than 1 kg, up to and including 5 kg". Ask about the first and the last value: is 0 possible, and what is the largest?
* **A gap can be a rule.** "We do not take parcels over 10 kg" is a fine answer, but it must be written down, with the message the customer sees.

## Common mistakes

* **Rules hidden in stories.** The same discount in five stories will soon have five versions. Keep one table and refer to it.
* **Undefined words.** "Low income", "regular customer" and "late" are only rules after somebody defined them with a number and a proof.
* **Forgetting the normal case.** People describe exceptions. Add the row for everybody else.
* **Solving the conflict yourself.** You may suggest an answer, but the rule's owner decides, and the decision is noted with a date.
* **Too many conditions in one table.** With eight conditions there are 256 combinations. Split the decision: one table decides "Is the family entitled?", the next one uses the answer.
* **Mixing rule and action steps.** "Print the receipt" belongs in the process. "The fee is 50%" belongs in the table.
* **Copying the old code as the rule.** The old program shows what happened until now. It may contain a mistake that nobody noticed.

## Try it yourself

1. **Count.** A loan decision depends on: age group (under 25, 25 to 60, over 60), regular income (yes/no) and existing loan (yes/no). How many combinations are there? *Expected:* 3 x 2 x 2 = 12.
2. **Check the repaired table.** Put the patterns of D1 to D4 into the program instead of the three sentences. *Expected:* no conflict, no missing case, and `clear cases: 8 of 8`.
3. **Find the rules.** Take one real notice (library, bus, canteen) and write its rules as a table. *Expected:* at least one missing or conflicting case, written as a question about a concrete person.

Do not be surprised that drill 3 nearly always works. Notices are written for people who fill the gaps politely.

## Mini assignment

Choose a decision with three or four conditions: free delivery, exam permission, cancelling a bus ticket, extra leave. First write the rules as people say them. Then create the full table with all
combinations and mark every missing and every conflicting case. Turn each mark into a question about one concrete person, ask somebody who knows (or decide as the owner), and write the final table with a hit policy, defined
words, owner, source and open points.

Finally let the program confirm that your table is complete. Compare the first and the last version: the difference is what a developer would have had to guess.

## Summary

* A business rule guides behaviour or a decision and belongs to the business, not to the software.
* Definitional rules say what something is; behavioural rules say what people must do and can be broken.
* A decision table shows all combinations. It should be complete and free of conflicts, with a stated hit policy.
* Yes/no conditions double the number of cases. A short program finds the gaps; the owner of the rule closes them.
* For ranges, test the boundaries and say clearly which side includes the value.
* Next you will show how work flows between people: **process modelling with BPMN**.
