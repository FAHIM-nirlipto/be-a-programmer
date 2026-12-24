---
id: java-streams
title: Java Streams
module: java-streams
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [java-generics]
objectives:
  - Describe a stream pipeline as source -> intermediate operations -> terminal operation.
  - Use filter, map, sorted, distinct, limit and collect.
  - Aggregate with count, sum, average, groupingBy and joining.
  - Explain laziness and why a stream can be consumed only once.
challenges: [java-streams-ch-top-scorers, java-streams-ch-refactor-loops, java-streams-ch-group-by-city]
quiz:
  - type: output
    question: What does this print?
    code: |
      List<Integer> nums = List.of(5, 2, 8, 1, 9);
      System.out.println(nums.stream().filter(n -> n > 3).map(n -> n * 10).toList());
    answer: "[50, 80, 90]"
    explanation: filter keeps 5, 8 and 9 (in their original order), map multiplies each by 10, toList collects them.
  - type: choice
    question: Which of these is a TERMINAL operation?
    options: ["filter", "map", "sorted", "collect"]
    answer: 3
    explanation: filter, map and sorted return a new Stream (intermediate). collect produces a result and ends the pipeline.
  - type: output
    question: What does this print?
    code: |
      long c = Stream.of("a", "bb", "cc", "ddd")
          .peek(s -> System.out.print(s + " "))
          .filter(s -> s.length() == 2)
          .count();
      System.out.println(c);
    answer: "a bb cc ddd 2"
    explanation: "Elements flow one at a time through peek and filter; every element is printed once, and 2 pass the filter. (Note: count() may skip peek when the size is known without filtering - here the filter forces evaluation.)"
  - type: choice
    question: What happens if you call a terminal operation twice on the same Stream object?
    options: ["It returns the same result twice", "IllegalStateException: stream has already been operated upon or closed", "It silently returns an empty result", "Compile error"]
    answer: 1
    explanation: A stream is single-use. Create a new one from the source (list.stream()) for each pipeline.
  - type: output
    question: What does this print?
    code: |
      Map<Boolean, Long> m = Stream.of(4, 7, 10, 13)
          .collect(Collectors.partitioningBy(n -> n % 2 == 0, Collectors.counting()));
      System.out.println(m);
    answer: "{false=2, true=2}"
    explanation: partitioningBy always creates the keys false and true; 7 and 13 are odd, 4 and 10 are even.
  - type: output
    question: What does this print?
    code: |
      List<List<String>> baskets = List.of(List.of("rice", "dal"), List.of("dal", "oil"));
      System.out.println(baskets.stream().flatMap(List::stream).distinct().toList());
    answer: "[rice, dal, oil]"
    explanation: flatMap opens every inner list and joins their elements into one stream (rice, dal, dal, oil); distinct then removes the second dal.
  - type: choice
    question: "Why is `IntStream.iterate(1, n -> n + 1).filter(n -> n % 7 == 0).findFirst()` able to finish on an endless source?"
    options:
      - "IntStream has a hidden limit of 1000 elements"
      - "Streams are lazy and findFirst short-circuits, so elements are produced only until the first match"
      - "filter runs on all numbers first, in the background"
      - "iterate creates the whole list in memory before filtering"
    answer: 1
    explanation: Each element is pulled through the pipeline one at a time. As soon as findFirst receives 7, no further numbers are generated.
exercise:
  prompt: >
    The input is one line of space-separated integers. Print the squares of the distinct even numbers, sorted
    ascending and joined with commas. For `4 3 2 4 7 6` the answer is `4,16,36`. Replace the TODO with a single
    stream pipeline.
  language: java
  input: "4 3 2 4 7 6\n"
  starter: |
    import java.util.*;
    import java.util.stream.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String[] parts = in.nextLine().trim().split("\\s+");
            String result = ""; // TODO: build it with Arrays.stream(parts)...
            System.out.println(result);
        }
    }
  expectedOutput: "4,16,36"
  hint: "Arrays.stream(parts).map(Integer::parseInt).filter(...).distinct().sorted().map(n -> String.valueOf(n * n)).collect(Collectors.joining(\",\"))"
  solution: |
    import java.util.*;
    import java.util.stream.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String[] parts = in.nextLine().trim().split("\\s+");
            String result = Arrays.stream(parts)
                    .map(Integer::parseInt)
                    .filter(n -> n % 2 == 0)
                    .distinct()
                    .sorted()
                    .map(n -> String.valueOf(n * n))
                    .collect(Collectors.joining(","));
            System.out.println(result);
        }
    }
---

## Why it matters

A huge share of business code is "take a collection, keep some items, transform them, and summarise". With plain
loops you write the *how* every time: create an empty list, loop, if, add, maybe sort, maybe count. With
**streams** (Java 8+) you describe the *what*: "students in Dhaka, their names, sorted, as a list". The code is
shorter, reads like the requirement, and is easy to change. Streams appear in every Spring service you will
maintain, and "rewrite this loop as a stream" is a classic interview task.

## The simple explanation

A **stream** is a sequence of elements flowing through a pipeline. It is *not* a collection - it does not store
anything. A pipeline has three parts:

1. **Source** - where the elements come from: `list.stream()`, `Arrays.stream(array)`, `Stream.of(a, b, c)`,
   `IntStream.rangeClosed(1, 10)`.
2. **Intermediate operations** - each returns a new stream: `filter` (keep matching), `map` (transform),
   `sorted`, `distinct`, `limit`, `skip`, `flatMap`.
3. **Terminal operation** - produces a result and closes the stream: `toList()`, `collect(...)`, `count()`,
   `forEach`, `reduce`, `anyMatch`, `findFirst`, `sum()`/`average()` on number streams.

Streams are **lazy**: nothing happens until the terminal operation runs. Then each element travels through the
whole pipeline one at a time. A stream can be consumed **only once**.

For numbers, use the primitive streams `IntStream`, `LongStream`, `DoubleStream` (via `mapToInt` etc.). They avoid
boxing and offer `sum()`, `average()` and `max()` directly.

## Real-world analogy

Think of a garment factory conveyor belt. Cloth pieces (elements) enter at one end (the source). Station one
removes damaged pieces (`filter`), station two dyes them blue (`map`), station three folds them into boxes of ten
(`collect`). The belt does not move until a truck is waiting at the end (the terminal operation) - that is
laziness. And once the belt has run, those exact pieces are gone; to run again you need new cloth.

## Visual explanation

```text
 source            intermediate (lazy)                       terminal
 students.stream() -> filter(city==Dhaka) -> map(name) -> sorted() -> toList()
       |                    |                    |            |           |
   [Ayesha/Dhaka]  ---->  keep  ---------->  "Ayesha" ---->  ...   --> [Ayesha, Mim, Omar]
   [Rahim/Ctg]     ---->  drop
   [Omar/Dhaka]    ---->  keep  ---------->  "Omar"
```

## Code example

```java
import java.util.*;
import java.util.stream.*;

record Student(String name, String city, int score) {}

public class Main {
    public static void main(String[] args) {
        List<Student> students = List.of(
                new Student("Ayesha", "Dhaka", 88),
                new Student("Rahim", "Chattogram", 67),
                new Student("Mim", "Dhaka", 92),
                new Student("Karim", "Sylhet", 74),
                new Student("Omar", "Dhaka", 58));

        List<String> dhaka = students.stream()
                .filter(s -> s.city().equals("Dhaka"))
                .map(Student::name)
                .sorted()
                .toList();
        System.out.println("From Dhaka: " + dhaka);

        double avg = students.stream().mapToInt(Student::score).average().orElse(0);
        System.out.printf("Average: %.1f%n", avg);

        Map<String, Long> perCity = students.stream()
                .collect(Collectors.groupingBy(Student::city, TreeMap::new, Collectors.counting()));
        System.out.println("Per city: " + perCity);

        String top2 = students.stream()
                .sorted(Comparator.comparingInt(Student::score).reversed())
                .limit(2)
                .map(s -> s.name() + "(" + s.score() + ")")
                .collect(Collectors.joining(", "));
        System.out.println("Top 2: " + top2);

        boolean anyFailed = students.stream().anyMatch(s -> s.score() < 60);
        System.out.println("Anyone below 60? " + anyFailed);
    }
}
```

## Step-by-step walkthrough

1. `students.stream()` creates the source. `filter` keeps only Dhaka students; `map(Student::name)` turns each
   `Student` into its name (a *method reference*, short for `s -> s.name()`).
2. `sorted()` sorts Strings alphabetically and `toList()` (Java 16+) returns an unmodifiable list:
   `[Ayesha, Mim, Omar]`.
3. `mapToInt(Student::score)` switches to an `IntStream`; `average()` returns an `OptionalDouble` because an empty
   stream has no average, so `orElse(0)` provides a fallback. The output is `75.8`.
4. `groupingBy(Student::city, TreeMap::new, counting())` groups by city into a sorted `TreeMap` and counts each
   group: `{Chattogram=1, Dhaka=3, Sylhet=1}`.
5. `sorted(Comparator.comparingInt(...).reversed())` sorts by score, highest first, `limit(2)` keeps two, and
   `joining(", ")` glues the strings together: `Mim(92), Ayesha(88)`.
6. `anyMatch` is a short-circuiting terminal operation: it stops at the first student below 60.

## Another worked example

The first example had one flat list of students. Real data is often **nested**: a shop has orders, and every order
has its own list of items. The question "how much of each product did we sell?" needs `flatMap` to open the inner
lists, and then a collector that adds numbers instead of just counting.

```java
import java.util.*;
import java.util.stream.*;

record Item(String product, int qty) {}
record Order(int id, List<Item> items) {}

public class Main {
    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order(1, List.of(new Item("rice", 2), new Item("oil", 1))),
                new Order(2, List.of(new Item("dal", 3))),
                new Order(3, List.of()),
                new Order(4, List.of(new Item("rice", 5), new Item("dal", 1))));

        Map<String, Integer> sold = orders.stream()
                .flatMap(o -> o.items().stream())
                .collect(Collectors.groupingBy(Item::product, TreeMap::new, Collectors.summingInt(Item::qty)));
        System.out.println("Sold: " + sold);

        String best = sold.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("nothing");
        System.out.println("Best seller: " + best);

        int units = orders.stream()
                .flatMap(o -> o.items().stream())
                .map(Item::qty)
                .reduce(0, Integer::sum);
        System.out.println("Units: " + units);
    }
}
```

What is new here:

* `flatMap` turns "a stream of orders" into "a stream of items". The empty order 3 simply contributes nothing, so
  no `if` is needed.
* `summingInt(Item::qty)` is a second collector inside `groupingBy`: it adds the quantities of each group. The
  result is `Sold: {dal=4, oil=1, rice=7}`.
* A `Map` has no `stream()` of its own, so we stream its `entrySet()`. `max` returns an `Optional`, and the next
  line is `Best seller: rice`.
* `reduce(0, Integer::sum)` combines all values into one, starting from `0`. The last line is `Units: 12`.

## Common mistakes

* **Forgetting the terminal operation.** `list.stream().filter(...).map(...);` does nothing at all - it is lazy.
* **Reusing a stream.** Storing a `Stream` in a variable and using it twice throws `IllegalStateException`.
  Keep the *collection* and call `.stream()` again.
* **Side effects inside `map`/`filter`.** Adding to an outside list from inside a lambda is fragile (and breaks
  with parallel streams). Let `collect` build the result.
* **`toList()` vs `collect(Collectors.toList())`.** `toList()` returns an *unmodifiable* list; the collector
  currently returns a mutable `ArrayList`, but that is not guaranteed by its contract. Do not `add` to either.
* **Streams for everything.** A simple loop with an early `break` and three variables can be clearer than a
  clever stream. Optimise for the reader.
* **`parallelStream()` as a speed button.** It only helps for large, CPU-heavy, independent work; for small lists
  it is usually slower.

## Try it yourself

Three short drills. Write each one as a single pipeline, run it, and compare.

1. **Even squares.** Use `IntStream.rangeClosed(1, 10)` to keep the even numbers, square them and collect them with
   `boxed().toList()`. *Expected:* `[4, 16, 36, 64, 100]`.
2. **Word lengths.** Group the words of `"to be or not to be that is the question"` by length into a `TreeMap`,
   keeping each word only once (`distinct`). *Expected:* `{2=[to, be, or, is], 3=[not, the], 4=[that], 8=[question]}`.
3. **Second highest.** From `List.of(40, 90, 75, 90, 60)` find the second highest *distinct* number using `sorted`,
   `skip` and `findFirst`. *Expected:* `75`.

If a result surprises you, add `peek(x -> System.out.println("saw " + x))` between two stages and watch what
actually flows through - remove it again afterwards.

## Mini assignment

Using the `Student` record above, write stream pipelines that: (1) print the names of students with a score of at
least 70, upper-cased and comma-separated; (2) find the highest-scoring student with `max(Comparator...)` and print
their name using `Optional.map(...).orElse("nobody")`; (3) build a `Map<String, Double>` of the average score per
city with `groupingBy(..., averagingInt(...))`; (4) check with `allMatch` whether every student has a non-empty
city. Rewrite one of them as a plain loop and compare the two versions honestly.

## Summary

* A stream pipeline is **source -> intermediate operations -> terminal operation**, and it is lazy.
* `filter` keeps, `map` transforms, `sorted`/`distinct`/`limit` reshape, `collect`/`toList`/`count` finish.
* `Collectors.groupingBy`, `counting`, `joining` and `partitioningBy` cover most reporting needs.
* Use `IntStream`/`mapToInt` for number crunching; streams are single-use.
* Next: **lambda expressions**, the small functions you have been passing to `filter` and `map`.
