---
id: py-regex
title: "Regular Expressions: Finding Patterns in Text"
module: py-regex
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [py-json-csv]
objectives:
  - Read and write patterns with character classes, quantifiers, anchors and groups.
  - Choose correctly between re.search, re.fullmatch, re.finditer and re.sub.
  - Extract named parts from log lines and messages, and clean text with a replacement.
  - Recognise the usual traps - greedy matching, missing raw strings and patterns that become very slow.
challenges: [py-regex-ch-payment-sms, py-regex-ch-phone-check]
quiz:
  - type: output
    question: What does this print?
    code: |
      import re
      print(re.findall(r"\d+", "Rice 5 kg, 480 taka"))
    answer: "['5', '480']"
    explanation: "`\\d+` means one or more digits in a row, so each whole number is one match. findall returns strings, not integers."
  - type: choice
    question: A form field must contain exactly four digits and nothing else. Which check is correct?
    options:
      - "re.search(r\"\\d{4}\", text)"
      - "re.match(r\"\\d{4}\", text)"
      - "re.fullmatch(r\"\\d{4}\", text)"
      - "re.findall(r\"\\d{4}\", text)"
    answer: 2
    explanation: fullmatch requires the whole string to fit the pattern. search accepts four digits anywhere, and match only checks the beginning, so both would accept "1234abc".
  - type: output
    question: What does this print?
    code: |
      import re
      text = "<b>Tea</b> and <b>Milk</b>"
      print(re.findall(r"<b>(.*?)</b>", text))
      print(len(re.findall(r"<b>(.*)</b>", text)))
    answer: |
      ['Tea', 'Milk']
      1
    explanation: "`.*?` is lazy and stops at the first `</b>`, so there are two matches. `.*` is greedy and runs on to the last `</b>`, so everything becomes one match."
  - type: choice
    question: "Why do we write patterns as raw strings, such as `r\"\\bcat\\b\"`?"
    options:
      - "Raw strings are faster to search"
      - "In a normal string `\\b` is a backspace character, so the regex engine would never see a word boundary"
      - "The re module refuses ordinary strings"
      - "The r tells Python that the string contains a regular expression"
    answer: 1
    explanation: The r prefix only switches off Python's own backslash escapes. The re module accepts any string, but without r some patterns silently mean something else.
  - type: output
    question: What does this print?
    code: |
      import re
      print(re.sub(r"(\d{2})/(\d{2})/(\d{4})", r"\3-\2-\1", "Due 05/11/2026"))
    answer: "Due 2026-11-05"
    explanation: "The three groups hold day, month and year. In the replacement, `\\3-\\2-\\1` puts them back in the opposite order."
  - type: choice
    question: "`m = re.search(r\"ID: (\\d+)\", line)` and then `m.group(1)` crashes with AttributeError on some lines. Why?"
    options:
      - "Those lines have no match, so search returned None"
      - "group(1) should be group(0)"
      - "The number is too long for a group"
      - "search can only be called once per line"
    answer: 0
    explanation: search returns a match object or None. Always test the result before you ask it for a group.
  - type: choice
    question: You need to know whether a file name ends with .csv. What is the best tool?
    options:
      - "re.search(r\".csv\", name)"
      - "re.fullmatch(r\".*csv\", name)"
      - "name.endswith(\".csv\")"
      - "re.findall(r\"\\.csv\", name)"
    answer: 2
    explanation: A plain string method says exactly what you mean. The first two patterns are also wrong - an unescaped dot matches any character, so "mycsv" would pass.
exercise:
  prompt: >
    The program should print every order code in the message, one per line. A code is `ORD-` followed by exactly
    four digits, and it must stand alone as a word. The current pattern also reports a part of the longer code
    `ORD-20519`. Fix the pattern so that only `ORD-1042` and `ORD-2051` are printed.
  language: python
  starter: |
    import re

    message = "Please ship ORD-1042 and ORD-2051 today. ORD-20519 is from the old system."
    for code in re.findall(r"ORD-\d{4}", message):
        print(code)
  expectedOutput: |
    ORD-1042
    ORD-2051
  hint: "`\\b` matches the edge between a word character and something else. Where must such an edge be?"
  solution: |
    import re

    message = "Please ship ORD-1042 and ORD-2051 today. ORD-20519 is from the old system."
    for code in re.findall(r"\bORD-\d{4}\b", message):
        print(code)
---

## Why it matters

Every office has text that a computer should understand but nobody has structured: payment messages, log files, a
column of phone numbers typed in ten different styles. With only `split` and `find` you end up writing a small
program for every variation. A **regular expression** (regex) describes the *shape* of the text in one line, and
Python finds everything with that shape. The same notation works in editors, `grep`, Java, JavaScript and many
databases, so you learn it once and use it for years.

It is also a tool that people overuse. This lesson shows how to write patterns, and also when not to.

## The simple explanation

A pattern is a string in which most characters mean themselves and a few have a special meaning.

| Write | Means | Example |
|---|---|---|
| `.` | any one character except a newline | `c.t` finds `cat`, `cut` |
| `\d` `\w` `\s` | a digit, a word character (letter, digit, `_`), white space | `\d\d` finds `42` |
| `[abc]` `[^abc]` | one of these, none of these | `[A-Z]` is one capital letter |
| `+` `*` `?` | one or more, zero or more, zero or one | `colou?r` |
| `{4}` `{2,5}` | exactly 4, between 2 and 5 | `\d{4}` |
| `^` `$` `\b` | start of text, end of text, word boundary | `\bcat\b` skips `catalogue` |
| `(...)` | a **group**: remember this part | `(\d+) taka` |
| `(?P<name>...)` | a group with a name | `(?P<day>\d+)` |
| `a\|b` | either `a` or `b` | `cash\|card` |

To search for a special character itself, put a backslash before it: `\.` is a real dot. Always write patterns as raw
strings, `r"..."`, so that Python passes the backslashes on unchanged.

Then choose the function that asks your question:

* `re.search(p, text)` - is it **anywhere**? Returns the first match, or `None`.
* `re.fullmatch(p, text)` - is the **whole** text like this? Use it for validation.
* `re.findall(p, text)` and `re.finditer(p, text)` - **all** matches, as strings or as match objects.
* `re.sub(p, new, text)` - **replace** all matches.

There is also `re.match`, which checks only the beginning of the text. It is easy to mistake for a full check, so
prefer `fullmatch` or `search`.

## Real-world analogy

Ask a postman to bring "every envelope with a red stamp in the corner and a four-digit code under it". You did not
name one envelope; you described what the right ones look like, and he can check a sack of ten thousand. A regex is
that description. Groups are the instruction "and write down the code for me". If the description is vague, he
brings the wrong envelopes with complete confidence, and that is also how a bad regex behaves.

## Visual explanation

```text
 pattern:  (?P<level>[A-Z]+) \s+ user= (?P<user>\w+)
 text:     2026-11-05 09:14  ERROR  user=rina  payment failed
                             |___|       |__|
                             level       user

 search:     finds the shape anywhere in the text        -> match
 fullmatch:  the text has more before and after it       -> None

 greedy  ".*"   on  "Tea" and "Milk"    ->  one match:   "Tea" and "Milk"
 lazy    ".*?"  on  "Tea" and "Milk"    ->  two matches: "Tea"   "Milk"
```

## Code example

We read the log of a small shop, count the levels, and pick out who had a problem.

```python
import re

log = """2026-11-05 09:14 INFO  user=rina   login ok
2026-11-05 09:15 ERROR user=tamim  payment failed amount=1250
2026-11-05 09:17 INFO  user=sadia  login ok
--- service restarted ---
2026-11-05 09:21 ERROR user=rina   payment failed amount=300"""

LINE = re.compile(
    r"(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}) "
    r"(?P<level>[A-Z]+)\s+user=(?P<user>\w+)\s+(?P<text>.+)"
)

levels = {}
for number, line in enumerate(log.splitlines(), start=1):
    m = LINE.fullmatch(line)
    if m is None:
        print(f"line {number} skipped: {line}")
        continue
    levels[m["level"]] = levels.get(m["level"], 0) + 1
    if m["level"] == "ERROR":
        amount = re.search(r"amount=(\d+)", m["text"])
        print(m["time"], m["user"], int(amount.group(1)) if amount else "-")

print(levels)
print(re.sub(r"user=\w+", "user=***", log.splitlines()[0]))
```

## Step-by-step walkthrough

1. `re.compile` turns the pattern into an object with the same methods. It gives a long pattern a good name, and the
   pattern is written once, outside the loop.
2. Two raw strings next to each other are joined by Python. That is a simple way to break a long pattern over lines.
3. `\d{4}-\d{2}-\d{2}` fixes the shape of the date. It does **not** check that the date exists: `2026-99-99` fits too.
4. `\s+` accepts one or more spaces, so `INFO  user` with two spaces and `ERROR user` with one both work.
5. `LINE.fullmatch(line)` returns `None` for the restart message. We test for that first and print
   `line 4 skipped: --- service restarted ---` instead of crashing.
6. `m["level"]` reads a named group. `m.group("level")` does the same, and `m.group(0)` is the whole match.
7. The second, smaller search looks only inside `m["text"]`. Groups are always strings, so we convert the amount with
   `int`. The two error lines print as `09:15 tamim 1250` and `09:21 rina 300`.
8. `levels` ends as `{'INFO': 2, 'ERROR': 2}`. In the last line, `re.sub` hides the user name, which is useful before
   you share a log with somebody.

## Another worked example

The first example read tidy lines. Here people typed phone numbers in their own way, some even with Bangla digits,
and we want one standard form. The work is split into two easy steps: clean first, then check.

```python
import re

MOBILE = re.compile(r"(?:\+?88)?(01[3-9][0-9]{8})")

def standard_phone(raw):
    cleaned = re.sub(r"[\s().-]", "", raw)
    m = MOBILE.fullmatch(cleaned)
    return "+88" + m.group(1) if m else None

for raw in ["01712-345678", "+880 1812 345 678", "(01912) 345678", "0171234567", "০১৭১২৩৪৫৬৭৮"]:
    print(f"{raw!r} -> {standard_phone(raw)}")

print(bool(re.fullmatch(r"\d+", "০১৭")), bool(re.fullmatch(r"[0-9]+", "০১৭")))

def add_vat(m):
    return f"{int(m.group(1)) * 115 // 100} taka"

print(re.sub(r"(\d+) taka", add_vat, "Tea 100 taka, lunch 240 taka"))
```

What is new here:

* `(?:...)` is a **non-capturing group**. It lets `?` apply to the whole country code without creating a group number,
  so `group(1)` is still the local number.
* Inside `[...]` a dot or bracket is an ordinary character, and a `-` at the end is an ordinary hyphen.
* The first three inputs become `+8801712345678`, `+8801812345678` and `+8801912345678`. The fourth is one digit too
  short, so it returns `None`.
* The last number also returns `None`. In Python, `\d` matches digits of **every** script, and `[0-9]` matches only
  the ten ASCII digits: the check line prints `True False`. Decide which one you want.
* The replacement in `re.sub` may be a function. It receives each match and returns the new text, so the last line
  prints `Tea 115 taka, lunch 276 taka`.

## Common mistakes

* **Validating with `search` or `match`.** `re.search(r"\d{4}", "12345abc")` succeeds. Use `fullmatch` to validate.
* **Forgetting that no match is `None`.** `re.search(...).group()` raises
  `AttributeError: 'NoneType' object has no attribute 'group'` on the first odd line. Test the result first.
* **Leaving out the `r`.** `"\bcat\b"` contains two backspace characters and finds nothing, without any error.
* **Greedy `.*`.** It takes as much as it can. Use `.*?`, or better, say what may not appear: `"[^"]*"`.
* **An unescaped dot.** `3.50` as a pattern also finds `3x50`. Write `3\.50`, or use `re.escape(text)` when the text
  comes from a user.
* **Repeats inside repeats.** A pattern like `(a+)+b` can need an enormous number of attempts on a text such as
  `aaaa...c`. A program that checks user input this way can hang. Keep patterns simple and limit the input length.
* **Using regex for formats that have a parser.** For JSON, CSV, HTML and dates, use the module made for them.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Hashtags.** Print all words that follow a `#` in `"Eid sale #offer in #Dhaka until Friday"`, without the `#`.
   *Expected:* `['offer', 'Dhaka']`.
2. **Tidy the spaces.** Replace every run of white space in `"Rina   Akter \t Dhaka"` with a single space.
   *Expected:* `Rina Akter Dhaka`.
3. **Password rule.** Write a pattern for `fullmatch` that accepts 8 to 12 characters, only small letters and digits.
   Test `rina2026`, `Rina2026` and `rina26`. *Expected:* `True False False`.

If a pattern does not match, make it shorter until it does, then add the pieces back one at a time.

## Mini assignment

Put ten lines of a chat export into a string, in the form `05/11/2026, 21:14 - Rina: message text`. Write a pattern
with named groups for the date, time, sender and text. Count the messages of each person, list all links
(`https://` up to the next space), and report every line that does not fit. Then replace all phone numbers in the
texts with `[phone]`. Finally add a message that continues on a second line and see what your program does with it.

## Summary

* A regex describes the shape of text: classes such as `\d`, quantifiers such as `{4}`, anchors and groups.
* `search` looks anywhere, `fullmatch` checks everything, `finditer` gives all matches, `sub` replaces.
* Use raw strings, and test for `None` before you read a group.
* Greedy quantifiers take too much; lazy ones or `[^"]` keep a match short.
* A pattern checks the shape, not the meaning. `2026-99-99` looks like a date but is not one.
* Next: **dates, times and time zones**, where real parsing takes over.
