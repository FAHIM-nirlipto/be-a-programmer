---
id: java-jdk-jvm-jre
title: JDK, JRE and JVM Explained
module: java-jdk-jvm-jre
order: 1
difficulty: beginner
minutes: 20
language: java
prerequisites: [java-intro]
objectives:
  - Explain what the JVM, the JRE and the JDK are and how they fit inside each other.
  - Describe the path from Main.java to Main.class to a running program.
  - Name the main JDK tools - javac, java, jar, jshell - and what each one does.
  - Explain why a developer installs a JDK, not just a JRE.
challenges: [java-jdk-jvm-jre-ch-which-tool]
quiz:
  - type: choice
    question: Which one do you need to COMPILE Java source code?
    options: ["JVM", "JRE", "JDK", "A web browser"]
    answer: 2
    explanation: Only the JDK (Java Development Kit) contains the compiler javac. The JRE and the JVM can only run already compiled bytecode.
  - type: choice
    question: What is the correct "contains" relationship?
    options:
      - "JVM contains JRE contains JDK"
      - "JDK contains JRE (tools + libraries) which contains the JVM"
      - "They are three unrelated programs"
      - "JRE contains JDK; the JVM is separate"
    answer: 1
    explanation: The JVM is the engine; the runtime libraries plus the JVM form the runtime environment; the JDK adds developer tools such as javac, jar and jshell on top.
  - type: choice
    question: What does the JIT (just-in-time) compiler inside the JVM do?
    options:
      - "Checks your code for syntax errors before running"
      - "Translates frequently executed bytecode into native machine code while the program runs"
      - "Deletes unused variables from your .java file"
      - "Downloads missing libraries from the internet"
    answer: 1
    explanation: The JIT watches which methods run often ("hot" code) and compiles them to fast native code during execution.
  - type: output
    question: This program prints the value of a system property. On a JDK 21 installation, what is the FIRST part of the version before the first dot?
    code: |
      public class Main {
          public static void main(String[] args) {
              String v = System.getProperty("java.version");
              System.out.println(v.split("\\.")[0]);
          }
      }
    answer: "21"
    explanation: java.version looks like 21.0.5 on Java 21, so the part before the first dot is 21.
  - type: output
    question: This program asks the JVM which class file version it works with. What does it print on Java 21?
    code: |
      public class Main {
          public static void main(String[] args) {
              System.out.println(System.getProperty("java.class.version"));
              System.out.println(Runtime.version().feature() + 44);
          }
      }
    answer: |
      65.0
      65
    explanation: Every Java release has its own class file version, and it is always the feature version plus 44. Java 21 therefore reads and writes class files of version 65.
  - type: choice
    question: A teammate compiles the project with JDK 21 and copies the .class files to a server that only has Java 17. What happens when the program is started there?
    options:
      - "It runs normally, because bytecode is portable"
      - "The JVM refuses to load the classes and reports UnsupportedClassVersionError"
      - "The Java 17 JVM silently recompiles the classes with javac"
      - "It runs, but only half as fast"
    answer: 1
    explanation: Bytecode is portable across operating systems, not backwards across versions. A Java 17 JVM understands class files up to version 61, so it rejects version 65 files. Run on Java 21 or compile with --release 17.
exercise:
  prompt: >
    Use the Java runtime itself to report facts. Complete the program so it prints exactly two lines:
    `Major version: 21` and `Processors > 0: true`. Use `Runtime.version().feature()` for the version and
    `Runtime.getRuntime().availableProcessors()` for the processor count.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int major = 0; // TODO: ask the runtime for its feature (major) version
            int cpus = 0;  // TODO: ask the runtime how many processors are available
            System.out.println("Major version: " + major);
            System.out.println("Processors > 0: " + (cpus > 0));
        }
    }
  expectedOutput: |
    Major version: 21
    Processors > 0: true
  hint: Replace the two zeros with Runtime.version().feature() and Runtime.getRuntime().availableProcessors().
  solution: |
    public class Main {
        public static void main(String[] args) {
            int major = Runtime.version().feature();
            int cpus = Runtime.getRuntime().availableProcessors();
            System.out.println("Major version: " + major);
            System.out.println("Processors > 0: " + (cpus > 0));
        }
    }
---

## Why it matters

"Do I install the JDK or the JRE?" "Why does my IDE say *no JDK configured*?" "The server has Java but `javac`
is not found!" These are among the first questions every Java beginner hits, and interviewers love asking
"explain JDK vs JRE vs JVM" because the answer shows whether you understand what happens when you press Run.

Knowing these three pieces also helps you later: when you tune memory for a Spring Boot service, build a Docker
image, or read an error such as `UnsupportedClassVersionError`, you are working directly with them.

## The simple explanation

There are three nested layers.

* **JVM - Java Virtual Machine.** The engine that *runs* bytecode. It loads `.class` files, checks that the
  bytecode is safe, executes it, manages memory and cleans up unused objects (garbage collection). Each operating
  system has its own JVM build, which is why the same bytecode runs everywhere.
* **JRE - Java Runtime Environment.** The JVM **plus** the standard class library (`String`, `ArrayList`,
  `LocalDate`, networking, files...). Everything you need to *run* a Java program, nothing to *build* one.
* **JDK - Java Development Kit.** The JRE **plus** developer tools: the compiler `javac`, the launcher `java`,
  `jar` for packaging, `jshell` for experiments, `javadoc`, the debugger `jdb` and monitoring tools such as `jcmd`.

Since Java 11, vendors no longer ship a separate JRE download for most platforms - you simply install a **JDK**.
The word "JRE" still appears in docs and interviews, so you need to know what it means. As a developer you always
install a JDK. Popular free builds include Eclipse Temurin, Oracle OpenJDK, Amazon Corretto and Microsoft Build of
OpenJDK; they are all built from the same OpenJDK source code.

The main JDK tools:

| Tool | Job |
|---|---|
| `javac` | compiles `.java` source into `.class` bytecode |
| `java` | starts a JVM and runs a class (or, since Java 11, a single source file directly) |
| `jar` | packs many `.class` files and resources into one `.jar` archive |
| `jshell` | interactive console - type a line of Java, see the result immediately (Java 9+) |
| `javadoc` | generates HTML documentation from comments |

## Real-world analogy

Imagine music.

* The **JVM** is the music player hardware - it can play a standard format no matter who made the speakers.
* The **JRE** is the player plus a library of common sounds and instruments every song can use.
* The **JDK** is a full recording studio: the player and the library, plus microphones, a mixing desk and the
  software to *produce* new songs (the compiler and other tools).

A listener only needs the player. A musician needs the studio. You are becoming the musician.

## Visual explanation

```text
 +-------------------------------------------------------------+
 | JDK  (Java Development Kit)                                 |
 |   javac   jar   jshell   javadoc   jdb   jcmd ...           |
 |  +-------------------------------------------------------+  |
 |  | JRE  (Java Runtime Environment)                       |  |
 |  |   standard library: java.lang, java.util, java.time.. |  |
 |  |  +-------------------------------------------------+  |  |
 |  |  | JVM (Java Virtual Machine)                      |  |  |
 |  |  |  class loader -> bytecode verifier ->           |  |  |
 |  |  |  interpreter + JIT compiler -> garbage collector|  |  |
 |  |  +-------------------------------------------------+  |  |
 |  +-------------------------------------------------------+  |
 +-------------------------------------------------------------+

  Main.java --javac--> Main.class --java--> JVM loads, verifies, runs
```

## Code example

This program asks the running JVM about itself. Press **Run**.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Java version : " + System.getProperty("java.version"));
        System.out.println("Vendor       : " + System.getProperty("java.vendor"));
        System.out.println("Feature (LTS): " + Runtime.version().feature());

        Runtime rt = Runtime.getRuntime();
        long maxHeapMb = rt.maxMemory() / (1024 * 1024);
        System.out.println("Max heap MB  : " + maxHeapMb);
        System.out.println("CPU cores    : " + rt.availableProcessors());
    }
}
```

The exact numbers depend on the machine that runs it - that is the point: the *same* bytecode adapts to whichever
JVM executes it.

## Step-by-step walkthrough

What really happens when you type `javac Main.java` and then `java Main`:

1. **Compile.** `javac` reads `Main.java`, checks the syntax and the types, and writes `Main.class`. If there is a
   mistake (missing semicolon, wrong type), you get a *compile error* and no `.class` file is produced.
2. **Start the JVM.** `java Main` launches a JVM process for your operating system.
3. **Class loading.** The JVM's class loader finds `Main.class` (on the *classpath*) and also loads the library
   classes it uses, such as `java.lang.System` and `java.lang.String`.
4. **Verification.** The bytecode verifier checks that the bytecode is well-formed and does not break the JVM's
   safety rules.
5. **Execution.** The JVM finds `public static void main(String[] args)` and starts interpreting bytecode. Methods
   that run many times are handed to the **JIT compiler**, which turns them into native machine code for speed.
6. **Memory management.** Objects you create live on the **heap**. The **garbage collector** frees objects that
   are no longer reachable, so you never call `free()` yourself.
7. **Exit.** When `main` returns (and no other non-daemon threads are running), the JVM shuts down.

In the code example, `System.getProperty("java.version")` reads a property the JVM sets at startup,
`Runtime.version().feature()` returns the major version number (21), and `maxMemory()` reports the largest heap
the JVM is allowed to use.

## Another worked example

The first example read facts that differ from machine to machine. This one makes three steps of the walkthrough
visible - class loading, the class file version and the heap - and its output is the same on every Java 21
installation.

```java
public class Main {
    public static void main(String[] args) {
        // 1) Which class loader brought each class into the JVM?
        System.out.println("Main loaded by   : " + Main.class.getClassLoader().getName());
        System.out.println("String loaded by : " + String.class.getClassLoader());

        // 2) Which bytecode format does this JVM understand?
        String classVersion = System.getProperty("java.class.version");
        int feature = Runtime.version().feature();
        System.out.println("Class version    : " + classVersion);
        System.out.println("Feature + 44     : " + (feature + 44));

        // 3) The heap: create a big object and watch the used memory grow
        Runtime rt = Runtime.getRuntime();
        long usedBefore = rt.totalMemory() - rt.freeMemory();
        long[] numbers = new long[4_000_000];
        long usedAfter = rt.totalMemory() - rt.freeMemory();
        long grownMb = (usedAfter - usedBefore) / (1024 * 1024);
        System.out.println("Array length     : " + numbers.length);
        System.out.println("Heap grew >= 30MB: " + (grownMb >= 30));
    }
}
```

What is new here:

* **Two class loaders at work.** Your own class comes from the classpath and is loaded by the *application* class
  loader, so the first line is `Main loaded by   : app`. `String` belongs to the standard library and is loaded
  by the built-in *bootstrap* loader, which Java shows as `null`: `String loaded by : null`.
* **The class file version is a number you can calculate.** It is always the feature version plus 44, so Java 21
  prints `Class version    : 65.0` and `Feature + 44     : 65`. Java 17 would give 61 - which is why a Java 17 JVM
  cannot load classes compiled for 21.
* **Objects live on the heap.** `new long[4_000_000]` asks the JVM for room for four million numbers of 8 bytes
  each, about 30 MB. Used memory is `totalMemory() - freeMemory()`; measuring it before and after shows the growth:
  `Array length     : 4000000` and `Heap grew >= 30MB: true`.
* **Nobody frees the array.** When `main` ends, nothing refers to `numbers` any more and the garbage collector may
  reclaim the memory. You wrote `new`, but never a matching "delete".

## Common mistakes

* **Installing a "JRE only" and wondering why `javac` is missing.** Developers need a JDK. Check with
  `javac -version` in a terminal.
* **Compiling with a newer JDK and running on an older one.** Code compiled by JDK 21 and run on Java 17 fails with
  `UnsupportedClassVersionError ... class file version 65.0`. Version 65 means Java 21. Keep build and runtime
  versions aligned, or compile with `--release 17`.
* **Mixing several JDKs without knowing which one is active.** `java -version` and `javac -version` can report
  different versions if your `PATH` is messy. The next lesson shows how to set `JAVA_HOME` and `PATH` cleanly.
* **Saying "the JVM compiles Java source code".** The JVM never sees your `.java` file (except via the single-file
  launcher, which compiles in memory first). `javac` compiles source to bytecode; the JVM's JIT compiles bytecode
  to machine code.
* **Thinking you need a different `.class` per operating system.** You do not - you need a different *JVM* per
  operating system, which the JDK installer already gives you.

## Try it yourself

Three short drills. Change the code example in the editor, run it, and compare with the expected result.

1. **Which operating system?** Print the system property `os.name`. *Expected:* the name of the system the JVM
   runs on, for example `Windows 11` or `Linux` - the same bytecode gives a different answer on each machine.
2. **Modern enough?** Print whether the feature version of the running JVM is at least 17, using
   `Runtime.version().feature() >= 17`. *Expected:* `true`.
3. **Class file versions.** Without running anything, use the "feature version plus 44" rule to work out the class
   file version of Java 8, Java 11 and Java 17. *Expected:* `52`, `55` and `61`.

When a tool complains about "class file version 61.0" or "65.0", you can now translate the number back to a Java
version in your head.

## Mini assignment

If you already have a JDK installed, open a terminal and run `java -version`, `javac -version` and `jshell`. In
jshell type `1 + 2`, `"java".toUpperCase()` and `Runtime.version()`, then `/exit`. If you do not have a JDK yet,
keep this list and run it right after the next lesson. Finally, explain JDK vs JRE vs JVM out loud in under one
minute without looking at this page - that is a real interview question.

## Summary

* **JVM** runs bytecode: class loading, verification, interpretation, JIT compilation and garbage collection.
* **JRE** = JVM + standard library: enough to *run* Java programs.
* **JDK** = JRE + tools (`javac`, `java`, `jar`, `jshell`...): what developers install.
* Source (`.java`) is compiled once to portable bytecode (`.class`); each OS has its own JVM to run it.
* Class file version 65 = Java 21; running new bytecode on an old JVM gives `UnsupportedClassVersionError`.
* Next: install JDK 21 on your own machine and run your first program from the terminal.
