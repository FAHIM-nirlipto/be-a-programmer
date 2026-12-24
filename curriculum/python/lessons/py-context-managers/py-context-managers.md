---
id: py-context-managers
title: Context Managers and the with Statement
module: py-context-managers
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-exceptions, py-files, py-decorators]
objectives:
  - Explain what the with statement guarantees and why it beats manual cleanup.
  - Write a class-based context manager with __enter__ and __exit__.
  - Write a generator-based context manager with contextlib.contextmanager.
  - Decide whether __exit__ should suppress an exception, and use contextlib helpers such as suppress and ExitStack.
challenges: [py-context-managers-ch-indented-block, py-context-managers-ch-transaction-cm]
quiz:
  - type: output
    question: What does this print?
    code: |
      class Tag:
          def __enter__(self):
              print("open")
              return self
          def __exit__(self, exc_type, exc, tb):
              print("close")
              return False

      try:
          with Tag():
              print("work")
              raise ValueError("boom")
      except ValueError:
          print("caught")
    answer: |
      open
      work
      close
      caught
    explanation: __exit__ always runs. Returning False lets the ValueError continue to the outer except.
  - type: choice
    question: What does `with open("a.txt") as f:` bind to f?
    options:
      - "The open function itself"
      - "Whatever the context manager's __enter__ returns - for files, the file object"
      - "The return value of __exit__"
      - "A boolean telling whether the file exists"
    answer: 1
    explanation: The as target receives __enter__'s return value. File objects return themselves.
  - type: choice
    question: When does an exception raised inside a with block get swallowed?
    options:
      - "Always"
      - "Never - Python makes it impossible"
      - "Only when __exit__ returns a true value"
      - "Only for KeyboardInterrupt"
    answer: 2
    explanation: A truthy return from __exit__ tells Python the exception was handled. Return False/None to let it propagate.
  - type: output
    question: What does this print?
    code: |
      from contextlib import contextmanager

      @contextmanager
      def step(name):
          print("begin", name)
          yield name.upper()
          print("end", name)

      with step("load") as s:
          print(s)
    answer: |
      begin load
      LOAD
      end load
    explanation: Code before yield is the enter part, the yielded value is bound by as, code after yield is the exit part.
  - type: output
    question: What does this print?
    code: |
      class Quiet:
          def __enter__(self):
              return "value"
          def __exit__(self, exc_type, exc, tb):
              print(exc_type.__name__ if exc_type else "clean")
              return True

      with Quiet() as v:
          print(v)
          raise KeyError("x")
      print("after")
    answer: |
      value
      KeyError
      after
    explanation: __exit__ receives the exception type and returns True, so the KeyError is suppressed and the program continues after the block.
  - type: choice
    question: In `with A() as a, B() as b:`, in which order do the exits run?
    options:
      - "A first, then B"
      - "B first, then A"
      - "At the same time"
      - "Only A's exit runs"
    answer: 1
    explanation: Managers are exited in the reverse of the order they were entered, like nested with blocks.
exercise:
  prompt: >
    Write a class-based context manager `Timer` with an injectable clock. On enter it records the start time, on exit
    it stores `elapsed` and prints `took <elapsed>s`. It must **not** swallow exceptions. The program should print
    the three expected lines.
  language: python
  starter: |
    class Timer:
        def __init__(self, clock):
            self.clock = clock
            self.elapsed = None

        # TODO: __enter__ and __exit__


    ticks = iter([10, 12, 20, 25])
    clock = lambda: next(ticks)

    with Timer(clock) as t:
        pass
    try:
        with Timer(clock):
            raise KeyError("missing")
    except KeyError:
        print("error still raised")
    print(t.elapsed)
  expectedOutput: |
    took 2s
    took 5s
    error still raised
    2
  hint: __enter__ saves self.start = self.clock() and returns self. __exit__(self, exc_type, exc, tb) computes the elapsed time, prints it and returns False.
  solution: |
    class Timer:
        def __init__(self, clock):
            self.clock = clock
            self.elapsed = None

        def __enter__(self):
            self.start = self.clock()
            return self

        def __exit__(self, exc_type, exc, tb):
            self.elapsed = self.clock() - self.start
            print(f"took {self.elapsed}s")
            return False


    ticks = iter([10, 12, 20, 25])
    clock = lambda: next(ticks)

    with Timer(clock) as t:
        pass
    try:
        with Timer(clock):
            raise KeyError("missing")
    except KeyError:
        print("error still raised")
    print(t.elapsed)
---

## Why it matters

Many resources must be **released** after use: files must be closed, database transactions committed or rolled
back, locks released, temporary directories deleted, network connections returned to a pool. If an exception
happens halfway, manual cleanup code is easily skipped - and the bug only shows up under load, at 3 a.m., as
"too many open files" or a database that is locked forever.

The `with` statement makes cleanup automatic and exception-safe. You have used it with `open()`. In this lesson you
write your own context managers, which is how libraries such as `sqlite3`, `threading`, `unittest.mock` and
`tempfile` provide their clean APIs.

## The simple explanation

A **context manager** is an object that knows how to set something up and how to tear it down. The `with` statement
calls:

1. `__enter__()` at the start of the block. Its return value goes into the `as` variable.
2. Your block of code.
3. `__exit__(exc_type, exc, tb)` at the end - **always**, whether the block finished normally, used `return`, or
   raised an exception.

If the block raised, `__exit__` receives the exception's type, value and traceback; otherwise all three are
`None`. If `__exit__` returns `True`, the exception is **suppressed**; anything else lets it continue.

The shortcut: decorate a generator function with `@contextlib.contextmanager`. Everything before `yield` is the
setup, the yielded value is the `as` target, everything after `yield` is the teardown.

## Real-world analogy

A hotel room key card. Checking in (`__enter__`) gives you the card (`as card`). Whatever happens during your stay -
a great holiday or a burst pipe and an early departure - you pass through check-out (`__exit__`), the card is
deactivated and the room is cleaned. The hotel does not rely on each guest remembering to hand back the key; the
process guarantees it.

## Visual explanation

```text
 with Manager() as x:          x = Manager().__enter__()
     body                      try:
                                   body
                               except BaseException as e:
                                   if not manager.__exit__(type(e), e, e.__traceback__):
                                       raise              # exception continues
                               else:
                                   manager.__exit__(None, None, None)
```

## Code example

```python
import os
import tempfile
from contextlib import contextmanager, suppress, ExitStack


# 1. Class-based: temporarily change the working directory
class ChangeDir:
    def __init__(self, path):
        self.path = path

    def __enter__(self):
        self.old = os.getcwd()
        os.chdir(self.path)
        return self.path

    def __exit__(self, exc_type, exc, tb):
        os.chdir(self.old)          # restore, even if the block failed
        return False                # do not hide errors


# 2. Generator-based: the same idea with less code
@contextmanager
def indented(level):
    prefix = "  " * level
    print(prefix + "{")
    try:
        yield prefix + "  "
    finally:                        # without finally, an exception would skip the closing line
        print(prefix + "}")


start = os.getcwd()
with tempfile.TemporaryDirectory() as tmp:
    with ChangeDir(tmp):
        print("inside temp dir:", os.path.samefile(os.getcwd(), tmp))
    print("restored:", os.getcwd() == start)

with indented(0) as pad:
    print(pad + "name: Rina")
    with indented(1) as pad2:
        print(pad2 + "city: Dhaka")


# 3. Ready-made helpers
with suppress(FileNotFoundError):   # "ignore this specific error"
    os.remove("does-not-exist.txt")
print("no crash")

with ExitStack() as stack:          # manage a dynamic number of context managers
    files = [stack.enter_context(tempfile.TemporaryFile()) for _ in range(3)]
    print(len(files), "temporary files open")
print("all closed:", all(f.closed for f in files))
```

## Step-by-step walkthrough

1. `ChangeDir.__enter__` remembers the current directory, changes into the new one and returns the path (what an
   `as` target would receive).
2. `__exit__` puts the old directory back. Because `with` guarantees the call, the rest of the program never runs in
   the wrong folder, even if the block crashes.
3. `__exit__` returns `False`, so any exception inside the block is re-raised after cleanup. Suppressing errors
   silently should be a deliberate, rare choice.
4. `@contextmanager def indented` runs up to `yield` on enter and continues after `yield` on exit. If the block
   raises, the exception is thrown *into* the generator at the `yield` line - that is why the teardown is in
   `finally`. Without it, the closing brace would be skipped on errors.
5. Nesting works naturally: inner managers exit before outer ones (last in, first out).
6. `tempfile.TemporaryDirectory()` is itself a context manager that deletes the folder on exit.
7. `contextlib.suppress(FileNotFoundError)` is a tiny manager whose `__exit__` returns `True` for that exception type
   only. It reads better than an empty `try/except: pass`.
8. `ExitStack` lets you enter a variable number of managers and closes all of them, in reverse order, when the
   `with` ends.

## Another worked example

The first example restored a directory and closed files. The same idea gives **all-or-nothing** updates: if anything
fails halfway, put the data back the way it was. Database transactions work like this.

```python
from contextlib import contextmanager


@contextmanager
def transaction(accounts):
    snapshot = dict(accounts)            # copy before anyone changes it
    try:
        yield accounts
    except Exception as error:
        accounts.clear()
        accounts.update(snapshot)        # roll back
        print("rolled back:", error)
        raise
    else:
        print("committed")


def transfer(accounts, source, target, amount):
    with transaction(accounts) as data:
        data[target] += amount
        if data[source] < amount:
            raise ValueError("not enough money")
        data[source] -= amount


bank = {"rina": 500, "tamim": 100}
transfer(bank, "rina", "tamim", 200)
print(bank)

try:
    transfer(bank, "tamim", "rina", 1000)
except ValueError:
    print("transfer failed")
print(bank)
```

What is new here:

* **`try` / `except` / `else` around `yield`** gives different endings for failure and success, not just cleanup.
* **The first transfer succeeds**, printing `committed` and then `{'rina': 300, 'tamim': 300}`.
* **The second one adds to `rina` and only then fails.** The snapshot undoes that half-finished change and prints
  `rolled back: not enough money`.
* **A bare `raise` passes the error on**, so the caller prints `transfer failed`. Without it the generator would
  swallow the exception. The final line shows the unchanged `{'rina': 300, 'tamim': 300}`.
* `dict(accounts)` is a shallow copy, which is enough here because the values are numbers.

## Common mistakes

* **Forgetting `try/finally` around `yield`** in a `@contextmanager` function, so cleanup is skipped when the body
  raises.
* **Returning `True` from `__exit__` by accident** (for example `return self.cleanup()` where cleanup returns
  something truthy) - errors vanish silently.
* **Using the resource after the block.** `with open(p) as f: ...` and then `f.read()` outside fails with
  `ValueError: I/O operation on closed file`.
* **Yielding twice** in a `@contextmanager` generator: `RuntimeError: generator didn't stop`.
* **Assuming `sqlite3.Connection` as a context manager closes the connection.** It commits or rolls back the
  transaction but leaves the connection open - you will see this in the SQL lesson.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Banner.** Write a class-based manager that prints `start` on enter and `end` on exit, and print `work` inside.
   *Expected:* `start`, `work`, `end`.
2. **Generator version.** Rewrite it with `@contextmanager` and `try/finally`, then raise `ValueError` inside and catch
   it outside. *Expected:* `start`, `end`, `caught`.
3. **Suppress.** Use `contextlib.suppress(ZeroDivisionError)` around `print(1 / 0)`, then print `still running`.
   *Expected:* only `still running`.

Test every manager twice: once with a block that succeeds and once with a block that raises.

## Mini assignment

Write `@contextmanager def capture_lines()` that temporarily replaces `sys.stdout` with an `io.StringIO`, yields a
list, and on exit restores `sys.stdout` and fills the list with the captured lines. Test it by printing three lines
inside the block and the length of the list outside. Then make the block raise and prove `sys.stdout` is still
restored (hint: `contextlib.redirect_stdout` exists - compare your version with it).

## Summary

* `with` calls `__enter__` before the block and `__exit__` after it, no matter how the block ends.
* `__exit__` receives exception details and suppresses the exception only if it returns a truthy value.
* `@contextlib.contextmanager` turns a generator with one `yield` into a context manager; wrap the `yield` in
  `try/finally`.
* `contextlib.suppress`, `ExitStack`, `tempfile.TemporaryDirectory` and `redirect_stdout` cover many everyday needs.
* Next you leave the language core and set up professional projects, starting with **virtual environments**.
