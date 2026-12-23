---
id: fund-source-code-languages
title: Source Code and Programming Languages
module: fund-source-code-languages
order: 1
difficulty: beginner
minutes: 25
language: python
prerequisites: [fund-algorithms]
objectives:
  - Explain what source code, machine code and syntax are.
  - Describe the difference between a compiler and an interpreter.
  - Know where Java (bytecode and the JVM) fits between the two.
  - Understand why many programming languages exist and how to choose one.
challenges: [fund-source-code-languages-ch-compiled-vs-interpreted]
quiz:
  - type: choice
    question: What is source code?
    options:
      - "The 0s and 1s the CPU executes directly"
      - "The human-readable text a programmer writes in a programming language"
      - "A secret password that unlocks a program"
      - "The electricity inside the CPU"
    answer: 1
    explanation: Source code is the text you write. It has to be translated into machine code before the CPU can run it.
  - type: choice
    question: Which statement about compilers and interpreters is correct?
    options:
      - "A compiler translates the whole program before it runs; an interpreter translates and runs it as it goes"
      - "A compiler runs code line by line; an interpreter translates everything in advance"
      - "Only interpreted languages can have errors"
      - "Compilers are only used for websites"
    answer: 0
    explanation: A compiler produces a translated program ahead of time. An interpreter reads your code and executes it step by step while the program runs.
  - type: output
    question: Python is interpreted, so it runs lines until it meets a problem. What is printed before the error stops the program?
    code: |
      print("one")
      print("two")
      print(10 / 0)
      print("four")
    answer: |
      one
      two
    explanation: The first two lines run. Dividing by zero raises ZeroDivisionError on line 3, so line 4 never runs.
  - type: choice
    question: How does a Java program usually run?
    options:
      - "The CPU reads the .java file directly"
      - "javac compiles it to bytecode (.class), and the Java Virtual Machine runs that bytecode"
      - "It is converted into Python first"
      - "A web browser interprets it"
    answer: 1
    explanation: Java uses both ideas - compile to portable bytecode, then the JVM runs (and further compiles) it on each machine.
  - type: output
    question: Every line of this Python program is grammatically correct, but `y` was never created. What is printed before the error stops the program?
    code: |
      print("A")
      x = 5
      print(x * 2)
      print(y)
      print("B")
    answer: |
      A
      10
    explanation: The grammar check passes, so the interpreter starts running. Lines 1-3 work; line 4 raises a NameError at runtime because y does not exist, and line 5 is never reached.
  - type: choice
    question: A Python file has 100 lines. Line 3 is `print("Hello")` and line 60 is missing a closing bracket. What do you see when you run the file?
    options:
      - "Hello and everything else up to line 59, then a SyntaxError"
      - "Only a SyntaxError - not even Hello is printed"
      - "Hello, then the program skips line 60 and continues"
      - "Nothing at all, not even an error message"
    answer: 1
    explanation: A syntax error is found while the whole file is being translated, before the first line runs. Only runtime errors let the earlier lines produce output.
---

## Why it matters

When you start learning, you will hear a flood of names: Python, Java, JavaScript, C, C#, Go, Rust, Kotlin, SQL.
You will also hear words like *compile*, *interpret*, *syntax error* and *runtime*. This lesson gives you a map, so
that later you understand **why** a Java program needs a "build" step, **why** a Python error can appear halfway
through a run, and **why** companies pick different languages for different jobs. It also stops the classic
beginner worry: *"Did I choose the wrong language?"* (You did not - the core ideas transfer.)

## The simple explanation

The CPU only understands **machine code**: long sequences of numbers that mean things like "add these two
values" or "jump to that instruction". Humans cannot comfortably write that, so we write **source code** - text
in a programming language that looks a bit like English and maths:

```python
price = 120
quantity = 3
print(price * quantity)
```

Every language has **syntax** - grammar rules about where brackets, quotes, colons and indentation go. Break a
rule and you get a **syntax error**, just like a sentence with no verb.

Source code must be **translated** into something the machine can execute. There are two classic ways:

* **Compiler** - translates the *whole* program in advance into a separate executable file. You then run that
  file. Translation errors are reported *before* the program ever runs. Examples: C, C++, Go, Rust.
* **Interpreter** - reads your source code and carries it out step by step *while* it runs. There is no separate
  build step, so you can try ideas instantly, but some mistakes are only discovered when that line is reached.
  Examples: Python, JavaScript (in browsers and Node.js), Ruby.

Many modern languages mix both. **Java** is compiled by `javac` into **bytecode** (`.class` files) - a portable
"in-between" language. The **Java Virtual Machine (JVM)** then runs that bytecode and compiles the busiest parts
into fast machine code on the fly (this is called *JIT, just-in-time compilation*). That is how the same Java
program runs on Windows, Linux and macOS: "write once, run anywhere". C# and Kotlin work in a similar way. Python
also quietly turns your code into bytecode before interpreting it, but you never see that step.

## Real-world analogy

Imagine you wrote a speech in Bangla and need it delivered to an audience that only understands Japanese.

* A **compiler** is a translator who takes your entire speech home, translates all of it, and gives you a printed
  Japanese copy. Before handing it over they tell you about every unclear sentence. The printed copy can then be
  read aloud many times, quickly.
* An **interpreter** is a live interpreter standing next to you on stage, translating each sentence as you say
  it. You can change the speech on the fly, but if sentence 40 makes no sense, nobody finds out until you reach
  sentence 40.
* **Java's approach** is like translating into an international sign language first (bytecode), and having a
  local helper in each country (the JVM) turn it into the local language.

## Visual explanation

```text
 COMPILED (C, Go, Rust)
   source code --> [ compiler ] --> program.exe --> CPU runs it
                       |
                       +--> errors reported BEFORE running

 INTERPRETED (Python, JavaScript)
   source code --> [ interpreter reads + runs line by line ] --> output
                       |
                       +--> some errors appear only WHEN that line runs

 JAVA (compile + virtual machine)
   Main.java --> [ javac ] --> Main.class (bytecode) --> [ JVM ] --> CPU
```

## Code example

This Python program has a mistake on purpose, on line 4. Copy it into the Python playground, run it, and look at
what is printed *before* the error.

```python norun
print("Starting the report")
total = 120 * 3
print("Total:", total)
print("Average:", total / 0)
print("This line never runs")
```

Output:

```text
Starting the report
Total: 360
Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print("Average:", total / 0)
                      ~~~~~~^~~
ZeroDivisionError: division by zero
```

And here is a version where the *syntax* is broken - a closing bracket is missing:

```python norun
print("Starting the report"
print("Total:", 120 * 3)
```

This time Python prints **nothing** from your program. Before running anything, it checks the grammar of the whole
file and reports a `SyntaxError` (in recent versions: `'(' was never closed`).

## Step-by-step walkthrough

1. In the first program, the interpreter checks the grammar. Every line is valid Python, so it starts running.
2. Line 1 prints `Starting the report`. Line 2 calculates `360` and stores it. Line 3 prints it.
3. Line 4 is grammatically fine, but dividing by zero is impossible. This is a **runtime error** - a problem that
   only appears while the program is running. Python stops and prints a **traceback** pointing at line 4.
4. Line 5 never runs.
5. In the second program the grammar itself is wrong, so it is a **syntax error**. It is found during
   translation, *before* the first line runs - which is why nothing at all is printed.

The lesson: there are two families of errors. **Syntax / compile-time errors** are found before running; in a
compiled language like Java, the compiler also catches many extra mistakes (such as using text where a number is
required) at this stage. **Runtime errors** happen during the run.

### Why so many languages?

Each language was designed with different goals:

| Language | Typical use | Why people choose it |
|---|---|---|
| Python | data, AI, automation, back-end | very readable, huge library ecosystem |
| Java | large business back-ends, Android | fast, strict types, very stable |
| JavaScript | anything in a web browser, also servers | the only language every browser runs |
| SQL | asking questions of databases | describes *what* data you want |
| C / C++ | operating systems, games, devices | maximum speed and control |

Learning your first language is the hard part. The second one takes a fraction of the time, because variables,
conditions, loops and functions work almost the same everywhere.

## Another worked example

The Python report was run by an interpreter. Here is the same kind of report written in **Java**, so you can see
the "compile first, then run" path with your own eyes. On a real machine there are two commands: `javac Main.java`
translates the file into `Main.class` (bytecode), and `java Main` asks the JVM to run that bytecode. The
Playground does both steps for you when you press **Run**.

```java
public class Main {
    public static void main(String[] args) {
        // every value has a declared type: int = whole number
        int price = 120;
        int quantity = 3;
        int customers = 4;

        System.out.println("Starting the report");

        int total = price * quantity;
        System.out.println("Total: " + total);

        int average = total / customers;
        System.out.println("Average per customer: " + average);

        System.out.println("Report finished");
    }
}
```

What is new here:

* **Different syntax, same idea.** Java wants the code inside a class and a `main` method, a semicolon after
  every statement, and a **type** such as `int` in front of every new variable. The algorithm - multiply, divide,
  print - is exactly the one you would write in Python. The output is `Starting the report`, `Total: 360`,
  `Average per customer: 90` and `Report finished`.
* **The compiler catches more before the run.** Change line 5 to `int quantity = "three";` and `javac` refuses to
  produce a program at all: `error: incompatible types: String cannot be converted to int`. Not even
  `Starting the report` is printed, because nothing was run. Python would only notice a mix-up like this when the
  line is executed.
* **Runtime errors still exist in a compiled language.** Set `customers` to `0`: the grammar and the types are
  fine, so the file compiles. The program prints `Starting the report` and `Total: 360` and then stops with
  `java.lang.ArithmeticException: / by zero` - the same "halfway" behaviour you saw in Python.
* **Two artefacts.** `Main.java` is the source code you edit; `Main.class` is the translated bytecode the JVM
  runs. You can copy that `.class` file to Windows, Linux or macOS and it runs unchanged.

## Common mistakes

* **Treating a syntax error as a disaster.** It is the cheapest error you will ever get - the tool tells you the
  exact line. Read it from the bottom of the message upwards.
* **Thinking interpreted means "not a real language".** Python and JavaScript power some of the largest systems on
  earth. Compiled and interpreted are trade-offs, not ranks.
* **Copying code between languages and expecting it to work.** `print("Hi")` is Python; Java needs
  `System.out.println("Hi");` inside a class. Same idea, different syntax.
* **Language-hopping.** Switching languages every two weeks feels productive but resets your progress. Pick one,
  get comfortable, then add others.
* **Calling HTML a programming language.** HTML describes the *structure* of a page; it has no loops or
  decisions. It is a *markup* language - still essential, just a different kind of tool.

## Try it yourself

Three short drills. Predict the result first, then check it in the Playground.

1. **Broken grammar.** Write two lines: `print("first")` and below it `print("second"` without the closing
   bracket. Run it. *Expected:* no `first` on the screen - only a `SyntaxError`.
2. **Broken at runtime.** Write three lines: `print("first")`, then `print(missing_name)`, then `print("last")`.
   Run it. *Expected:* `first` is printed, then a `NameError` on line 2; `last` never appears.
3. **Sort the errors.** Decide for each case whether the mistake is found *before* the run or *during* it:
   (a) a missing quote in Python, (b) dividing by a number that turns out to be 0, (c) `int age = "ten";` in
   Java, (d) reading a file that does not exist. *Expected:* (a) before, (b) during, (c) before, (d) during.

If you are unsure which family an error belongs to, look at the output: if nothing from your program was printed,
the problem was found during translation.

## Mini assignment

1. Copy the first code example into the Python playground and run it. Then fix line 4 so it divides by 3 instead
   of 0. What is printed now?
2. Break the program on purpose in three different ways (remove a quote, remove a bracket, misspell `print`). For
   each one write down: is it a syntax error or a runtime error, and on which line did Python report it?
3. Look up one company you admire and find out which languages its engineers use (job adverts are a great
   source). Write one sentence for each language explaining why it might have been chosen.

## Summary

* **Source code** is human-readable text; the CPU runs **machine code**; translation connects them.
* A **compiler** translates everything before running; an **interpreter** translates while running.
* **Java** compiles to **bytecode**, which the **JVM** runs on any operating system.
* **Syntax errors** stop a program before it starts; **runtime errors** stop it in the middle.
* Many languages exist because each one optimises for different goals - the core ideas carry over.
* Next you will zoom out and see how real **software applications** combine a frontend, a backend, a database
  and APIs.
