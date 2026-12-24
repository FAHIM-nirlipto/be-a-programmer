---
id: java-collections-lists-sets-maps
title: "Lists, Sets and Maps"
module: java-collections
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-exceptions]
objectives:
  - Explain the difference between a List, a Set and a Map.
  - Use ArrayList, HashSet, TreeSet, HashMap and TreeMap for everyday tasks.
  - Iterate over collections and remove elements safely with removeIf or an Iterator.
  - Program to the interface (List, Set, Map) instead of the implementation.
challenges: [java-collections-ch-word-frequency, java-collections-ch-cme-mission]
quiz:
  - type: choice
    question: You need to store the usernames of everyone who visited a page today, with no repeats. Which interface fits best?
    options: ["List", "Set", "Map", "Array"]
    answer: 1
    explanation: A Set keeps at most one copy of each element - exactly "no repeats".
  - type: output
    question: What does this print?
    code: |
      List<String> fruits = new ArrayList<>(List.of("mango", "apple", "mango"));
      Set<String> unique = new TreeSet<>(fruits);
      System.out.println(fruits.size() + " " + unique);
    answer: "3 [apple, mango]"
    explanation: The list keeps the duplicate (size 3). A TreeSet drops it and keeps the rest in sorted order.
  - type: output
    question: What does this print?
    code: |
      Map<String, Integer> stock = new HashMap<>();
      stock.put("pen", 10);
      stock.put("pen", 4);
      System.out.println(stock.get("pen") + " " + stock.getOrDefault("ink", 0));
    answer: "4 0"
    explanation: put with an existing key replaces the old value. getOrDefault returns 0 because "ink" is missing.
  - type: choice
    question: "Why is `List<String> names = new ArrayList<>();` preferred over `ArrayList<String> names = new ArrayList<>();`?"
    options:
      - "It runs faster"
      - "The rest of the code depends only on the List contract, so you can swap the implementation later"
      - "ArrayList cannot be used as a variable type"
      - "It makes the list immutable"
    answer: 1
    explanation: Programming to the interface keeps the code flexible; nothing else changes if you later pick LinkedList or an immutable list.
  - type: choice
    question: Which of these removes every negative number from an ArrayList<Integer> called nums WITHOUT risking ConcurrentModificationException?
    options:
      - "for (Integer n : nums) if (n < 0) nums.remove(n);"
      - "nums.removeIf(n -> n < 0);"
      - "nums.forEach(n -> { if (n < 0) nums.remove(n); });"
      - "for (int i = 0; i < nums.size(); i++) nums.clear();"
    answer: 1
    explanation: removeIf walks the list with its own iterator and removes safely. Removing inside a for-each or forEach changes the list under the iterator's feet.
  - type: output
    question: What does this print?
    code: |
      List<Integer> nums = new ArrayList<>(List.of(10, 20, 30));
      nums.remove(1);
      nums.remove(Integer.valueOf(10));
      System.out.println(nums);
    answer: "[30]"
    explanation: remove(1) removes the element at index 1 (the value 20). remove(Integer.valueOf(10)) removes the value 10.
  - type: choice
    question: You want to store, for each department, the names of all its employees. Which type fits best?
    options:
      - "List<String>"
      - "Set<String>"
      - "Map<String, List<String>>"
      - "Map<String, String>"
    answer: 2
    explanation: The department is the key and each key needs many names, so the value is itself a collection. A Map<String, String> could keep only one name per department.
exercise:
  prompt: >
    The program reads a line of space-separated tags (for example `java spring java sql spring`). It should print
    the number of distinct tags and then the distinct tags in alphabetical order, like `3 [java, spring, sql]`.
    Right now it uses a List, so duplicates survive and the order is wrong. Fix it with the right collection.
  language: java
  input: "java spring java sql spring\n"
  starter: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String line = in.nextLine();
            List<String> tags = new ArrayList<>();
            for (String t : line.split(" ")) {
                tags.add(t);
            }
            System.out.println(tags.size() + " " + tags);
        }
    }
  expectedOutput: "3 [java, spring, sql]"
  hint: Which Set implementation keeps its elements sorted?
  solution: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String line = in.nextLine();
            Set<String> tags = new TreeSet<>();
            for (String t : line.split(" ")) {
                tags.add(t);
            }
            System.out.println(tags.size() + " " + tags);
        }
    }
---

## Why it matters

Arrays have a fixed size that you must choose up front. Real programs almost never know that number: how many
orders arrive today, how many students enrol, how many words a document has. The **Java Collections Framework**
(the `java.util` package) gives you ready-made, well-tested containers that grow and shrink as needed, and that
answer the questions programs ask all day long: "is this item already here?", "what is the value for this key?",
"give me everything in sorted order".

You will use these classes in literally every Java job. Spring controllers return `List<Dto>`, caches are `Map`s,
permission checks are `Set`s. Knowing which one to reach for is one of the first things an interviewer tests.

## The simple explanation

There are three main shapes of collection:

| Interface | Think of it as | Duplicates? | Order | Typical implementation |
|---|---|---|---|---|
| `List<E>` | a numbered row of items | allowed | insertion order, access by index | `ArrayList` |
| `Set<E>` | a bag of unique items | not allowed | depends on implementation | `HashSet`, `TreeSet`, `LinkedHashSet` |
| `Map<K, V>` | a dictionary: key -> value | keys unique, values may repeat | depends on implementation | `HashMap`, `TreeMap`, `LinkedHashMap` |

The **interface** (`List`, `Set`, `Map`) describes *what* you can do. The **implementation** (`ArrayList`,
`HashSet`...) decides *how* it is stored. The `<E>` part is a type parameter: `List<String>` is a list that only
accepts Strings. (You will study that in the Generics lesson.)

Implementations of the same interface differ in order and speed:

* `HashSet` / `HashMap` - fastest lookups, **no guaranteed order**.
* `LinkedHashSet` / `LinkedHashMap` - remember insertion order.
* `TreeSet` / `TreeMap` - keep elements **sorted** (natural order or a `Comparator`).

`List.of(...)`, `Set.of(...)` and `Map.of(...)` (Java 9+) create small **immutable** collections - calling `add`
on them throws `UnsupportedOperationException`. Wrap them in `new ArrayList<>(List.of(...))` when you need to
change the contents.

## Real-world analogy

* A **List** is a queue at a bank counter: people stand in order, the same person could (in theory) queue twice,
  and you can say "the third person in line".
* A **Set** is the guest list at a wedding gate: a name is either on it or not. Writing "Rahim" twice does not
  invite him twice.
* A **Map** is a phone's contact list: you look up a *name* (key) to get a *number* (value). Saving a new number
  under an existing name overwrites the old one.

## Visual explanation

```text
 List<String>                 Set<String>              Map<String, Integer>
 index: 0      1      2       +--------------+         key        value
 +------+------+------+       |  dhaka       |         +--------+-------+
 |dhaka |khulna|dhaka |       |  khulna      |         | pen    |  10   |
 +------+------+------+       +--------------+         | ink    |   0   |
 order kept, dup allowed      no duplicates            | paper  |  250  |
                                                       +--------+-------+
                                                       unique keys
```

## Code example

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        // List: ordered, duplicates allowed
        List<String> visits = new ArrayList<>();
        visits.add("Dhaka");
        visits.add("Khulna");
        visits.add("Dhaka");
        System.out.println("Visits: " + visits + " first=" + visits.get(0));

        // Set: unique cities, sorted because it is a TreeSet
        Set<String> cities = new TreeSet<>(visits);
        System.out.println("Cities: " + cities + " has Sylhet? " + cities.contains("Sylhet"));

        // Map: count visits per city, keep insertion order
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (String city : visits) {
            counts.merge(city, 1, Integer::sum);
        }
        System.out.println("Counts: " + counts);

        for (Map.Entry<String, Integer> e : counts.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }

        // Safe removal while iterating
        List<Integer> scores = new ArrayList<>(List.of(88, 35, 92, 20, 75));
        scores.removeIf(s -> s < 40);
        System.out.println("Passing scores: " + scores);

        Iterator<Integer> it = scores.iterator();
        while (it.hasNext()) {
            if (it.next() > 90) {
                it.remove();             // the iterator's own remove is safe
            }
        }
        System.out.println("Without top score: " + scores);
    }
}
```

## Step-by-step walkthrough

1. `List<String> visits = new ArrayList<>();` - the variable type is the interface `List`, the object is an
   `ArrayList`. The empty `<>` (the *diamond*) lets Java infer `String`.
2. `add` appends to the end; `get(0)` reads by index. The duplicate "Dhaka" is kept.
3. `new TreeSet<>(visits)` copies the list into a sorted set. The duplicate disappears and the result prints as
   `[Dhaka, Khulna]`. `contains` on a set is the question sets were built for.
4. `counts.merge(city, 1, Integer::sum)` means: "if the key is missing put 1, otherwise add 1 to the old value".
   It replaces the classic `if (map.containsKey(k)) ... else ...` dance.
5. `entrySet()` gives you key and value together - the efficient way to loop over a map.
6. `removeIf(s -> s < 40)` removes every element that matches the condition, safely.
7. The explicit `Iterator` loop shows what `removeIf` does internally: `it.remove()` removes the element the
   iterator just returned, and the iterator stays consistent.

## Another worked example

A coaching centre has two batches. It needs a list of students per batch, and wants to know who attends both and how
many different students there are.

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String[] rows = {"math:Rina", "math:Karim", "english:Sumi", "english:Rina", "math:Nadia"};

        Map<String, List<String>> batches = new TreeMap<>();    // batch name -> students
        for (String row : rows) {
            String[] parts = row.split(":");
            batches.computeIfAbsent(parts[0], key -> new ArrayList<>()).add(parts[1]);
        }
        System.out.println(batches);

        Set<String> both = new TreeSet<>(batches.get("math"));
        both.retainAll(batches.get("english"));                  // intersection
        System.out.println("In both: " + both);

        Set<String> all = new TreeSet<>(batches.get("math"));
        all.addAll(batches.get("english"));                      // union
        System.out.println("Students: " + all.size() + " " + all);

        Set<String> onlyMath = new TreeSet<>(batches.get("math"));
        onlyMath.removeAll(batches.get("english"));              // difference
        System.out.println("Only math: " + onlyMath);
    }
}
```

What is new here:

* A map's value can be a collection. `computeIfAbsent` creates the list the first time a key appears and returns it
  every time, so you can call `add` right away.
* `retainAll`, `addAll` and `removeAll` give intersection, union and difference.
* Each operation works on a fresh copy, so the original lists stay unchanged.
* The output is `{english=[Sumi, Rina], math=[Rina, Karim, Nadia]}`, `In both: [Rina]`,
  `Students: 4 [Karim, Nadia, Rina, Sumi]` and `Only math: [Karim, Nadia]`.

## Common mistakes

* **Removing inside a for-each loop.** `for (String s : list) if (...) list.remove(s);` throws
  `ConcurrentModificationException`, because the hidden iterator notices the list changed behind its back. Use
  `removeIf` or `Iterator.remove()`.
* **Expecting HashMap/HashSet to keep order.** The printed order of a `HashSet` can look sorted for small numbers
  and then change. If order matters, choose `LinkedHash*` or `Tree*` deliberately.
* **`list.remove(1)` on a `List<Integer>`.** This removes the element at *index* 1, not the value 1. Use
  `list.remove(Integer.valueOf(1))` to remove by value.
* **Modifying `List.of(...)`.** Immutable factories throw `UnsupportedOperationException` on `add`/`remove`.
* **Using `get` and assuming the key exists.** `map.get("x")` returns `null` for a missing key, and unboxing that
  `null` into an `int` throws `NullPointerException`. Use `getOrDefault` or check `containsKey`.
* **Declaring the implementation type everywhere.** Method parameters and return types should usually be `List`,
  `Set` or `Map`, not `ArrayList`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Grow a list.** Add `"a"`, `"b"`, `"a"` to an `ArrayList` and print its size. *Expected:* `3`.
2. **Unique letters.** Add every letter of `"banana"` to a `TreeSet<Character>` and print the set.
   *Expected:* `[a, b, n]`.
3. **Count words.** Count the words of `"to be or not to be"` in a `TreeMap<String, Integer>` using `merge`, and print
   the map. *Expected:* `{be=2, not=1, or=1, to=2}`.

Before choosing a class, ask yourself: duplicates, order, or lookup by key?

## Mini assignment

Build a tiny "class register". Read names from a hard-coded `List<String>` that contains some duplicates. Print:
(1) the total number of entries, (2) the unique names in alphabetical order using a `TreeSet`, (3) how many times
each name appears using a `Map<String, Integer>` and `merge`, and (4) the list after removing every name shorter
than four letters with `removeIf`. Then change the `TreeSet` to a `HashSet` and to a `LinkedHashSet`, run again,
and write one sentence about how the printed order changed.

## Summary

* `List` = ordered with duplicates, `Set` = unique elements, `Map` = unique keys mapped to values.
* `ArrayList`, `HashSet` and `HashMap` are the everyday defaults; `Tree*` keeps things sorted, `LinkedHash*` keeps
  insertion order.
* Declare variables with the interface type and pick the implementation on the right-hand side.
* Never remove from a collection inside a for-each loop - use `removeIf` or `Iterator.remove()`.
* Next lesson: how to choose the right collection for a job, and why `equals` and `hashCode` decide whether a
  `HashSet` really contains "duplicates".
