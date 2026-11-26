---
id: java-gc
title: Garbage Collection
module: java-gc
order: 1
difficulty: advanced
minutes: 40
language: java
prerequisites: [java-jvm-memory]
objectives:
  - Explain reachability from GC roots and when an object becomes garbage.
  - Describe the generational idea - young and old generations - and why most objects die young.
  - Name the main collectors in Java 21 (G1, ZGC, Parallel, Serial) and when to choose them.
  - Recognise common memory leaks and read a basic GC log.
challenges: [java-gc-ch-reachability]
quiz:
  - type: choice
    question: When is an object eligible for garbage collection?
    options:
      - "As soon as the method that created it returns"
      - "When no chain of references from a GC root (stack variables, static fields, ...) reaches it"
      - "When you call System.gc()"
      - "After 60 seconds"
    answer: 1
    explanation: The GC traces from roots. Anything it cannot reach is garbage, even objects that reference each other in a cycle.
  - type: choice
    question: What is the default garbage collector in Java 21 on a typical server machine?
    options: ["Serial", "Parallel", "G1", "CMS"]
    answer: 2
    explanation: G1 has been the default since Java 9. CMS was removed in Java 14.
  - type: choice
    question: Which code is a classic memory leak in a long-running server?
    options:
      - "A local ArrayList inside a request handler"
      - "A static Map used as a cache that only ever gets put() calls"
      - "A String created in a loop"
      - "A record returned from a method"
    answer: 1
    explanation: A static field is a GC root. Everything the map holds stays reachable forever unless entries are removed or the cache is bounded.
  - type: output
    question: What does this print?
    code: |
      Object a = new Object();
      Object b = a;
      a = null;
      System.out.println(b != null);
    answer: "true"
    explanation: Setting a to null removes one reference. b still points to the object, so it is still reachable.
  - type: choice
    question: Which collector targets pause times below about a millisecond, even with very large heaps?
    options: ["Serial", "Parallel", "ZGC", "Epsilon"]
    answer: 2
    explanation: ZGC (generational by default since Java 23, opt-in with -XX:+ZGenerational in Java 21) does almost all its work concurrently, keeping pauses tiny.
exercise:
  prompt: >
    A `SessionCache` keeps every session forever, which is a memory leak. Make it a bounded cache that keeps at
    most 3 entries and evicts the least recently used one, using `LinkedHashMap` with access order and
    `removeEldestEntry`. After the calls in `main` the cache must contain exactly `[s5, s4, s6]` (least recently
    used first).
  language: java
  starter: |
    import java.util.*;

    class SessionCache {
        private final Map<String, String> sessions = new HashMap<>();
        void put(String id, String user) { sessions.put(id, user); }
        String get(String id) { return sessions.get(id); }
        Set<String> keys() { return sessions.keySet(); }
    }

    public class Main {
        public static void main(String[] args) {
            SessionCache cache = new SessionCache();
            for (int i = 1; i <= 5; i++) cache.put("s" + i, "user" + i);
            cache.get("s4");                 // s4 was used recently
            cache.put("s6", "user6");
            System.out.println(cache.keys());
        }
    }
  expectedOutput: "[s5, s4, s6]"
  hint: new LinkedHashMap<>(16, 0.75f, true) keeps access order. Override removeEldestEntry to return size() > 3.
  solution: |
    import java.util.*;

    class SessionCache {
        private static final int MAX = 3;
        private final Map<String, String> sessions = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
                return size() > MAX;
            }
        };
        void put(String id, String user) { sessions.put(id, user); }
        String get(String id) { return sessions.get(id); }
        Set<String> keys() { return sessions.keySet(); }
    }

    public class Main {
        public static void main(String[] args) {
            SessionCache cache = new SessionCache();
            for (int i = 1; i <= 5; i++) cache.put("s" + i, "user" + i);
            cache.get("s4");                 // s4 was used recently
            cache.put("s6", "user6");
            System.out.println(cache.keys());
        }
    }
---

## Why it matters

In C you must free every block of memory yourself, and forgetting (or freeing twice) crashes programs. Java's
**garbage collector** (GC) does that cleanup automatically, which removes a whole class of bugs. But "automatic"
does not mean "free": GC uses CPU, it can pause your application, and it cannot free objects that your code still
references by mistake. Production incidents such as "latency spikes every few minutes" or "memory grows until the
pod is killed" are GC and leak problems. Knowing how GC decides what to collect lets you write code that is easy
on memory and read the clues when it is not.

## The simple explanation

**Reachability.** The GC starts from **GC roots** - local variables on thread stacks, static fields, active
threads, JNI references - and follows every reference. Objects it can reach are *live*. Everything else is
**garbage**, even a group of objects pointing at each other in a cycle.

**Generations.** Most objects die young: a `String` built for one log line, a DTO for one request. So the heap is
split:

* **Young generation** (Eden + survivor spaces) - new objects are allocated here. It is collected often and
  quickly (a *minor GC*), because most of it is already garbage.
* **Old generation** - objects that survive several young collections are *promoted* here. It is collected less
  often (a *major/mixed GC*).

**Collectors in Java 21:**

| Collector | Flag | Good for |
|---|---|---|
| **G1** (default) | `-XX:+UseG1GC` | general purpose servers; balances throughput and pause time (target 200 ms by default) |
| **ZGC** | `-XX:+UseZGC` (+ `-XX:+ZGenerational` in 21) | very low pauses (sub-millisecond) with large heaps |
| **Parallel** | `-XX:+UseParallelGC` | batch jobs that care about total throughput, not pauses |
| **Serial** | `-XX:+UseSerialGC` | tiny heaps, single CPU containers |

All collectors have short **stop-the-world** pauses for some phases; G1 and especially ZGC do most of the work
*concurrently* while your threads keep running.

`System.gc()` is only a *suggestion*; you should almost never call it.

**Memory leak in Java** = objects that are still reachable but no longer needed. Typical causes: static collections
that only grow, caches without limits, listeners that are registered but never removed, `ThreadLocal` values in
pooled threads, and unclosed resources.

## Real-world analogy

Think of a hotel. Guests (objects) are allowed to stay as long as someone holds a key card to their room
(references). Housekeeping (the GC) regularly walks from the front desk (the roots) through the key-card records;
any room no one holds a key for gets cleaned and freed. Short-stay guests are on the busy ground floor that is
cleaned every hour (young generation); long-stay guests move upstairs, cleaned weekly (old generation). A memory
leak is a manager who keeps a key to every room "just in case" - housekeeping can never clean them, and eventually
the hotel is full.

## Visual explanation

```text
 GC roots                    heap
 [main stack: order] ----> (Order) ----> (Customer)
 [static CACHE]      ----> (Map) ------> (Session s1) ---> (User)     reachable = live
                                                                       
                           (Cart) <----> (Item)      no path from a root = garbage (cycle too!)

 Generational heap:
 +-------------- young --------------+---------------- old ----------------+
 | Eden (new objects) | S0 | S1      |  long-lived objects (promoted)       |
 +-----------------------------------+--------------------------------------+
   minor GC: frequent, fast            major/mixed GC: rarer, more work
```

## Code example

```java
import java.lang.ref.WeakReference;
import java.util.*;

public class Main {
    // A static collection is a GC root: everything in it stays alive.
    private static final List<byte[]> LEAK = new ArrayList<>();

    record Report(String title, byte[] data) {}

    static Report buildReport(int i) {
        return new Report("report-" + i, new byte[10_000]);   // short-lived garbage
    }

    public static void main(String[] args) {
        long created = 0;
        for (int i = 0; i < 50_000; i++) {
            Report r = buildReport(i);    // becomes unreachable on the next iteration
            created += r.data().length;
        }
        System.out.println("Created about " + created / 1_000_000 + " MB of short-lived objects");

        for (int i = 0; i < 5; i++) {
            LEAK.add(new byte[1_000_000]);  // still reachable through a static field
        }
        System.out.println("Leaked arrays still reachable: " + LEAK.size());

        // A weak reference does not keep its target alive.
        Object strong = new Object();
        WeakReference<Object> weak = new WeakReference<>(strong);
        System.out.println("Before: target present = " + (weak.get() != null));
        strong = null;                        // drop the only strong reference
        System.out.println("Now only weakly reachable; the GC may clear it at any time.");

        LEAK.clear();                         // fixing the leak: remove the references
        System.out.println("After clear: " + LEAK.size());
    }
}
```

Run your own programs with GC logging to watch the collector work:

```bash
java -Xmx256m -Xlog:gc -jar app.jar
# [0.412s][info][gc] GC(3) Pause Young (Normal) (G1 Evacuation Pause) 54M->12M(256M) 3.105ms
```

The log line reads: the 4th collection (GC(3)) was a young pause, the heap went from 54 MB used to 12 MB used, out
of 256 MB committed, and the pause took about 3 ms.

## Step-by-step walkthrough

1. The loop allocates 50,000 reports of 10 KB - about 500 MB in total - yet the program runs happily with a 256 MB
   heap. Each `Report` becomes unreachable as soon as `r` points to the next one, so young-generation collections
   reclaim them cheaply.
2. `LEAK` is a `static final` list. Static fields are GC roots, so the five 1 MB arrays stay alive for the whole
   life of the program, no matter how many collections run.
3. `WeakReference` lets you point to an object *without* keeping it alive. After `strong = null`, the object is only
   weakly reachable and may be cleared by the next GC. That is the idea behind `WeakHashMap` caches. (We do not
   print the "after GC" value because the exact timing of GC is not guaranteed.)
4. `LEAK.clear()` removes the references; now the arrays are unreachable and can be collected. Fixing a leak in
   Java always means *removing references*, not "freeing memory".

## Common mistakes

* **Calling `System.gc()` to "fix" memory.** It is a hint, it can cause a full pause, and it never frees reachable
  objects.
* **Unbounded caches.** Use a size limit (`LinkedHashMap.removeEldestEntry`, Caffeine) or expiry.
* **Setting every local variable to `null`.** Unnecessary - locals become unreachable when the method returns.
  Null out only long-lived fields that hold big objects you no longer need.
* **Relying on `finalize()`.** It is deprecated for removal. Use try-with-resources or `java.lang.ref.Cleaner`.
* **Tuning flags before measuring.** Turn on `-Xlog:gc`, look at pause times and heap after GC first; most
  problems are allocation or leak problems in code, not flag problems.
* **Forgetting `ThreadLocal.remove()`** in thread pools - the value lives as long as the pooled thread.

## Mini assignment

Write a program with a static `Map<Integer, byte[]>` "cache" that adds a 100 KB entry every millisecond. Run it with
`-Xmx128m -Xlog:gc` and watch the log: note how the "after" numbers keep rising until `OutOfMemoryError`. Then fix
the leak with a bounded `LinkedHashMap` (keep 200 entries) and run again; the "after" numbers should become flat.
Finally run the fixed version with `-XX:+UseZGC` and compare pause times. Write three sentences about what you saw.

## Summary

* The GC frees objects that are not reachable from GC roots; cycles do not keep objects alive.
* Generational collection exploits "most objects die young": cheap young collections, rarer old collections.
* G1 is the default; ZGC gives tiny pauses for big heaps; Parallel favours throughput.
* Java leaks are forgotten references - static collections, unbounded caches, listeners, ThreadLocals.
* Next stage: **tooling** - starting with debugging, your best tool for finding where things go wrong.
