---
id: java-multithreading
title: Multithreading
module: java-multithreading
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [java-date-time]
objectives:
  - Explain what a thread is and why programs use more than one.
  - Create threads with Runnable and lambdas, and know why start() differs from run().
  - Wait for threads with join() and describe the main thread states.
  - Use Java 21 virtual threads through an ExecutorService.
challenges: [java-multithreading-ch-predict-join]
quiz:
  - type: choice
    question: What is the difference between thread.start() and thread.run()?
    options:
      - "There is no difference"
      - "start() creates a new thread that calls run(); calling run() directly executes it on the current thread"
      - "run() is faster because it skips the scheduler"
      - "start() can be called many times on the same Thread"
    answer: 1
    explanation: Only start() asks the JVM for a new thread of execution. run() is an ordinary method call.
  - type: output
    question: What does this print?
    code: |
      int[] box = new int[1];
      Thread t = new Thread(() -> box[0] = 42);
      t.start();
      t.join();
      System.out.println(box[0]);
    answer: "42"
    explanation: join() waits until t has finished, and finishing a thread makes its writes visible to the thread that joined it.
  - type: choice
    question: Which state is a thread in while it waits in Thread.sleep(1000)?
    options: ["NEW", "RUNNABLE", "TIMED_WAITING", "TERMINATED"]
    answer: 2
    explanation: sleep with a timeout puts the thread into TIMED_WAITING until the time passes.
  - type: choice
    question: When are Java 21 virtual threads most useful?
    options:
      - "For CPU-heavy number crunching"
      - "For many tasks that spend most of their time waiting on I/O, such as HTTP or database calls"
      - "To make a single loop run faster"
      - "To avoid all synchronization"
    answer: 1
    explanation: Virtual threads are cheap to block, so you can have thousands of waiting tasks. They do not add CPU power.
  - type: output
    question: What does this print?
    code: |
      Thread t = new Thread(() -> {});
      System.out.print(t.getState() + " ");
      t.start();
      t.join();
      System.out.println(t.getState());
    answer: "NEW TERMINATED"
    explanation: A thread object that has not been started is NEW. After join() returns it is TERMINATED.
  - type: output
    question: What does this print?
    code: |
      Thread t = new Thread(() -> System.out.print(Thread.currentThread().getName() + " "), "worker");
      t.run();
      t.start();
      t.join();
      System.out.println("end");
    answer: "main worker end"
    explanation: run() is a normal call on the main thread, start() runs the same task on the new thread named worker, and join() makes sure it has printed before end.
  - type: choice
    question: A worker thread throws a RuntimeException that nobody catches. What happens to the main thread, which only calls join() on it?
    options:
      - "join() rethrows the same exception in main"
      - "The whole JVM stops immediately"
      - "The worker dies, its stack trace is printed, and main continues after join()"
      - "join() waits forever"
    answer: 2
    explanation: An exception stays on the thread that threw it. join() only waits for the thread to end, however it ended. To receive the failure, use an ExecutorService and Future.get().
exercise:
  prompt: >
    Two worker threads each count the words in half of a text, storing their result in an array slot. The main
    thread prints the total, but it sometimes prints 0 because it does not wait. Make main wait for both workers
    so the program always prints `total=10`.
  language: java
  starter: |
    public class Main {
        // Simulates slow work (for example reading a big file) before returning the word count.
        static int slowCount(String text) {
            try {
                Thread.sleep(300);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return text.split(" ").length;
        }

        public static void main(String[] args) throws InterruptedException {
            String[] halves = {"java threads run side by side", "join waits for them"};
            int[] counts = new int[2];
            Thread first = new Thread(() -> counts[0] = slowCount(halves[0]));
            Thread second = new Thread(() -> counts[1] = slowCount(halves[1]));
            first.start();
            second.start();
            System.out.println("total=" + (counts[0] + counts[1]));
        }
    }
  expectedOutput: "total=10"
  hint: Call join() on both threads before reading the counts, and print counts[0] + counts[1].
  solution: |
    public class Main {
        // Simulates slow work (for example reading a big file) before returning the word count.
        static int slowCount(String text) {
            try {
                Thread.sleep(300);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return text.split(" ").length;
        }

        public static void main(String[] args) throws InterruptedException {
            String[] halves = {"java threads run side by side", "join waits for them"};
            int[] counts = new int[2];
            Thread first = new Thread(() -> counts[0] = slowCount(halves[0]));
            Thread second = new Thread(() -> counts[1] = slowCount(halves[1]));
            first.start();
            second.start();
            first.join();
            second.join();
            System.out.println("total=" + (counts[0] + counts[1]));
        }
    }
---

## Why it matters

A web server answers hundreds of users at the same time. A desktop app keeps its window responsive while it
downloads a file. A report job uses all eight CPU cores instead of one. All of that is **multithreading**: several
flows of execution running inside one program. Java has had threads since version 1.0, and Java 21 added
**virtual threads**, which make it cheap to run thousands of them. Spring Boot, Tomcat, JDBC connection pools and
scheduled jobs all run on threads, so even if you never write `new Thread(...)` yourself, you must understand what
happens underneath.

## The simple explanation

A **process** is a running program with its own memory. A **thread** is one path of execution *inside* that
process. All threads of a process share the same heap (objects), but each has its own **stack** (local variables
and method calls).

Every Java program starts with one thread: `main`. You create more by giving a `Thread` a task:

* The task is a `Runnable` - a functional interface with `void run()`. A lambda works fine.
* `thread.start()` asks the JVM to create a new thread, which then calls `run()`.
* `thread.join()` makes the *current* thread wait until that thread has finished.
* `Thread.sleep(ms)` pauses the current thread.

A thread moves through **states**: `NEW` (created, not started) -> `RUNNABLE` (running or ready to run) ->
possibly `BLOCKED` / `WAITING` / `TIMED_WAITING` -> `TERMINATED`.

The operating system's scheduler decides which thread runs when. That means **the order in which two threads
print is not guaranteed** - run the same program twice and you may see different interleavings. Only
coordination tools like `join()` create guaranteed ordering.

**Platform threads** (classic) are wrappers around OS threads - powerful but heavy (about 1 MB of stack each).
**Virtual threads** (Java 21) are lightweight threads managed by the JVM. When one blocks on I/O, the JVM parks it
and reuses the underlying OS thread for another. In practice you use them through
`Executors.newVirtualThreadPerTaskExecutor()`.

## Real-world analogy

A restaurant kitchen is a process; the cooks are threads. They share the same fridge and stove (the heap), but each
cook has a personal notepad with the dish they are on (the stack). The head chef (`main`) can hand out orders
(`start`) and then wait at the pass until a particular cook rings the bell (`join`). Nobody can predict which
cook finishes first unless the head chef explicitly waits. Virtual threads are like waiters taking orders: while a
customer thinks, the waiter steps away to serve another table instead of standing there idle.

## Visual explanation

```text
 time --->
 main     |--start(A)--start(B)--join(A)........join(B)....--print total-->
 thread A           |==== work ====|            (TERMINATED)
 thread B                  |========= work ==========|

 Thread states:  NEW --start()--> RUNNABLE --sleep/wait--> TIMED_WAITING/WAITING
                                     |   \--lock busy--> BLOCKED
                                     +--run() ends--> TERMINATED
```

## Code example

The program below is deterministic: every thread writes to its own slot, and `main` only reads the results after
`join()`.

```java
import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. Platform threads with a lambda Runnable
        int[] squares = new int[4];
        List<Thread> workers = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            final int n = i;
            Thread t = new Thread(() -> squares[n] = (n + 1) * (n + 1), "worker-" + i);
            workers.add(t);
        }
        System.out.println("Before start: " + workers.get(0).getState());
        for (Thread t : workers) t.start();
        for (Thread t : workers) t.join();          // wait for every worker
        System.out.println("Squares: " + Arrays.toString(squares));
        System.out.println("After join: " + workers.get(0).getState());

        // 2. run() vs start()
        Thread direct = new Thread(() -> System.out.println("run() executes on: " + Thread.currentThread().getName()));
        direct.run();                               // NOT a new thread - prints "main"

        // 3. Virtual threads (Java 21) through an ExecutorService
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<String>> results = new ArrayList<>();
            for (String city : List.of("Dhaka", "Sylhet", "Khulna")) {
                results.add(pool.submit(() -> {
                    Thread.sleep(50);               // pretend to call a slow weather API
                    return city + ":" + city.length();
                }));
            }
            for (Future<String> f : results) {
                System.out.println(f.get());        // get() waits for that task
            }
        }                                           // close() waits for all tasks
    }
}
```

## Step-by-step walkthrough

1. Each loop iteration copies `i` into `n` - a lambda may only capture effectively final variables.
2. `new Thread(runnable, "worker-0")` creates a thread object in state `NEW`; nothing runs yet.
3. `start()` launches all four threads. They run in an unpredictable order, but each writes only its own array
   slot, so there is no conflict.
4. `join()` on every thread guarantees all writes are finished *and visible* before `main` prints
   `[1, 4, 9, 16]`. Afterwards the threads are `TERMINATED`.
5. `direct.run()` is a normal method call, so the message says it executed on `main`. This is the classic
   start-vs-run trap.
6. `Executors.newVirtualThreadPerTaskExecutor()` creates one virtual thread per submitted task. `submit` returns a
   `Future`; `get()` blocks until that result is ready. Because we read the futures in list order, the output order
   is fixed even though the tasks ran concurrently.
7. `ExecutorService` is `AutoCloseable` since Java 19, so try-with-resources shuts it down and waits for running
   tasks.

## Another worked example

The first example started short tasks and waited for them. Real background threads often run **until somebody asks
them to stop** (a queue consumer, a health checker), and real tasks sometimes **fail**. This example shows both:
stopping a worker politely with `interrupt()`, and finding out that a thread crashed.

```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        // 1) A worker that runs until it is asked to stop
        int[] beats = new int[1];
        Thread heartbeat = new Thread(() -> {
            while (!Thread.currentThread().isInterrupted()) {
                beats[0]++;
                try {
                    Thread.sleep(10);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();    // sleep cleared the flag: set it again
                }
            }
            System.out.println("heartbeat: cleaning up");
        });
        heartbeat.start();
        Thread.sleep(200);
        heartbeat.interrupt();                             // a polite request, not a forced kill
        heartbeat.join();
        System.out.println("beats > 1? " + (beats[0] > 1) + ", state " + heartbeat.getState());

        // 2) A worker that fails: the exception does not travel to main
        String[] failure = new String[1];
        Thread importer = new Thread(() -> Integer.parseInt("12a"), "importer");
        importer.setUncaughtExceptionHandler((t, e) ->
                failure[0] = t.getName() + " failed with " + e.getClass().getSimpleName());
        importer.start();
        importer.join();
        System.out.println(failure[0]);
        System.out.println("main is still running");
    }
}
```

What is new here:

* `interrupt()` does not kill anything. It sets a flag, and wakes a sleeping thread with `InterruptedException`.
  The worker decides how to finish, so it can close files first.
* Catching `InterruptedException` **clears** the flag. Setting it again is what lets the `while` condition see it
  and end the loop.
* An uncaught exception ends only its own thread. A `try`/`catch` around `importer.start()` would catch nothing;
  the `UncaughtExceptionHandler` is where you can record the failure.
* The output is `heartbeat: cleaning up`, `beats > 1? true, state TERMINATED`,
  `importer failed with NumberFormatException` and `main is still running`. The exact number of beats differs
  between runs, so we print only whether it is above 1.

## Common mistakes

* **Calling `run()` instead of `start()`.** The code works but nothing runs in parallel.
* **Reading results without `join()` or `Future.get()`.** You may read stale values (often `0` or `null`).
* **Assuming output order.** Two threads printing "A" and "B" may print in either order. Never write tests that
  depend on it.
* **Creating thousands of platform threads.** Each one costs memory and OS resources. Use a thread pool or, for
  I/O-heavy work, virtual threads.
* **Ignoring `InterruptedException`.** If you catch it, restore the flag with
  `Thread.currentThread().interrupt()` so callers know the thread was asked to stop.
* **Sharing mutable data without coordination.** Two threads doing `count++` on the same variable lose updates.
  That is the topic of the next lesson.

## Try it yourself

Three short drills. Run each one several times - a correct program gives the same result every time.

1. **Two workers, two slots.** One thread stores the sum of 1 to 50 in `sums[0]`, another the sum of 51 to 100 in
   `sums[1]`. Join both and print the total. *Expected:* `5050`.
2. **Name your threads.** Start three threads named `dhaka`, `sylhet` and `khulna`, each writing its name's length
   into its own array slot. After joining, print the array. *Expected:* `[5, 6, 6]`.
3. **Virtual threads in bulk.** With `Executors.newVirtualThreadPerTaskExecutor()`, submit 100 tasks that each
   sleep 100 ms and return `1`, then add up the futures. *Expected:* `100`, printed in well under a second
   (not 10 seconds).

If a result changes between runs, look for a missing `join()` or two threads writing the same variable.

## Mini assignment

Write a program that "downloads" five files by sleeping for a different number of milliseconds per file
(simulate with `Thread.sleep`). First do it sequentially and measure the total time with `System.nanoTime()`. Then
run each download in its own platform thread and `join()` them all, and finally use
`Executors.newVirtualThreadPerTaskExecutor()`. Print the elapsed time for each approach and explain in a comment
why the parallel versions are faster even though the CPU did almost nothing.

## Summary

* A thread is one path of execution; threads share the heap but have their own stack.
* `start()` creates a thread, `run()` does not; `join()` waits for a thread and makes its results visible.
* Scheduling order is not guaranteed - coordinate explicitly.
* Java 21 virtual threads make blocking I/O tasks cheap; use them through an `ExecutorService`.
* Next: **concurrency fundamentals** - what goes wrong when threads share data, and how to fix it.
