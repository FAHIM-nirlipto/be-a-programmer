---
id: java-functional
title: Functional Programming Basics
module: java-functional
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-lambdas]
objectives:
  - Explain pure functions, immutability and why they make code easier to test.
  - Compose functions with andThen, compose, and Predicate.and/or/negate.
  - Use Optional to model "maybe no value" without returning null.
  - Use reduce to fold a collection into one value.
challenges: [java-functional-ch-predict-optional]
quiz:
  - type: choice
    question: Which method is pure?
    options:
      - "int next() { return counter++; }"
      - "int add(int a, int b) { return a + b; }"
      - "void log(String s) { System.out.println(s); }"
      - "int now() { return LocalTime.now().getHour(); }"
    answer: 1
    explanation: add depends only on its inputs and changes nothing outside itself. The others read or modify outside state.
  - type: output
    question: What does this print?
    code: |
      Function<Integer, Integer> plus2 = x -> x + 2;
      Function<Integer, Integer> times3 = x -> x * 3;
      System.out.println(plus2.andThen(times3).apply(1) + " " + plus2.compose(times3).apply(1));
    answer: "9 5"
    explanation: andThen runs plus2 first ((1+2)*3 = 9). compose runs times3 first (1*3+2 = 5).
  - type: output
    question: What does this print?
    code: |
      Optional<String> name = Optional.empty();
      System.out.println(name.map(String::toUpperCase).orElse("GUEST"));
    answer: "GUEST"
    explanation: map on an empty Optional does nothing, so orElse supplies the fallback.
  - type: choice
    question: What is the main misuse of Optional?
    options:
      - "Returning Optional from a repository's findById"
      - "Calling optional.get() without checking, which throws NoSuchElementException when empty"
      - "Using orElse to give a default"
      - "Using map to transform the value"
    answer: 1
    explanation: get() on an empty Optional throws. Prefer orElse, orElseGet, orElseThrow with a meaningful exception, map or ifPresent.
  - type: output
    question: What does this print?
    code: |
      int product = Stream.of(1, 2, 3, 4).reduce(1, (a, b) -> a * b);
      System.out.println(product);
    answer: "24"
    explanation: "reduce starts at the identity 1 and multiplies each element in, giving 1*1*2*3*4 = 24."
exercise:
  prompt: >
    `findCity` returns `null` when a user is unknown, and the caller crashes with a NullPointerException for the
    user `zara`. Change `findCity` to return `Optional<String>` and make `main` print `RAJSHAHI` for `rina` and
    `UNKNOWN` for `zara`, one per line, using map and orElse.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        static final Map<String, String> CITIES = Map.of("rina", "Rajshahi", "omar", "Dhaka");

        static String findCity(String user) {
            return CITIES.get(user);
        }

        public static void main(String[] args) {
            for (String user : List.of("rina", "zara")) {
                System.out.println(findCity(user).toUpperCase());
            }
        }
    }
  expectedOutput: |
    RAJSHAHI
    UNKNOWN
  hint: Optional.ofNullable(CITIES.get(user)) wraps a value that may be null.
  solution: |
    import java.util.*;

    public class Main {
        static final Map<String, String> CITIES = Map.of("rina", "Rajshahi", "omar", "Dhaka");

        static Optional<String> findCity(String user) {
            return Optional.ofNullable(CITIES.get(user));
        }

        public static void main(String[] args) {
            for (String user : List.of("rina", "zara")) {
                System.out.println(findCity(user).map(String::toUpperCase).orElse("UNKNOWN"));
            }
        }
    }
---

## Why it matters

Bugs love *hidden state*: a field changed by one method and read by another, a list modified while somebody else
loops over it, a `null` returned where nobody expected one. **Functional programming** is a style that reduces
those surprises by preferring functions that only depend on their inputs and values that never change. Java is not
a purely functional language, but since Java 8 it borrows the most useful ideas, and modern codebases (Spring
WebFlux, stream-heavy services, records-based domain models) use them daily. Code written this way is easier to
test, easier to run in parallel and easier to reason about at 2 a.m. during an incident.

## The simple explanation

Four ideas cover most of what you need:

1. **Pure functions.** Same input -> same output, and no *side effects* (no printing, no field changes, no
   database calls). `Math.max(a, b)` is pure. A method that increments a counter is not.
2. **Immutability.** Data that never changes after creation: `String`, records with final fields, `List.of(...)`.
   Instead of changing an object, you create a new one with the new value.
3. **Functions as values.** A `Function<T, R>` can be stored in a variable, passed to a method and **composed**:
   `f.andThen(g)` means "first f, then g"; `f.compose(g)` means "first g, then f". Predicates combine with
   `and`, `or` and `negate`.
4. **Optional instead of null.** `Optional<T>` is a box that holds either one value or nothing. Its API -
   `map`, `filter`, `orElse`, `orElseGet`, `orElseThrow`, `ifPresent` - forces the caller to think about the
   empty case.

Finally, **reduce** folds many values into one: start with an identity value and keep combining.

## Real-world analogy

A pure function is a calculator: type `7 x 6` a thousand times and you get `42` a thousand times, and the
calculator does not secretly change your bank balance. An impure function is a vending machine - the same button
gives different results depending on what is inside right now.

`Optional` is a gift box that may be empty. A polite colleague hands you the box and lets you check; a careless
one hands you `null` - an *invisible* box - and you only find out when you try to open it in front of everyone.

## Visual explanation

```text
 composition                               Optional pipeline
 x --[plus2]--> x+2 --[times3]--> (x+2)*3   Optional["rina"] -map-> Optional["RINA"] -orElse-> "RINA"
   plus2.andThen(times3)                     Optional.empty   -map-> Optional.empty  -orElse-> "GUEST"

 x --[times3]--> 3x --[plus2]--> 3x+2
   plus2.compose(times3)
```

## Code example

```java
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

record Order(String id, String customer, double amount, boolean paid) {
    Order markPaid() {                       // immutable "update": return a new record
        return new Order(id, customer, amount, true);
    }
}

public class Main {
    static Optional<Order> findById(List<Order> orders, String id) {
        return orders.stream().filter(o -> o.id().equals(id)).findFirst();
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("A1", "Rina", 1200, false),
                new Order("A2", "Omar", 300, true),
                new Order("A3", "Rina", 4500, true));

        // Composing predicates
        Predicate<Order> isPaid = Order::paid;
        Predicate<Order> isBig = o -> o.amount() >= 1000;
        long bigPaid = orders.stream().filter(isPaid.and(isBig)).count();
        long unpaidOrSmall = orders.stream().filter(isPaid.negate().or(isBig.negate())).count();
        System.out.println(bigPaid + " " + unpaidOrSmall);

        // Composing functions
        Function<Double, Double> addVat = a -> a * 1.15;
        Function<Double, String> format = a -> String.format("%.2f BDT", a);
        System.out.println(addVat.andThen(format).apply(1000.0));

        // Optional instead of null
        String who = findById(orders, "A3").map(Order::customer).orElse("nobody");
        String missing = findById(orders, "Z9").map(Order::customer).orElse("nobody");
        System.out.println(who + " / " + missing);

        // Immutability: the original is untouched
        Order first = orders.get(0);
        Order paidCopy = first.markPaid();
        System.out.println(first.paid() + " -> " + paidCopy.paid());

        // reduce
        double total = orders.stream().map(Order::amount).reduce(0.0, Double::sum);
        System.out.println("Total: " + total);
    }
}
```

## Step-by-step walkthrough

1. `Order` is a record - immutable by design. `markPaid()` does not change the order; it returns a new one.
2. `isPaid.and(isBig)` builds a new predicate from two smaller ones. Only `A3` is both paid and big, so the first
   count is `1`. `isPaid.negate().or(isBig.negate())` matches `A1` (unpaid) and `A2` (small): `2`.
3. `addVat.andThen(format)` is a pipeline of two pure functions: `1150.00 BDT`.
4. `findById` returns `Optional<Order>`. The caller transforms it with `map` and supplies a default with
   `orElse`, so there is no `if (x != null)` anywhere: `Rina / nobody`.
5. After `markPaid()`, the original `first` still says `false` - nobody else's view of the data changed.
6. `reduce(0.0, Double::sum)` folds the amounts into `6000.0`. (For numbers, `mapToDouble(...).sum()` is the
   more efficient everyday choice.)

## Common mistakes

* **`optional.get()` without a check.** It throws `NoSuchElementException` when empty. Use `orElseThrow(() ->
  new OrderNotFoundException(id))` to fail with a meaningful message.
* **Optional as a field or parameter.** `Optional` is designed for *return types*. Fields and method parameters
  should just be nullable or, better, required.
* **`orElse(expensiveCall())`.** The argument of `orElse` is always evaluated, even when a value is present. Use
  `orElseGet(() -> expensiveCall())` for costly defaults.
* **Hidden side effects in stream lambdas.** A `map` that also writes to a database is not functional - and it
  might run fewer times than you expect because streams are lazy and short-circuit.
* **Mixing up `andThen` and `compose`.** Read `f.andThen(g)` left to right; `f.compose(g)` right to left.
* **Pretending a list is immutable.** `Collections.unmodifiableList(list)` is a read-only *view*; changes to the
  original still show through. `List.copyOf(list)` makes a true immutable copy.

## Mini assignment

Model a shopping cart as an immutable record `Cart(List<Item> items)` where `addItem` returns a new `Cart` (use
`List.copyOf` and a new list). Write pure functions `subtotal`, `discount` and `vat` as `Function<Double, Double>`
values and compose them into one `checkout` function with `andThen`. Write `Optional<Item> mostExpensive(Cart)`
and print its name or `"empty cart"`. Finally, write two tiny tests in `main` (if-statements that print PASS or
FAIL) - notice how easy pure functions are to test.

## Summary

* Pure functions + immutable data = predictable, testable code.
* Functions are values: compose them with `andThen`/`compose` and predicates with `and`/`or`/`negate`.
* Return `Optional<T>` when a result may be absent, and consume it with `map`, `orElse`, `orElseThrow`.
* `reduce` folds many values into one.
* Next module: **file handling** - where side effects are the whole point, and must be handled carefully.
