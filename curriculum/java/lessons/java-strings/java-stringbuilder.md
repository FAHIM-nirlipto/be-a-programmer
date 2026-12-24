---
id: java-stringbuilder
title: Immutability, the String Pool and StringBuilder
module: java-strings
order: 2
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-strings]
objectives:
  - Explain what immutability means for String and why Java designed it that way.
  - Describe the String pool and why literals are sometimes == equal.
  - Build text efficiently with StringBuilder, and join values with String.join.
  - Write multi-line text with text blocks (Java 15+).
challenges: [java-strings-ch-stringbuilder-refactor]
quiz:
  - type: output
    question: What does this print?
    code: |
      StringBuilder sb = new StringBuilder("cat");
      sb.append("s").insert(0, "two ");
      System.out.println(sb);
    answer: "two cats"
    explanation: StringBuilder is mutable - append adds "s" to the same object, then insert puts "two " at index 0.
  - type: output
    question: What does this print?
    code: |
      String a = "java";
      String b = "java";
      String c = new String("java");
      System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));
    answer: "true false true"
    explanation: Identical literals share one pooled object, so a == b. new String creates a separate object, so a == c is false, but the contents are equal.
  - type: choice
    question: Why is building a long String with += inside a loop slow?
    options:
      - "+= is not allowed in loops"
      - "Each += creates a brand-new String and copies all the old characters into it"
      - "Strings can hold only 255 characters"
      - "It is not slow; the JVM removes the loop"
    answer: 1
    explanation: Because String is immutable, every += makes a new object and copies everything so far. With n steps that is roughly n squared character copies. StringBuilder appends into one growing buffer.
  - type: output
    question: What does this print?
    code: |
      System.out.println(String.join(" | ", "red", "green", "blue"));
    answer: "red | green | blue"
    explanation: String.join puts the separator between the elements, not after the last one.
  - type: output
    question: What does this print?
    code: |
      StringBuilder sb = new StringBuilder("abcdef");
      sb.delete(1, 4).reverse();
      System.out.println(sb + " " + sb.length());
    answer: "fea 3"
    explanation: delete(1, 4) removes indexes 1 to 3 (bcd) and leaves "aef"; reverse turns it into "fea".
  - type: choice
    question: Two StringBuilder objects both contain "hi". What is the reliable way to check that their text is the same?
    options:
      - "a == b"
      - "a.toString().equals(b.toString())"
      - "a.equals(b)"
      - "a.length() == b.length()"
    answer: 1
    explanation: StringBuilder does not override equals, so a.equals(b) compares objects, just like ==. Compare the Strings instead.
exercise:
  prompt: >
    Print the numbers 1 to 5 separated by commas - `1,2,3,4,5` - using a StringBuilder. The starter adds a comma
    after every number, including the last one.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            StringBuilder sb = new StringBuilder();
            for (int i = 1; i <= 5; i++) {
                sb.append(i).append(",");
            }
            System.out.println(sb);
        }
    }
  expectedOutput: "1,2,3,4,5"
  hint: Only add a comma BEFORE a number when the builder is not empty (sb.length() > 0), or remove the last character after the loop with sb.setLength(sb.length() - 1).
  solution: |
    public class Main {
        public static void main(String[] args) {
            StringBuilder sb = new StringBuilder();
            for (int i = 1; i <= 5; i++) {
                if (sb.length() > 0) {
                    sb.append(",");
                }
                sb.append(i);
            }
            System.out.println(sb);
        }
    }
---

## Why it matters

In the previous lesson you saw that `s.trim();` alone does nothing. That surprises everyone once, and the reason -
**immutability** - explains several other things: why `==` sometimes *seems* to work for Strings, why building a
report with `+=` in a loop can make a program crawl, and why Strings are safe to share between threads and use as
`HashMap` keys. Generating CSV files, SQL statements, HTML emails and log lines are everyday tasks, and doing them
with `StringBuilder` is what separates working code from fast code.

## The simple explanation

**Immutable** means "cannot be changed after it is created". A `String` object's characters are fixed forever.
Methods like `toUpperCase()` or `replace()` build and return a **new** String. When you write `s = s + "!";`, the
old String is not modified: a new one is created and the variable `s` is pointed at it. The old object is
eventually garbage-collected if nothing else uses it.

Why did Java's designers choose this?

* **Safety** - a String passed to a method cannot be changed behind your back (think file paths, user names,
  passwords checked by a security layer).
* **Sharing** - since nobody can change it, many variables can safely share one String object.
* **Hashing** - a String's hash code never changes, so it works reliably as a key in a `HashMap`.

**The String pool.** String *literals* written in your code (`"java"`) are stored in a special area called the
**String pool**. If the same literal appears twice, both variables get the *same* pooled object, so `a == b`
happens to be `true`. Strings created at runtime - with `new String(...)`, by reading input, or by concatenating
variables - are usually separate objects, so `==` is `false`. That is why `==` "works in my test but not in
production". The rule stays simple: **always use `equals`**.

**StringBuilder** is the mutable cousin of String. It keeps an internal, growable buffer of characters:

| Method | Effect |
|---|---|
| `append(x)` | add text/number/char at the end (returns the same builder, so calls can chain) |
| `insert(i, x)` | insert at index `i` |
| `deleteCharAt(i)` / `delete(b, e)` | remove characters |
| `reverse()` | reverse the content in place |
| `setLength(n)` | cut to `n` characters (`setLength(0)` clears it) |
| `length()` / `toString()` | current size / an immutable String copy |

Use `StringBuilder` when you build text in a loop. For a handful of `+` in one expression, plain concatenation is
fine - the compiler already optimises it.

**Joining values.** `String.join(", ", "a", "b", "c")` or `String.join(", ", list)` puts a separator *between*
elements, avoiding the "trailing comma" problem.

**Text blocks (Java 15+).** For multi-line text such as JSON, SQL or HTML, use three double quotes:

```java norun
String json = """
    {
      "name": "Rina",
      "track": "java"
    }
    """;
```

The common leading indentation is removed automatically, and you do not need `\n` or escaped quotes.

## Real-world analogy

A `String` is a printed and laminated certificate - nobody can alter it, which is exactly why everybody trusts it
and you can hand out copies of the *same* certificate freely. The String pool is the office's shared folder of
standard templates: everyone who asks for the "Welcome" letter gets the very same sheet. A `StringBuilder` is a
whiteboard: you keep writing, erasing and inserting on the same board, and when it looks right you take a photo
(`toString()`) - that photo is a laminated certificate again.

## Visual explanation

```text
 String s = "Hi";   s = s + "!";             StringBuilder sb = new StringBuilder("Hi");
                                              sb.append("!");
 before:  s ---> [ "Hi" ]                     sb ---> [ H i _ _ _ _ _ _ ]  (buffer with spare room)
 after:   s ---> [ "Hi!" ]  (NEW object)      sb ---> [ H i ! _ _ _ _ _ ]  (SAME object, changed)
              [ "Hi" ]  (old, unchanged, garbage later)

 String pool:  "java" <--- a
                     <--- b        a == b   (same pooled literal)
 heap:         "java" <--- c       a != c   (new String("java"))
```

## Code example

```java
public class Main {
    public static void main(String[] args) {
        // 1. Immutability
        String city = "dhaka";
        city.toUpperCase();                     // result thrown away
        System.out.println(city);               // still lower case
        city = city.toUpperCase();              // keep the new String
        System.out.println(city);

        // 2. String pool
        String a = "java";
        String b = "java";
        String c = new String("java");
        System.out.println("a == b: " + (a == b) + ", a == c: " + (a == c) + ", equals: " + a.equals(c));

        // 3. Building a receipt with StringBuilder
        String[] items = {"Rice", "Lentils", "Oil"};
        int[] prices = {420, 160, 310};
        StringBuilder receipt = new StringBuilder();
        int total = 0;
        for (int i = 0; i < items.length; i++) {
            receipt.append(i + 1).append(". ").append(items[i])
                   .append(" - ").append(prices[i]).append(" tk\n");
            total += prices[i];
        }
        receipt.append("TOTAL: ").append(total).append(" tk");
        System.out.println(receipt);

        // 4. Reverse and edit in place
        StringBuilder word = new StringBuilder("stressed");
        System.out.println(word.reverse());

        // 5. Joining and text blocks
        System.out.println(String.join(", ", items));
        String sql = """
            SELECT name, price
            FROM product
            WHERE price > 200
            """;
        System.out.print(sql);
    }
}
```

## Step-by-step walkthrough

1. `city.toUpperCase();` creates `"DHAKA"` but nobody keeps it, so `city` still prints `dhaka`. Assigning the
   result fixes it.
2. `a` and `b` are the same literal, so they share one pooled object (`a == b` is `true`). `c` is a new object, so
   `a == c` is `false`, while `equals` is `true`.
3. One `StringBuilder` collects the whole receipt. `append` returns the builder itself, which allows the chained
   calls. Printing a builder calls its `toString()` for you.
4. `reverse()` changes the builder in place: `stressed` becomes `desserts`.
5. `String.join` inserts `", "` only between items: `Rice, Lentils, Oil`.
6. The text block keeps line breaks and removes the indentation shared by all its lines. It ends with a newline,
   so we use `print` instead of `println`.

## Another worked example

The first example built a receipt. This one **compresses** repeated letters (`aaaabbb` becomes `a4b3`), a common
interview exercise, and reuses one builder to check for palindromes.

```java
public class Main {

    static String compress(String text) {
        StringBuilder out = new StringBuilder();
        int count = 1;
        for (int i = 0; i < text.length(); i++) {
            boolean lastOfRun = i == text.length() - 1 || text.charAt(i) != text.charAt(i + 1);
            if (lastOfRun) {
                out.append(text.charAt(i)).append(count);
                count = 1;
            } else {
                count++;
            }
        }
        return out.toString();
    }

    public static void main(String[] args) {
        System.out.println(compress("aaaabccddd"));
        System.out.println("[" + compress("") + "]");

        StringBuilder sb = new StringBuilder();
        String[] words = {"madam", "java"};
        for (String word : words) {
            sb.setLength(0);                          // empty the builder and reuse it
            sb.append(word).reverse();
            System.out.println(word + " palindrome? " + word.equals(sb.toString()));
        }
    }
}
```

What is new here:

* **Looking one character ahead.** A run ends at the last index or where the next character differs. The `||`
  short-circuit stops `charAt(i + 1)` from going past the end.
* **The empty case** works without extra code: the loop runs zero times, so the second line is `[]`.
* **`setLength(0)`** clears a builder so you do not create a new one for every word.
* **Output:** `a4b1c2d3`, `[]`, `madam palindrome? true` and `java palindrome? false`.

## Common mistakes

* **Calling a String method without using the result.** `s.replace("a", "b");` - assign it.
* **Relying on `==` because "it worked in my test".** It worked only because both values were pooled literals.
* **Using `+=` in large loops.** For 100,000 iterations that is billions of character copies. Use `StringBuilder`.
* **Comparing a StringBuilder with `equals`.** `StringBuilder` does not override `equals`; compare
  `sb.toString().equals(...)` or use `sb.compareTo(other)` (Java 11+).
* **Off-by-one trailing separators.** Use `String.join`, or append the separator only when the builder is not
  empty.
* **Wrong indentation in text blocks.** The closing `"""` position affects how much indentation is removed. Keep it
  aligned with the content.

## Try it yourself

Three short drills. Write each one in the Playground and compare with the expected result.

1. **Initials.** From the array `{"Abul", "Kalam", "Azad"}`, build the initials with a `StringBuilder`.
   *Expected:* `AKA`.
2. **Separator.** Join `{"a", "b", "c"}` with ` -> ` using one method call. *Expected:* `a -> b -> c`.
3. **Dashes.** Insert a `-` after every three digits of `"123456789"`, with no dash at the end. *Expected:*
   `123-456-789`.

Print the builder inside the loop while you debug - you will see it grow step by step.

## Mini assignment

1. Write a method `static String stars(int n)` that returns a line of `n` stars using a `StringBuilder` (then
   compare with `"*".repeat(n)`).
2. Build a small HTML table for three students and their marks with a `StringBuilder`, one `<tr>` per student, and
   print it.
3. Measure the difference yourself: build a String of 50,000 `"x"` characters once with `+=` and once with
   `StringBuilder`, and print `System.currentTimeMillis()` differences for both. (Run it on your own machine, not in
   a quick online runner.)

## Summary

* Strings are immutable: methods return new Strings, so assign the result.
* Identical literals share one object in the String pool - but always compare with `equals`.
* `StringBuilder` is mutable and efficient for building text step by step (`append`, `insert`, `reverse`,
  `setLength`).
* `String.join` adds separators between elements; text blocks (`"""`, Java 15+) handle multi-line text.
* Next: you leave the "Java core" stage and start object-oriented programming with classes and objects.
