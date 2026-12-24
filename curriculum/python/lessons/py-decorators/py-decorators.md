---
id: py-decorators
title: Decorators
module: py-decorators
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [py-functions, py-iterators-generators]
objectives:
  - Explain that functions are objects that can be passed around, returned and wrapped.
  - Write a decorator with an inner wrapper that accepts *args and **kwargs.
  - Preserve the wrapped function's name and docstring with functools.wraps.
  - Write decorators that take arguments (decorator factories) and use built-ins like functools.cache.
challenges: [py-decorators-ch-memoize, py-decorators-ch-retry, py-decorators-ch-timing]
quiz:
  - type: choice
    question: "What is `@shout` above `def greet(): ...` equivalent to?"
    options:
      - "greet = shout"
      - "greet = shout(greet)"
      - "shout = greet(shout)"
      - "greet() is called once at import and its result is passed to shout"
    answer: 1
    explanation: The decorator receives the function object and its return value replaces the name greet.
  - type: output
    question: What does this print?
    code: |
      def twice(func):
          def wrapper(*args, **kwargs):
              func(*args, **kwargs)
              func(*args, **kwargs)
          return wrapper

      @twice
      def hello(name):
          print("hi", name)

      hello("Ana")
    answer: |
      hi Ana
      hi Ana
    explanation: hello now refers to wrapper, which calls the original function two times with the same arguments.
  - type: output
    question: What does this print?
    code: |
      import functools

      def plain(func):
          def wrapper(*args):
              return func(*args)
          return wrapper

      def nice(func):
          @functools.wraps(func)
          def wrapper(*args):
              return func(*args)
          return wrapper

      @plain
      def a(): pass

      @nice
      def b(): pass

      print(a.__name__, b.__name__)
    answer: "wrapper b"
    explanation: Without functools.wraps the decorated function takes the wrapper's name and docstring.
  - type: choice
    question: "Why does `@retry(times=3)` need three levels of nested functions?"
    options:
      - "It does not; two levels always suffice"
      - "retry(times=3) runs first and must return the real decorator, which then receives the function and returns the wrapper"
      - "Python requires all decorators to have three levels"
      - "Because of *args and **kwargs"
    answer: 1
    explanation: "Arguments -> decorator -> wrapper. The outer call builds a decorator configured with times."
  - type: choice
    question: In what order are stacked decorators applied in `@a` / `@b` / `def f`?
    options:
      - "f = a(b(f)) - the one closest to the function is applied first"
      - "f = b(a(f))"
      - "Only the top one is used"
      - "The order is random"
    answer: 0
    explanation: Decorators apply bottom-up. When called, a's wrapper runs first and calls b's wrapper.
  - type: output
    question: What does this print?
    code: |
      def loud(func):
          print("decorating", func.__name__)
          return func

      @loud
      def ping():
          print("ping")

      print("ready")
      ping()
    answer: |
      decorating ping
      ready
      ping
    explanation: The decorator body runs once, when the def statement is executed, not each time the function is called.
  - type: choice
    question: What happens if a wrapper calls the original function but has no return statement?
    options:
      - "The original return value is passed through automatically"
      - "Every call of the decorated function returns None"
      - "Python raises SyntaxError"
      - "The function runs twice"
    answer: 1
    explanation: The caller gets the wrapper's return value. Without return that is None, whatever the original computed.
exercise:
  prompt: >
    Write a decorator `log_calls` that prints `calling <name> with <args>` before running the function and
    `<name> returned <result>` after it, then returns the result. Use functools.wraps. The program must print the
    four lines shown in the expected output.
  language: python
  starter: |
    import functools


    def log_calls(func):
        return func  # TODO: return a wrapper instead


    @log_calls
    def add(a, b):
        return a + b


    @log_calls
    def shout(text):
        return text.upper()


    add(2, 3)
    shout("hey")
  expectedOutput: |
    calling add with (2, 3)
    add returned 5
    calling shout with ('hey',)
    shout returned HEY
  hint: Inside the wrapper use func.__name__ and print args (a tuple). Call result = func(*args, **kwargs) between the prints.
  solution: |
    import functools


    def log_calls(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            print(f"calling {func.__name__} with {args}")
            result = func(*args, **kwargs)
            print(f"{func.__name__} returned {result}")
            return result
        return wrapper


    @log_calls
    def add(a, b):
        return a + b


    @log_calls
    def shout(text):
        return text.upper()


    add(2, 3)
    shout("hey")
---

## Why it matters

Imagine 40 functions in a web service that each need the same extra behaviour: log how long they took, retry if the
network flickers, check the user is logged in, cache the result. Copying that code into 40 functions is a
maintenance nightmare. A **decorator** wraps the extra behaviour around any function with one line: `@timed`.

You already use decorators written by others: `@dataclass`, `@property`, `@staticmethod`, `@functools.cache`,
`@pytest.fixture`, Flask's `@app.route` and Django's `@login_required`. Writing your own is a classic interview
topic and a genuinely useful tool.

## The simple explanation

Three facts make decorators possible:

1. **Functions are objects.** You can store them in variables, pass them to other functions and return them.
2. **Functions can be defined inside functions.** The inner function remembers variables from the outer one - that
   memory is called a **closure**.
3. **`@something` is just shorthand.** Writing

```python norun
@timed
def report():
    ...
```

   is exactly the same as `report = timed(report)`.

So a decorator is a function that takes a function and returns a new function (usually a **wrapper**) that does
something before and/or after calling the original.

## Real-world analogy

Think of gift wrapping. The present inside (your function) does not change. The wrapping paper adds something
around it: a card on top ("log this call"), a ribbon ("measure the time"), or a lock ("only open if logged in").
When someone "opens" the gift - calls the function - they go through the wrapping first and then reach the
original present. You can even wrap a gift twice; the outer layer is opened first.

## Visual explanation

```text
 caller --> wrapper(*args, **kwargs) --------------------------+
             | 1. before: start timer / check / log            |
             | 2. result = original(*args, **kwargs)  ---> original function
             | 3. after:  stop timer / log / cache result      |
             +-- return result <-------------------------------+

 @retry(times=3)          retry(3)  -> decorator
 def fetch(): ...         decorator(fetch) -> wrapper
                          fetch = wrapper
```

## Code example

```python
import functools
import time


# 1. A basic decorator
def timed(func):
    @functools.wraps(func)                 # keep func's name and docstring
    def wrapper(*args, **kwargs):          # accept any arguments
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} took {elapsed:.4f}s")
        return result                      # never forget to return the result
    return wrapper


# 2. A decorator with arguments (a "decorator factory")
def retry(times, exceptions=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as e:
                    print(f"attempt {attempt} failed: {e}")
            raise RuntimeError(f"{func.__name__} failed after {times} attempts")
        return wrapper
    return decorator


calls = {"n": 0}

@retry(times=3, exceptions=(ConnectionError,))
def flaky_fetch():
    """Pretend to call a server that fails twice."""
    calls["n"] += 1
    if calls["n"] < 3:
        raise ConnectionError("server busy")
    return "data"


@timed
def slow_sum(n):
    return sum(range(n))


print(flaky_fetch())
print(flaky_fetch.__name__, "-", flaky_fetch.__doc__)
slow_sum(100_000)


# 3. Built-in caching decorator
@functools.cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))
print(fib.cache_info())
```

## Step-by-step walkthrough

1. When Python reaches `@timed def slow_sum`, it defines `slow_sum` and immediately calls `timed(slow_sum)`. The
   returned `wrapper` is stored under the name `slow_sum`. This happens **once, at definition time**.
2. Calling `slow_sum(100_000)` actually calls `wrapper(100_000)`. `*args` collects `(100_000,)`, `**kwargs` is
   empty, and the wrapper forwards both to the original function.
3. The wrapper must `return result`. Forgetting it is the number one decorator bug: every decorated function
   suddenly returns `None`.
4. `@functools.wraps(func)` copies `__name__`, `__doc__` and other metadata onto the wrapper, so debugging,
   logging and tools like pytest see `flaky_fetch` instead of `wrapper`.
5. `@retry(times=3, ...)` has an extra layer: `retry(...)` runs first and returns `decorator`; then
   `decorator(flaky_fetch)` returns `wrapper`. The inner functions remember `times` and `exceptions` via closures.
6. The retry wrapper returns as soon as an attempt succeeds. It only catches the listed exception types - catching
   *everything* would also retry on programming errors such as `TypeError`, which never fix themselves.
7. `@functools.cache` (Python 3.9+) stores results by arguments, turning the exponential naive Fibonacci into a
   linear one. `functools.lru_cache(maxsize=128)` is the bounded version. Both require hashable arguments.

## Another worked example

The first example added timing, retrying and caching. Decorators can also **register** functions and **guard** them.
This is how web frameworks connect a URL or a command name to your code.

```python
import functools

COMMANDS = {}


def command(name):
    def decorator(func):
        COMMANDS[name] = func          # remember it
        return func                    # and give it back unchanged
    return decorator


def admin_only(func):
    @functools.wraps(func)
    def wrapper(user, *args):
        if user != "admin":
            return f"{user}: not allowed to {func.__name__}"
        return func(user, *args)
    return wrapper


@command("hello")
def greet(user):
    return f"hello {user}"


@command("wipe")
@admin_only
def wipe(user, table):
    return f"{user} wiped {table}"


print(sorted(COMMANDS))
print(COMMANDS["hello"]("rina"))
print(COMMANDS["wipe"]("rina", "orders"))
print(COMMANDS["wipe"]("admin", "logs"))
print(wipe.__name__, greet.__name__)
```

What is new here:

* **A decorator does not have to wrap.** `command` only stores the function in a dict and returns it, so `greet`
  behaves exactly as before. The first two lines are `['hello', 'wipe']` and `hello rina`.
* **A guard may skip the original function.** `admin_only` returns early, so `rina: not allowed to wipe` is printed
  and `wipe` never runs. The admin call prints `admin wiped logs`.
* **Order matters.** `admin_only` is applied first, so the dict stores the guarded version. With the two lines swapped,
  `COMMANDS` would hold the unprotected function - a real security bug.
* `functools.wraps` keeps the names, so the last line is `wipe greet`.

## Common mistakes

* **Not returning the result** from the wrapper.
* **Wrapper without `*args, **kwargs`**, so the decorator only works for functions with one exact signature.
* **Calling the function in the decorator body** instead of inside the wrapper: `def deco(f): f(); return f` runs `f`
  at import time, once.
* **Forgetting the parentheses on a factory**: `@retry` instead of `@retry(times=3)` passes the function as `times`
  and fails confusingly.
* **Skipping `functools.wraps`**, which breaks introspection, documentation and some frameworks.
* **Caching functions with side effects or mutable arguments.** `@cache` on a function that reads the clock or takes
  a list either returns stale data or raises `TypeError: unhashable type: 'list'`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Shout.** Write `shout` that upper-cases the text returned by any function, and use it on a function returning
   `"hi there"`. *Expected:* `HI THERE`.
2. **Count calls.** Write `counted` that stores the number of calls in `wrapper.calls`. Call the decorated function
   three times and print the attribute. *Expected:* `3`.
3. **With an argument.** Write `repeat(n)` so that `@repeat(3)` calls the function three times and returns a list of
   the results. Use it on a function that returns `"ok"`. *Expected:* `['ok', 'ok', 'ok']`.

If a decorated function suddenly returns `None`, check the `return` in your wrapper first.

## Mini assignment

Write a decorator `count_calls` that stores how many times a function has been called in an attribute
`wrapper.calls`. Then write a factory `require_positive(*names)` that checks the given keyword arguments are > 0
and raises `ValueError` otherwise. Stack both on a function `area(*, width, height)` and test them. Swap the order of
the two decorators and observe whether failed calls are still counted - explain why.

## Summary

* `@deco` above `def f` means `f = deco(f)`; it runs once when the function is defined.
* A decorator usually returns a wrapper that does work before/after calling the original with `*args, **kwargs`.
* Always `return` the original result and use `functools.wraps`.
* Decorators with arguments need one more layer: factory -> decorator -> wrapper.
* `functools.cache` / `lru_cache` give memoisation for free. Next: **context managers**, the `with` statement's
  version of "do something before and after".
