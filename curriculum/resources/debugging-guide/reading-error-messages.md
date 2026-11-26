---
id: reading-error-messages
title: Reading Error Messages (Python and Java)
category: debugging-guide
tracks: [fundamentals, python, java, django, full-stack, qa-automation]
languages: [python, java]
summary: How to read Python tracebacks bottom-up and Java stack traces top-down, find your line, follow "Caused by" chains and decode the most common exceptions.
---
# Reading Error Messages

An error message is not the computer shouting at you - it is a detailed bug report, written for free, that
usually tells you **what** went wrong, **where**, and **how the program got there**. Beginners scroll past it;
professionals read it first. This guide shows the reading order for Python and Java, which happen to print
their stacks in opposite directions.

## The three questions every error answers

1. **What happened?** The exception type and message, e.g. `KeyError: 'email'` or
   `java.lang.NullPointerException`.
2. **Where did it happen?** A file name and line number.
3. **How did we get there?** The chain of function calls (the *call stack*) that led to that line.

```text
            Python traceback                     Java stack trace
   +--------------------------------+   +--------------------------------------+
   | Traceback (most recent call    |   | Exception in thread "main"           |
   |   last):                       |   |   java.lang.X: message      <- WHAT  |
   |   oldest call (entry point)    |   |   at deepest frame          <- WHERE |
   |   ...                          |   |   at ...                             |
   |   newest call         <- WHERE |   |   at Main.main              (oldest) |
   | ErrorType: message    <- WHAT  |   | Caused by: ...      <- the real root |
   +--------------------------------+   +--------------------------------------+
        read BOTTOM -> UP                    read TOP -> DOWN (then Caused by)
```

## Python: read the traceback bottom-up

```text
Traceback (most recent call last):
  File "C:\shop\main.py", line 18, in <module>
    report = build_report(orders)
             ^^^^^^^^^^^^^^^^^^^^
  File "C:\shop\main.py", line 11, in build_report
    total += order_total(order)
             ^^^^^^^^^^^^^^^^^^
  File "C:\shop\pricing.py", line 4, in order_total
    return order["price"] * order["qty"]
                            ~~~~~^^^^^^^
KeyError: 'qty'
```

Step by step:

1. **Last line first:** `KeyError: 'qty'` - a dictionary was asked for the key `qty` and does not have it.
2. **The frame just above it** is where it happened: `pricing.py`, line 4, inside `order_total`. Python 3.11+
   even underlines the exact sub-expression (`~~~^^^`) - here `order["qty"]`.
3. **Walk up** to see who called it: `build_report` (main.py line 11), which was called from the top level of
   `main.py` (line 18, `<module>`).
4. **Ask the real question:** the crash is in `order_total`, but the *cause* is the data - one `order`
   dictionary has no `qty`. Print the offending value (`print(order)`) just before line 4, or check where orders
   are created.

Tips for Python:

* "most recent call last" literally means: the newest frame is at the bottom, next to the error.
* If the bottom frames are inside a library (paths containing `site-packages` or `lib\python3.12`), keep walking
  up until you reach the **first frame in your own code** - that is usually where the wrong value came from.
* `During handling of the above exception, another exception occurred:` means your `except` block itself crashed;
  `The above exception was the direct cause of the following exception:` appears with `raise ... from e`. In both
  cases read the **first** traceback too - it holds the original problem.
* `SyntaxError` and `IndentationError` happen before the program runs. Python points at where it *noticed* the
  problem; the real mistake (a missing `)` or `:`) is often on the line **before**.

## Java: read the stack trace top-down

```text
Exception in thread "main" java.lang.IllegalStateException: Could not load order 42
	at com.shop.OrderService.load(OrderService.java:31)
	at com.shop.ReportJob.run(ReportJob.java:17)
	at com.shop.Main.main(Main.java:9)
Caused by: java.lang.NumberFormatException: For input string: "12a"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:662)
	at java.base/java.lang.Integer.parseInt(Integer.java:778)
	at com.shop.OrderParser.quantity(OrderParser.java:22)
	at com.shop.OrderService.load(OrderService.java:28)
	... 2 more
```

Step by step:

1. **First line:** the exception class and message - `IllegalStateException: Could not load order 42`.
2. **The first `at` line** is where it was thrown: `OrderService.java`, line 31, method `load`. Lines further down
   are the callers, ending at `Main.main` - the **oldest** call is at the bottom (the opposite of Python).
3. **Jump to the last `Caused by:`** - in real applications (especially Spring) the top exception is often a
   wrapper, and the **deepest `Caused by` is the root cause**. Here: `NumberFormatException: For input string:
   "12a"` - someone tried to parse `12a` as an int.
4. **Skip the JDK frames** (`java.base/...`) and find the first frame in **your** package: `OrderParser.quantity`,
   line 22. That is where to look.
5. `... 2 more` means "the remaining frames are identical to the ones printed above" - Java saves space.

Tips for Java:

* Compile errors look different: `Main.java:7: error: cannot find symbol` followed by the line and a caret `^`.
  Fix the **first** compile error first; later ones are often consequences of it.
* Since Java 14, `NullPointerException` messages say exactly what was null:
  `Cannot invoke "String.length()" because "name" is null`. Read the whole message.
* In Spring Boot logs, search for the last `Caused by:` and then for your own package name.

## Common exceptions, side by side

| Situation | Python | Java |
|---|---|---|
| Using "nothing" as an object | `AttributeError: 'NoneType' object has no attribute 'x'` | `NullPointerException` |
| Index past the end | `IndexError: list index out of range` | `ArrayIndexOutOfBoundsException` / `IndexOutOfBoundsException` |
| Missing map key | `KeyError: 'k'` | no exception - `map.get(k)` returns `null` (then often an NPE later) |
| Text is not a number | `ValueError: invalid literal for int() with base 10: 'abc'` | `NumberFormatException: For input string: "abc"` |
| Wrong type in an operation | `TypeError: can only concatenate str (not "int") to str` | usually a compile error; at run time `ClassCastException` |
| Division by zero (integers) | `ZeroDivisionError: division by zero` | `ArithmeticException: / by zero` |
| Unknown name | `NameError: name 'totl' is not defined` | compile error `cannot find symbol` |
| File missing | `FileNotFoundError: [Errno 2] No such file or directory: 'x.txt'` | `NoSuchFileException` / `FileNotFoundException` |
| Endless recursion | `RecursionError: maximum recursion depth exceeded` | `StackOverflowError` |
| Out of memory | `MemoryError` | `OutOfMemoryError: Java heap space` |
| Bad argument you rejected | `raise ValueError("...")` | `throw new IllegalArgumentException("...")` |

## A checklist for any error

1. **Read the whole message once, slowly.** Exception type, message, then the location.
2. **Find the first line in your own code** (bottom-most own frame in Python, top-most own frame in Java, after
   following `Caused by`).
3. **Open that line and ask "which value here could be wrong?"** - `None`/`null`, an empty list, text instead of a
   number, a missing key, an index equal to `len`.
4. **Form one hypothesis** and test it: print or log the value, or set a breakpoint in the debugger just before
   the line.
5. **Reproduce it on purpose** with the smallest possible input. If you cannot make it fail, you cannot prove you
   fixed it.
6. **Fix the cause, not the symptom.** Wrapping the line in `try/except: pass` makes the message disappear, not
   the bug.
7. **Add a test** for that input so the bug cannot come back silently.
8. **Still stuck?** Copy the exception type and the *generic* part of the message (not your file paths or data)
   into a search engine - someone has almost certainly seen it before.
