---
id: fund-developer-life
title: A Developer's Daily Work
module: fund-developer-life
order: 1
difficulty: beginner
minutes: 25
language: python
prerequisites: [fund-how-software-works]
objectives:
  - Describe what a software developer actually does during a normal working day.
  - Explain tickets, stand-ups, code review and debugging in plain words.
  - Follow the path of one small task from ticket to finished, reviewed code.
  - Understand why learning and asking good questions are part of the job.
challenges: [fund-developer-life-ch-late-fee-ticket]
exercise:
  prompt: >
    Your first ticket! "Delivery fee is charged even when the cart is empty, and big orders (1000 taka or more)
    should have free delivery." Fix `delivery_fee` so the program prints `0`, `60` and `0` on three lines.
  language: python
  starter: |
    def delivery_fee(cart_total):
        return 60

    print(delivery_fee(0))
    print(delivery_fee(250))
    print(delivery_fee(1500))
  expectedOutput: |
    0
    60
    0
  hint: Add two if-statements before the final return - one for an empty cart (total 0) and one for totals of 1000 or more.
  solution: |
    def delivery_fee(cart_total):
        if cart_total == 0:
            return 0
        if cart_total >= 1000:
            return 0
        return 60

    print(delivery_fee(0))
    print(delivery_fee(250))
    print(delivery_fee(1500))
quiz:
  - type: choice
    question: What is a "ticket" in a software team?
    options:
      - "A written description of one piece of work, such as a bug to fix or a feature to build"
      - "A payment for using the company's computers"
      - "An error message from the compiler"
      - "A meeting that lasts the whole day"
    answer: 0
    explanation: Teams track work in tools like Jira, GitHub Issues or Trello. Each item is a ticket with a title, description and status.
  - type: choice
    question: Why do teams do code review?
    options:
      - "To punish developers who make mistakes"
      - "Because computers cannot run code that has not been reviewed"
      - "So a second person can catch bugs, suggest clearer code and share knowledge before the change goes live"
      - "To make the program run faster automatically"
    answer: 2
    explanation: Review is a safety net and a teaching tool. Even senior developers get their code reviewed.
  - type: output
    question: A developer writes this quick check while fixing a bug. What does it print?
    code: |
      def discount(price):
          return price - price * 10 // 100

      print(discount(200))
    answer: "180"
    explanation: 200 * 10 is 2000, 2000 // 100 is 20, and 200 - 20 is 180. Multiplication and // happen before the subtraction.
  - type: output
    question: What does this print?
    code: |
      tasks = ["read ticket", "write code", "test", "open pull request"]
      print(len(tasks), tasks[0])
    answer: "4 read ticket"
    explanation: len counts the four items. Python counts positions from 0, so tasks[0] is the first item.
  - type: choice
    question: You have been stuck on a problem for two hours and tried everything you can think of. What is the most professional next step?
    options:
      - "Keep trying silently for another two days"
      - "Delete the code and start a different task without telling anyone"
      - "Write down what you tried and what happened, then ask a teammate for help"
      - "Copy random code from the internet until it works"
    answer: 2
    explanation: Asking for help with a clear summary of what you tried is a skill. Teams lose more time from silent struggling than from questions.
  - type: output
    question: A developer tests the edge cases of a fix. What does this print?
    code: |
      def final_price(price, coupon):
          if coupon > price:
              return 0
          return price - coupon

      print(final_price(500, 100))
      print(final_price(80, 100))
    answer: |
      400
      0
    explanation: The normal case subtracts the coupon. When the coupon is bigger than the price, the function returns 0 instead of a negative number.
  - type: choice
    question: You are about to fix a reported bug. What should you do before changing the code?
    options:
      - "Rewrite the whole file"
      - "Reproduce the problem, so you can see it happen and later prove it is gone"
      - "Close the ticket"
      - "Open a pull request with no changes"
    answer: 1
    explanation: If you cannot see the bug happen, you cannot know whether your change fixed it.
---

## Why it matters

Many beginners imagine developers typing code alone for eight hours, like in films. Real work looks quite
different. A big part of the day is reading, thinking, talking with teammates, testing and fixing. Knowing this
early helps you practise the right skills - not only writing code, but also reading other people's code,
explaining your ideas and finding bugs calmly. It also helps you in interviews, where you will be asked how
you work in a team, not only how you write a loop.

## The simple explanation

A developer's job is to **change software safely so it does something new or stops doing something wrong.**
Most days are built from the same ingredients:

* **Tickets.** Work is split into small written tasks: "Fix: total price is wrong when the cart is empty" or
  "Add a forgot-password button". Each ticket moves through statuses such as *To do*, *In progress*, *In review*
  and *Done*.
* **Stand-up.** A short daily meeting (often 15 minutes) where each person says what they did yesterday, what they
  will do today and whether anything is blocking them.
* **Coding.** Reading the existing code to understand it, then making a small change. Reading usually takes longer
  than writing.
* **Testing.** Running the program and automated tests to prove the change works and did not break anything else.
* **Code review.** Opening a **pull request** - a request to add your change to the main code - so a teammate can
  read it, comment and approve it.
* **Debugging.** Finding out why something behaves wrongly: reading error messages, adding print statements,
  forming a guess and checking it.
* **Learning.** Reading documentation, trying a new library, asking questions. Technology changes all the time, so
  learning is part of the job description, not something you finish at university.

## Real-world analogy

A software team works a lot like a hospital ward. Patients' needs are written on charts (tickets). Every morning
the team meets briefly at handover (stand-up). Doctors examine before they treat (reading code before changing
it). Important decisions are double-checked by a colleague (code review). When a patient shows unexpected
symptoms, the doctor forms a diagnosis, runs a test and adjusts (debugging). And doctors keep reading new research
throughout their career (learning). Nobody expects a doctor to work alone, and nobody expects a developer to,
either.

## Visual explanation

```text
 The life of one ticket

  [To do] --> [In progress] --> [In review] --> [Done] --> released to users
                  |                  |
                  |  read code       |  teammate reads the pull request
                  |  write change    |  "please rename this variable"
                  |  run tests       |  you fix it, push again
                  |  debug           |  approved, merged
                  v                  v
             one branch,        automated tests (CI) also
             small commits      run on every change

 A typical day (it varies a lot)

  09:30  stand-up (15 min)
  09:45  continue ticket from yesterday: read code, write fix
  11:30  review a teammate's pull request
  12:30  lunch
  13:30  a test fails - debug it
  15:00  open your own pull request, answer comments
  16:30  read docs about a library the team will use next sprint
```

## Code example

Here is a realistic tiny piece of daily work. The ticket says: *"Customers with an empty cart see a delivery fee.
Delivery should be free when the cart is empty."* The developer reads the function, fixes it and adds quick
checks before opening a pull request.

```python
# Before the fix (kept here only to compare):
# def delivery_fee(cart_total):
#     return 60

def delivery_fee(cart_total):
    """Return the delivery fee in taka for a given cart total."""
    if cart_total == 0:
        return 0        # empty cart: nothing to deliver
    if cart_total >= 1000:
        return 0        # free delivery for big orders
    return 60

# Quick checks the developer runs before asking for review
print(delivery_fee(0))      # expected 0
print(delivery_fee(250))    # expected 60
print(delivery_fee(1500))   # expected 0
assert delivery_fee(0) == 0
assert delivery_fee(250) == 60
print("all checks passed")
```

## Step-by-step walkthrough

1. **Read the ticket carefully.** What exactly is wrong, and what should happen instead? Here: an empty cart
   (`cart_total == 0`) must have a fee of `0`.
2. **Find the code.** The developer searches the project for "delivery" and finds `delivery_fee`.
3. **Understand before changing.** The old version always returned `60`. Lines starting with `#` are comments -
   Python ignores them; here they show the old code for comparison.
4. **Make the smallest correct change.** A new `if` at the top returns `0` for an empty cart. The existing rule for
   big orders stays as it was.
5. **Check it.** The `print` lines show results for three cases. The `assert` lines stop the program with an error
   if a result is wrong - an early taste of automated testing.
6. **Open a pull request.** The developer writes a short description: what was wrong, what changed, how it was
   tested. A teammate reviews it and maybe asks "what about negative totals?" - a good question that leads to a
   better fix.
7. **Merge and move the ticket to Done.**

## Another worked example

A new ticket arrives from the support team: *"A customer used a 100 taka coupon on an 80 taka order and the app
showed a total of -20."* This time the developer starts by **reproducing** the bug, then fixes it and checks the
edge cases.

```python
# Step 1: reproduce the bug with the old code
def old_total(price, coupon):
    return price - coupon

print("Old code:", old_total(80, 100))

# Step 2: fix it
def total_after_coupon(price, coupon):
    """Return the amount to pay in taka. It is never below zero."""
    if coupon < 0:
        return price        # a negative coupon must not raise the price
    if coupon > price:
        return 0
    return price - coupon

# Step 3: check the normal case and the edge cases
print("Normal:", total_after_coupon(500, 100))
print("Coupon bigger than price:", total_after_coupon(80, 100))
print("Coupon equals price:", total_after_coupon(100, 100))
print("Negative coupon:", total_after_coupon(500, -50))
```

What is new here:

* The bug is **reproduced first**. Seeing `-20` yourself proves you understood the ticket.
* The fix handles a case the ticket did not mention (a negative coupon). The developer should write this in the
  pull request, so the reviewer can agree or disagree with the rule.
* "Exactly equal" is checked separately, because mistakes often hide at boundaries.
* The output is `Old code: -20`, `Normal: 400`, `Coupon bigger than price: 0`, `Coupon equals price: 0` and
  `Negative coupon: 500`.

## Common mistakes

* **Starting to code before understanding the ticket.** Ten minutes of questions can save a day of building the
  wrong thing.
* **Making one huge change.** Big pull requests are hard to review and hide bugs. Small, focused changes are
  reviewed faster and break less.
* **Taking review comments personally.** Comments are about the code, not about you. Answer politely, fix what is
  right and explain your reasoning when you disagree.
* **Staying stuck silently.** Struggle for a reasonable time, then ask - with details of what you tried.
* **Skipping the testing step.** "It works on my machine" is not a test. Check the normal case, the edge cases
  (empty, zero, very large) and anything nearby that your change could have affected.

## Try it yourself

These drills practise the written side of the job. Do them on paper or in a text file.

1. Rewrite the vague ticket *"Login is broken"* as a clear one with: what you did, what you expected and what
   happened.
   *Expected:* three separate lines that a teammate could follow to see the problem.
2. Write your stand-up update in three sentences: yesterday, today, blockers.
   *Expected:* under 30 seconds to read aloud, and the blocker says what you need and from whom.
3. A reviewer writes: *"This name `x` is confusing."* Write your reply and pick a better name for a variable that
   holds the delivery fee.
   *Expected:* a polite answer without excuses, and a name such as `delivery_fee_taka`.

Short and specific writing is a skill; it improves every time you practise it.

## Mini assignment

1. Write a fake ticket for an app you use: a title, a description of the problem, and "how to check it is fixed".
2. In the code example, the reviewer asks: *"What should happen if the cart total is negative?"* Decide on a rule,
   change `delivery_fee` to follow it, and add a `print` and an `assert` for that case.
3. Write a three-sentence pull request description for your change: what, why, and how you tested it.

## Summary

* Developers spend their day on tickets, short meetings, reading code, writing small changes, testing, reviewing
  and debugging - not only typing new code.
* Work flows as tickets: *To do* -> *In progress* -> *In review* -> *Done*.
* Code review and testing are safety nets; they exist because everybody makes mistakes.
* Asking clear questions and learning continuously are professional skills.
* Next you will write, run and change your very first program yourself.
