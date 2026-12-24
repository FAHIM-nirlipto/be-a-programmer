---
id: java-jvm-memory
title: JVM Memory
module: java-jvm-memory
order: 1
difficulty: advanced
minutes: 40
language: java
prerequisites: [java-concurrency]
objectives:
  - Describe the JVM memory areas - stack, heap, metaspace - and what lives in each.
  - Explain the difference between a primitive value and a reference.
  - Tell a StackOverflowError from an OutOfMemoryError and know the usual causes.
  - Use -Xmx, -Xms and -Xss and read basic memory numbers from Runtime.
challenges: [java-jvm-memory-ch-stack-or-heap]
quiz:
  - type: choice
    question: Where is the object created by `new StringBuilder()` stored?
    options: ["On the stack of the calling thread", "On the heap", "In metaspace", "In the CPU cache only"]
    answer: 1
    explanation: Objects live on the heap. The local variable that refers to it lives on the stack.
  - type: choice
    question: A recursive method without a base case crashes. Which error do you expect?
    options: ["OutOfMemoryError: Java heap space", "StackOverflowError", "NullPointerException", "ClassNotFoundException"]
    answer: 1
    explanation: Each call adds a frame to the thread's stack. Infinite recursion fills the stack, not the heap.
  - type: output
    question: What does this print?
    code: |
      static void change(int n, int[] arr) { n = 99; arr[0] = 99; }
      // in main:
      int x = 1; int[] a = {1};
      change(x, a);
      System.out.println(x + " " + a[0]);
    answer: "1 99"
    explanation: Java passes copies. The copy of x is changed locally; the copy of the reference still points to the same array on the heap.
  - type: choice
    question: What does -Xmx512m do?
    options: ["Sets the maximum heap size to 512 MB", "Sets the stack size of each thread", "Limits metaspace", "Sets the initial heap size"]
    answer: 0
    explanation: -Xmx is the maximum heap, -Xms the initial heap, -Xss the per-thread stack size.
  - type: choice
    question: Since Java 8, where is class metadata (method bytecode, class structure) stored?
    options: ["PermGen inside the heap", "Metaspace in native memory", "On each thread's stack", "In the String pool"]
    answer: 1
    explanation: Metaspace replaced PermGen in Java 8 and uses native memory, growing as classes are loaded.
  - type: output
    question: What does this print?
    code: |
      static void edit(StringBuilder sb) {
          sb.append("1");
          sb = new StringBuilder("new");
          sb.append("2");
      }
      // in main:
      StringBuilder text = new StringBuilder("a");
      edit(text);
      System.out.println(text);
    answer: "a1"
    explanation: The first append changes the object the caller also sees. The assignment only points the local parameter at another object, so the second append is invisible to the caller.
  - type: choice
    question: "Inside a method you write `int[] data = new int[1000];`. After the method returns (and nothing else kept the array), what is true?"
    options:
      - "Both the array and the variable are removed with the stack frame immediately"
      - "The variable disappears with the frame; the array stays on the heap until the garbage collector reclaims it"
      - "The array moves to metaspace"
      - "The array stays for the whole life of the program"
    answer: 1
    explanation: Only the frame is popped at return. The array object is now unreachable, and its memory is freed at some later collection.
exercise:
  prompt: >
    The method `countDown` should print how many calls it made for n = 1,000,000, but it recurses once per number and
    throws StackOverflowError with the default stack size. Rewrite it with a loop (no recursion) so the program
    prints `calls=1000000`.
  language: java
  starter: |
    public class Main {
        static int countDown(int n) {
            if (n == 0) return 0;
            return 1 + countDown(n - 1);
        }

        public static void main(String[] args) {
            System.out.println("calls=" + countDown(1_000_000));
        }
    }
  expectedOutput: "calls=1000000"
  hint: A for or while loop uses one stack frame no matter how large n is. Keep a counter variable.
  solution: |
    public class Main {
        static int countDown(int n) {
            int calls = 0;
            while (n > 0) {
                calls++;
                n--;
            }
            return calls;
        }

        public static void main(String[] args) {
            System.out.println("calls=" + countDown(1_000_000));
        }
    }
---

## Why it matters

"The service died with `OutOfMemoryError` at 3 a.m." and "why does this recursion crash?" are questions every
backend developer meets. You cannot fix them - or even read the crash report - without a mental model of where the
JVM keeps things. Memory also explains everyday Java behaviour that confuses beginners: why changing an object
inside a method is visible to the caller but changing an `int` is not, why two variables can point to the same
list, and why containers in Docker need `-Xmx` settings. Interviewers ask "stack vs heap?" in almost every Java
interview.

## The simple explanation

When you run `java Main`, the JVM asks the operating system for memory and divides it into areas:

| Area | Shared? | What lives there | When it fills up |
|---|---|---|---|
| **Stack** (one per thread) | no | a *frame* per method call: local variables, parameters, primitive values and *references* | `StackOverflowError` |
| **Heap** | yes, all threads | every object and array created with `new` (including Strings) | `OutOfMemoryError: Java heap space` |
| **Metaspace** | yes | class metadata: class structure, method bytecode, constant pools (static field values are on the heap) | `OutOfMemoryError: Metaspace` |
| Code cache, native memory | yes | JIT-compiled machine code, thread stacks, direct buffers | various |

A **primitive** (`int`, `double`, `boolean`...) is stored directly in its variable. A **reference** is like an
arrow pointing to an object on the heap. Java always passes arguments **by value** - for objects, the value that
is copied is the reference, so both caller and method point to the *same* object.

A stack frame disappears as soon as its method returns, so local variables are cleaned up automatically. Heap
objects stay until the **garbage collector** finds that nothing references them any more (next module).

Useful JVM options:

* `-Xms256m` - initial heap size; `-Xmx1g` - maximum heap size.
* `-Xss1m` - stack size per thread (deep recursion needs more; thousands of platform threads need less).
* `-XX:MaxRAMPercentage=75` - in containers, size the heap as a percentage of the container's memory limit.

## Real-world analogy

The **heap** is a big shared warehouse full of boxes (objects). Each worker (thread) has a small personal clipboard
(the **stack**). On the clipboard they write short-lived notes: numbers (primitives) and *shelf locations* of boxes
in the warehouse (references). When a worker finishes a task, they tear off that page (the frame is popped). If a
worker keeps adding pages forever, the clipboard overflows (`StackOverflowError`). If everyone keeps ordering boxes
and nobody throws any away, the warehouse fills up (`OutOfMemoryError`). **Metaspace** is the office binder with
the blueprints of every kind of box.

## Visual explanation

```text
 Thread "main" stack                      Heap (shared)
 +---------------------------+
 | frame: change(n, arr)     |
 |   n   = 99      (int)     |
 |   arr = ref ------------------+
 +---------------------------+   |        +-------------------+
 | frame: main(args)         |   +------> | int[] {99}        |
 |   x = 1         (int)     |   |        +-------------------+
 |   a = ref ------------------+-+        +-------------------+
 |   name = ref ------------------------> | String "Rina"     |
 +---------------------------+            +-------------------+
                                          Metaspace: class Main, class String ...
```

## Code example

```java
import java.util.*;

public class Main {
    static int depth = 0;

    static void recurse() {
        depth++;
        recurse();                       // no base case: every call adds a frame
    }

    static void rename(StringBuilder sb, String s, int n) {
        sb.append(" Khan");              // changes the shared heap object
        s = s + " Khan";                 // creates a NEW String; only the local copy changes
        n = n + 1;                       // primitive copy
    }

    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("Ayesha");
        String s = "Ayesha";
        int n = 1;
        rename(sb, s, n);
        System.out.println(sb + " | " + s + " | " + n);

        List<String> a = new ArrayList<>();
        List<String> b = a;              // two references, ONE list
        b.add("shared");
        System.out.println(a + " same object? " + (a == b));

        try {
            recurse();
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError after more than 1000 frames: " + (depth > 1000));
        }

        Runtime rt = Runtime.getRuntime();
        long maxMb = rt.maxMemory() / (1024 * 1024);
        System.out.println("Max heap is set: " + (maxMb > 0));
    }
}
```

## Step-by-step walkthrough

1. `sb`, `s` and `n` are local variables in `main`'s frame. `sb` and `s` hold references to heap objects; `n`
   holds the number 1 itself.
2. `rename` receives *copies* of all three values. `sb.append` follows the copied reference to the same
   `StringBuilder` and changes it - the caller sees `Ayesha Khan`.
3. `s = s + " Khan"` builds a new String and points the *local* copy at it. Strings are immutable, so the caller's
   `s` still says `Ayesha`. `n` stays `1`. Output: `Ayesha Khan | Ayesha | 1`.
4. `List<String> b = a;` copies the reference, not the list. Adding through `b` is visible through `a`, and
   `a == b` is `true`.
5. `recurse()` pushes frames until the thread's stack is full. The JVM throws `StackOverflowError` - an `Error`,
   not an `Exception`. Catching it here is only for the demo; in real code you fix the recursion.
6. `Runtime.maxMemory()` reports the maximum heap (the `-Xmx` value, or a default based on machine memory). This
   validator runs Java with `-Xmx256m`.

## Another worked example

The first example showed a stack overflow as a mistake. Sometimes the recursion is **correct** but the data is
simply too deep: a chain of a million linked records (replies to replies, or manager of manager). The cure is to
keep the "what is left to do" list yourself, on the heap, where there is far more room.

```java
import java.util.*;

public class Main {
    record Node(int value, Node next) {}

    static long sumRecursive(Node n) {
        if (n == null) return 0;                  // the base case is correct
        return n.value() + sumRecursive(n.next());
    }

    public static void main(String[] args) {
        Node head = null;
        for (int i = 1; i <= 1_000_000; i++) {
            head = new Node(i, head);             // a million small objects on the heap
        }

        try {
            System.out.println(sumRecursive(head));
        } catch (StackOverflowError e) {
            System.out.println("recursion: stack is too small");
        }

        Deque<Node> todo = new ArrayDeque<>();    // our own stack, living on the heap
        todo.push(head);
        long sum = 0;
        while (!todo.isEmpty()) {
            Node n = todo.pop();
            sum += n.value();
            if (n.next() != null) todo.push(n.next());
        }
        System.out.println("loop: " + sum);
        head = null;                              // the chain is now unreachable
        System.out.println("head is " + head);
    }
}
```

What is new here:

* A base case does not save you from depth. A million nested calls need a million frames at once, and the output
  starts with `recursion: stack is too small`.
* `ArrayDeque` is an ordinary object, so its contents grow on the heap. The same work now uses one stack frame and
  prints `loop: 500000500000`.
* For a tree you would push **both** children onto the deque; the pattern stays the same.
* `head = null` removes the last reference to the chain, so the garbage collector may reclaim all the nodes. The
  last line is `head is null`.

## Common mistakes

* **"Java passes objects by reference."** It passes *references by value*. Reassigning a parameter never affects
  the caller; mutating the object it points to does.
* **Fixing `StackOverflowError` by only raising `-Xss`.** Usually the real bug is missing or wrong base cases, or a
  recursion that should be a loop (Java has no tail-call optimisation).
* **Fixing `OutOfMemoryError` by only raising `-Xmx`.** If memory grows without limit (a leak), a bigger heap only
  delays the crash. Take a heap dump (`-XX:+HeapDumpOnOutOfMemoryError`) and find who holds the objects.
* **Catching `Throwable`/`Error` routinely.** Errors signal that the JVM is in trouble; let them surface and fix
  the cause.
* **Ignoring container limits.** Old JVMs ignored Docker memory limits; modern ones (Java 10+) respect them, but you
  should still set `-XX:MaxRAMPercentage` or `-Xmx` consciously.
* **Huge objects on purpose.** Loading a whole 2 GB file into a `byte[]` needs 2 GB of heap. Stream it instead.

## Try it yourself

Three short drills. Predict each result on paper first, then run it.

1. **Swap that does not swap.** Write `static void swap(int a, int b)` that exchanges its parameters, call it with
   `x = 1, y = 2` and print `x + " " + y`. *Expected:* `1 2`.
2. **Swap that does.** Write `static void swapFirstTwo(int[] arr)` and call it on `{1, 2, 3}`, then print
   `Arrays.toString(arr)`. *Expected:* `[2, 1, 3]`.
3. **Copy or alias?** Create `List<Integer> a = new ArrayList<>(List.of(1))`, then `b = a` and
   `c = new ArrayList<>(a)`. Add `2` to `a` and print `a.size() + " " + b.size() + " " + c.size()`.
   *Expected:* `2 2 1`.

If your prediction was wrong, draw the two boxes - stack frame on the left, heap objects on the right - and draw
one arrow for every reference.

## Mini assignment

Write three tiny programs and run them from the terminal with different flags. (1) A recursive factorial; find the
largest input that works with `-Xss256k` and with `-Xss4m`. (2) A loop that keeps adding 1 MB `byte[]` arrays to a
static `List` and prints the count; run with `-Xmx64m` and with `-Xmx256m` and note when it crashes. (3) Repeat
(2) with `-XX:+HeapDumpOnOutOfMemoryError` and open the `.hprof` file in VisualVM or IntelliJ's profiler to see
which object holds the arrays. Write down what each error message said.

## Summary

* Each thread has its own **stack** of frames with locals and references; all objects live on the shared **heap**;
  class metadata lives in **metaspace**.
* Java is pass-by-value; for objects the value is a reference.
* Too-deep recursion -> `StackOverflowError`; too many live objects -> `OutOfMemoryError`.
* `-Xms`/`-Xmx` size the heap, `-Xss` sizes thread stacks.
* Next module: **garbage collection** - how the JVM frees heap objects that nobody references any more.
