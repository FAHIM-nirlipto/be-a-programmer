---
id: java-generics
title: Generics
module: java-generics
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-collections-equals-hashcode]
objectives:
  - Explain what a type parameter is and why generics remove casts and ClassCastExceptions.
  - Write a generic class and a generic method.
  - Use bounded types such as <T extends Comparable<T>>.
  - Read wildcards (? extends T, ? super T) and know about type erasure.
challenges: [java-generics-ch-generic-max]
quiz:
  - type: choice
    question: What is the main benefit of List<String> over a raw List?
    options:
      - "It uses less memory"
      - "The compiler rejects non-String elements and you need no casts when reading"
      - "It is faster at runtime"
      - "It can hold primitives directly"
    answer: 1
    explanation: Generics move type checking to compile time. Reading an element gives a String directly, with no cast.
  - type: choice
    question: Which declaration does NOT compile?
    options: ["List<Integer> a = new ArrayList<>();", "List<int> b = new ArrayList<>();", "Map<String, List<Double>> c = new HashMap<>();", "Box<String> d = new Box<>(\"x\");"]
    answer: 1
    explanation: Type arguments must be reference types. Use the wrapper Integer instead of int.
  - type: output
    question: What does this print?
    code: |
      static <T> T firstOr(List<T> list, T fallback) {
          return list.isEmpty() ? fallback : list.get(0);
      }
      // in main:
      System.out.println(firstOr(List.of(), "none") + " " + firstOr(List.of(4, 5), 0));
    answer: "none 4"
    explanation: The first call returns the fallback for an empty list; the second infers T = Integer and returns the first element.
  - type: choice
    question: A method should accept List<Integer>, List<Double> and List<Long> and sum them. Which parameter type works?
    options: ["List<Number>", "List<? extends Number>", "List<? super Number>", "List<Object>"]
    answer: 1
    explanation: List<Integer> is NOT a List<Number>. The wildcard ? extends Number accepts a list of any Number subtype for reading.
  - type: choice
    question: What does type erasure mean?
    options:
      - "Generic type information is checked by the compiler and mostly removed from the bytecode"
      - "The JVM deletes unused generic classes"
      - "Generic variables are garbage collected sooner"
      - "Type parameters are erased when you call toString"
    answer: 0
    explanation: After compilation List<String> and List<Integer> are both just List at runtime, which is why you cannot write new T() or instanceof List<String>.
  - type: output
    question: What does this print?
    code: |
      List<Integer> a = new ArrayList<>();
      List<String> b = new ArrayList<>();
      System.out.println(a.getClass() == b.getClass());
    answer: "true"
    explanation: Because of type erasure, both objects are plain ArrayList at runtime. The type arguments exist for the compiler only.
  - type: choice
    question: A method must put new Integer values into a list passed by the caller. Which parameter type is the most flexible correct one?
    options: ["List<? extends Integer>", "List<? super Integer>", "List<?>", "List<Integer[]>"]
    answer: 1
    explanation: The list consumes values, so use super (PECS). It accepts List<Integer>, List<Number> and List<Object>. With ? extends or ? the compiler cannot allow add.
exercise:
  prompt: >
    Make the `Box` class generic so that it can hold any type. The program should print `Box[42] Box[hello]`.
    Change `Box` to `Box<T>` and fix `main` so it compiles without casts.
  language: java
  starter: |
    class Box {
        private final Object value;
        Box(Object value) { this.value = value; }
        Object get() { return value; }
        @Override public String toString() { return "Box[" + value + "]"; }
    }

    public class Main {
        public static void main(String[] args) {
            Box number = new Box(41);
            int next = (Integer) number.get() + 1;
            Box text = new Box("hello");
            System.out.println(number + " " + text);
        }
    }
  expectedOutput: "Box[42] Box[hello]"
  hint: Declare class Box<T> with a field of type T, then create new Box<>(next) after computing next.
  solution: |
    class Box<T> {
        private final T value;
        Box(T value) { this.value = value; }
        T get() { return value; }
        @Override public String toString() { return "Box[" + value + "]"; }
    }

    public class Main {
        public static void main(String[] args) {
            Box<Integer> number = new Box<>(41);
            int next = number.get() + 1;
            Box<Integer> answer = new Box<>(next);
            Box<String> text = new Box<>("hello");
            System.out.println(answer + " " + text);
        }
    }
---

## Why it matters

Before Java 5, a `List` held plain `Object`s. You put a `String` in, you got an `Object` out, and you had to cast
it back. If someone had slipped an `Integer` into the list, the cast exploded at runtime with a
`ClassCastException` - usually far away from the line that caused it. **Generics** let you say "this list holds
Strings" so the *compiler* rejects the wrong type before the program ever runs.

Every collection, every `Optional`, every Spring `ResponseEntity<T>` and `JpaRepository<User, Long>` is generic.
You cannot read modern Java without them.

## The simple explanation

A **type parameter** is a placeholder for a type, written in angle brackets. `T` is the usual name ("Type"),
`E` for elements, `K`/`V` for keys and values.

* `class Box<T>` - a **generic class**. `Box<String>` and `Box<Integer>` are two uses of the same code.
* `static <T> T firstOr(List<T> list, T fallback)` - a **generic method**. The `<T>` before the return type
  declares the parameter; Java *infers* it from the arguments.
* `<T extends Comparable<T>>` - a **bounded type**: "any T, as long as T can be compared with T". Inside the
  method you may call `compareTo`.

Wildcards appear in parameters when you accept "some list of a related type":

* `List<? extends Number>` - a list of *some* Number subtype. You can **read** Numbers from it. (Producer)
* `List<? super Integer>` - a list that accepts Integers (it might be a `List<Number>` or `List<Object>`). You can
  **write** Integers into it. (Consumer)

Memory trick: **PECS** - *Producer Extends, Consumer Super*.

Generics work only with **reference types**: `List<Integer>`, never `List<int>`. Java boxes and unboxes the values
for you automatically.

## Real-world analogy

A generic class is like a lunch box sold in a shop: the box is the same design for everyone, but each owner writes
on the lid what goes inside - "rice", "fruit". Once the lid says "fruit", the school canteen (the compiler) will
refuse to pour soup into it, and whoever opens it knows exactly what they will find without tasting it first
(no casting).

## Visual explanation

```text
 Without generics                         With generics
 List  ---------------------------+       List<String> ----------------------+
 | "Rina" | 42 | "Karim" |        |       | "Rina" | "Karim" |               |
 +--------------------------------+       +----------------------------------+
 String s = (String) list.get(1);         list.add(42);   <-- compile error
            ^ ClassCastException at run   String s = list.get(1);  <-- no cast
```

## Code example

```java
import java.util.*;

class Pair<A, B> {
    private final A first;
    private final B second;

    Pair(A first, B second) {
        this.first = first;
        this.second = second;
    }

    A first() { return first; }
    B second() { return second; }

    @Override
    public String toString() { return "(" + first + ", " + second + ")"; }
}

public class Main {
    // generic method with a bound: T must be comparable to itself
    static <T extends Comparable<T>> T maxOf(List<T> items) {
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) {
                best = item;
            }
        }
        return best;
    }

    // wildcard: accepts List<Integer>, List<Double>, ...
    static double sum(List<? extends Number> numbers) {
        double total = 0;
        for (Number n : numbers) {
            total += n.doubleValue();
        }
        return total;
    }

    public static void main(String[] args) {
        Pair<String, Integer> score = new Pair<>("Ayesha", 95);
        System.out.println(score + " -> " + score.first().toUpperCase());

        System.out.println(maxOf(List.of(3, 9, 4)));
        System.out.println(maxOf(List.of("pear", "apple", "zucchini")));

        System.out.println(sum(List.of(1, 2, 3)) + " " + sum(List.of(1.5, 2.5)));
    }
}
```

## Step-by-step walkthrough

1. `class Pair<A, B>` declares two type parameters. Inside the class `A` and `B` are used like ordinary types.
2. `new Pair<>("Ayesha", 95)` - the diamond infers `A = String`, `B = Integer` from the variable type.
3. `score.first().toUpperCase()` compiles without a cast because the compiler knows `first()` returns a String.
4. `maxOf` is a generic method. The bound `T extends Comparable<T>` is what allows `item.compareTo(best)`.
   Integers and Strings both implement `Comparable`, so the same method finds `9` and `zucchini`.
5. `sum(List<? extends Number>)` reads each element as a `Number` and calls `doubleValue()`. A parameter of type
   `List<Number>` would *not* accept a `List<Integer>` - generics are **invariant**.
6. The output is `(Ayesha, 95) -> AYESHA`, `9`, `zucchini`, `6.0 4.0`.

## Another worked example

A small app stores users and products in memory. Both need "save" and "find by id", so one generic repository serves
both. A second generic method copies items from one list into a more general one.

```java
import java.util.*;

interface Identifiable {
    int id();
}

record User(int id, String name) implements Identifiable {}
record Product(int id, String title) implements Identifiable {}

class Repository<T extends Identifiable> {                // T must have an id()
    private final Map<Integer, T> rows = new LinkedHashMap<>();

    void save(T item) { rows.put(item.id(), item); }

    T find(int id) { return rows.get(id); }

    List<T> all() { return new ArrayList<>(rows.values()); }
}

public class Main {
    static <T> void copyInto(List<? extends T> source, List<? super T> target) {
        for (T item : source) {
            target.add(item);
        }
    }

    public static void main(String[] args) {
        Repository<User> users = new Repository<>();
        users.save(new User(1, "Rina"));
        users.save(new User(1, "Rina Akter"));            // same id: replaces
        Repository<Product> products = new Repository<>();
        products.save(new Product(7, "Keyboard"));

        System.out.println(users.find(1).name());
        System.out.println(products.find(7).title());

        List<Object> report = new ArrayList<>();
        copyInto(users.all(), report);
        copyInto(products.all(), report);
        System.out.println(report.size() + " rows");
    }
}
```

What is new here:

* The bound can be your own interface. Inside `Repository`, `item.id()` compiles because of
  `T extends Identifiable`.
* `find` returns `User` from a user repository and `Product` from a product repository, with no casts.
* `copyInto` uses both wildcards: the source **produces** (`extends`), the target **consumes** (`super`).
* The program prints `Rina Akter`, `Keyboard` and `2 rows`.

## Common mistakes

* **Raw types.** `List list = new ArrayList();` compiles with a warning and throws away all the safety. Always
  give the type argument (or the diamond `<>`).
* **Primitives as type arguments.** `List<int>` does not compile; use `List<Integer>`. Beware that unboxing a
  `null` Integer throws `NullPointerException`.
* **Thinking `List<Integer>` is a `List<Number>`.** It is not. If it were, you could add a `Double` into a list of
  Integers. Use `List<? extends Number>` for read-only access.
* **`new T()` or `new T[10]`.** Not allowed, because of **type erasure**: at runtime the JVM no longer knows what
  `T` was. Pass a `Supplier<T>` or a `Class<T>` instead.
* **Over-generic code.** `<T, U, V, W>` everywhere makes code unreadable. Add a type parameter only when the code
  really works for many types.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Generic box.** Write `class Holder<T>` with a constructor and `get()`. Put `"java"` in it and print the length of
   the value without a cast. *Expected:* `4`.
2. **Generic method.** Write `static <T> T last(List<T> list)` and call it on `List.of(1, 2, 3)`. *Expected:* `3`.
3. **Bounded minimum.** Write `static <T extends Comparable<T>> T min(T a, T b)` and print `min("pear", "apple")` and
   `min(8, 3)`. *Expected:* `apple` then `3`.

Try passing the wrong type on purpose and notice that the compiler stops you before the program runs.

## Mini assignment

Write a generic class `Stack<T>` backed by an `ArrayList<T>` with `push`, `pop`, `peek` and `isEmpty`. Use it
once with `String`s (undo history of a text editor) and once with `Integer`s. Then write a generic method
`static <T> void swap(List<T> list, int i, int j)` and a method
`static void addNumbers(List<? super Integer> target)` that adds 1, 2 and 3 - call it with a `List<Number>` and a
`List<Object>` and explain in a comment why `List<? extends Integer>` would not work there.

## Summary

* Generics put the type in angle brackets so the compiler checks it and you never cast.
* Generic classes (`Box<T>`), generic methods (`<T> T first(...)`) and bounds (`<T extends Comparable<T>>`) are
  the three tools you will use most.
* Wildcards: `? extends` to read, `? super` to write (PECS). Generics are invariant.
* Type erasure removes type arguments at runtime, which explains the few things generics cannot do.
* Next module: **Streams**, where generics, collections and lambdas meet.
