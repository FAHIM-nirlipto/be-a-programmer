---
id: fund-error-handling
title: Error Handling
module: fund-error-handling
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-collections]
objectives:
  - Read a Python traceback and find the line and the exception type.
  - Catch specific exceptions with try / except, and use else and finally.
  - Raise your own exceptions with a clear message to reject invalid data.
  - Decide when to handle an error and when to let it crash.
challenges: [fund-error-handling-ch-safe-divide]
quiz:
  - type: output
    question: What does this print?
    code: |
      try:
          n = int("abc")
          print("converted")
      except ValueError:
          print("not a number")
    answer: "not a number"
    explanation: int("abc") raises ValueError, so the rest of the try block is skipped and the except block runs.
  - type: choice
    question: In a traceback, where do you usually find the exception type and message?
    options: ["The first line", "The last line", "In the middle", "Python does not show it"]
    answer: 1
    explanation: Python prints the call chain first and the exception type plus message on the very last line.
  - type: output
    question: What does this print?
    code: |
      try:
          x = 10 / 2
      except ZeroDivisionError:
          print("zero")
      else:
          print("ok", x)
      finally:
          print("done")
    answer: |
      ok 5.0
      done
    explanation: No exception happened, so else runs. finally runs in every case.
  - type: choice
    question: Why is `except:` (or `except Exception:`) around a whole program usually a bad idea?
    options:
      - "It makes the program slower"
      - "It hides bugs - typos and logic errors are swallowed instead of being reported"
      - "It is a syntax error"
      - "It only catches ValueError"
    answer: 1
    explanation: Catch the specific exceptions you expect and can handle. Unexpected errors should be visible.
  - type: output
    question: What does this print?
    code: |
      def withdraw(balance, amount):
          if amount > balance:
              raise ValueError("insufficient funds")
          return balance - amount

      try:
          print(withdraw(100, 30))
          print(withdraw(100, 300))
      except ValueError as e:
          print("error:", e)
    answer: |
      70
      error: insufficient funds
    explanation: The first call returns 70. The second raises ValueError, which is caught and its message printed.
  - type: output
    question: What does this print?
    code: |
      def first_item(items):
          try:
              return items[0]
          except IndexError:
              return "empty"
          finally:
              print("checked")

      print(first_item([]))
      print(first_item([7]))
    answer: |
      checked
      empty
      checked
      7
    explanation: finally runs even when the try or except block returns - it runs just before the function hands back its value. So "checked" appears before each returned value is printed.
  - type: choice
    question: A function `parse_price(text)` receives `"abc"`, which is not a price. What is the best thing for the function to do?
    options:
      - "Return 0, so the program can continue"
      - "Return -1 as a special error value"
      - "Raise ValueError with a clear message and let the caller decide what to do"
      - "Print an error message and return None"
    answer: 2
    explanation: A fake value such as 0 or -1 looks like a real price and silently corrupts totals later. Raising an exception makes the problem impossible to ignore, and the caller - who knows the context - decides whether to skip, retry or stop.
exercise:
  prompt: >
    The program reads ages, one per line, from a fixed list of inputs and prints their total. Some lines are not
    valid numbers. Wrap the conversion in try / except so invalid lines are skipped and counted. For the input
    below it must print `total 75` and `skipped 2`.
  language: python
  input: "20\nabc\n25\n\n30\n"
  starter: |
    import sys

    total = 0
    skipped = 0
    for line in sys.stdin:
        total += int(line)
    print("total", total)
    print("skipped", skipped)
  expectedOutput: |
    total 75
    skipped 2
  hint: Put total += int(line) inside try, and in except ValueError add 1 to skipped.
  solution: |
    import sys

    total = 0
    skipped = 0
    for line in sys.stdin:
        try:
            total += int(line)
        except ValueError:
            skipped += 1
    print("total", total)
    print("skipped", skipped)
---

## Why it matters

Things go wrong in every real program. Users type letters where you expected a number, a file is missing, the
network drops, a list is empty when you assumed it was not. A program has two choices: crash with a scary message,
or **recognise the problem and respond sensibly** - show a helpful message, skip the bad record, retry, or stop
cleanly. Error handling is what separates a script that works on your laptop from software that survives real
users. Equally important is the other half: **reading** error messages. A developer who can read a traceback in
ten seconds fixes bugs ten times faster.

## The simple explanation

When Python hits a problem it cannot solve on its own, it **raises an exception** - an object describing what
went wrong. If nothing catches it, the program stops and prints a **traceback**:

```text
Traceback (most recent call last):
  File "main.py", line 7, in <module>
    print(average([]))
          ^^^^^^^^^^^
  File "main.py", line 3, in average
    return sum(numbers) / len(numbers)
           ~~~~~~~~~~~~~^~~~~~~~~~~~~~
ZeroDivisionError: division by zero
```

Read it **from the bottom up**: the last line is *what* happened (`ZeroDivisionError: division by zero`); the
lines above it show *where* - line 3 inside `average`, which was called from line 7. The most recent call is at
the bottom, nearest to the error.

To handle an exception, put the risky code in a `try` block and the recovery in an `except` block:

```python
text = "12a"
try:
    number = int(text)
    print("number:", number)
except ValueError:
    print("Please enter digits only")
```

* `except SomeError as e:` gives you the exception object; `str(e)` is its message.
* You can have several `except` blocks for different errors.
* `else:` runs only if the `try` block raised nothing.
* `finally:` runs **always** - used for clean-up such as closing a connection.
* `raise ValueError("message")` raises an exception yourself when your function receives invalid data.

Common built-in exceptions: `ValueError` (right type, wrong value), `TypeError` (wrong type), `KeyError`
(missing dict key), `IndexError` (bad list index), `ZeroDivisionError`, `FileNotFoundError`, `NameError`
(unknown variable - usually a typo).

## Real-world analogy

A trapeze artist practises with a safety net. The `try` block is the routine; the `except` block is the net,
placed under the dangerous part only. The net does not prevent falls and should not be used as an excuse to
perform blindfolded - it just turns a disaster into a controlled landing. A net stretched under the whole
circus, catching dropped popcorn and lost children alike, would be useless: that is `except:` catching everything.

## Visual explanation

```text
  try:
      step 1  ----- ok ------>  step 2  ----- raises ValueError --+
      step 3   (skipped)                                          |
  except ZeroDivisionError:    <- does not match, skip            |
      ...                                                         |
  except ValueError:           <- matches! <----------------------+
      recovery code
  else:                        <- skipped, because an exception happened
      ...
  finally:                     <- always runs
      clean-up
  next line of the program     <- program continues normally
```

## Code example

```python
def parse_age(text):
    age = int(text)                         # may raise ValueError
    if age < 0 or age > 150:
        raise ValueError(f"age out of range: {age}")
    return age

inputs = ["34", "abc", "-5", "200", "41"]
valid = []
for raw in inputs:
    try:
        valid.append(parse_age(raw))
    except ValueError as e:
        print(f"skipping {raw!r}: {e}")
print("valid ages:", valid)

prices = {"tea": 20, "coffee": 60}
for item, qty in [("tea", 2), ("cake", 1), ("coffee", 0)]:
    try:
        unit = prices[item]
        print(item, "per unit when splitting:", unit / qty)
    except KeyError:
        print(item, "is not on the menu")
    except ZeroDivisionError:
        print(item, "quantity cannot be zero")
    else:
        print(item, "ok")
    finally:
        print("--")
```

## Step-by-step walkthrough

1. `parse_age("abc")`: `int("abc")` raises `ValueError` with Python's own message
   `invalid literal for int() with base 10: 'abc'`. The function stops immediately.
2. `parse_age("-5")` converts fine, but our own check raises `ValueError("age out of range: -5")`. Raising
   your own exception is how a function says "I refuse this input" without returning a fake value.
3. The `for` loop catches `ValueError` **per item**, so one bad value does not stop the others. `{raw!r}` prints
   the value with quotes, which makes empty or space-filled input visible in logs.
4. In the second loop, `prices["cake"]` raises `KeyError`; `60 / 0` raises `ZeroDivisionError`. Each is caught by
   its own `except`, with a message that says exactly what is wrong.
5. `else` runs only for `tea`, the item where nothing failed; `finally` prints `--` after every item.

Java uses the same idea with `try` / `catch` / `finally`, and the compiler forces you to handle some exceptions
(checked exceptions) - Python never forces you:

```java norun
try {
    int age = Integer.parseInt(text);
} catch (NumberFormatException e) {          // Java's equivalent of ValueError here
    System.out.println("Please enter digits only: " + e.getMessage());
} finally {
    System.out.println("done");
}
throw new IllegalArgumentException("age out of range: " + age);   // like raise
```

## Another worked example

The first example cleaned up a list of inputs. This one handles a batch of money transfers, where a mistake costs
more: a failed request must never leave the accounts half-changed, and at the end we want a report of **how many**
requests failed and **why**. The exception is raised deep inside a function and caught by the loop that called it.

```python
accounts = {"rina": 500, "karim": 120}

def transfer(source, target, amount):
    if amount <= 0:
        raise ValueError(f"amount must be positive: {amount}")
    if accounts[source] < amount:            # KeyError if source is unknown
        raise ValueError(f"{source} has only {accounts[source]}")
    accounts[target] += amount               # KeyError if target is unknown
    accounts[source] -= amount

requests = [("rina", "karim", 200), ("karim", "rina", 900), ("rina", "sumon", 50),
            ("rina", "karim", "ten"), ("karim", "rina", -5)]
errors = {}
done = 0
for source, target, amount in requests:
    try:
        transfer(source, target, amount)
    except ValueError as e:
        print("rejected:", e)
        errors["ValueError"] = errors.get("ValueError", 0) + 1
    except (KeyError, TypeError) as e:
        name = type(e).__name__
        print(f"bad request ({name}): {e}")
        errors[name] = errors.get(name, 0) + 1
    else:
        done += 1
print("done:", done, "errors:", errors)
print(accounts)
```

What is new here:

* **One `except` for several types.** `except (KeyError, TypeError) as e:` catches either exception with the same
  recovery code. `type(e).__name__` gives the name of the exception that actually happened, so the message and the
  counter still tell them apart.
* **Exceptions travel upwards.** `transfer` has no `try` at all. The exception leaves the function and is caught by
  the `try` in the loop that called it - the place that knows what to do with a failed request.
* **Check first, change last.** All checks run before any balance is touched, and `accounts[target] += amount`
  comes before `accounts[source] -= amount`. That is why the transfer to the unknown `"sumon"` fails with
  `KeyError` *before* any money leaves rina's account.
* **Counting errors instead of hiding them.** The `errors` dictionary is an accumulator, as in the loops lesson.
  `else` counts only the requests that raised nothing.
* The exact output is four lines of messages - `rejected: karim has only 320`, `bad request (KeyError): 'sumon'`,
  `bad request (TypeError): '<=' not supported between instances of 'str' and 'int'`,
  `rejected: amount must be positive: -5` - then `done: 1 errors: {'ValueError': 2, 'KeyError': 1, 'TypeError': 1}`
  and `{'rina': 300, 'karim': 320}`. Only the first transfer changed any balance.

## Common mistakes

* **Catching everything.** `except:` or `except Exception: pass` hides real bugs, including typos. Catch the
  specific exception you expect.
* **A try block that is too big.** Wrap only the line that can fail, so you know which operation the `except`
  refers to.
* **Silent failure.** `except ValueError: pass` makes bad data disappear without a trace. At least count it or
  print a message.
* **Using exceptions instead of a simple check.** `if key in d:` is clearer than catching `KeyError` when a
  missing key is normal.
* **Reading the traceback top-down and getting lost.** Start at the last line, then find the lowest `File` line
  that belongs to **your** code.
* **Losing the original message.** `except ValueError: raise ValueError("bad")` throws away the cause. Use
  `raise ValueError("bad") from e` or include `e` in the new message.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Safe conversion.** Write a function `to_int(text, default)` that returns `int(text)`, or `default` when the
   text is not a number. Print `to_int("42", 0)` and `to_int("4x", 0)`. *Expected:* `42` and `0`.
2. **Two different failures.** With `stock = {"pen": 12, "book": 0}`, loop over `["pen", "bag", "book"]` and print
   `120 / stock[name]` for each name. Catch `KeyError` and print `unknown item`; catch `ZeroDivisionError` and
   print `out of stock`. *Expected:* `10.0`, then `unknown item`, then `out of stock`.
3. **Reject bad data.** Write `set_discount(percent)` that returns `percent` when it is between 0 and 100 and
   otherwise raises a `ValueError` with the message `discount must be between 0 and 100`. Call it for `20`, `150`
   and `-1` inside a loop with `try` / `except` and print either `ok 20` or the message of the exception.
   *Expected:* `ok 20`, then the message `discount must be between 0 and 100` twice.

If a drill surprises you, remove the `try` for a moment and read the raw traceback from the bottom up - it tells
you exactly which exception type you need to catch.

## Mini assignment

Write a "safe calculator" that has a list of expressions as tuples, e.g. `[(10, "/", 2), (5, "/", 0),
("7", "+", 3), (4, "^", 2)]`. For each tuple, perform the operation and print the result. Handle three
different errors with three different messages: division by zero, wrong types (a string where a number should
be), and an unknown operator (raise your own `ValueError` for that one). The program must reach the end of the
list no matter what. Then remove one `except` block and read the traceback that appears.

## Summary

* An uncaught exception stops the program and prints a traceback - read it from the **bottom up**.
* `try` / `except SpecificError` handles expected problems; `else` runs on success, `finally` always runs.
* `raise ValueError("clear message")` rejects invalid input from your own functions.
* Catch narrowly, never silently swallow errors, and let unexpected bugs be visible.
* Next you will make data survive after the program ends with **file operations**.
