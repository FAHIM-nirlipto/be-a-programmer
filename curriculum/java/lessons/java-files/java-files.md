---
id: java-files
title: File Handling
module: java-files
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-functional]
objectives:
  - Work with paths using java.nio.file.Path and Files.
  - Read and write text files with an explicit charset.
  - Process large files line by line with BufferedReader or Files.lines.
  - Close resources reliably with try-with-resources and handle IOException.
challenges: [java-files-ch-log-summary, java-files-ch-leaky-reader]
quiz:
  - type: choice
    question: Which API is the modern, recommended way to work with files in Java?
    options: ["java.io.File only", "java.nio.file.Path and Files", "System.in", "java.net.URL"]
    answer: 1
    explanation: The NIO.2 API (Java 7+) gives Path for locations and Files for operations, with better error messages than java.io.File.
  - type: choice
    question: Why use try-with-resources around a BufferedReader?
    options:
      - "It makes reading faster"
      - "It guarantees close() is called even when an exception is thrown"
      - "It converts IOException into RuntimeException"
      - "It is required by the compiler for every reader"
    answer: 1
    explanation: Any AutoCloseable declared in the try header is closed automatically, in reverse order, whatever happens in the block.
  - type: choice
    question: You must process a 4 GB log file. Which approach is safest?
    options: ["Files.readString(path)", "Files.readAllLines(path)", "Files.lines(path) or a BufferedReader loop", "new String(Files.readAllBytes(path))"]
    answer: 2
    explanation: The first, second and fourth load the whole file into memory. Line-by-line processing keeps memory use small.
  - type: output
    question: What does this print?
    code: |
      Path p = Path.of("reports", "2025", "march.csv");
      System.out.println(p.getFileName() + " " + p.getParent().getFileName() + " " + p.getNameCount());
    answer: "march.csv 2025 3"
    explanation: getFileName is the last element, the parent is reports/2025 whose last element is 2025, and the path has three name elements.
  - type: output
    question: What does this print?
    code: |
      Path base = Path.of("uploads");
      Path wanted = base.resolve("../secret.txt").normalize();
      System.out.println(wanted.getFileName() + " " + wanted.startsWith(base));
    answer: "secret.txt false"
    explanation: normalize() removes the "uploads/.." pair, leaving only secret.txt, which is no longer inside uploads. This is the check that stops path traversal.
  - type: choice
    question: "A program calls `Files.writeString(path, \"new\\n\")` on a file that already has ten lines, with no extra options. What is in the file afterwards?"
    options:
      - "The ten old lines followed by new"
      - "Only the line new, because the old content is replaced"
      - "The line new followed by the ten old lines"
      - "Nothing changes and an exception is thrown because the file exists"
    answer: 1
    explanation: By default writeString creates the file or truncates the existing one. Use StandardOpenOption.APPEND to add to the end.
exercise:
  prompt: >
    To keep the sandbox safe, this exercise reads "file content" from standard input with a BufferedReader - the
    exact same code you would use with `Files.newBufferedReader(path)`. Each line is `name,amount` (a CSV without a
    header). Some lines are blank or broken. Print the number of valid rows and the total amount, like
    `rows=3 total=750`. Skip blank lines and lines whose amount is not a number. Use try-with-resources.
  language: java
  input: "rina,200\n\nomar,abc\nmim,300\nkarim,250\nbroken-line\n"
  starter: |
    import java.io.*;

    public class Main {
        public static void main(String[] args) throws IOException {
            BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
            int rows = 0;
            int total = 0;
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split(",");
                total += Integer.parseInt(parts[1]);
                rows++;
            }
            System.out.println("rows=" + rows + " total=" + total);
        }
    }
  expectedOutput: "rows=3 total=750"
  hint: Check parts.length == 2, wrap Integer.parseInt in try/catch NumberFormatException, and put the reader in try ( ... ).
  solution: |
    import java.io.*;
    import java.nio.charset.StandardCharsets;

    public class Main {
        public static void main(String[] args) throws IOException {
            int rows = 0;
            int total = 0;
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(System.in, StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    if (line.isBlank()) continue;
                    String[] parts = line.split(",");
                    if (parts.length != 2) continue;
                    try {
                        total += Integer.parseInt(parts[1].trim());
                        rows++;
                    } catch (NumberFormatException e) {
                        // skip the bad row; a real program would log it
                    }
                }
            }
            System.out.println("rows=" + rows + " total=" + total);
        }
    }
---

## Why it matters

Sooner or later every program touches files: reading a CSV export from the accounts team, writing a daily report,
loading configuration, appending to a log, importing 50,000 students from a spreadsheet. File code is also where
beginners leak resources (files left open until the OS refuses to open more), corrupt Bangla text by using the
wrong encoding, or crash the server by loading a 4 GB file into memory. Doing it right is a small amount of
knowledge with a big payoff.

## The simple explanation

Modern Java file handling lives in `java.nio.file` (NIO.2, Java 7+):

* **`Path`** - *where* a file is. `Path.of("data", "students.csv")` builds a path using the right separator for
  the operating system (`\` on Windows, `/` on Linux). A Path is just an address; the file may not exist.
* **`Files`** - static methods that *do* things: `exists`, `createDirectories`, `readString`, `writeString`,
  `readAllLines`, `lines`, `newBufferedReader`, `newBufferedWriter`, `copy`, `move`, `delete`, `size`.
* **Charset** - bytes on disk become characters only through an encoding. Always use UTF-8
  (`StandardCharsets.UTF_8`). Since Java 18 UTF-8 is also the default charset, but being explicit documents your
  intent and protects code that runs on older JVMs.
* **try-with-resources** - `try (var reader = ...) { ... }` closes the reader automatically, even if an
  exception is thrown.
* **`IOException`** - a checked exception: the disk may be full, the file may be missing (`NoSuchFileException`)
  or locked. You must catch it or declare `throws IOException`.

Small file? `Files.readString` / `Files.writeString`. Big file? Read **line by line** with `BufferedReader` or
`Files.lines` (which returns a lazy `Stream<String>` that must also be closed).

## Real-world analogy

A `Path` is a street address written on paper - writing it down does not build the house. `Files` is the courier
who actually goes there to deliver or collect. A `BufferedReader` is like reading a long book one page at a time
instead of photocopying the whole book first. And try-with-resources is the library rule "return the book on your
way out" enforced by the door itself: whatever happens inside, you cannot leave holding it.

## Visual explanation

```text
 your code         java.nio.file                 operating system
 +---------+     +-----------------------+      +-------------------+
 | Path.of | --> | Files.newBufferedReader| -->  | data/students.csv |
 +---------+     +-----------+-----------+      +-------------------+
                             |  bytes --(UTF-8 decoder)--> chars
                             v
                 readLine() "Rina,Dhaka,9"   one line at a time
                             |
                 try-with-resources: close() always runs at the end
```

## Code example

This example creates a folder and files, so it is marked `norun` in the browser sandbox. Copy it into your IDE
and run it there.

```java norun
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.List;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) {
        Path dir = Path.of("reports");
        Path file = dir.resolve("students.csv");

        try {
            Files.createDirectories(dir);                                   // no error if it exists
            Files.writeString(file, "name,city,score\nRina,Dhaka,88\nOmar,Khulna,72\n",
                    StandardCharsets.UTF_8);

            // 1. small file: read everything at once
            List<String> lines = Files.readAllLines(file, StandardCharsets.UTF_8);
            System.out.println("Lines: " + lines.size());

            // 2. large file: stream it lazily, and close the stream
            try (Stream<String> stream = Files.lines(file, StandardCharsets.UTF_8)) {
                double avg = stream.skip(1)                                 // skip the header
                        .mapToInt(l -> Integer.parseInt(l.split(",")[2]))
                        .average().orElse(0);
                System.out.println("Average score: " + avg);
            }

            // 3. append with a BufferedWriter
            try (BufferedWriter out = Files.newBufferedWriter(file, StandardCharsets.UTF_8,
                    StandardOpenOption.APPEND)) {
                out.write("Mim,Sylhet,95");
                out.newLine();
            }

            // 4. classic line-by-line loop
            try (BufferedReader in = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
                String line;
                while ((line = in.readLine()) != null) {
                    System.out.println("> " + line);
                }
            }
            System.out.println("Size: " + Files.size(file) + " bytes");
        } catch (NoSuchFileException e) {
            System.err.println("Missing file: " + e.getFile());
        } catch (IOException e) {
            System.err.println("I/O problem: " + e.getMessage());
        }
    }
}
```

Paths themselves are pure values, so this part runs anywhere:

```java
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) {
        Path p = Path.of("reports", "2025", "march.csv");
        System.out.println(p.getFileName());
        System.out.println(p.getParent().getFileName());
        System.out.println(p.resolveSibling("april.csv").getFileName());
        System.out.println(p.toString().endsWith(".csv"));
    }
}
```

## Step-by-step walkthrough

1. `dir.resolve("students.csv")` joins two paths safely - never glue paths with `+ "/" +`.
2. `Files.createDirectories` creates the folder and any missing parents, and does nothing if it already exists.
3. `Files.writeString` creates (or overwrites) the file with the given text in UTF-8.
4. `Files.readAllLines` returns a `List<String>` - convenient, but the whole file is in memory.
5. `Files.lines` returns a lazy stream. It holds an open file handle, so it sits in a try-with-resources block.
   `skip(1)` drops the header and the rest is ordinary stream code.
6. `StandardOpenOption.APPEND` adds to the end instead of overwriting. `newLine()` writes the platform line
   separator.
7. The `while ((line = in.readLine()) != null)` idiom reads until the end of the file, where `readLine` returns
   `null`.
8. The specific `NoSuchFileException` is caught before the general `IOException` - catch blocks go from specific
   to general.

## Another worked example

The first example worked with one file that it had created itself. A very common real job is different: **a folder
receives many files** (one sales CSV per branch), and you must combine them into one report without leaving a
half-written report behind. This also needs a real file system, so run it in your IDE. It uses a temporary folder,
so it does not clutter your project.

```java norun
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("sales");
        Files.writeString(dir.resolve("dhaka.csv"), "rice,5\noil,2\n");
        Files.writeString(dir.resolve("sylhet.csv"), "rice,3\ndal,4\n");
        Files.writeString(dir.resolve("notes.txt"), "not a sales file\n");

        List<Path> csvFiles;
        try (Stream<Path> entries = Files.list(dir)) {              // must be closed, like Files.lines
            csvFiles = entries.filter(p -> p.toString().endsWith(".csv")).sorted().toList();
        }

        Map<String, Integer> totals = new TreeMap<>();
        for (Path csv : csvFiles) {
            for (String line : Files.readAllLines(csv)) {
                String[] parts = line.split(",");
                totals.merge(parts[0], Integer.parseInt(parts[1]), Integer::sum);
            }
        }

        Path temp = dir.resolve("report.tmp");
        Files.write(temp, totals.entrySet().stream().map(e -> e.getKey() + "=" + e.getValue()).toList());
        Path report = Files.move(temp, dir.resolve("report.txt"), StandardCopyOption.REPLACE_EXISTING);

        System.out.println("Files read: " + csvFiles.size());
        System.out.println(Files.readAllLines(report));
        System.out.println("Temp left? " + Files.exists(temp));
    }
}
```

What is new here:

* `Files.list` gives the entries of one folder as a lazy stream. The filter keeps only `.csv` files, so
  `notes.txt` is ignored, and `sorted()` makes the order predictable.
* `Map.merge` adds a quantity to a product that is already there, or inserts it if it is new.
* The report is written to `report.tmp` first and then **renamed**. A reader never sees a half-written
  `report.txt`, even if the program crashes while writing.
* The output is `Files read: 2`, then `[dal=4, oil=2, rice=8]`, then `Temp left? false`.

## Common mistakes

* **Not closing streams/readers.** On Windows an unclosed file cannot be deleted or renamed, and a server that
  leaks handles eventually fails with "Too many open files". Use try-with-resources every time.
* **Relying on the platform charset.** Text written on one machine and read on another turns `বাংলা` into
  garbage. Pass `StandardCharsets.UTF_8` explicitly.
* **Hard-coded separators and absolute paths.** `"C:\\Users\\rina\\data.csv"` works on one laptop only. Use
  `Path.of(...)`, `resolve`, and paths relative to a configurable base directory.
* **Reading huge files with `readAllLines`.** Stream them instead.
* **Swallowing `IOException`.** An empty `catch` hides the reason a report is missing. At least log the message
  and the path.
* **Path traversal.** If a user supplies a file name, `base.resolve(userInput)` could escape the folder with
  `../../`. Normalise and check `resolved.startsWith(base)` before using it.

## Try it yourself

Three short drills. The first runs in the Playground; the other two need your IDE because they create files.

1. **Take a path apart.** For `Path.of("home", "mim", "notes", "todo.txt")` print the file name, the parent's file
   name and `getNameCount()`, each on its own line. *Expected:* `todo.txt`, `notes`, `4`.
2. **Count lines.** Write `"one\ntwo\n\nfour\n"` to a file, then count the lines that are not blank with
   `Files.lines` inside try-with-resources. *Expected:* `3`.
3. **Append twice.** Delete the file if it exists, then add the line `hello` to it twice using
   `Files.writeString(path, "hello\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND)` and print
   `Files.readAllLines(path)`. *Expected:* `[hello, hello]`, however many times you run the program.

If a file does not appear where you expect, print `path.toAbsolutePath()` - relative paths start from the folder the
program was launched in.

## Mini assignment

In your IDE, write a program that reads `scores.csv` (create it yourself with a header and ten rows of
`name,subject,score`), skips invalid rows, and writes `summary.txt` containing the average score per subject
(use a `Map` and streams), sorted by subject. Handle these situations with clear messages: the input file is
missing, a row has too few columns, a score is not a number. Run it twice and make sure the second run overwrites
`summary.txt` instead of appending.

## Summary

* `Path` describes a location; `Files` performs the operations.
* Always specify UTF-8 and always close resources with try-with-resources.
* Small files: `readString`/`writeString`. Large files: `BufferedReader` or `Files.lines`, line by line.
* `IOException` is checked - handle it with a useful message.
* Next module: the **Date and Time API**, because almost every file you read has a date column.
