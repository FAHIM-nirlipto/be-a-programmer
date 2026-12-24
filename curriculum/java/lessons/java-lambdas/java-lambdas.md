---
id: java-lambdas
title: Lambda Expressions
module: java-lambdas
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-streams]
objectives:
  - Write lambda expressions in their short and block forms.
  - Explain what a functional interface is and recognise one by its single abstract method.
  - Replace lambdas with method references where it makes the code clearer.
  - Understand "effectively final" captured variables.
challenges: [java-lambdas-ch-sort-comparator]
quiz:
  - type: choice
    question: Which interface can be the target of a lambda expression?
    options:
      - "Any interface"
      - "An interface with exactly one abstract method"
      - "Only interfaces annotated with @Lambda"
      - "Any abstract class"
    answer: 1
    explanation: A functional interface has exactly one abstract method (default and static methods do not count). @FunctionalInterface is optional documentation.
  - type: output
    question: What does this print?
    code: |
      BinaryOperator<Integer> add = (a, b) -> a + b;
      Function<Integer, Integer> twice = x -> x * 2;
      System.out.println(twice.apply(add.apply(3, 4)));
    answer: "14"
    explanation: add.apply(3, 4) is 7 and twice.apply(7) is 14.
  - type: choice
    question: "Why does this fail to compile? `int count = 0; list.forEach(s -> count++);`"
    options:
      - "forEach does not accept lambdas"
      - "Local variables captured by a lambda must be effectively final"
      - "count must be a long"
      - "Lambdas cannot have side effects"
    answer: 1
    explanation: A lambda may read a local variable only if it is never reassigned. count++ reassigns it.
  - type: output
    question: What does this print?
    code: |
      List<String> names = new ArrayList<>(List.of("Mim", "Ayesha", "Omar"));
      names.sort(Comparator.comparing(String::length));
      System.out.println(names);
    answer: "[Mim, Omar, Ayesha]"
    explanation: Sorting by length gives 3, 4, 6 letters.
  - type: choice
    question: Which method reference is equivalent to `s -> s.toUpperCase()`?
    options: ["String::toUpperCase", "s::toUpperCase", "String.toUpperCase()", "this::toUpperCase"]
    answer: 0
    explanation: ClassName::instanceMethod calls the method on the lambda's parameter.
  - type: output
    question: What does this print?
    code: |
      List<Supplier<String>> suppliers = new ArrayList<>();
      for (String name : List.of("a", "b")) {
          suppliers.add(() -> name.toUpperCase());
      }
      System.out.println(suppliers.get(0).get() + suppliers.get(1).get());
    answer: "AB"
    explanation: The loop variable of a for-each loop is a new variable on every round and is never reassigned, so each lambda captures its own value. The bodies run later, when get() is called.
  - type: choice
    question: "What happens right after `Runnable r = () -> System.out.println(\"go\");`, before anyone calls r.run()?"
    options:
      - "go is printed once"
      - "Nothing is printed; the behaviour is only stored in r"
      - "A new thread starts and prints go"
      - "It does not compile without parameters"
    answer: 1
    explanation: Writing a lambda creates an object that holds behaviour. The body runs only when the interface method is called.
exercise:
  prompt: >
    The program sorts products with an anonymous inner class. Replace it with a lambda (or Comparator.comparing)
    so that products are sorted by price ascending, and ties are broken by name. The expected output is
    `[Pen 20, Ruler 20, Notebook 45, Bag 900]`.
  language: java
  starter: |
    import java.util.*;

    record Product(String name, int price) {
        @Override public String toString() { return name + " " + price; }
    }

    public class Main {
        public static void main(String[] args) {
            List<Product> items = new ArrayList<>(List.of(
                    new Product("Notebook", 45), new Product("Ruler", 20),
                    new Product("Bag", 900), new Product("Pen", 20)));
            items.sort(new Comparator<Product>() {
                @Override
                public int compare(Product a, Product b) {
                    return Integer.compare(a.price(), b.price());
                }
            });
            System.out.println(items);
        }
    }
  expectedOutput: "[Pen 20, Ruler 20, Notebook 45, Bag 900]"
  hint: Comparator.comparingInt(Product::price).thenComparing(Product::name)
  solution: |
    import java.util.*;

    record Product(String name, int price) {
        @Override public String toString() { return name + " " + price; }
    }

    public class Main {
        public static void main(String[] args) {
            List<Product> items = new ArrayList<>(List.of(
                    new Product("Notebook", 45), new Product("Ruler", 20),
                    new Product("Bag", 900), new Product("Pen", 20)));
            items.sort(Comparator.comparingInt(Product::price).thenComparing(Product::name));
            System.out.println(items);
        }
    }
---

## Why it matters

Many APIs need a *small piece of behaviour* from you: "how should I compare two products?", "which orders should
I keep?", "what should happen when the button is clicked?". Before Java 8 you passed that behaviour as an
*anonymous inner class* - six lines of ceremony around one line of logic. **Lambda expressions** let you pass the
logic itself. They power streams, `Comparator`s, `Optional`, `CompletableFuture`, event handlers and much of
Spring's configuration DSL.

## The simple explanation

A **lambda** is an anonymous function: parameters, an arrow, and a body.

```java norun
(a, b) -> a + b                 // two parameters, expression body
s -> s.isBlank()                // one parameter: parentheses optional
() -> System.out.println("hi")  // no parameters
(String s) -> {                 // explicit type, block body with return
    String t = s.trim();
    return t.length();
}
```

A lambda has no type of its own. It becomes an instance of a **functional interface** - any interface with
**exactly one abstract method**. Java already ships many of them in `java.util.function`: `Predicate<T>`
(T -> boolean), `Function<T, R>` (T -> R), `Consumer<T>` (T -> nothing), `Supplier<T>` (nothing -> T),
`BinaryOperator<T>` ((T, T) -> T). `Comparator<T>` and `Runnable` are functional interfaces too.

When a lambda only calls an existing method, a **method reference** is shorter:

| Lambda | Method reference | Kind |
|---|---|---|
| `s -> s.toUpperCase()` | `String::toUpperCase` | instance method of the parameter |
| `x -> Integer.parseInt(x)` | `Integer::parseInt` | static method |
| `x -> System.out.println(x)` | `System.out::println` | method of a specific object |
| `() -> new ArrayList<>()` | `ArrayList::new` | constructor |

Lambdas can use local variables from the surrounding method only if those variables are **effectively final**
(never reassigned after initialisation).

## Real-world analogy

Imagine leaving instructions for a house-sitter. The old way is to hire an agency (an anonymous class), fill in a
form with your name, address and a job title, and finally write "water the plants" on line 7. The lambda way is a
sticky note on the fridge: *"plants -> water them"*. Same instruction, no paperwork. The fridge (the functional
interface) defines what kind of note fits: a note about plants, not about paying the electricity bill.

## Visual explanation

```text
 anonymous class                                 lambda
 new Comparator<Product>() {                     (a, b) -> Integer.compare(a.price(), b.price())
     @Override                                    ^^^^^^    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
     public int compare(Product a, Product b) {   params    body = the only abstract method's body
         return Integer.compare(...);
     }                                           method reference
 }                                               Comparator.comparingInt(Product::price)
```

## Code example

```java
import java.util.*;
import java.util.function.*;

public class Main {
    @FunctionalInterface
    interface DiscountRule {
        double apply(double price);
    }

    public static void main(String[] args) {
        // Our own functional interface
        DiscountRule eidSale = price -> price * 0.8;
        DiscountRule flat50 = price -> Math.max(0, price - 50);
        System.out.println(eidSale.apply(1000) + " " + flat50.apply(30));

        // Built-in functional interfaces
        Predicate<String> isEmail = s -> s.contains("@");
        Function<String, Integer> length = String::length;
        Supplier<List<String>> newList = ArrayList::new;
        Consumer<String> shout = s -> System.out.println(s.toUpperCase() + "!");

        List<String> inputs = newList.get();
        inputs.add("rina@example.org");
        inputs.add("not-an-email");
        for (String s : inputs) {
            System.out.println(s + " email? " + isEmail.test(s) + ", length " + length.apply(s));
        }
        shout.accept("lambdas are objects");

        // Capturing an effectively final variable
        String prefix = "ID-";
        Function<Integer, String> makeId = n -> prefix + n;
        System.out.println(makeId.apply(42));

        // Comparator built from method references
        List<String> cities = new ArrayList<>(List.of("Sylhet", "Dhaka", "Khulna", "Bogura"));
        cities.sort(Comparator.comparing(String::length).thenComparing(Comparator.reverseOrder()));
        System.out.println(cities);
    }
}
```

## Step-by-step walkthrough

1. `DiscountRule` has one abstract method, so a lambda can implement it. `@FunctionalInterface` makes the compiler
   complain if someone adds a second abstract method later.
2. `price -> price * 0.8` matches `double apply(double price)`: one parameter, returns a double. Output:
   `800.0 0.0`.
3. `Predicate`, `Function`, `Supplier` and `Consumer` are called through their own method names: `test`, `apply`,
   `get`, `accept`. A lambda is an object - you call a method on it.
4. `ArrayList::new` is a constructor reference used as a `Supplier`.
5. `prefix` is captured by the lambda. It is never reassigned, so it is effectively final. If you wrote
   `prefix = "X"` anywhere, the lambda would not compile.
6. `Comparator.comparing(String::length)` sorts by length; `thenComparing(Comparator.reverseOrder())` breaks ties
   in reverse alphabetical order: `[Dhaka, Sylhet, Khulna, Bogura]`.

## Another worked example

The first example created lambdas and called them on the spot. Lambdas become really useful when you **store them
and pass them around**. Here a tiny calculator keeps its operations in a map, so adding a new command means adding
one line instead of another `else if`.

```java
import java.util.*;
import java.util.function.*;

public class Main {
    static void run(String command, int a, int b, Map<String, BinaryOperator<Integer>> ops) {
        BinaryOperator<Integer> op = ops.get(command);
        if (op == null) {
            System.out.println(command + ": unknown command");
            return;
        }
        System.out.println(command + " " + a + " " + b + " = " + op.apply(a, b));
    }

    public static void main(String[] args) {
        Map<String, BinaryOperator<Integer>> ops = new LinkedHashMap<>();
        ops.put("add", Integer::sum);
        ops.put("sub", (a, b) -> a - b);
        ops.put("max", Math::max);
        ops.put("pow", (base, exp) -> {
            int result = 1;
            for (int i = 0; i < exp; i++) result *= base;
            return result;
        });

        run("add", 7, 5, ops);
        run("sub", 7, 5, ops);
        run("max", 7, 5, ops);
        run("pow", 2, 10, ops);
        run("mod", 7, 5, ops);
        System.out.println("Known: " + ops.keySet());
    }
}
```

What is new here:

* A lambda is stored as a **map value** and chosen at run time. This is the simplest form of the "strategy" idea:
  the behaviour is data.
* `Integer::sum` and `Math::max` are static method references that fit `BinaryOperator<Integer>` because they take
  two numbers and return one.
* The `pow` entry uses a block body with its own loop and `return`; the other entries are single expressions.
* The output is `add 7 5 = 12`, `sub 7 5 = 2`, `max 7 5 = 7`, `pow 2 10 = 1024`, `mod: unknown command` and
  `Known: [add, sub, max, pow]`.

## Common mistakes

* **Modifying a captured local variable.** Use a stream terminal operation (`count`, `sum`) or an
  `AtomicInteger`/array holder if you really must count inside a lambda - but usually the stream is the answer.
* **Huge lambdas.** A 20-line lambda hides logic. Move it into a named private method and use a method reference.
* **Confusing `this`.** Inside a lambda, `this` means the enclosing object; inside an anonymous class it means the
  anonymous object itself.
* **Ignoring checked exceptions.** `Function.apply` cannot throw `IOException`. Catch it inside the lambda and
  wrap it in an unchecked exception (for example `UncheckedIOException`), or write a small custom functional
  interface that declares the exception.
* **Comparators by subtraction.** `(a, b) -> a.price() - b.price()` can overflow for large values. Use
  `Integer.compare` or `Comparator.comparingInt`.

## Try it yourself

Three short drills. Put each in a `Main` class and run it.

1. **A predicate.** Write an `IntPredicate` called `isEven` and print `isEven.test(10)` and `isEven.test(7)` on one
   line. *Expected:* `true false`.
2. **Sort two ways.** Sort `["banana", "kiwi", "apple", "fig"]` by length, then alphabetically, using
   `Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder())`.
   *Expected:* `[fig, kiwi, apple, banana]`.
3. **Your own functional interface.** Declare `interface Greeter { String greet(String name); }`, write a method
   `static void greetAll(List<String> names, Greeter g)`, and call it with two different lambdas (English and
   Banglish) for the list `["Mim"]`. *Expected:* `Hello, Mim` then `Kemon acho, Mim`.

If the compiler says the target type is unclear, write the interface type on the left side - a lambda needs it to
know which method it is implementing.

## Mini assignment

Create a `List<String>` of ten email addresses, some invalid. Using only lambdas and method references:
(1) define a `Predicate<String>` for "contains exactly one @ and ends with .com or .org", (2) combine it with a
second predicate using `.and(...)` and `.negate()`, (3) sort the valid emails by domain and then by user name with
`Comparator.comparing(...).thenComparing(...)`, and (4) print them with `forEach(System.out::println)`. Then
rewrite step 3 with an anonymous `Comparator` class and count the lines you saved.

## Summary

* A lambda is a compact anonymous function: `(params) -> body`.
* It targets a functional interface - one abstract method - such as `Predicate`, `Function`, `Consumer`,
  `Supplier`, `Comparator` or `Runnable`.
* Method references (`Type::method`, `obj::method`, `Type::new`) shorten lambdas that just call a method.
* Captured local variables must be effectively final; keep lambdas short.
* Next: **functional programming basics** - composing these functions and handling absence with `Optional`.
