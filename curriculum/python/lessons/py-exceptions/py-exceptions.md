---
id: py-exceptions
title: Exceptions - Handling Errors Gracefully
module: py-exceptions
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-modules]
objectives:
  - Read a traceback from the bottom up and identify the failing line and exception type.
  - Handle expected errors with try / except / else / finally, catching specific exception types.
  - Raise exceptions with clear messages and define a simple custom exception.
  - Choose between "look before you leap" checks and "easier to ask forgiveness" handling.
challenges: [py-exceptions-ch-safe-divide, py-exceptions-ch-wrong-except]
quiz:
  - type: output
    question: What does this print?
    code: |
      try:
          n = int("abc")
          print("converted")
      except ValueError:
          print("not a number")
      finally:
          print("done")
    answer: |
      not a number
      done
    explanation: int("abc") raises ValueError, so "converted" is skipped. finally always runs.
  - type: output
    question: What does this print?
    code: |
      try:
          result = 10 / 2
      except ZeroDivisionError:
          print("error")
      else:
          print("ok", result)
    answer: "ok 5.0"
    explanation: The else block runs only when no exception happened in the try block.
  - type: choice
    question: Where in a traceback is the actual error message and exception type?
    options:
      - "On the very first line"
      - "On the last line"
      - "In the middle"
      - "Tracebacks do not contain the exception type"
    answer: 1
    explanation: Read tracebacks bottom-up. The last line shows the exception type and message; the lines above show the call chain that led there.
  - type: choice
    question: "Why is a bare `except:` (or `except Exception: pass`) usually a bad idea?"
    options:
      - "It is slower"
      - "It hides every error, including bugs and typos, so problems become silent wrong behaviour"
      - "It is a syntax error in Python 3"
      - "It only catches KeyboardInterrupt"
    answer: 1
    explanation: Catch only the exceptions you expect and know how to handle. Let unexpected ones crash loudly so you can fix them.
  - type: output
    question: What does this print?
    code: |
      def check_age(age):
          if age < 0:
              raise ValueError(f"age cannot be negative: {age}")
          return age

      try:
          check_age(-3)
      except ValueError as e:
          print(e)
    answer: "age cannot be negative: -3"
    explanation: raise creates the exception with a message; `as e` binds it, and printing it shows the message.
exercise:
  prompt: >
    The list contains some invalid entries. Convert each item to an int, skip the bad ones, and print the sum of
    the valid numbers: `Total: 60`. Right now the program crashes on "ten".
  language: python
  starter: |
    raw = ["10", "20", "ten", "30", ""]
    total = 0
    for item in raw:
        total += int(item)
    print(f"Total: {total}")
  expectedOutput: "Total: 60"
  hint: Wrap only the conversion in try and catch the specific exception int() raises for bad text. Use continue to skip.
  solution: |
    raw = ["10", "20", "ten", "30", ""]
    total = 0
    for item in raw:
        try:
            total += int(item)
        except ValueError:
            continue
    print(f"Total: {total}")
---

## Why it matters

Programs live in a messy world. Users type "ten" where you expected 10, files go missing, networks drop, and
divisions by zero sneak in from real data. Without error handling, one bad input crashes the whole program and the
user sees a wall of red text. With **careless** error handling, problems are silently swallowed and the program
produces wrong results - which is worse. Professional code handles the errors it expects, reports them clearly,
and lets genuine bugs fail loudly so they get fixed.

## The simple explanation

When something goes wrong at run time, Python **raises an exception** - an object describing the problem, such as
`ValueError`, `KeyError`, `ZeroDivisionError`, `FileNotFoundError` or `TypeError`. If nobody **handles** it, the
program stops and prints a **traceback**.

**Reading a traceback** - start at the bottom:

```text
Traceback (most recent call last):
  File "shop.py", line 9, in <module>
    print(average([]))
  File "shop.py", line 3, in average
    return sum(values) / len(values)
           ~~~~~~~~~~~~^~~~~~~~~~~~~
ZeroDivisionError: division by zero
```

The last line says *what* happened (`ZeroDivisionError: division by zero`). The frame just above it says *where*
(line 3, in `average`). The frames above that show *how we got there* (called from line 9).

**Handling** uses `try`/`except`:

```python norun
try:
    quantity = int(text)          # code that might fail
except ValueError:                # runs only for this type of error
    quantity = 1
else:                             # runs only if no exception happened
    print("parsed", quantity)
finally:                          # always runs - cleanup goes here
    print("input processed")
```

* Catch **specific** exceptions. You can list several: `except (ValueError, TypeError):`.
* `except ValueError as e:` gives you the exception object; `str(e)` is its message.
* Keep the `try` block small - only the line that can fail - so you do not accidentally catch errors from other
  lines.

**Raising** your own exceptions signals that a caller broke the rules: `raise ValueError("amount must be
positive")`. A **custom exception** is a class that inherits from `Exception`:
`class InsufficientFundsError(Exception): pass`. Inside an `except` block, a bare `raise` re-raises the current
exception after, for example, logging it.

Two styles exist. **LBYL** ("look before you leap") checks first: `if key in d:`. **EAFP** ("easier to ask
forgiveness than permission") just tries and handles failure: `try: d[key] except KeyError:`. Python favours EAFP
when failures are rare or when checking first would be racy (a file can disappear between the check and the open).

## Real-world analogy

A trapeze artist performs with a safety net. The net is placed exactly under the risky part of the act (the `try`
block), it is designed for falls (a specific exception type), and after every performance the equipment is checked
whether there was a fall or not (`finally`). What the circus does **not** do is put a net under the whole building
and ignore anyone who lands in it - that is the bare `except:`. Someone with a broken arm would stay in the net
unnoticed.

## Visual explanation

```text
  try:  -------- runs line by line --------+
        |                                  |
        | exception raised?                |
        |   yes -> matching except? --yes--+--> except block --+
        |            |                                         |
        |            no -> propagate to the caller (crash      |
        |                  if nobody handles it)               |
        |   no  -> else block -------------------------------- +
        |                                                      |
        +------------------------> finally (always) <---------+
```

## Code example

```python
class InsufficientFundsError(Exception):
    """Raised when a withdrawal is bigger than the balance."""


def withdraw(balance: float, amount: float) -> float:
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")
    if amount > balance:
        raise InsufficientFundsError(f"balance {balance} is less than {amount}")
    return balance - amount


def parse_amount(text: str) -> float | None:
    try:
        return float(text)
    except ValueError:
        return None


balance = 1000.0
for request in ["200", "abc", "-50", "5000", "300"]:
    amount = parse_amount(request)
    if amount is None:
        print(f"{request!r}: not a number")
        continue
    try:
        balance = withdraw(balance, amount)
    except InsufficientFundsError as error:
        print(f"{request!r}: refused - {error}")
    except ValueError as error:
        print(f"{request!r}: invalid - {error}")
    else:
        print(f"{request!r}: ok, balance now {balance:.2f}")
    finally:
        pass  # e.g. write an audit log entry here

stock = {"tea": 5}
try:
    print(stock["coffee"])
except KeyError as missing:
    print("unknown product:", missing)
```

## Step-by-step walkthrough

1. `InsufficientFundsError` inherits from `Exception`. Its docstring is enough of a body. A specific name lets
   callers handle this case separately from other errors.
2. `withdraw` validates its arguments and `raise`s with a message that includes the bad value - future you will be
   grateful when reading logs.
3. `parse_amount` uses EAFP: it simply tries `float(text)` and turns failure into `None`. Its return type
   `float | None` documents that.
4. In the loop, `"abc"` becomes `None` and is reported. `"-50"` raises `ValueError` inside `withdraw`;
   `"5000"` raises `InsufficientFundsError`. Each is caught by the matching `except`.
5. The `except` clauses are checked in order; put more specific types before more general ones.
6. `else` runs only for successful withdrawals; `finally` would run in every case.
7. A missing dict key raises `KeyError`, and its message is the key itself, printed as `'coffee'`.

Output:

```text
'200': ok, balance now 800.00
'abc': not a number
'-50': invalid - amount must be positive, got -50.0
'5000': refused - balance 800.0 is less than 5000.0
'300': ok, balance now 500.00
unknown product: 'coffee'
```

## Common mistakes

* **Bare `except:` or `except Exception: pass`.** Silent failure. Catch what you expect; at least log the rest.
* **A huge `try` block.** The `except` then also catches errors from lines you did not mean to protect.
* **Catching the wrong type.** `int("x")` raises `ValueError`, not `TypeError`. Read the traceback to find the real
  type before writing the `except`.
* **Using exceptions for normal control flow everywhere.** `if not items:` is clearer than catching `IndexError` for
  an obviously possible empty list.
* **Losing the original error.** When translating exceptions, chain them: `raise ConfigError("bad file") from err`.
* **Returning from `finally`.** A `return` in `finally` swallows any exception - avoid it.

## Mini assignment

Write `safe_input_sum.py` that processes a list of strings like `["12", "4.5", "x", "", "-3"]`. Convert each with
`float`, collect the valid numbers, and print a summary of how many were invalid and *why* (store the exception
messages). Then write `divide(a, b)` that raises a custom `InvalidDivisorError` exception with a helpful
message when `b` is zero, call it inside `try`, and print the message. Finally, trigger an uncaught exception deliberately inside a
nested function call and practise reading the traceback from the bottom up.

## Summary

* Exceptions are objects that describe run-time errors; unhandled ones stop the program with a traceback.
* Read tracebacks bottom-up: type and message last, the failing line just above.
* `try` / `except SpecificError` / `else` / `finally` - keep `try` small and catch only what you expect.
* `raise ValueError("clear message")`; custom exceptions inherit from `Exception`.
* Never silently swallow errors; let real bugs fail loudly.
