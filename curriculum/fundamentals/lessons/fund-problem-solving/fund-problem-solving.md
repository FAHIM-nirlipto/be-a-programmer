---
id: fund-problem-solving
title: Solving Problems Step by Step
module: fund-problem-solving
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [fund-complexity]
objectives:
  - Restate a problem as input, output, rules and open questions before writing code.
  - Solve small cases by hand and turn what your hand did into a plan.
  - Code the plan in small steps and trace it when the result is wrong.
  - Check a clever solution against a simple slow one, and decide whether it is fast enough.
challenges: [fund-problem-solving-ch-free-slot, fund-problem-solving-ch-smallest-failing-case]
quiz:
  - type: choice
    question: You get a new problem and feel the urge to type. What is the most useful first step?
    options:
      - "Search for a similar solution and change the variable names"
      - "Say in your own words what comes in, what must come out and which rules apply"
      - "Write the main loop and see what happens"
      - "Decide which data structure gives the best Big-O"
    answer: 1
    explanation: Most wrong programs solve a slightly different problem. Restating costs two minutes and shows missing rules while they are still cheap to clear up.
  - type: output
    question: What does this print?
    code: |
      def longest_streak(sales, target):
          best = 0
          current = 0
          for amount in sales:
              if amount >= target:
                  current += 1
                  if current > best:
                      best = current
              else:
                  current = 0
          return best

      print(longest_streak([9, 9, 2, 9, 9, 9], 5))
    answer: "3"
    explanation: The first streak has length 2, the 2 resets current to 0, and the last three days give a streak of 3. best is updated inside the streak, so the streak at the end of the list counts as well.
  - type: choice
    question: Which set of small cases is best for "find the longest streak of days with sales of at least the target"?
    options:
      - "Three long lists with 100 random numbers each"
      - "An empty list, one good day, no good day, a streak at the very end, and an amount exactly equal to the target"
      - "The example from the task, tried three times"
      - "Only lists in which every day is good, because those give the largest answer"
    answer: 1
    explanation: Each of these cases asks a different question and has an answer you can check in your head. With a random list of 100 numbers you would not know whether the output is right.
  - type: output
    question: What does this print?
    code: |
      def greedy(amount, tokens):
          count = 0
          for token in sorted(tokens, reverse=True):
              count += amount // token
              amount = amount % token
          return count

      print(greedy(6, [1, 3, 4]))
    answer: "3"
    explanation: The rule "biggest first" takes 4 and then 1 + 1, so three tokens. Two tokens, 3 + 3, would be better. A rule that sounds natural still needs to be checked.
  - type: choice
    question: Your program gives 7 for a small case, and by hand you get 8. What now?
    options:
      - "Add 1 to the result, because the program is always one too low"
      - "Try a larger case, small ones are often misleading"
      - "Trace this case step by step, compare with your hand solution, and find the first step where they differ"
      - "Start again with a different programming language"
    answer: 2
    explanation: The first difference between your trace and your hand solution is where the cause is. Adding 1 repairs one case and breaks others.
  - type: choice
    question: Your simple solution is O(n²), and the list never has more than 60 entries. What is the sensible decision?
    options:
      - "Keep it, note the limit, and spend the time on checking the rules"
      - "Rewrite it immediately, because O(n²) is always wrong"
      - "Delete it and start with the fastest algorithm you know"
      - "Remove the edge cases so that it runs faster"
    answer: 0
    explanation: 60 entries mean about 3,600 steps, which is nothing for a computer. Correct and simple wins until the size of the input says otherwise.
  - type: choice
    question: What is the main benefit of writing a slow "try everything" version next to a clever one?
    options:
      - "The slow version is easier to sell to the customer"
      - "Two programs always run faster than one"
      - "Its correctness is easier to believe, so on many small inputs it can show where the clever version is wrong"
      - "It replaces the need to understand the problem"
    answer: 2
    explanation: The slow version works as a referee. Wherever the two disagree you have a small failing case, which is the best start for finding the mistake.
exercise:
  prompt: >
    A gym wants to know the longest break of a member. The program reads the numbers of the days on which the member
    came, in rising order, and should print the largest number of days in a row WITHOUT a visit between two visits.
    For the days `2 3 7 9` the days 4, 5 and 6 were missed, so the answer is `3`. The program prints 4. Solve the
    case by hand, find the difference and correct the program. It must also print `0` when there is only one visit.
  language: python
  input: "2 3 7 9\n"
  starter: |
    days = [int(d) for d in input().split()]
    longest = 0
    for i in range(1, len(days)):
        gap = days[i] - days[i - 1]
        if gap > longest:
            longest = gap
    print(longest)
  expectedOutput: "3"
  hint: "Between day 3 and day 7 lie the days 4, 5, 6. How do you get 3 from 7 and 3? What about two neighbouring days?"
  solution: |
    days = [int(d) for d in input().split()]
    longest = 0
    for i in range(1, len(days)):
        gap = days[i] - days[i - 1] - 1
        if gap > longest:
            longest = gap
    print(longest)
---

## Why it matters

You now know variables, loops, functions, lists, dictionaries, sorting and Big-O. And yet many learners sit in front of
an empty file and think: "I understand every example, but I cannot start on my own." That is not a lack of talent. It
is a missing **method**. Knowing the words of a language is one skill, building a story is another. Experienced
developers rarely see the whole solution at once either. They have a routine that moves them from "no idea" to "small
idea" to "working program", and you can learn that routine. It works for exercises, for interviews and for real
tickets, where the task is usually written less clearly than here.

## The simple explanation

The routine has six steps. Write the first three on paper or as comments, before any code.

1. **Restate.** What comes in, what must come out, which rules apply, and what is unclear?
2. **Small cases.** Choose four to six tiny inputs and solve them **by hand**. Include the strange ones: nothing, one
   item, everything equal, a value exactly on a limit, the interesting part at the very end.
3. **Plan.** Watch what your hand did. What did you have to remember while you moved through the data? Write the steps in
   plain words.
4. **Code.** Translate the plan line by line. Run it as soon as something can run.
5. **Check.** Run all small cases. On a difference, trace the case and find the first step that differs.
6. **Improve.** Only now ask: is it fast enough for the real size? Can it be read easily?

The steps are not a one-way street. A small case often shows an unclear rule and sends you back to step 1. That is a
success, not a delay.

When step 3 does not come, these questions help:

* **Can I solve an easier version?** Two items instead of many, no special rule, sorted data.
* **What must I remember?** The largest so far, the last value, a count for each name? This usually gives you the
  variables, or the dictionary.
* **Would another order help?** Many problems become easy after sorting.
* **Have I seen a similar shape?** Counting, best so far, pairs, grouping, shrinking the problem (recursion).
* **What would "try everything" look like?** It may be slow, but it is a solution, and sometimes it is enough.

## Real-world analogy

A cook who is asked to feed eighty wedding guests does not start by lighting the stove. She first asks questions: how
many children, who does not eat beef, at what time? (*Restate.*) She cooks **one** plate and tastes it. (*Small case.*)
Then she writes the order: soak the lentils, marinate, start the rice last. (*Plan.*) She cooks, tastes on the way and
corrects early, while the salt can still be changed. (*Code and check.*) Only at the end does she think about using two
large pots instead of eight small ones. (*Improve.*) A cook who starts with the pots may finish quickly - with a meal
that nobody ordered.

## Visual explanation

The problem for this lesson: *A shop wants to know its longest streak of good days in a row. A day is good when sales
reach at least the target.* This is what the hand does for the target 50 and what it remembers after each day:

```text
 day          1     2     3     4     5     6     7
 sales       60    50    20    70    80    90    10
 good?      yes   yes    no   yes   yes   yes    no
             |     |      |     |     |     |     |
 current     1     2      0     1     2     3     0     <- length of the streak that ends today
 best        1     2      2     2     2     3     3     <- longest streak seen so far

 The hand never looked back at earlier days. It remembered only TWO numbers: current and best.
```

```text
 restate --> small cases --> plan --> code --> check --> improve
    ^             |                     ^        |
    |  unclear    |                     | wrong  |
    +-- rule -----+                     +- step -+
```

## Code example

The comments at the top are not decoration. They are steps 1 to 3, written first.

```python
# INPUT : list of daily sales in taka, target in taka
# OUTPUT: length of the longest run of neighbouring days with sales >= target
# RULES : exactly the target counts as good; an empty list gives 0
# PLAN  : walk through the days once
#         good day  -> current grows by 1; if current beats best, remember it
#         other day -> current starts again at 0

def longest_streak(sales, target):
    best = 0
    current = 0
    for amount in sales:
        if amount >= target:
            current += 1
            if current > best:
                best = current
        else:
            current = 0
    return best

cases = [
    ("normal week", [60, 50, 20, 70, 80, 90, 10], 3),
    ("no days at all", [], 0),
    ("one good day", [55], 1),
    ("never good", [10, 20, 30], 0),
    ("streak at the end", [10, 60, 60], 2),
    ("exactly the target", [50, 50], 2),
]

for name, sales, expected in cases:
    actual = longest_streak(sales, 50)
    result = "ok" if actual == expected else "WRONG"
    print(f"{result:5} {name}: expected {expected}, got {actual}")
```

## Step-by-step walkthrough

1. **Restate.** The original sentence leaves a question open: is a day with exactly 50 good? "At least" says yes, and
   the comment records it. If the text had said "above the target", we would need `>`.
2. **Small cases.** The six cases were solved by hand before the function existed. Each one asks something different.
   "Streak at the end" is there because a popular first idea updates `best` only when a streak *breaks* - and then the
   last streak is forgotten.
3. **Plan.** The table above gave us the variables. The hand remembered two numbers, so the program needs two
   accumulators.
4. **Code.** Each plan line became one or two lines of Python. `best` is compared inside the good branch, immediately
   after `current` grows, so the last day needs no special treatment.
5. **Check.** The loop at the end runs all cases and prints six lines that begin with `ok`. When a line says `WRONG`,
   you already have the smallest input for tracing.
6. **Improve.** One pass over the list is O(n) time and O(1) memory. Every day has to be read at least once, so there
   is nothing left to gain. We are finished, and we know why.

## Another worked example

Sometimes a natural idea passes the first cases and is still wrong. A machine pays out an amount with as few tokens as
possible. The tokens are worth 1, 3 and 4. The quick idea: "always take the biggest token that fits". A slow function
that tries **every** choice plays the referee.

```python
TOKENS = [1, 3, 4]

def fewest_greedy(amount):                 # quick idea: biggest token first
    count = 0
    for token in sorted(TOKENS, reverse=True):
        count += amount // token
        amount = amount % token
    return count

def fewest_by_trying(amount):              # slow, but tries every first token
    if amount == 0:
        return 0
    best = amount                          # worst case: only tokens of 1
    for token in TOKENS:
        if token <= amount:
            best = min(best, 1 + fewest_by_trying(amount - token))
    return best

for amount in range(1, 13):
    quick = fewest_greedy(amount)
    sure = fewest_by_trying(amount)
    note = "" if quick == sure else "   <-- different"
    print(f"{amount:2}: greedy {quick}, tried all {sure}{note}")
```

What is new here:

* `fewest_by_trying` is recursive: pay one token, then solve the smaller amount. It is easy to believe because it leaves
  nothing out, but the work grows explosively, so use it for small amounts only.
* The loop compares both functions for 1 to 12. Two lines are marked: ` 6: greedy 3, tried all 2` and
  `10: greedy 4, tried all 3`. The smallest one is a gift: for 6, greedy pays 4 + 1 + 1, while 3 + 3 is better.
* Amounts 1 to 5 agree. If you had tested only those, you would have delivered a wrong program with a good feeling.
* Greedy is not always wrong. Change `TOKENS` to `[1, 2, 5]` and no line is marked. Whether the quick idea works depends
  on the values, and the comparison tells you that something is wrong, not why.

## Common mistakes

* **Starting with code because it feels like progress.** Ten minutes of typing followed by two hours of patching is
  slower than ten minutes of thinking.
* **Using only the example from the task.** It shows the normal case. The trouble lives in empty, single, equal and last.
* **Deciding "expected" by running the program.** Then the test can only confirm what the code does. Work it out by hand.
* **Patching the symptom.** A `+ 1` at the end or a special `if n == 7` makes one case pass and hides the cause.
* **Changing the plan silently.** If the code turned out different from the comments, correct the comments, otherwise the
  next reader learns something false.
* **Optimising an unfinished solution.** First correct, then clear, then fast if the size demands it.
* **Staying stuck in silence.** After twenty minutes without a new thought, write down what you tried and where it fails,
  explain it aloud, or ask someone. That note is already half of a good question.

## Try it yourself

Three drills. Write input, output, rules and three cases before you code.

1. **First repeated ticket.** Return the first number in a list that you have already seen. *Expected:* `7` for
   `[4, 7, 9, 7, 4]` (the second 7 comes before the second 4) and `None` for `[1, 2]`.
2. **Better best day.** Change `longest_streak` so that it returns the length **and** the first day number of the longest
   streak. *Expected:* `(3, 4)` for the normal week with the target 50.
3. **Referee.** Set `TOKENS` to `[1, 5, 8]` and run the comparison for 1 to 12. *Expected:* the lines 10, 11 and
   12 are marked; for 10, greedy needs 3 tokens and trying all needs 2 (5 + 5).

If you get stuck, do not look at the code. Go back to the small case and watch your own hand.

## Mini assignment

A bus company sells seats. You receive a list of booked seat numbers, not sorted and possibly with a number twice, and
the total number of seats. Find the largest group of free seats next to each other, so that a family can sit together.

1. Write input, output, rules and at least two open questions. (Do seat 10 and seat 11 always lie side by side?)
2. Solve five small cases by hand: no booking, all booked, one free seat, the free group at the end, a double booking.
3. Write the plan in plain words, then code it and run your five cases.
4. State the Big-O of your solution and say whether it is good enough for a bus with 40 seats.

Keep the paper. In an interview these notes are what the interviewer wants to hear you say aloud.

## Summary

* Restate, small cases, plan, code, check, improve - in this order, with steps back when a rule is unclear.
* Solve small cases by hand; what your hand remembers becomes your variables.
* Choose cases that ask different questions: empty, single, limit value, last position.
* When a result is wrong, trace the smallest failing case and find the first differing step.
* A slow, simple version is a good referee for a clever one.
* Next: your programs now work. The last lesson of this track makes them easy to read and safe to change.
