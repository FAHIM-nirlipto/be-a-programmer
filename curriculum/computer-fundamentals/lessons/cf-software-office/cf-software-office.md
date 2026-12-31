---
id: cf-software-office
title: Software, Licences and Office Tools
module: cf-software-office
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [cf-processes-scheduling]
objectives:
  - Tell system software, utilities and application software apart.
  - Say what a proprietary, freeware, permissive or copyleft licence allows and what it asks for.
  - Write spreadsheet formulas with relative and absolute references that survive being copied.
  - Use SUMIF, COUNTIF, IF and a lookup, and check the results by hand.
  - Find typical spreadsheet errors such as numbers stored as text and a wrong lookup mode.
challenges: [cf-software-office-ch-fill-formula, cf-software-office-ch-licence-check]
quiz:
  - type: choice
    question: Which of these is system software?
    options: ["A spreadsheet program", "A device driver", "A web browser", "A payroll program"]
    answer: 1
    explanation: System software runs the machine for other programs. The browser is installed on nearly every computer, but it still does a job for the user, so it is application software.
  - type: choice
    question: D2 contains `=B2*C2*(1-$G$1)`. You copy it down to D5. What is in D5?
    options:
      - "`=B2*C2*(1-$G$1)`"
      - "`=B5*C5*(1-$G$4)`"
      - "`=B5*C5*(1-$G$1)`"
      - "`=E2*F2*(1-$G$1)`"
    answer: 2
    explanation: Copying three rows down raises relative row numbers by 3. The dollar signs hold G1 in place. Columns would only change when copying sideways.
  - type: output
    question: This models COUNTIF(A2:A6,"Pen"). What does it print?
    code: |
      items = ["Pen", "Notebook", "pen ", "Eraser", "Pen"]
      print(sum(1 for item in items if item == "Pen"))
    answer: "2"
    explanation: The third entry has a small p and a space at the end. A spreadsheet ignores the case, but not the space, so it would report 2 as well. TRIM removes such spaces.
  - type: choice
    question: You ship a closed-source desktop program that contains a library under the GPL. What is the problem?
    options:
      - "None, since GPL software is free of charge"
      - "You may only sell the program in one country"
      - "You must pay the authors of the library a fee for each copy"
      - "Whoever gets the program must also get the source code of the whole combined work under the GPL"
    answer: 3
    explanation: The GPL is a copyleft licence. It allows selling, but it demands that the recipients get the source and the same freedoms. A permissive licence such as MIT would only ask you to keep the copyright notice and the licence text.
  - type: choice
    question: A column contains amounts, but SUM shows 0 and the amounts sit at the left edge of the cells. What is the likely cause?
    options:
      - "The numbers are stored as text"
      - "The column is too narrow"
      - "SUM only works with fewer than 100 rows"
      - "The amounts have a currency format"
    answer: 0
    explanation: SUM skips text in a range. Text is left-aligned by default, numbers are right-aligned. A narrow column shows ####, and a currency format changes only the look.
  - type: output
    question: A grade lookup with approximate match. What does this print for 69 marks?
    code: |
      from bisect import bisect_right
      limits = [0, 33, 40, 50, 60, 70, 80]
      grades = ["F", "D", "C", "B", "A-", "A", "A+"]
      print(grades[bisect_right(limits, 69) - 1])
    answer: "A-"
    explanation: Approximate match takes the last limit that is not greater than the value. For 69 this is 60, so A-. The limits must be sorted in ascending order.
  - type: choice
    question: Three cells each show 33.33, but their sum shows 100.00. What is happening?
    options:
      - "The SUM function contains a bug"
      - "One cell is stored as text"
      - "The cells hold 33.333..., and only the display is rounded"
      - "The sum was typed in by hand"
    answer: 2
    explanation: A number format changes how a value looks, not the value. If an invoice must add up on paper, round the value itself with ROUND.
exercise:
  prompt: >
    The program models `=SUMIF(A2:A6,"Pen",D2:D6)`, which adds the totals of all rows whose item is Pen. It should print
    `617.50`, but it adds every row. Fix it.
  language: python
  starter: |
    items = ["Pen", "Notebook", "Pen", "Eraser", "Notebook"]
    totals = [380.0, 684.0, 237.5, 142.5, 456.0]
    result = 0
    for item, total in zip(items, totals):
        result += total
    print(f"{result:.2f}")
  expectedOutput: "617.50"
  hint: Compare the item with "Pen" before you add the total.
  solution: |
    items = ["Pen", "Notebook", "Pen", "Eraser", "Notebook"]
    totals = [380.0, 684.0, 237.5, 142.5, 456.0]
    result = 0
    for item, total in zip(items, totals):
        if item == "Pen":
            result += total
    print(f"{result:.2f}")
---

## Why it matters

Shops, schools and even banks run part of their work on spreadsheets. A wrong dollar sign in one formula can change a salary list, and
nobody sees it, since the result still looks like a number. Programmers also meet spreadsheets every week: as a customer's
requirement, as test data, as the "old system" they have to replace. And whoever installs or ships software signs a contract each
time, usually without reading it. This lesson gives you the vocabulary for both, and habits that prevent expensive mistakes.

## The simple explanation

**Kinds of software:**

| Kind | Job | Examples |
|---|---|---|
| **System software** | runs the machine for the others | operating system, drivers, firmware |
| **Utilities** | look after the system | backup, disk check, file compression |
| **Application software** | does a job for the user | browser, spreadsheet, accounting |
| **Development tools** | make software | compiler, interpreter, editor |

**Licences.** Software belongs to its author, and copyright law protects it. The **licence** says what you may do with it.
"Free" has two meanings: free of charge, and free to use, study, change and share.

| Licence type | You may | You must or may not |
|---|---|---|
| **Proprietary** | use it as the contract says | no copying to more devices or people than allowed |
| **Freeware** | use it without paying | often private use only, no source code |
| **Trial / shareware** | test it for a time | pay to go on using it |
| **Permissive open source** (MIT, Apache 2.0) | use, change, sell, also in closed products | keep the copyright notice and the licence text |
| **Copyleft open source** (GPL) | use, change, sell | pass on the source under the same licence when you distribute it |

"Cracked" software is more than a breach of copyright. A crack is a program from an unknown person that you start with your own
rights, and it is a common way for malware to get in. There are honest alternatives: LibreOffice, free web editions and student
offers.

This table is an overview, not legal advice. The text of the licence counts, and for a product you sell, ask somebody who knows
the law.

**Spreadsheets.** Every cell has an address: column letter plus row number, such as `D2`. A formula begins with `=`. Its power lies
in copying, and that is also where most mistakes begin:

* A **relative** reference (`B2`) moves along. Copied one row down, it becomes `B3`.
* An **absolute** reference (`$G$1`) stays. The dollar sign holds whatever stands behind it.
* A **mixed** reference (`$B2`, `B$2`) holds only the column or only the row.

The most useful functions:

```text
=SUM(D2:D6)                          add a range
=IF(B2>=33,"pass","fail")            choose between two results
=COUNTIF(A2:A6,"Pen")                count the cells that match
=SUMIF(A2:A6,"Pen",D2:D6)            add D where A matches
=VLOOKUP(A2,$J$2:$K$20,2,FALSE)      find A2 in column J, return the 2nd column, exact match
=IFERROR(formula,"check item")       show a text instead of an error
```

Newer versions also offer `XLOOKUP`, which searches for an exact match by default. In some regional settings, the arguments are
separated by `;` instead of `,`.

## Real-world analogy

A **relative** reference is "the house next door". If you move, it means another house. An **absolute** reference is a full
postal address: it is the same, wherever you stand. If you tell every shop in the street "take the discount from the board
next door", the second shop looks at the wrong wall.

A **licence** is like a rental contract. You hold the key, but you do not own the house. One owner says "live here, repaint as you like, just
leave my name on the door" (permissive). Another says "you may rebuild it, but whoever moves in next must get the plans"
(copyleft).

## Visual explanation

A stationery shop gives 5% off on everything. The rate is in one cell only, `G1`.

```text
      A          B     C       D                          F          G
 1    Item       Qty   Price   Total                      Discount   5%
 2    Pen        40    10      =B2*C2*(1-$G$1)
 3    Notebook   12    60      =B3*C3*(1-$G$1)     <- B2 became B3, $G$1 stayed
 4    Pen        25    10      =B4*C4*(1-$G$1)
 5    Eraser     30     5      =B5*C5*(1-$G$1)
 6    Notebook    8    60      =B6*C6*(1-$G$1)
```

By hand:

```text
D2  40 x 10 = 400   x 0.95 = 380.00       D5  30 x  5 = 150   x 0.95 = 142.50
D3  12 x 60 = 720   x 0.95 = 684.00       D6   8 x 60 = 480   x 0.95 = 456.00
D4  25 x 10 = 250   x 0.95 = 237.50       SUM(D2:D6)               = 1900.00

SUMIF(A2:A6,"Pen",D2:D6) = 380.00 + 237.50 = 617.50        COUNTIF(A2:A6,"Pen") = 2
```

And without the dollar signs? D3 would contain `1-G2`. G2 is empty and counts as 0, so there is no discount. The sheet shows 1980
instead of 1900 and gives no error message at all.

## Code example

The same sheet in Python. Each function does what its spreadsheet namesake does.

```python
rows = [("Pen", 40, 10), ("Notebook", 12, 60), ("Pen", 25, 10),
        ("Eraser", 30, 5), ("Notebook", 8, 60)]
g_column = {1: 0.05}                       # G1 holds the rate, all other cells are empty

items = [item for item, _, _ in rows]

def total_column(absolute):
    result = []
    for number, (item, qty, price) in enumerate(rows, start=2):
        rate_row = 1 if absolute else number - 1      # $G$1 stays, G1 moves down
        rate = g_column.get(rate_row, 0)              # an empty cell counts as 0
        result.append(qty * price * (1 - rate))
    return result

def sumif(keys, wanted, values):
    return sum(v for k, v in zip(keys, values) if k == wanted)

def countif(keys, wanted):
    return sum(1 for k in keys if k == wanted)

good = total_column(absolute=True)
bad = total_column(absolute=False)
print("with $G$1:", [f"{v:.2f}" for v in good], f"sum {sum(good):.2f}")
print("with G1  :", [f"{v:.2f}" for v in bad], f"sum {sum(bad):.2f}")
print("SUMIF Pen:", f"{sumif(items, 'Pen', good):.2f}", " COUNTIF Pen:", countif(items, "Pen"))
```

## Step-by-step walkthrough

1. `enumerate(rows, start=2)` gives each entry its row number in the sheet. Row 1 holds the headings.
2. `rate_row` is the whole difference between the two kinds of reference. `$G$1` always reads row 1. `G1` was typed in row 2, so
   it means "one row above", and in row 3 it reads G2.
3. `g_column.get(rate_row, 0)` copies a dangerous habit of spreadsheets: empty counts as 0 in a calculation.
4. The first line shows a sum of `1900.00`, the second `1980.00`. Only the first row is right in both.
5. `sumif` goes through two columns of equal length side by side. If the ranges of a real SUMIF start in different rows, wrong rows
   are paired.
6. The last line prints `SUMIF Pen: 617.50  COUNTIF Pen: 2`, as calculated by hand.

The best protection is a **check cell**: calculate the result in a second way. Here that is `=SUMPRODUCT(B2:B6,C2:C6)*(1-G1)`,
which is 2000 × 0.95 = 1900. If both ways differ, search before you send the file.

## Another worked example

A school turns marks into grades. The limits stand in a small table, so nobody needs seven nested IFs:

```text
      F      G                 grade of the marks in B2:
 1    From   Grade             =VLOOKUP(B2,$F$2:$G$8,2,TRUE)
 2     0     F
 3    33     D                 TRUE = approximate match: take the last limit
 4    40     C                        that is not greater than the marks
 5    50     B
 6    60     A-                The limits MUST be sorted from small to large.
 7    70     A
 8    80     A+
```

```python
from bisect import bisect_right

limits = [0, 33, 40, 50, 60, 70, 80]
grades = ["F", "D", "C", "B", "A-", "A", "A+"]

def approximate(marks):                    # VLOOKUP(..., TRUE)
    return grades[bisect_right(limits, marks) - 1]

def exact(marks):                          # VLOOKUP(..., FALSE)
    return grades[limits.index(marks)] if marks in limits else "#N/A"

cells = [80, 79, 32, 33, "65"]             # the last one was typed as text
for cell in cells:
    if isinstance(cell, str):
        print(f"{cell!r:5} text, not a number -> check the import")
        cell = int(cell)                   # what VALUE() does in a sheet
    print(f"{cell:5} approximate {approximate(cell):3} exact {exact(cell)}")
```

What is new here:

* 79 gives A, since 70 is the last limit that is not above it. Exact match gives `#N/A`, because no limit is 79.
* Use **approximate** for ranges (grades, discount steps, shipping weight) and **exact** for keys (item code, student number).
* If you leave out the last argument, `VLOOKUP` uses approximate match. With item codes this can return a wrong price without
  any warning. Always write `FALSE` there.
* `"65"` looks like a number and is a text. This happens with data copied from websites or PDF files. The program reports it before
  it converts it with `int`, as `VALUE()` would.

## Common mistakes

* **Fixed numbers inside formulas.** `=B2*0.95` hides the discount in 500 cells. Put the rate in one labelled cell.
* **Forgetting the `$`.** After copying, look at the *last* row of the column and read its formula.
* **Merged cells and empty rows in data.** Keep one heading row, one record per row and one kind of value per column.
* **Overwriting a formula with a number.** Somebody "corrects" one cell, and it no longer changes with the others.
* **Trusting the format.** A cell shows 33.33 and holds 33.333... Use `ROUND` where money is concerned. Note that a
  spreadsheet rounds 2.5 to 3, while Python's `round(2.5)` gives 2, since it rounds a tie to the even neighbour.
* **Sending a sheet with hidden personal data.** Hidden columns can be shown with two clicks.
* **"I found it on the internet, so it is free."** No licence means that you have no permission.

## Try it yourself

1. **Copy sideways.** `C2` contains `=B2*$A2+C$1`. What does it become in `E4`?
   *Expected:* `=D4*$A4+E$1`.
2. **Another discount.** Set the discount in the first program to 10%.
   *Expected:* the sum with `$G$1` is `1800.00`, the wrong one is `1960.00`.
3. **Count with a condition.** Which formula counts the totals of at least 300 in D2:D6, and what is the result?
   *Expected:* `=COUNTIF(D2:D6,">=300")`, result 3 (380, 684 and 456).

Test a new formula first with three rows whose result you know. Only then copy it to a thousand.

## Mini assignment

Build a sheet for a tuition teacher with 12 students: name, class, monthly fee, amount paid, amount due. Put the fee per class into a
second small table and fetch it with an exact lookup. Show the total due per class with `SUMIF`, the number of students
with a due amount with `COUNTIF`, and one check cell that compares two ways of calculating the total. Then list three programs you use every day and
find out their licence. Which of them could you install on ten office computers without asking anybody?

## Summary

* System software runs the machine, application software does the user's work.
* A licence is permission with conditions. Permissive licences want the notice kept, copyleft wants the source passed on.
* Relative references move when copied, `$` holds them. Put rates into one labelled cell.
* `SUMIF`, `COUNTIF`, `IF` and lookups solve most office tasks. Exact match for keys, approximate match for sorted ranges.
* Text that looks like a number, wrong references and overwritten formulas give no error. A check cell finds them.
* The last lesson looks after the whole machine: **maintenance and troubleshooting**.
