---
id: java-strings
title: Working with Strings
module: java-strings
order: 1
difficulty: beginner
minutes: 35
language: java
prerequisites: [java-arrays]
objectives:
  - Read characters and pieces of text with length, charAt, substring and indexOf.
  - Transform text with toUpperCase, trim/strip, replace and split.
  - Compare Strings correctly with equals, equalsIgnoreCase and compareTo - never ==.
  - Format text with String.format and convert between Strings and numbers.
challenges: [java-strings-ch-palindrome, java-strings-ch-equals-bug, java-strings-ch-read-mystery-method]
quiz:
  - type: output
    question: What does this print?
    code: |
      String s = "Bangladesh";
      System.out.println(s.length() + " " + s.charAt(0) + " " + s.substring(6));
    answer: "10 B desh"
    explanation: length() is 10, charAt(0) is the first character B, and substring(6) starts at index 6 and goes to the end.
  - type: output
    question: What does this print?
    code: |
      String s = "hello world";
      System.out.println(s.substring(0, 5).toUpperCase());
    answer: "HELLO"
    explanation: substring(0, 5) takes indexes 0 to 4 - the end index is EXCLUDED. toUpperCase then converts it.
  - type: choice
    question: Why should you compare String contents with equals and not with ==?
    options:
      - "== is slower than equals"
      - "== checks whether two variables refer to the same object; equals checks whether the characters are the same"
      - "== only works with numbers bigger than 0"
      - "There is no difference in Java 21"
    answer: 1
    explanation: Two different String objects can hold the same text. == would say false; equals compares the actual characters.
  - type: output
    question: What does this print?
    code: |
      String csv = "rice,dal,egg";
      String[] items = csv.split(",");
      System.out.println(items.length + " " + items[1]);
    answer: "3 dal"
    explanation: split cuts the text at every comma and returns an array of 3 parts; items[1] is the second part.
  - type: output
    question: What does this print?
    code: |
      String s = "  Java  ";
      s.trim();
      System.out.println("[" + s + "]");
    answer: "[  Java  ]"
    explanation: Strings are immutable. trim() returns a NEW String, which was thrown away here. Write s = s.trim(); to keep the result.
  - type: output
    question: What does this print?
    code: |
      String s = "a-b-c";
      String t = s.replace("-", "");
      System.out.println(s.length() + " " + t.length() + " " + t.toUpperCase().indexOf("C"));
    answer: "5 3 2"
    explanation: replace returns a new String "abc" and leaves s untouched, so s still has 5 characters and t has 3. toUpperCase gives "ABC", in which "C" sits at index 2.
  - type: choice
    question: "A user typed ` 42 ` with spaces around it and `Integer.parseInt(text)` throws NumberFormatException. What is the best fix?"
    options:
      - "Compare the text with == before parsing"
      - "Call Integer.parseInt(text.strip()) so the surrounding spaces are removed first"
      - "Use text.length() instead, because it is always a number"
      - "Call text.strip(); on its own line and then parse text"
    answer: 1
    explanation: parseInt accepts only the characters of a number, so the spaces must go first. strip() returns the cleaned String and that result has to be passed on - calling text.strip(); alone changes nothing, because Strings are immutable.
exercise:
  prompt: >
    Turn a full name into initials. The input line is `rahim uddin ahmed`; print `R.U.A.` The starter only prints
    the first initial and in lower case.
  language: java
  input: "rahim uddin ahmed\n"
  starter: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String fullName = in.nextLine();
            String[] parts = fullName.trim().split(" ");
            String initials = parts[0].charAt(0) + ".";
            System.out.println(initials);
        }
    }
  expectedOutput: "R.U.A."
  hint: Loop over every part, take charAt(0) of each, add a dot, and convert to upper case (Character.toUpperCase or toUpperCase on the final String).
  solution: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String fullName = in.nextLine();
            String[] parts = fullName.trim().split("\\s+");
            String initials = "";
            for (String part : parts) {
                initials += Character.toUpperCase(part.charAt(0)) + ".";
            }
            System.out.println(initials);
        }
    }
---

## Why it matters

Almost every program handles text: names, email addresses, search queries, CSV lines, JSON, log messages,
passwords, URLs. Validating that an email contains `@`, turning `" Dhaka "` into `"dhaka"` before a database
lookup, splitting `"2026-11-19"` into year, month and day - that is daily work for a developer. `String` is the
most used class in Java, and the classic interview question "why does `==` not work for Strings?" checks whether
you really understand objects.

## The simple explanation

A `String` is an object holding a sequence of characters. Like arrays, each character has an index starting at 0.

| Method | Example (`s = "Java Rocks"`) | Result |
|---|---|---|
| `length()` | `s.length()` | `10` |
| `charAt(i)` | `s.charAt(5)` | `'R'` |
| `substring(b)` | `s.substring(5)` | `"Rocks"` |
| `substring(b, e)` | `s.substring(0, 4)` | `"Java"` (end index excluded) |
| `indexOf(x)` | `s.indexOf("Rock")` | `5` (or `-1` if absent) |
| `contains(x)` | `s.contains("va")` | `true` |
| `startsWith` / `endsWith` | `s.endsWith("ks")` | `true` |
| `toUpperCase()` / `toLowerCase()` | `s.toLowerCase()` | `"java rocks"` |
| `trim()` / `strip()` | `"  hi ".strip()` | `"hi"` |
| `replace(a, b)` | `s.replace("a", "@")` | `"J@v@ Rocks"` |
| `split(regex)` | `"a,b,c".split(",")` | `["a", "b", "c"]` |
| `isEmpty()` / `isBlank()` | `"  ".isBlank()` | `true` (Java 11+) |
| `repeat(n)` | `"ab".repeat(3)` | `"ababab"` (Java 11+) |

**Strings never change.** Every method above returns a *new* String; the original stays the same. That is why
you must write `name = name.trim();` - the next lesson explains this *immutability* in depth.

**Comparing Strings:**

* `a.equals(b)` - same characters? Use this for content.
* `a.equalsIgnoreCase(b)` - same characters ignoring case.
* `a.compareTo(b)` - alphabetical order: negative if `a` comes first, `0` if equal, positive if `a` comes later.
* `a == b` - *same object in memory?* Almost never what you mean.

**Converting:**

* Text to number: `Integer.parseInt("42")`, `Double.parseDouble("3.5")` (throws `NumberFormatException` for
  bad input such as `"4x"`).
* Number to text: `String.valueOf(42)` or `"" + 42`.
* Formatting: `String.format("%s scored %d (%.1f%%)", name, score, pct)` - `%%` prints a percent sign.

## Real-world analogy

A String is like a printed name badge. You can read any letter on it, measure it, compare it with another badge,
or photocopy part of it. But you cannot rub out letters on a printed badge - to "change" it you print a new one.
Two badges that both say "RINA" are equal in content (`equals`) but they are still two separate pieces of plastic
(`==` is false). Asking "are these the same badge?" when you meant "do these say the same name?" is the `==` bug.

## Visual explanation

```text
 String s = "Java Rocks";

 index:  0   1   2   3   4   5   6   7   8   9
        +---+---+---+---+---+---+---+---+---+---+
        | J | a | v | a |   | R | o | c | k | s |      s.length() = 10
        +---+---+---+---+---+---+---+---+---+---+
        |<-- substring(0, 4) ->|   |<-- substring(5) -->|
           "Java" (0..3)                 "Rocks"
```

## Code example

```java
public class Main {
    public static void main(String[] args) {
        String rawEmail = "  Rina.Akter@Example.COM ";
        String email = rawEmail.strip().toLowerCase();
        System.out.println("Clean email: " + email);

        int at = email.indexOf('@');
        String user = email.substring(0, at);
        String domain = email.substring(at + 1);
        System.out.println("User: " + user + ", domain: " + domain);
        System.out.println("Valid-looking: " + (at > 0 && domain.contains(".")));

        String date = "2026-11-19";
        String[] parts = date.split("-");
        int year = Integer.parseInt(parts[0]);
        int month = Integer.parseInt(parts[1]);
        System.out.println("Year " + year + ", month " + month + ", next year " + (year + 1));

        String answer = new String("yes");          // a separate object with the same text
        System.out.println("== says     " + (answer == "yes"));
        System.out.println("equals says " + answer.equals("yes"));
        System.out.println("YES ignoring case: " + "YES".equalsIgnoreCase(answer));

        System.out.println("apple vs banana: " + "apple".compareTo("banana"));

        String word = "level";
        int vowels = 0;
        for (int i = 0; i < word.length(); i++) {
            char c = word.charAt(i);
            if ("aeiou".indexOf(c) >= 0) {
                vowels++;
            }
        }
        System.out.println(String.format("'%s' has %d vowels and %d letters", word, vowels, word.length()));
    }
}
```

## Step-by-step walkthrough

1. `strip()` removes the surrounding spaces and `toLowerCase()` normalises case. Because each returns a new
   String, they can be **chained**. Result: `rina.akter@example.com`.
2. `indexOf('@')` finds the position of `@` (10). `substring(0, at)` takes everything before it, and
   `substring(at + 1)` everything after it.
3. The validity check is deliberately simple: `@` is not the first character and the domain contains a dot.
   (Real email validation is harder - use a library or a confirmation email.)
4. `split("-")` turns the date into `["2026", "11", "19"]`; `Integer.parseInt` converts text to `int`, so
   `year + 1` is arithmetic (`2027`), not concatenation.
5. `new String("yes")` forces a separate object. `==` compares references → `false`; `equals` compares
   characters → `true`. This is exactly why `==` bugs appear "randomly" in real code.
6. `compareTo` returns a negative number (`-1`) because "apple" comes before "banana" (`'a'` is 1 less than `'b'`).
7. The loop walks through each `char` with `charAt(i)`. `"aeiou".indexOf(c) >= 0` is a neat trick to test whether
   `c` is a vowel. "level" has 2 vowels and 5 letters.

## Another worked example

The first example cleaned one email address. Here a shop program receives a raw line from a file -
product, quantity and unit price separated by semicolons - and has to turn text into numbers, build a product
code, hide most of a phone number and pick the extension out of a file name. The String work is moved into small
methods, the way you would write it in a real project.

```java
public class Main {

    static String maskPhone(String phone) {
        String digits = phone.replace("-", "").replace(" ", "");
        int visible = 3;
        return "*".repeat(digits.length() - visible) + digits.substring(digits.length() - visible);
    }

    static boolean isAllDigits(String text) {
        if (text.isEmpty()) {
            return false;
        }
        for (int i = 0; i < text.length(); i++) {
            if (!Character.isDigit(text.charAt(i))) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        String line = " Basmati Rice ; 2 ; 185.50 ";
        String[] fields = line.split(";");
        String product = fields[0].strip();
        int quantity = Integer.parseInt(fields[1].strip());
        double unitPrice = Double.parseDouble(fields[2].strip());
        System.out.println(String.format("%s x%d = %.2f", product, quantity, quantity * unitPrice));

        String code = product.substring(0, 3).toUpperCase() + "-" + product.length();
        System.out.println("Code: " + code);

        System.out.println(maskPhone("017-1234 5678"));
        System.out.println(isAllDigits("01712345678") + " " + isAllDigits("0171-234") + " " + isAllDigits(""));

        String file = "report.final.pdf";
        System.out.println("Extension: " + file.substring(file.lastIndexOf('.') + 1));
    }
}
```

What is new here:

* **Split, then strip each piece, then parse.** `split(";")` leaves the spaces inside the pieces (`" 2 "`), and
  `Integer.parseInt` would throw on them, so every field is stripped first. `Double.parseDouble` handles the
  price. The first line printed is `Basmati Rice x2 = 371.00`.
* **Building a new String from parts.** The code is the first three letters in upper case, a dash and the length
  of the name: `Code: BAS-12`. The `int` from `length()` is turned into text automatically by `+`.
* **Counting from the end.** `digits.length() - visible` is the index where the last three digits start, so
  `maskPhone` works for a number of any length. Two chained `replace` calls first remove the dashes and spaces.
  Output: `********678`.
* **Checking characters with `Character.isDigit`.** `isAllDigits` returns `false` as soon as one character is not
  a digit. The empty String needs its own check - the loop would run zero times and wrongly answer `true`. Output:
  `true false false`.
* **`lastIndexOf`** searches from the right. `indexOf('.')` would find the first dot and give `final.pdf`;
  `lastIndexOf('.')` finds the last one: `Extension: pdf`.

## Common mistakes

* **Using `==` for content.** Use `equals`. Put the literal first (`"yes".equals(input)`) to be safe when `input`
  might be `null`.
* **Forgetting that Strings are immutable.** `s.toUpperCase();` alone does nothing useful; assign the result.
* **Off-by-one in `substring`.** The end index is excluded: `substring(2, 5)` returns 3 characters.
* **`StringIndexOutOfBoundsException`.** `charAt(s.length())` or `substring(0, 20)` on a shorter String crashes.
  Check lengths first, especially with user input - and remember `""` has length 0.
* **`split` with special characters.** `split(".")` and `split("|")` treat the argument as a *regular expression*.
  Escape them: `split("\\.")`, `split("\\|")`. Use `split("\\s+")` to split on any run of spaces.
* **Parsing without validation.** `Integer.parseInt(" 42")` with a space throws; `strip()` first.

## Try it yourself

Three short drills. Write each one in the Playground and compare with the expected result.

1. **Last character.** Store `"Bangladesh"` in a variable and print its last character with `charAt` and
   `length()` - do not type the number 9. *Expected:* `h`.
2. **Count a letter.** Loop over `"banana bread"` and count how many times the character `'a'` appears.
   *Expected:* `4`.
3. **Reverse the words.** Split `"java is fun"` on spaces, then build a new String with the words in reverse
   order, separated by single spaces and with no space at the end. *Expected:* `fun is java`.

If you see a `StringIndexOutOfBoundsException`, print the String's `length()` and the index you used next to each
other - the index is almost always exactly one too big.

## Mini assignment

Write a "username generator": read a full name and a birth year from two input lines, then build a username from
the first name in lower case, the first letter of the last name in upper case and the last two digits of the year
(`Rina Akter`, `2003` → `rinaA03`). Then validate a password String: at least 8 characters, contains a digit,
contains an upper-case letter and does not contain the first name (ignoring case). Print which rules fail.

## Summary

* Strings are zero-indexed sequences of characters with many helpers: `length`, `charAt`, `substring`,
  `indexOf`, `contains`, `split`, `strip`, `replace`, `toUpperCase`...
* Every String method returns a new String - assign the result.
* Compare content with `equals` / `equalsIgnoreCase`, order with `compareTo`; avoid `==`.
* Convert with `Integer.parseInt` / `Double.parseDouble` and format with `String.format`.
* Next: why Strings are immutable, the String pool, and building text efficiently with `StringBuilder`.
