---
id: java-hello-world
title: Hello World, Line by Line
module: java-hello-world
order: 1
difficulty: beginner
minutes: 25
language: java
prerequisites: [java-setup]
objectives:
  - Explain every word of a Hello World program - class, main, static, void, String[] args.
  - Print text with println, print and printf.
  - Read input from the keyboard with Scanner.
  - Read a compile error message and fix it.
challenges: [java-hello-world-ch-greeting-card, java-hello-world-ch-fix-compile-errors]
quiz:
  - type: output
    question: What does this print?
    code: |
      System.out.print("Hello");
      System.out.print("World");
      System.out.println("!");
    answer: "HelloWorld!"
    explanation: print does not add a new line, so all three pieces end up on the same line.
  - type: choice
    question: Which line is the entry point the JVM looks for?
    options:
      - "public class Main {"
      - "public static void main(String[] args) {"
      - "import java.util.Scanner;"
      - "System.out.println(...);"
    answer: 1
    explanation: The JVM starts the program by calling the main method with exactly this signature.
  - type: choice
    question: The compiler says "';' expected". What should you do first?
    options:
      - "Reinstall the JDK"
      - "Look at the line number in the message and check the end of that line (or the line before)"
      - "Delete the whole file and start again"
      - "Add more curly braces at the end of the file"
    answer: 1
    explanation: Compile errors tell you the file and the line. A missing semicolon is usually at the end of the reported line.
  - type: output
    question: What does this print?
    code: |
      System.out.printf("%s is %d years old%n", "Rafi", 19);
    answer: "Rafi is 19 years old"
    explanation: "%s is replaced by the String, %d by the int, and %n is a platform-safe new line."
  - type: output
    question: What does this print?
    code: |
      System.out.println("Say \"Hi\"\nBye");
    answer: |
      Say "Hi"
      Bye
    explanation: Inside a String, \" is a real double quote and \n is a line break.
  - type: choice
    question: A program reads an age with `in.nextInt()` and then a name with `in.nextLine()`, but the name is always empty. Why?
    options:
      - "nextLine() only works for numbers"
      - "nextInt() left the line break behind, and nextLine() read that empty rest of the line"
      - "Scanner can be used only once"
      - "The name must be typed in capital letters"
    answer: 1
    explanation: nextInt() takes only the number. Call in.nextLine() once to consume the leftover line break before reading the name.
exercise:
  prompt: >
    The program reads a name from standard input (the input is `Nadia`). Make it print `Hello, Nadia!` and on the next
    line `Welcome to Java.` Right now it ignores the name.
  language: java
  input: "Nadia\n"
  starter: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String name = in.nextLine();
            System.out.println("Hello, World!");
        }
    }
  expectedOutput: |
    Hello, Nadia!
    Welcome to Java.
  hint: Join text and the variable with +, like "Hello, " + name + "!". Then add a second println.
  solution: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String name = in.nextLine();
            System.out.println("Hello, " + name + "!");
            System.out.println("Welcome to Java.");
        }
    }
---

## Why it matters

Hello World is a tradition, but it is also a test: if you can explain every word of it, you understand how a Java
program is structured. Every Spring Boot service you will build later still starts from a `main` method, still
lives in classes, and still prints logs to an output stream. The habits you build here - reading compiler
messages, matching braces, typing exact names - are the habits that make you fast later.

## The simple explanation

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
```

Read it from the outside in:

| Piece | Meaning |
|---|---|
| `public class Main` | Declares a class named `Main` that anyone can use. The file must be `Main.java`. |
| `{ ... }` | Curly braces mark the beginning and end of a block - here the body of the class. |
| `public` | The method can be called from outside the class (the JVM needs that). |
| `static` | The method belongs to the class itself, so the JVM can call it without creating an object first. |
| `void` | The method returns nothing. |
| `main` | The special name the JVM looks for to start the program. |
| `String[] args` | Command-line arguments, as an array of text values. Often unused. |
| `System.out.println(...)` | Print the value, then a line break. |
| `;` | Ends a statement, like a full stop ends a sentence. |

Three ways to print:

* `System.out.println(x)` - print and move to a new line.
* `System.out.print(x)` - print and stay on the same line.
* `System.out.printf("%s has %d points%n", name, points)` - print with a *format*: `%s` text, `%d` whole number,
  `%.2f` decimal with two places, `%n` new line.

Programs often need **input**. In this academy input arrives on *standard input* (stdin), and the easiest reader is
`Scanner`:

```java norun
import java.util.Scanner;              // at the top of the file

Scanner in = new Scanner(System.in);   // a reader attached to the keyboard / stdin
String line = in.nextLine();           // read a whole line of text
int number = in.nextInt();             // read the next whole number
```

**Comments** are notes for humans and are ignored by the compiler: `// one line` or `/* several lines */`.

## Real-world analogy

A Java program is like a letter in an envelope. The class is the envelope with a name on it (`Main`) - the post
office (the JVM) refuses envelopes whose name does not match the address label (the file name). The `main` method
is the first line of the letter, where the reader always starts. Each statement is a sentence ending in a full stop
(the semicolon). Curly braces are like brackets around a paragraph - if you open one and forget to close it, the
reader gets confused about where the paragraph ends.

## Visual explanation

```text
 Main.java
 +--------------------------------------------------+
 | public class Main {              <- class opens  |
 |   public static void main(String[] args) {       |
 |      statement 1;               <- runs first    |
 |      statement 2;               <- then this     |
 |   }                             <- main closes   |
 | }                               <- class closes  |
 +--------------------------------------------------+
   statements run top to bottom, one after another
```

## Code example

```java
public class Main {
    public static void main(String[] args) {
        // A tiny "profile card" printed three different ways
        String name = "Tanvir";
        int lessonsDone = 4;
        double hoursStudied = 6.5;

        System.out.println("=== Profile ===");
        System.out.print("Name: ");
        System.out.println(name);
        System.out.println("Lessons done: " + lessonsDone);
        System.out.printf("Hours studied: %.1f%n", hoursStudied);
        System.out.printf("%s averages %.2f hours per lesson%n", name, hoursStudied / lessonsDone);
    }
}
```

## Step-by-step walkthrough

1. The JVM loads class `Main` and calls `main`.
2. The comment line is skipped entirely.
3. Three variables are created: a `String`, an `int` and a `double`.
4. `println("=== Profile ===")` prints the heading and a line break.
5. `print("Name: ")` prints without a line break, so the next `println(name)` continues on the same line:
   `Name: Tanvir`.
6. `"Lessons done: " + lessonsDone` joins text and number → `Lessons done: 4`.
7. `printf("Hours studied: %.1f%n", hoursStudied)` replaces `%.1f` with `6.5` formatted to one decimal place.
8. The last `printf` has two placeholders, filled in order: `%s` ← `name`, `%.2f` ← `6.5 / 4 = 1.625`, which is
   rounded to `1.63`.

## Another worked example

The first example printed a profile card. A shop receipt is a harder printing job: the columns must line up and
some lines need quote marks inside the text. `printf` can do both.

```java
public class Main {
    public static void main(String[] args) {
        String shop = "Nila Store";
        int penCount = 3;
        double penPrice = 12.5;
        int bookCount = 1;
        double bookPrice = 180;

        System.out.println("Welcome to \"" + shop + "\"");
        System.out.println("--------------------");
        System.out.printf("%-8s %2d %8.2f%n", "Pen", penCount, penCount * penPrice);
        System.out.printf("%-8s %2d %8.2f%n", "Notebook", bookCount, bookCount * bookPrice);
        System.out.println("--------------------");
        System.out.printf("%-11s %8.2f%n", "Total", penCount * penPrice + bookCount * bookPrice);
        System.out.println("Thank you!\nCome again.");
    }
}
```

What is new here:

* **Widths in a format.** `%-8s` prints text in 8 characters, aligned left; `%2d` and `%8.2f` align numbers to the
  right. That is why the columns are straight.
* **Escape sequences.** `\"` puts a double quote inside a String and `\n` breaks the line in the middle of one.
* **Calculations as arguments.** `penCount * penPrice` is worked out first, then formatted.
* The output is `Welcome to "Nila Store"`, a dashed line, `Pen       3    37.50`,
  `Notebook  1   180.00`, a dashed line, `Total         217.50`, `Thank you!` and `Come again.`.

## Common mistakes

Compile errors are your friend - they point at the exact file and line. The most common ones at this stage:

* **Missing semicolon** → `error: ';' expected`. Add `;` at the end of the reported line.
* **Unclosed string** → `error: unclosed string literal`. Every `"` needs a partner on the same line.
* **Wrong capitalisation** → `error: package system does not exist`. It is `System`, with a capital S. Java is
  case-sensitive everywhere: `String`, `Main`, `println`.
* **Missing brace** → `error: reached end of file while parsing`. Count your `{` and `}`; good indentation makes
  this obvious.
* **Using Scanner without importing it** → `error: cannot find symbol ... class Scanner`. Add
  `import java.util.Scanner;` at the top.
* **Mixing `nextInt()` and `nextLine()`** - after `nextInt()` the line break is still waiting, so the following
  `nextLine()` returns an empty string. Call an extra `in.nextLine()` to consume it, or read everything with
  `nextLine()` and convert with `Integer.parseInt(...)`.

```java norun
public class Main {
    public static void main(String[] args) {
        System.out.println("Hi")      // error: ';' expected
        system.out.println("there");  // error: package system does not exist
    }
}
```

## Try it yourself

Three short drills. Write each one in the Playground and compare with the expected result.

1. **Three lines.** Print your city, your country and the word `Bye` with three `println` calls, then get the same
   result with one `println` and `\n`. *Expected:* the same three lines both times.
2. **Format a price.** Put `99.5` in a `double` and print it with `printf` so that two decimals appear.
   *Expected:* `Price: 99.50`.
3. **Add two inputs.** Read two whole numbers with `Scanner` (give `7` and `5` as input) and print their sum.
   *Expected:* `Sum: 12`.

If drill 3 prints `75` instead of `12`, you joined Strings instead of adding numbers - add the numbers first.

## Mini assignment

Write a program that reads two lines from stdin: a person's name and their favourite programming language. Print
a three-line "badge" like:

```text
+----------------------+
| Nadia loves Java     |
+----------------------+
```

Do not worry about perfect alignment yet. Then break the program on purpose in three different ways (remove a
semicolon, misspell `System`, delete a closing brace), compile each version and write down the error message next
to its cause. Reading errors calmly is a core developer skill.

## Summary

* Every Java program is inside a class; the JVM starts at `public static void main(String[] args)`.
* Statements end with `;`, blocks live inside `{ }`, and Java is case-sensitive.
* `println` adds a line break, `print` does not, `printf` formats with `%s`, `%d`, `%.2f`, `%n`.
* `Scanner` reads input from `System.in`; remember `import java.util.Scanner;`.
* Compile errors give a file, a line and a message - read them before changing anything.
* Next: variables and data types, the boxes your program uses to remember values.
