---
id: java-intro
title: What Java Is and Why It Matters
module: java-intro
order: 1
difficulty: beginner
minutes: 20
language: java
prerequisites: []
objectives:
  - Describe what Java is and what "write once, run anywhere" means.
  - Name real places where Java runs today - servers, banks, Android, big data.
  - Explain the difference between source code, bytecode and a running program.
  - Recognise the parts of a minimal Java program.
challenges: [java-intro-ch-predict-first-program, java-intro-ch-class-file-travels]
quiz:
  - type: choice
    question: What does the Java compiler (javac) produce from your .java file?
    options: ["Machine code for your exact CPU", "Bytecode in a .class file", "A Python script", "An HTML page"]
    answer: 1
    explanation: javac turns source code into bytecode stored in .class files. The JVM then runs that bytecode on any operating system.
  - type: choice
    question: Which statement about Java and JavaScript is true?
    options:
      - "JavaScript is the newer version of Java"
      - "They are the same language with different file extensions"
      - "They are different languages that only share part of a name"
      - "Java runs only in browsers"
    answer: 2
    explanation: The names are similar for marketing reasons from the 1990s. They have different designs, runtimes and typical uses.
  - type: output
    question: What does this program print?
    code: |
      public class Main {
          public static void main(String[] args) {
              System.out.println("Java");
              System.out.println(21);
          }
      }
    answer: |
      Java
      21
    explanation: Each println prints its value and then moves to a new line.
  - type: choice
    question: Why do many banks and large companies choose Java for back-end systems?
    options:
      - "It has no rules, so it is fast to write"
      - "It is stable, strongly typed, backward compatible and has a huge ecosystem"
      - "It can only run on one type of server, which is safer"
      - "It does not need to be tested"
    answer: 1
    explanation: Long-term stability, a strict type system, backward compatibility and mature libraries such as Spring make Java a safe choice for systems that must run for decades.
  - type: output
    question: What does this program print?
    code: |
      public class Main {
          public static void main(String[] args) {
              System.out.println("1 + 2 = " + 1 + 2);
              System.out.println("1 + 2 = " + (1 + 2));
          }
      }
    answer: |
      1 + 2 = 12
      1 + 2 = 3
    explanation: Java reads + from left to right. In the first line the text is joined with 1 and then with 2, giving 12. In the second line the parentheses make Java add 1 + 2 first, so 3 is joined to the text.
  - type: choice
    question: You compile Main.java on your Windows laptop and copy only Main.class to a Linux server that has Java 21 installed. What do you have to do to run it there?
    options:
      - "Rewrite the program for Linux"
      - "Copy Main.java too and compile it again, because bytecode is tied to Windows"
      - "Nothing special - the JVM on the server runs the same bytecode"
      - "Convert the .class file to a .exe file first"
    answer: 2
    explanation: Bytecode is not tied to an operating system. Each OS has its own JVM, and every JVM understands the same .class file - that is what "write once, run anywhere" means.
exercise:
  prompt: >
    The program below prints only one line. Add a second `System.out.println` so the program prints
    `Hello, Java!` on the first line and `I am learning Java 21.` on the second line.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            System.out.println("Hello, Java!");
        }
    }
  expectedOutput: |
    Hello, Java!
    I am learning Java 21.
  hint: Copy the existing println line and change the text between the double quotes.
  solution: |
    public class Main {
        public static void main(String[] args) {
            System.out.println("Hello, Java!");
            System.out.println("I am learning Java 21.");
        }
    }
---

## Why it matters

When you pay with a bank card, book a train ticket online or check your exam result on a government portal, there
is a very good chance that a Java program somewhere answered the request. Java has been one of the most used
programming languages in the world for more than twenty-five years. It powers the back end of banks, insurance
companies, telecom operators, e-commerce platforms and public-sector systems. Android apps were built mainly in
Java for a decade (Kotlin is popular there now, but it runs on the same Java platform). Big data tools such as
Apache Kafka, Hadoop and Elasticsearch are written in Java or other languages that run on the JVM.

For you as a future developer this means two things. First, there are many Java jobs, especially in companies
that build serious, long-living systems. Second, the ideas you learn with Java - types, classes, objects,
exceptions, testing - transfer to almost every other language you will touch later.

## The simple explanation

**Java is a programming language plus a platform.**

* The **language** is the set of rules for writing instructions: keywords like `class`, `if` and `for`, curly
  braces, semicolons and so on.
* The **platform** is the software that runs those instructions: the **Java Virtual Machine (JVM)** and a large
  standard library of ready-made code for text, numbers, files, networking, dates and much more.

You write your program in a file such as `Main.java`. A tool called the **compiler** (`javac`) checks it and
translates it into **bytecode**, stored in `Main.class`. Bytecode is not tied to Windows, Linux or macOS. The JVM
on each computer reads that bytecode and runs it. This is the famous slogan **"write once, run anywhere"**: the
same `.class` file runs on a laptop in Dhaka and a server in Frankfurt, as long as both have a JVM.

Some key facts about Java:

| Fact | What it means for you |
|---|---|
| Statically typed | Every variable has a type, checked before the program runs. Many bugs never reach users. |
| Object-oriented | Programs are built from classes and objects that model real things (Student, Order, Account). |
| Garbage collected | You do not free memory by hand; the JVM cleans up objects nobody uses. |
| Backward compatible | Code written for Java 8 usually still runs on Java 21. |
| Long-term support (LTS) | Versions like 17 and 21 get updates for years. This course uses **Java 21**. |

Java is **not** JavaScript. The names are similar because of 1990s marketing. JavaScript mostly runs in browsers
and Node.js; Java mostly runs on servers, desktops and Android.

## Real-world analogy

Think of a recipe written in a universal recipe language, plus a professional kitchen that can follow it.

You (the chef) write the recipe once. A translator (the compiler) checks the recipe for mistakes - "you said
'add salt' but never said how much" - and rewrites it in a standard kitchen notation (bytecode). Every branch of
the restaurant chain, whether in Chattogram, Tokyo or Toronto, has the same kind of kitchen (the JVM) that
understands that notation. The local kitchen deals with its own oven and gas supply (the operating system and the
CPU). You never rewrite the recipe for each city.

## Visual explanation

```text
  You write            javac checks and          The JVM runs it
  source code          translates                on any OS
 +------------+       +--------------+       +---------------------+
 | Main.java  | ----> | Main.class   | ----> | JVM on Windows      |
 | (text you  |       | (bytecode,   |  +--> | JVM on Linux server |
 |  can read) |       |  portable)   |  +--> | JVM on macOS laptop |
 +------------+       +--------------+       +---------------------+
       ^                     |
       |   compile errors    |
       +---------------------+
```

## Code example

Here is the smallest useful Java program. Press **Run** to see it work.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
        System.out.println("Java version used in this course: " + 21);
        System.out.println("2 + 3 = " + (2 + 3));
    }
}
```

## Step-by-step walkthrough

1. `public class Main {` - every piece of Java code lives inside a **class**. Think of a class as a named container
   for code. The file must be called `Main.java` because the public class is called `Main`.
2. `public static void main(String[] args) {` - the **main method** is the entry point. When you start the
   program, the JVM looks for exactly this line and begins executing the code inside its braces. You will learn
   what `public`, `static`, `void` and `String[] args` mean over the next few lessons; for now treat the line as a
   fixed doorway.
3. `System.out.println("Hello from Java!");` - prints text to the console, then a new line. `System.out` is the
   standard output; `println` means "print line". The semicolon ends the statement.
4. `"Java version used in this course: " + 21` - the `+` joins text and a number into one piece of text.
5. `"2 + 3 = " + (2 + 3)` - the parentheses make Java calculate `2 + 3` first (giving `5`), then join it to the
   text. Without the parentheses you would get `2 + 3 = 23`, because the text would be joined with `2` and then
   with `3`.
6. The two closing braces `}` end the method and then the class. Every `{` needs a matching `}`.

## Another worked example

The first program printed three unrelated lines. A real program usually prints something that belongs together,
for example a small receipt. This one prints the bill of a tea stall: two cups of tea at 15 taka and three packets
of biscuits at 10 taka. It also shows what happens when you forget the parentheses.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("=== Rahim Tea Stall ===");
        System.out.println("Tea x 2     : " + (2 * 15) + " taka");
        System.out.println("Biscuit x 3 : " + (3 * 10) + " taka");
        System.out.println();
        System.out.println("Total       : " + (2 * 15 + 3 * 10) + " taka");
        System.out.println("Items       : " + 2 + 3);
        System.out.println("Items       : " + (2 + 3));
        System.out.println(2 + 3 + " items in the bag");
        System.out.println("Paid 100, change " + (100 - 60) + " taka");
        // System.out.println("This line is switched off");
        System.out.println("Thank you, come again!");
    }
}
```

What is new here:

* Java can calculate inside a `println`: `*` multiplies and `-` subtracts. One line may join several pieces - text,
  a calculated number, then text again - so the first lines print `Tea x 2     : 30 taka`,
  `Biscuit x 3 : 30 taka` and, after the blank line, `Total       : 60 taka`.
* `System.out.println();` with nothing between the parentheses prints an **empty line**. It is the simplest way to
  put space between two parts of the output.
* The two `Items` lines differ only by parentheses, but they print `Items       : 23` and `Items       : 5`.
  Java works from left to right: text + `2` is text, and text + `3` is text again.
* When the numbers come **first**, they are added as numbers before any text appears, so
  `2 + 3 + " items in the bag"` prints `5 items in the bag`.
* A line that starts with `//` is a **comment**. Java ignores it, so "This line is switched off" is never printed.
  The last two lines of the output are `Paid 100, change 40 taka` and `Thank you, come again!`.

## Common mistakes

* **Thinking Java and JavaScript are related.** They are different languages. Searching for help with
  "javascript" when you write Java will give you wrong answers.
* **Changing the file name but not the class name.** A `public class Main` must live in `Main.java`. If the names
  differ, the compiler refuses: "class Main is public, should be declared in a file named Main.java".
* **Forgetting that Java is case-sensitive.** `system.out.println` and `Main` vs `main` are different things.
  `System` must start with a capital S.
* **Expecting Java to be "slow because it is interpreted".** Modern JVMs use a *just-in-time compiler* that turns
  frequently used bytecode into fast machine code while the program runs. Java back ends handle very high loads.
* **Learning an old version.** Many tutorials still show Java 8. That code mostly works, but you would miss
  modern features such as `var`, records, text blocks and switch expressions. This course uses Java 21 LTS and says
  clearly when a feature is newer.

## Try it yourself

Three short drills. Type each one into the editor (do not copy and paste), run it, and compare with the expected
result.

1. **Three lines.** Write a program that prints `Java`, `is`, `fun` on three separate lines. *Expected:* exactly
   three lines, one word on each.
2. **Let Java do the maths.** Print the text `7 * 6 = ` followed by the result of the calculation - do not type
   the result yourself. *Expected:* `7 * 6 = 42`.
3. **Break it on purpose.** In the program from drill 2, remove the semicolon at the end of the `println` line and
   run it. Read the message, then put the semicolon back. *Expected:* the program does not run and the compiler
   reports `';' expected` together with the line number.

Reading an error message calmly and fixing one small thing is the most important habit you can build in your
first week.

## Mini assignment

Write down (on paper or in a notes file) three apps or websites you used this week. For each one, search the
internet for "<company name> tech stack" and note whether Java or another JVM language (Kotlin, Scala) appears.
Then change the code example above so it prints your name, the city you live in and one reason you want to learn
Java - three separate lines. Run it and check that every line appears exactly as you typed it.

## Summary

* Java is both a **language** (the rules you write in) and a **platform** (the JVM plus a huge standard library).
* `javac` compiles `.java` source into portable **bytecode**; the **JVM** runs that bytecode on any OS.
* Java is statically typed, object-oriented and garbage collected, and it is very backward compatible.
* It is widely used for back-end systems, Android, big data and enterprise software, which means many jobs.
* This course uses **Java 21**, a long-term-support release. Next you will look closer at the JDK, the JRE and the
  JVM - the three acronyms every Java developer must be able to explain.
