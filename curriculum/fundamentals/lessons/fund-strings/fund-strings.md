---
id: fund-strings
title: Working with Strings
module: fund-strings
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-arrays-lists]
objectives:
  - Index, slice and loop over the characters of a string.
  - Clean and transform text with strip, lower, upper, replace, split and join.
  - Explain why strings are immutable and what that means for your code.
  - Search inside text with in, find, startswith and count.
challenges: [fund-strings-ch-palindrome, fund-strings-ch-read-code]
quiz:
  - type: output
    question: What does this print?
    code: |
      word = "python"
      print(word[0], word[-1], word[1:4])
    answer: "p n yth"
    explanation: Strings index like lists - first character at 0, last at -1, and slices exclude the stop index.
  - type: output
    question: What does this print?
    code: |
      email = "  Rina@Example.COM "
      print(email.strip().lower())
    answer: "rina@example.com"
    explanation: strip removes surrounding spaces and lower converts every letter to lowercase.
  - type: choice
    question: What happens when you run `name = "sam"` and then `name[0] = "S"`?
    options:
      - "name becomes Sam"
      - "TypeError - strings cannot be changed in place"
      - "name becomes S"
      - "Nothing happens"
    answer: 1
    explanation: Strings are immutable. Create a new string instead, e.g. name = "S" + name[1:] or name.capitalize().
  - type: output
    question: What does this print?
    code: |
      parts = "2024-11-19".split("-")
      print("/".join(parts))
    answer: "2024/11/19"
    explanation: split breaks the text at each dash into a list, join glues the pieces back with slashes.
  - type: output
    question: What does this print?
    code: |
      print("banana".count("a"), "banana".find("n"), "banana".find("z"))
    answer: "3 2 -1"
    explanation: There are three a's, the first n is at index 2, and find returns -1 when the text is not found.
exercise:
  prompt: >
    Users type their full name with random spaces and capitals. Read one line and print the name with surrounding
    spaces removed, exactly one space between words and each word capitalised. For the input below the output
    must be `Sadia Rahman Khan`.
  language: python
  input: "   sADIA    rahman khan  \n"
  starter: |
    raw = input()
    print(raw.upper())
  expectedOutput: "Sadia Rahman Khan"
  hint: split() with no argument splits on any run of spaces and drops empty pieces. Then capitalize each word and join with a single space.
  solution: |
    raw = input()
    words = [w.capitalize() for w in raw.split()]
    print(" ".join(words))
---

## Why it matters

Most data that reaches a program is text: names typed into forms, email addresses, search queries, CSV files,
JSON responses, log lines, chat messages. Before you can store or compare that data you usually have to **clean**
it (trim spaces, fix capitals), **split** it into parts, or **search** inside it. Developers handle strings every
single day, and many production bugs - a user who cannot log in because of a trailing space, a search that misses
"Dhaka" because the user typed "dhaka" - are string-handling bugs.

## The simple explanation

A **string** (`str`) is a sequence of characters. You can write it with single, double or triple quotes:

```python
city = "Chattogram"
quote = 'She said "hello"'
poem = """Line one
Line two"""
print(city, len(city))
print(quote)
print(poem)
```

Because a string is a sequence, many list ideas carry over: `len(s)`, indexes `s[0]` and `s[-1]`, slices
`s[2:5]`, `for ch in s:` and `"x" in s`.

The big difference: strings are **immutable** - they can never be changed in place. Every string method returns
a **new** string and leaves the original alone. So `name.upper()` does nothing useful on its own line; you must
store the result: `name = name.upper()`.

The methods you will reach for most:

| Method | Example | Result |
|---|---|---|
| `strip()` | `"  hi  ".strip()` | `"hi"` |
| `lower()` / `upper()` | `"Hi".lower()` | `"hi"` |
| `capitalize()` / `title()` | `"dhaka city".title()` | `"Dhaka City"` |
| `replace(a, b)` | `"a-b-c".replace("-", "")` | `"abc"` |
| `split(sep)` | `"a,b,c".split(",")` | `["a", "b", "c"]` |
| `sep.join(list)` | `"-".join(["a", "b"])` | `"a-b"` |
| `startswith` / `endswith` | `"file.py".endswith(".py")` | `True` |
| `find(x)` / `count(x)` | `"hello".find("l")` | `2` |
| `isdigit()` / `isalpha()` | `"123".isdigit()` | `True` |

## Real-world analogy

A string is like a sentence printed on a strip of paper. You can read any letter by its position, cut out a piece
with scissors (a slice), or count how many times a word appears. But you cannot rub out one printed letter and
write a new one - instead you print a **new** strip with the change. That is why every "edit" of a string in
Python produces a new string.

## Visual explanation

```text
  s = "CODING"

   index:    0    1    2    3    4    5
           +----+----+----+----+----+----+
           | C  | O  | D  | I  | N  | G  |
           +----+----+----+----+----+----+
   negative: -6   -5   -4   -3   -2   -1

  s[1:4]   -> "ODI"          s[::-1] -> "GNIDOC"  (step -1 walks backwards)

  "a, b,c".split(",")  ->  ["a", " b", "c"]   -> strip each -> ["a", "b", "c"]
  " | ".join(["a","b","c"])  ->  "a | b | c"
```

## Code example

```python
raw_email = "  Tanvir.Ahmed@Example.COM  "
email = raw_email.strip().lower()
print(email)

user, domain = email.split("@")
print("user:", user, "domain:", domain)
print("valid looking:", "@" in email and domain.endswith(".com"))

csv_line = "Karim,29,Sylhet"
name, age, town = csv_line.split(",")
print(f"{name} ({int(age) + 1} next year) lives in {town}")

sentence = "the quick brown fox jumps over the lazy dog"
words = sentence.split()
print(len(words), "words;", sentence.count("the"), "times 'the'")
print(" ".join(w.capitalize() for w in words))

vowels = 0
for ch in sentence:
    if ch in "aeiou":
        vowels += 1
print("vowels:", vowels)

word = "Level"
print(word.lower() == word.lower()[::-1])     # palindrome check

parts = []
for i in range(1, 4):
    parts.append(str(i))
print("-".join(parts))                          # build text with a list + join
```

## Step-by-step walkthrough

1. `strip().lower()` chains two methods: each returns a new string that the next method works on. This is the
   standard way to **normalise** input before storing or comparing it.
2. `email.split("@")` returns a list of two parts, unpacked into `user` and `domain`. (If the text had no `@`
   or two, unpacking would raise `ValueError` - real validation would check `email.count("@") == 1` first.)
3. Splitting a CSV line on commas gives strings; `int(age)` converts the age before doing maths.
4. `sentence.split()` with no argument splits on any whitespace. `count("the")` counts occurrences of a substring.
5. The join line capitalises every word using a generator expression inside `join`.
6. Looping over a string gives one character at a time; `ch in "aeiou"` checks membership in a string.
7. `[::-1]` is a slice with step -1, which reverses the string. Comparing a lowercased word with its reverse is a
   one-line palindrome test.
8. Building text with `+=` in a loop creates a new string every round; collecting pieces in a list and calling
   `join` once is the idiomatic (and faster) approach.

Java strings are immutable too, with very similar methods:

```java norun
String email = "  Tanvir.Ahmed@Example.COM  ".trim().toLowerCase();
String[] parts = email.split("@");
boolean sameText = parts[1].equals("example.com");   // use equals(), never == for text
String joined = String.join("-", "1", "2", "3");
char first = email.charAt(0);                         // no s[0] syntax in Java
```

## Common mistakes

* **Forgetting to store the result.** `name.strip()` alone changes nothing. Write `name = name.strip()`.
* **Trying to change a character.** `s[0] = "X"` raises `TypeError: 'str' object does not support item
  assignment`. Build a new string: `"X" + s[1:]`.
* **Comparing without normalising.** `"Dhaka" == "dhaka "` is `False`. Strip and lowercase both sides first.
* **`split(" ")` vs `split()`.** `"a  b".split(" ")` gives `["a", "", "b"]` because of the double space;
  `split()` gives `["a", "b"]`.
* **Joining non-strings.** `",".join([1, 2])` raises `TypeError`; convert first: `",".join(str(n) for n in nums)`.
* **Using `index()` when the text may be missing.** `"abc".index("z")` raises `ValueError`; `find` returns `-1`.

## Mini assignment

Write a "username generator". Read a full name such as `"  mohammad   arif hossain "` (store it in a variable
for now). Produce:

1. the cleaned name in title case - `Mohammad Arif Hossain`,
2. initials - `MAH`,
3. a username made of the first letter of each given name plus the full last name, lowercase - `mahossain`,
4. the number of vowels in the name.

Then test your code with a single-word name and with extra spaces between words, and fix whatever breaks.

## Summary

* Strings are immutable sequences of characters: index, slice and loop over them like lists.
* Methods such as `strip`, `lower`, `replace`, `split` and `join` return **new** strings - store the result.
* `in`, `find`, `count`, `startswith` and `endswith` search inside text.
* Normalise text (strip + lowercase) before comparing; build long text with a list and `join`.
* Next you will organise data by key with **dictionaries and sets**.
