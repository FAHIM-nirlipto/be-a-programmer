---
id: java-setup
title: Installing JDK 21 and Setting Up Your Tools
module: java-setup
order: 1
difficulty: beginner
minutes: 35
language: java
prerequisites: [java-jdk-jvm-jre]
objectives:
  - Install JDK 21 on Windows, Linux or macOS and verify it from a terminal.
  - Set JAVA_HOME and PATH correctly and explain why each one matters.
  - Compile and run a program with javac and java, and with the single-file launcher.
  - Open and run a Java project in IntelliJ IDEA or VS Code.
challenges: [java-setup-ch-two-javas, java-setup-ch-run-command]
quiz:
  - type: choice
    question: You typed `javac -version` and the terminal says "javac is not recognized" (or "command not found"). What is the most likely cause?
    options:
      - "Your Java code has a syntax error"
      - "The JDK's bin folder is not on your PATH (or no JDK is installed)"
      - "javac only works inside IntelliJ"
      - "You need an internet connection to compile"
    answer: 1
    explanation: The shell finds programs by searching the folders listed in PATH. If the JDK's bin folder is not there, javac cannot be found.
  - type: choice
    question: What should JAVA_HOME point to?
    options:
      - "The bin folder inside the JDK, e.g. C:\\Java\\jdk-21\\bin"
      - "The JDK installation folder itself, e.g. C:\\Java\\jdk-21"
      - "The folder that contains your Main.java"
      - "The IntelliJ installation folder"
    answer: 1
    explanation: JAVA_HOME is the root of the JDK. Tools such as Maven and Gradle append \bin themselves. PATH is where you add the bin folder.
  - type: choice
    question: Which command compiles AND runs a single-file program in one step (Java 11+)?
    options: ["javac Main", "java Main.java", "run Main.java", "jar Main.java"]
    answer: 1
    explanation: The source-file launcher compiles Main.java in memory and runs it, without leaving a .class file. Great for small experiments.
  - type: output
    question: After `javac Main.java` succeeds, you run `java Main` with this program. What is printed?
    code: |
      public class Main {
          public static void main(String[] args) {
              System.out.println("Setup OK");
          }
      }
    answer: "Setup OK"
    explanation: javac produced Main.class; java Main ran it and printed the text.
  - type: output
    question: What does this print on a correctly installed JDK 21?
    code: |
      public class Main {
          public static void main(String[] args) {
              System.out.println(System.getProperty("java.class.version"));
          }
      }
    answer: "65.0"
    explanation: Every Java release has its own class file version. Java 17 writes and runs up to 61, Java 21 up to 65.
  - type: choice
    question: A program compiles fine with `javac`, but `java Main` fails with `UnsupportedClassVersionError`. What is the most likely cause?
    options:
      - "The source code has a missing semicolon"
      - "javac and java come from different JDK versions, and java is the older one"
      - "Main.java is in the wrong folder"
      - "JAVA_HOME contains a space"
    answer: 1
    explanation: A newer javac wrote a class file that the older java cannot read. Compare `javac -version` with `java -version` and fix the PATH order.
exercise:
  prompt: >
    Write the "installation check" program you will run after installing the JDK. It must print exactly
    `JDK works!` on the first line and `Running on Java 21` on the second line. Read the major version from
    `Runtime.version().feature()` instead of typing 21 by hand.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            System.out.println("JDK works!");
            // TODO: print "Running on Java " followed by the runtime's major version
        }
    }
  expectedOutput: |
    JDK works!
    Running on Java 21
  hint: '"Running on Java " + Runtime.version().feature() builds the second line.'
  solution: |
    public class Main {
        public static void main(String[] args) {
            System.out.println("JDK works!");
            System.out.println("Running on Java " + Runtime.version().feature());
        }
    }
---

## Why it matters

The browser playground in this academy is great for learning, but real Java work happens on your own machine: in
a terminal, in an IDE, with build tools such as Maven and Gradle. Almost every "my project does not start" problem
in the first months comes from a broken installation - the wrong Java version, a missing `JAVA_HOME`, two JDKs
fighting on the `PATH`. Spend thirty careful minutes now and you avoid days of confusion later.

## The simple explanation

Setting up Java is four steps:

1. **Install a JDK 21 build** (we recommend Eclipse Temurin from adoptium.net; Oracle OpenJDK, Amazon Corretto
   and Microsoft Build of OpenJDK are also fine and free).
2. **Set `JAVA_HOME`** - an environment variable holding the JDK's root folder. Build tools and IDEs read it.
3. **Put `JAVA_HOME/bin` on your `PATH`** - so the terminal can find `java`, `javac` and `jshell`.
4. **Verify** with `java -version` and `javac -version`. Both must say 21.

### Windows 10/11

* Download the Temurin 21 **.msi** installer (x64). During installation enable the options *Set JAVA_HOME
  variable* and *Add to PATH*.
* Or with winget: `winget install EclipseAdoptium.Temurin.21.JDK`.
* Manual setup (zip install): open *Start → "Edit the system environment variables" → Environment Variables*.
  Create `JAVA_HOME` = `C:\Program Files\Eclipse Adoptium\jdk-21.x.x-hotspot` (your real folder), then edit `Path`
  and add `%JAVA_HOME%\bin`. Move it above any older Java entry.
* **Close and reopen** the terminal - environment changes only reach new windows.

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install openjdk-21-jdk
# JAVA_HOME (add to ~/.bashrc or ~/.zshrc):
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export PATH="$JAVA_HOME/bin:$PATH"
```

On Fedora use `sudo dnf install java-21-openjdk-devel`. If several JDKs are installed, `sudo update-alternatives
--config java` chooses the default. SDKMAN (`sdk install java 21-tem`) is a handy tool to switch versions.

### macOS

```bash
brew install --cask temurin@21
# add to ~/.zshrc:
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
export PATH="$JAVA_HOME/bin:$PATH"
```

Or download the `.pkg` installer from adoptium.net (choose *aarch64* for Apple Silicon M-series Macs, *x64* for
Intel Macs).

### Verify (all systems)

```bash
java -version      # openjdk version "21.0.x" ...
javac -version     # javac 21.0.x
echo $JAVA_HOME    # Windows PowerShell: echo $env:JAVA_HOME
```

## Real-world analogy

Installing a JDK is like moving a toolbox into a new workshop. Buying the toolbox (the installer) is not enough.
You also put a sign on the door saying where the toolbox lives (`JAVA_HOME`) so visiting workers like Maven and
IntelliJ can find it, and you hang the most used tools on the wall next to the workbench (`PATH`) so you can grab
`javac` without walking to the storeroom every time. If two old toolboxes are also lying around, you must make sure
everyone reaches for the right one.

## Visual explanation

```text
 JAVA_HOME = C:\Program Files\Eclipse Adoptium\jdk-21.0.5-hotspot
                    |
                    +-- bin\       <-- add THIS to PATH
                    |     java.exe  javac.exe  jar.exe  jshell.exe
                    +-- lib\       (standard library modules)
                    +-- conf\

 Terminal: "javac"  -> searches each PATH folder in order -> finds JAVA_HOME\bin\javac.exe
```

## Code example

Create a folder such as `java-practice`, save this as `Main.java` inside it, then run the commands below in a
terminal opened in that folder. (You can also press **Run** here.)

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("JDK is installed correctly.");
        System.out.println("Java home: " + System.getProperty("java.home"));
        System.out.println("Version  : " + Runtime.version());
    }
}
```

```bash
javac Main.java      # compile: creates Main.class
java Main            # run the class (no .class extension!)
java Main.java       # Java 11+: compile in memory and run, one step
```

### IDEs

* **IntelliJ IDEA Community Edition** (free, from jetbrains.com): *New Project → Java*, choose *JDK 21* in the JDK
  dropdown (it can even download one for you), tick *Add sample code*, then click the green ▶ next to `main`.
  If you see "Project JDK is not defined", open *File → Project Structure → Project* and select JDK 21.
* **VS Code**: install the *Extension Pack for Java* (by Microsoft). Open your folder, open `Main.java` and click
  *Run* above `main`. The extension reads `JAVA_HOME`; the command *Java: Configure Java Runtime* shows which JDK
  it uses.

## Step-by-step walkthrough

1. `javac Main.java` - the shell searches `PATH`, finds `javac` in `JAVA_HOME\bin`, and compiles. No output means
   success; a new `Main.class` appears in the folder.
2. `java Main` - starts a JVM and runs the class `Main`. You pass the **class name**, not the file name, so writing
   `java Main.class` is an error.
3. `System.getProperty("java.home")` prints which JDK is actually running - perfect for spotting "wrong Java"
   problems.
4. `Runtime.version()` prints the full version such as `21.0.5+11-LTS`.
5. `java Main.java` uses the **source-file launcher**: it compiles in memory and runs immediately. Use it for
   quick experiments; real projects use `javac` (or Maven/Gradle) so the compiled classes can be packaged.

## Another worked example

The first program showed *where* Java lives. This one answers a different question that comes up on a colleague's
machine: *is this a full JDK, and which class files can it run?* Save it as `Main.java` and run it with
`java Main.java`.

```java
import javax.tools.ToolProvider;

public class Main {
    public static void main(String[] args) {
        // the major version of the Java that is running this program
        int major = Runtime.version().feature();

        // a compiler object exists only when a full JDK is running
        boolean hasCompiler = ToolProvider.getSystemJavaCompiler() != null;

        // the newest class file format this Java can read
        String classVersion = System.getProperty("java.class.version");

        System.out.println("Running Java " + major);
        System.out.println("Compiler available: " + hasCompiler);
        System.out.println("Class file version: " + classVersion);
    }
}
```

What is new here:

* **`ToolProvider.getSystemJavaCompiler()`** gives you the compiler that is built into the JDK. On a runtime-only
  installation it returns `null`, which means "there is no compiler here".
* **Class file version** is a number stamped into every `.class` file. Java 21 uses `65`; Java 17 uses `61`. An
  older `java` refuses a newer file with `UnsupportedClassVersionError` - the classic symptom of two JDKs on one
  machine.
* **`import`** at the top tells the compiler where `ToolProvider` comes from.
* On JDK 21 the output is exactly `Running Java 21`, `Compiler available: true` and `Class file version: 65.0`, on
  three lines.

## Common mistakes

* **Not reopening the terminal** after changing environment variables. The old window still has the old `PATH`.
* **Pointing `JAVA_HOME` at the `bin` folder.** It must be the JDK root; `PATH` gets the `bin` folder.
* **An older Java earlier on `PATH`.** On Windows, `C:\Program Files\Common Files\Oracle\Java\javapath` can shadow
  your JDK. Run `where java` (Windows) or `which -a java` (Linux/macOS) to see every match in order.
* **Running `java Main.class` or `java main`.** Use the exact class name, case-sensitive: `java Main`.
* **Saving the file as `Main.java.txt`.** Windows hides known extensions by default; turn on *File name
  extensions* in Explorer.
* **IDE using a different JDK than the terminal.** Check the project SDK setting in the IDE.

## Try it yourself

Three short drills. Do them in a terminal on your own machine.

1. **Find every Java.** Run `where java` (Windows) or `which -a java` (Linux/macOS). *Expected:* the first line of
   the list is inside your JDK 21 folder.
2. **Make a classic mistake on purpose.** Compile `Main.java` with `javac`, then run `java Main.class`.
   *Expected:* `Error: Could not find or load main class Main.class`.
3. **Compile for an older Java.** Run `javac --release 17 Main.java`, then `javap -v Main.class` and look near the
   top. *Expected:* `major version: 61`.

If a command behaves strangely, run `java -version` and `javac -version` first - most setup puzzles are solved by
those two lines.

## Mini assignment

Install JDK 21 on your machine. Take a screenshot (or copy the text) of `java -version`, `javac -version` and
your `JAVA_HOME` value. Create `Main.java` from the code example, compile it with `javac`, list the folder to see
`Main.class`, run it with `java Main`, then delete `Main.class` and run `java Main.java`. Finally open the same
folder in IntelliJ or VS Code and run it there. Write one sentence describing any error you met and how you fixed
it - that note will help you help others later.

## Summary

* Install a **JDK 21** build (Temurin, Oracle OpenJDK, Corretto, Microsoft) - not just a runtime.
* `JAVA_HOME` = JDK root folder; add `JAVA_HOME/bin` to `PATH`; reopen the terminal.
* Verify with `java -version` and `javac -version`; both must report 21.
* `javac Main.java` then `java Main`, or `java Main.java` for one-step runs.
* IntelliJ IDEA Community and VS Code with the Java Extension Pack are both excellent free IDEs.
* Next: write and understand your first real program, Hello World, line by line.
