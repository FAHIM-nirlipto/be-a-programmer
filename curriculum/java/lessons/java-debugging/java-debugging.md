---
id: java-debugging
title: Java Debugging
module: java-debugging
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [java-gc]
objectives:
  - Read a Java stack trace - exception type, message, top frame, "Caused by" - and find your own code in it.
  - Set line breakpoints and conditional breakpoints in IntelliJ IDEA or VS Code.
  - Use step over, step into, step out and resume to follow execution.
  - Inspect state with the Variables pane, watches and Evaluate Expression.
challenges: [java-debugging-ch-read-stack-trace]
quiz:
  - type: choice
    question: In a stack trace, which line usually tells you where the exception was thrown?
    options:
      - "The last 'at' line at the bottom"
      - "The first 'at' line directly under the exception message"
      - "The line that mentions java.base"
      - "Any line containing Main"
    answer: 1
    explanation: The top frame is the method that was executing when the exception happened. Lower frames are its callers.
  - type: choice
    question: You are paused on `total = calculate(items);`. You want to see what happens INSIDE calculate. Which action?
    options: ["Step over", "Step into", "Step out", "Resume"]
    answer: 1
    explanation: Step into enters the method being called. Step over would run calculate completely and stop on the next line.
  - type: choice
    question: A loop runs 10,000 times and the bug appears only when the customer id is 7342. What is the best tool?
    options:
      - "A normal breakpoint and pressing resume 7342 times"
      - "A conditional breakpoint with the condition customer.getId() == 7342"
      - "Adding System.exit inside the loop"
      - "Restarting the IDE"
    answer: 1
    explanation: A conditional breakpoint only pauses when its boolean expression is true.
  - type: output
    question: "This code throws an exception. What is the exception's simple class name?"
    code: |
      String[] parts = "rina".split(",");
      System.out.println(parts[1]);
    answer: "ArrayIndexOutOfBoundsException"
    explanation: "split returns an array with one element, so index 1 does not exist. The message would be 'Index 1 out of bounds for length 1'."
  - type: choice
    question: "A trace shows `IllegalStateException: Could not load config` followed by `Caused by: java.nio.file.NoSuchFileException: app.yml`. What is the root cause?"
    options:
      - "The IllegalStateException"
      - "The file app.yml does not exist (the deepest Caused by)"
      - "A bug in the JVM"
      - "The stack is too small"
    answer: 1
    explanation: Wrapped exceptions list the original problem last. Read down to the deepest Caused by to find the root cause.
  - type: output
    question: "This code has no exception but a logic bug. What does it print?"
    code: |
      int passed = 3;
      int total = 4;
      double percent = passed / total * 100;
      System.out.println(percent);
    answer: "0.0"
    explanation: passed / total is integer division, so 3 / 4 is 0 before the multiplication. In the debugger, evaluating passed / total shows the 0 immediately. Write passed * 100.0 / total.
  - type: choice
    question: A NullPointerException is caught somewhere deep in a framework and only a vague message reaches the log. How can you stop the program at the exact line that throws it?
    options:
      - "Put a line breakpoint on the first line of main and step over until it fails"
      - "Set an exception breakpoint for NullPointerException and run in debug mode"
      - "Add a watch for null"
      - "Increase the stack size with -Xss"
    answer: 1
    explanation: An exception breakpoint pauses at the moment of the throw, even when the exception is caught later, and all local variables are still there to inspect.
exercise:
  prompt: >
    This program should print the average score of the students whose score is not missing (-1 means missing).
    For the given data the correct output is `average=80.0`. It crashes or prints a wrong value. Read the code like
    a debugger would - which variables change on each iteration? - and fix the bug(s).
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int[] scores = {70, -1, 90, 80, -1};
            int sum = 0;
            int count = 0;
            for (int i = 0; i <= scores.length; i++) {
                if (scores[i] != -1) {
                    sum += scores[i];
                }
                count++;
            }
            System.out.println("average=" + (double) sum / count);
        }
    }
  expectedOutput: "average=80.0"
  hint: Two bugs. Check the loop condition against the array length, and check WHEN count is increased.
  solution: |
    public class Main {
        public static void main(String[] args) {
            int[] scores = {70, -1, 90, 80, -1};
            int sum = 0;
            int count = 0;
            for (int i = 0; i < scores.length; i++) {
                if (scores[i] != -1) {
                    sum += scores[i];
                    count++;
                }
            }
            System.out.println("average=" + (double) sum / count);
        }
    }
---

## Why it matters

Professional developers spend more time reading and debugging code than writing new code. The difference between a
junior who loses a whole afternoon to a bug and one who fixes it in fifteen minutes is rarely intelligence - it is
method. Two skills do most of the work: **reading the stack trace** the JVM already gave you, and using the
**debugger** to pause the program and look inside it instead of guessing and adding `println` everywhere. Every
Java IDE has a debugger built in; this lesson teaches you to use it on purpose.

## The simple explanation

### Reading a stack trace

When an exception is not caught, the JVM prints a **stack trace**:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because "name" is null
	at com.school.StudentService.initials(StudentService.java:18)
	at com.school.StudentService.report(StudentService.java:11)
	at com.school.Main.main(Main.java:7)
```

Read it in this order:

1. **Exception type** - `NullPointerException`. The type alone often tells you the category of bug.
2. **Message** - since Java 14, *helpful NullPointerException messages* even name the variable (`"name" is null`).
3. **Top frame** - the first `at` line: the exact file and line where it happened (`StudentService.java:18`).
4. **Callers** - each line below is the method that called the one above. Follow them down until you understand
   *why* the bad value arrived.
5. **`Caused by:`** - when one exception wraps another, the original appears further down. The **deepest**
   `Caused by` is usually the root cause.
6. **Your code vs library code** - in big traces (Spring, Hibernate) skip frames from `org.springframework`,
   `jdk.internal` and similar, and look for the first frame in *your* package.

### Using the debugger

A **breakpoint** is a marker on a line: when execution reaches it, the program **pauses** (in IntelliJ, click in
the gutter next to the line number, then start with the bug icon / *Debug*; in VS Code with the Java extension pack,
click left of the line number and press F5). While paused you control execution:

| Action | IntelliJ | VS Code | What it does |
|---|---|---|---|
| Step over | F8 | F10 | run the current line completely, stop at the next line |
| Step into | F7 | F11 | enter the method called on this line |
| Step out | Shift+F8 | Shift+F11 | finish the current method, stop in the caller |
| Resume | F9 | F5 | run until the next breakpoint |

And you inspect state:

* **Variables pane** - every local variable and field of the current frame, expandable into objects.
* **Watches** - expressions you pin (for example `order.getItems().size()`), re-evaluated at every pause.
* **Evaluate Expression** (Alt+F8 in IntelliJ, Debug Console in VS Code) - run any Java expression right now.
* **Frames / call stack pane** - the live version of a stack trace; click a frame to see its variables.
* **Conditional breakpoint** - right-click a breakpoint and add a condition such as `i == 7342`; it only pauses
  when the condition is true.
* **Exception breakpoint** - pause the moment any `NullPointerException` (or another type) is thrown.

## Real-world analogy

A stack trace is the flight recorder recovered after an incident: it tells you exactly where the plane was and
which instructions led there. The debugger is a flight simulator with a pause button: you replay the flight, freeze
it just before the problem, look at every dial (variables and watches), and move forward one second at a time (step
over) or open a panel to inspect one system in detail (step into).

## Visual explanation

```text
 Stack trace (read top -> down)          Debugger session
 NullPointerException: "name" is null     Main.java:7   report(list)      <- breakpoint
   at StudentService.initials(:18)  <- here     F7 step into
   at StudentService.report(:11)    <- called it StudentService.java:11  initials(s.name())
   at Main.main(:7)                 <- called that  F7 step into
                                          StudentService.java:18  name.length()
                                          Variables: name = null   <- found it
```

## Code example

Run this program: it throws on purpose so you can practise reading a real trace. Then paste it into your IDE, put a
breakpoint on the line `String first = parts[0];`, start it with *Debug*, and step through each student.

```java
import java.util.*;

public class Main {
    static String initials(String fullName) {
        String[] parts = fullName.trim().split(" ");
        String first = parts[0];
        String last = parts[1];                       // fails for single names
        return "" + first.charAt(0) + last.charAt(0);
    }

    static List<String> report(List<String> names) {
        List<String> result = new ArrayList<>();
        for (String n : names) {
            result.add(initials(n));
        }
        return result;
    }

    public static void main(String[] args) {
        List<String> names = List.of("Ayesha Khan", "Rahim Uddin", "Mim");
        try {
            System.out.println(report(names));
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Caught: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            StackTraceElement top = e.getStackTrace()[0];
            System.out.println("Top frame: " + top.getMethodName() + " line " + top.getLineNumber());
        }
    }
}
```

## Step-by-step walkthrough

1. `report` loops over three names and calls `initials` for each. The first two work.
2. For `"Mim"`, `split(" ")` returns an array with **one** element, so `parts[1]` throws
   `ArrayIndexOutOfBoundsException: Index 1 out of bounds for length 1`.
3. The catch block prints the exception's simple name and message, then the **top frame** - method `initials`,
   line 7 of the file. That is exactly what the first `at` line of an uncaught trace would show.
4. With a breakpoint on `String first = parts[0];`, the first pause shows `fullName = "Ayesha Khan"` and
   `parts = ["Ayesha", "Khan"]` in the Variables pane. Resume (F9) twice to reach `"Mim"` - or better, make it a
   conditional breakpoint with `parts.length < 2` and it stops only on the bad input.
5. In the Frames pane you can click `report` to see the loop variable `n`, and `main` to see the whole list - the
   call stack, live.
6. Add a watch on `parts.length` and use Evaluate Expression with `fullName.contains(" ")` to test a fix idea
   before typing it.
7. The fix: handle one-word names, for example return just the first letter when `parts.length == 1`.

## Another worked example

The first example had a short trace with a single exception. In real services an error is usually **wrapped**: a
low-level exception is caught and re-thrown with a business message. This example builds such a chain and then
walks it the way you read a `Caused by` section, from the outside to the root cause.

```java
public class Main {
    static int parseFee(String text) {
        return Integer.parseInt(text.trim());
    }

    static int loadFee(String student, String text) {
        try {
            return parseFee(text);
        } catch (NumberFormatException e) {
            throw new IllegalStateException("Could not load fee for " + student, e);   // keep the cause
        }
    }

    static void printChain(Throwable t) {
        String label = "Error";
        while (t != null) {
            StackTraceElement top = null;
            for (StackTraceElement frame : t.getStackTrace()) {
                if (frame.getClassName().equals("Main")) { top = frame; break; }   // first frame of OUR code
            }
            System.out.println(label + ": " + t.getClass().getSimpleName() + " in " + top.getMethodName());
            System.out.println("  message: " + t.getMessage());
            label = "Caused by";
            t = t.getCause();
        }
    }

    public static void main(String[] args) {
        try {
            loadFee("Mim", "1,500");
        } catch (IllegalStateException e) {
            printChain(e);
        }
    }
}
```

What is new here:

* Passing `e` as the second argument keeps the original exception. Without it, the `Caused by` part disappears and
  with it the real reason.
* The top frame of the root cause is inside `java.base` (the number parsing code), so we search for the first frame
  of **our** class - the same thing you do by eye in a Spring trace.
* The output is `Error: IllegalStateException in loadFee`, `message: Could not load fee for Mim`,
  `Caused by: NumberFormatException in parseFee` and `message: For input string: "1,500"` (each message line is
  indented by two spaces).
* The root cause says exactly what to fix: the comma in `1,500`. The outer message says for whom it happened. You
  need both.

## Common mistakes

* **Reading only the last line of the trace.** The bottom is usually `main` or a framework thread - the top frame
  and the deepest `Caused by` matter most.
* **Changing code at random.** Form a hypothesis ("`name` is null because the CSV row is short"), then verify it
  in the debugger before you edit.
* **Stepping into library code forever.** Use *step out* (Shift+F8) to get back, or IntelliJ's *Force step into*
  only when you really need JDK internals.
* **Leaving `System.out.println` debugging in committed code.** Use the debugger, and use a logger for messages
  that should stay.
* **Breakpoints with side effects.** A watch like `list.remove(0)` changes your program while you debug it.
* **Debugging a different build.** If your breakpoint shows a cross or is never hit, the running code is not the
  code you are looking at - rebuild, and check you started with *Debug*, not *Run*.

## Try it yourself

Three short drills. Predict first, then use the debugger to confirm.

1. **Name the exception.** Run `Object o = "text"; Integer n = (Integer) o;` and read the first line of the trace.
   *Expected:* `ClassCastException`.
2. **Off by one.** Loop `for (int i = 1; i < 5; i++)` adding `i` to `sum`, while you meant to add 1 to 5. Put a
   breakpoint inside the loop, watch `sum`, then fix the condition. *Expected:* `10` before the fix, `15` after.
3. **String comparison.** Run `String a = new String("bd"); System.out.println((a == "bd") + " " + a.equals("bd"));`
   and use Evaluate Expression to explain the two answers. *Expected:* `false true`.

For each drill, write one sentence that states your hypothesis before you touch the code - that habit is the core
of debugging.

## Mini assignment

Take the code example into your IDE. (1) Set an exception breakpoint for `ArrayIndexOutOfBoundsException` and run
in debug mode - note where it stops. (2) Replace it with a conditional line breakpoint `parts.length < 2`. (3) Add
watches for `fullName` and `parts.length`. (4) Step into `initials` from `report` and step out again. (5) Fix the
bug so `"Mim"` gives `"M"`, and add a name with two spaces (`"Nusrat  Jahan"`) - debug why it produces a wrong
result and fix that too (hint: `split("\\s+")`). Write down the shortcut for each action you used.

## Summary

* Stack trace order: type, message, top frame, callers, deepest `Caused by`; find the first frame in your code.
* Breakpoints pause execution; conditional and exception breakpoints pause only when it matters.
* Step over / into / out and resume let you walk through the code at your own speed.
* The Variables pane, watches and Evaluate Expression show the real state, so you verify instead of guess.
* Next: **unit testing with JUnit**, so a bug you fixed once can never sneak back.
