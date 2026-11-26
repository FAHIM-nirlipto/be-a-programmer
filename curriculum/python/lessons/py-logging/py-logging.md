---
id: py-logging
title: Logging
module: py-logging
order: 1
difficulty: intermediate
minutes: 30
language: python
prerequisites: [py-exceptions, py-modules]
objectives:
  - Explain why logging beats print for anything that runs unattended.
  - Use the five standard levels and choose the right one for a message.
  - Configure logging once with basicConfig, a format string and a level.
  - Use module loggers (getLogger(__name__)), handlers, formatters and logger.exception.
challenges: [py-logging-ch-level-filter]
quiz:
  - type: choice
    question: Which is the correct order of levels from least to most severe?
    options:
      - "INFO, DEBUG, WARNING, ERROR, CRITICAL"
      - "DEBUG, INFO, WARNING, ERROR, CRITICAL"
      - "DEBUG, WARNING, INFO, CRITICAL, ERROR"
      - "TRACE, DEBUG, INFO, ERROR, FATAL"
    answer: 1
    explanation: Numerically DEBUG=10, INFO=20, WARNING=30, ERROR=40, CRITICAL=50.
  - type: output
    question: What does this print (to stdout)?
    code: |
      import logging, sys
      logging.basicConfig(stream=sys.stdout, level=logging.WARNING, format="%(levelname)s %(message)s")
      logging.info("starting")
      logging.warning("disk at %d%%", 91)
      logging.error("disk full")
    answer: |
      WARNING disk at 91%
      ERROR disk full
    explanation: INFO is below the WARNING threshold and is dropped. Because arguments are given, the message is %-formatted, so %d becomes 91 and %% becomes a single %.
  - type: choice
    question: Why write `log.info("user %s logged in", name)` instead of an f-string?
    options:
      - "f-strings are not allowed in logging"
      - "The message is only formatted if the record is actually emitted, and tools can group messages by their template"
      - "It is faster to type"
      - "It encrypts the name"
    answer: 1
    explanation: Lazy %-style arguments avoid formatting cost for filtered messages and keep the template stable.
  - type: choice
    question: What does logger.exception("failed") add compared with logger.error("failed")?
    options:
      - "Nothing"
      - "The full traceback of the exception currently being handled"
      - "It raises the exception again"
      - "It sends an email"
    answer: 1
    explanation: Call it inside an except block; it logs at ERROR level and appends the traceback.
  - type: choice
    question: Where should logging.basicConfig be called in an application?
    options:
      - "At the top of every module"
      - "Once, at the application's entry point; library modules only call getLogger(__name__)"
      - "Inside every function that logs"
      - "Never"
    answer: 1
    explanation: Configuration is the application's decision. Libraries just create loggers and log.
exercise:
  prompt: >
    Configure logging so that messages go to **stdout** with the format `LEVEL:logger-name:message` and only
    INFO and above are shown. The program should print exactly the three expected lines.
  language: python
  starter: |
    import logging
    import sys

    # TODO: configure logging here

    log = logging.getLogger("shop")
    log.debug("cart contents: %s", ["pen"])
    log.info("order %d placed", 1001)
    log.warning("stock low for %s", "pen")
    try:
        1 / 0
    except ZeroDivisionError:
        log.error("could not compute discount")
  expectedOutput: |
    INFO:shop:order 1001 placed
    WARNING:shop:stock low for pen
    ERROR:shop:could not compute discount
  hint: logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(levelname)s:%(name)s:%(message)s")
  solution: |
    import logging
    import sys

    logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                        format="%(levelname)s:%(name)s:%(message)s")

    log = logging.getLogger("shop")
    log.debug("cart contents: %s", ["pen"])
    log.info("order %d placed", 1001)
    log.warning("stock low for %s", "pen")
    try:
        1 / 0
    except ZeroDivisionError:
        log.error("could not compute discount")
---

## Why it matters

`print()` is perfect while you are at the keyboard. But a web service, a nightly import job or a scraper runs with
nobody watching. When something goes wrong at 2 a.m., the only witness is the log. Professional logs answer: *when*
did it happen, *where* in the code, *how serious* is it, and *what* was the context (order id, user, file)?

`print` cannot do that. It has no severity, no timestamp, no way to switch off noisy debug output in production, and
it always goes to the console. Python's built-in `logging` module solves all of this and is used by every major
framework - Django, Flask, requests, SQLAlchemy - so learning it also teaches you to read *their* logs.

## The simple explanation

* You create a **logger** (`log = logging.getLogger(__name__)`) and call a method per severity **level**:

| Level | Use it for | Example |
|---|---|---|
| `debug` | details useful while developing | "parsed 12 rows from header" |
| `info` | normal milestones | "server started on port 8000" |
| `warning` | unexpected but handled | "config missing, using default" |
| `error` | an operation failed | "payment for order 77 failed" |
| `critical` | the app cannot continue | "database unreachable, shutting down" |

* The **configuration** decides which levels are shown, how lines look and where they go (console, file,
  external service). You configure **once**, at program start.
* Messages below the configured level are thrown away cheaply, so you can leave `debug` calls in the code.

## Real-world analogy

A ship's logbook. The captain does not scribble on random paper; every entry has the time, who wrote it and how
important it is: "routine - passed lighthouse", "warning - fog ahead", "emergency - engine fire". In calm waters
the crew only reads the important entries, but after an incident investigators can read *everything*. Changing
the level is choosing which entries you read; the entries are written regardless.

## Visual explanation

```text
 log.warning("stock low")                     configured once at start-up
        |                                     ---------------------------
        v
   Logger "shop.cart"  --level ok?-->  propagates to parent "shop" --> root logger
                                                                         |
                                     +-----------------------------------+------------------+
                                     v                                                      v
                          StreamHandler(stdout)                                 FileHandler("app.log")
                          level=INFO                                            level=WARNING
                          Formatter "%(levelname)s %(message)s"                  Formatter with %(asctime)s
```

## Code example

```python
import logging
import sys

# 1. Configure once, at the entry point of the application
logging.basicConfig(
    stream=sys.stdout,
    level=logging.DEBUG,
    format="%(levelname)-8s %(name)s: %(message)s",
)

# 2. Each module creates its own logger, named after the module
log = logging.getLogger("inventory")


def restock(item: str, qty: int) -> int:
    log.debug("restock called with item=%s qty=%d", item, qty)
    if qty <= 0:
        log.warning("ignoring non-positive quantity %d for %s", qty, item)
        return 0
    log.info("restocked %d x %s", qty, item)
    return qty


def load_price(raw: str) -> float | None:
    try:
        return float(raw)
    except ValueError:
        log.exception("bad price %r", raw)      # ERROR level + traceback
        return None


restock("pen", 10)
restock("ink", 0)
load_price("12,50")

# 3. Change verbosity at runtime - e.g. from a --verbose flag
logging.getLogger().setLevel(logging.WARNING)
restock("pad", 5)                               # info is now hidden
log.warning("only warnings and above from here on")
```

Production-style setup with two handlers (console + file), shown as a sketch:

```python norun
import logging

def setup_logging(verbose: bool) -> None:
    root = logging.getLogger()
    root.setLevel(logging.DEBUG)

    console = logging.StreamHandler()
    console.setLevel(logging.DEBUG if verbose else logging.INFO)
    console.setFormatter(logging.Formatter("%(levelname)s %(message)s"))

    file = logging.FileHandler("app.log", encoding="utf-8")
    file.setLevel(logging.WARNING)
    file.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s:%(lineno)d %(message)s"))

    root.addHandler(console)
    root.addHandler(file)
```

## Step-by-step walkthrough

1. `basicConfig` attaches one handler to the **root logger**. `stream=sys.stdout` sends output to stdout (the
   default is stderr). `level=DEBUG` lets everything through. `%(levelname)-8s` pads the level to 8 characters so
   messages line up.
2. `getLogger("inventory")` returns a named logger. In real modules write `getLogger(__name__)`, so names follow your
   package structure (`shop.cart`, `shop.payments`) and you can tune them separately.
3. `log.debug("... item=%s qty=%d", item, qty)` passes arguments separately. Formatting happens only if the record
   is emitted - a filtered debug message costs almost nothing.
4. `log.exception(...)` must be called inside `except`. It logs at ERROR and appends the traceback, which is what you
   need to debug later. Do not log and then silently continue unless that really is the right recovery.
5. `logging.getLogger().setLevel(logging.WARNING)` raises the root threshold at runtime; the following `info` call is
   dropped. CLI tools usually map `-v` to DEBUG and `-q` to WARNING.
6. In the sketch, each **handler** has its own level and **formatter**: the console shows INFO+, the file keeps
   WARNING+ with timestamps and line numbers. The logger's level is the first filter, the handler's level the second.

Python 3.12 note: `logging.getHandlerByName()` and `getHandlerNames()` were added; for bigger apps,
`logging.config.dictConfig` loads the whole setup from a dict or a YAML/JSON file.

## Common mistakes

* **Calling `basicConfig` after something already logged.** The first log call auto-configures the root logger, and
  later `basicConfig` calls do nothing (unless you pass `force=True`).
* **f-strings in log calls** (`log.info(f"user {u}")`): formatting always runs, and log aggregation tools cannot group
  identical templates. Use `log.info("user %s", u)`.
* **Logging secrets** - passwords, tokens, full card numbers. Logs are copied to many systems; mask sensitive data.
* **`except Exception: log.error(e)`** - you lose the traceback. Use `log.exception("context")`.
* **Libraries calling `basicConfig`.** That hijacks the application's configuration. Libraries only use
  `getLogger(__name__)`.
* **Everything at INFO.** If every message is INFO, nothing stands out. Reserve WARNING/ERROR for things a human
  should look at.

## Mini assignment

Take the file-organiser or expense-tracker idea and add logging: a `--verbose` flag that switches the console to
DEBUG, INFO messages for each processed item, WARNING for skipped bad lines, and `log.exception` for unexpected
errors. Add a `FileHandler` that writes WARNING+ to `app.log` with timestamps. Run it with good and bad input and
read the log file to check it alone would let you find the problem.

## Summary

* Use `logging` instead of `print` for anything that runs unattended.
* Five levels - DEBUG, INFO, WARNING, ERROR, CRITICAL - and a threshold decides what is shown.
* Configure once at the entry point (`basicConfig` or handlers + formatters); modules use
  `getLogger(__name__)`.
* Pass arguments lazily (`"%s", value`), use `log.exception` inside `except`, never log secrets.
* Next: proving your code works automatically with **pytest**.
