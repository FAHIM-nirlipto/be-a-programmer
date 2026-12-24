---
id: java-collections-equals-hashcode
title: "Choosing a Collection, equals and hashCode"
module: java-collections
order: 2
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-collections-lists-sets-maps]
objectives:
  - Choose a collection by asking about duplicates, order and lookup style.
  - Explain the cost (Big-O) of common operations on ArrayList, HashMap and TreeMap.
  - State the equals/hashCode contract and why HashSet and HashMap depend on it.
  - Use records to get correct equals and hashCode for free, and avoid mutable keys.
challenges: [java-collections-ch-hashset-duplicates-mission]
quiz:
  - type: choice
    question: A class overrides equals() but NOT hashCode(). Two equal objects are added to a HashSet. What usually happens?
    options:
      - "The set contains 1 element"
      - "The set contains 2 elements, because the objects land in different buckets"
      - "The code does not compile"
      - "HashSet throws an exception"
    answer: 1
    explanation: HashSet first uses hashCode to find a bucket. The default hashCode differs for different objects, so equals is never even consulted.
  - type: output
    question: What does this print?
    code: |
      record Point(int x, int y) {}
      Set<Point> set = new HashSet<>();
      set.add(new Point(1, 2));
      set.add(new Point(1, 2));
      System.out.println(set.size());
    answer: "1"
    explanation: Records generate equals and hashCode from all components, so the two points are equal and the set keeps one.
  - type: choice
    question: You need to look up customers by email millions of times and order does not matter. Which is the best fit?
    options: ["ArrayList<Customer> and a loop", "HashMap<String, Customer>", "TreeSet<Customer>", "LinkedList<Customer>"]
    answer: 1
    explanation: HashMap lookup by key is O(1) on average; scanning a list is O(n) for every lookup.
  - type: choice
    question: Which statement of the contract is TRUE?
    options:
      - "If two objects have the same hashCode they must be equal"
      - "If two objects are equal they must have the same hashCode"
      - "hashCode must be unique for every object"
      - "equals must compare memory addresses"
    answer: 1
    explanation: Equal objects must share a hash code. The reverse is not required - different objects may collide on the same hash code.
  - type: output
    question: What does this print?
    code: |
      Map<String, Integer> m = new TreeMap<>();
      m.put("pear", 3); m.put("apple", 5); m.put("fig", 1);
      System.out.println(m.keySet());
    answer: "[apple, fig, pear]"
    explanation: TreeMap keeps its keys sorted in natural (alphabetical) order.
  - type: output
    question: What does this print?
    code: |
      Set<String> seen = new HashSet<>();
      System.out.println(seen.add("a"));
      System.out.println(seen.add("b"));
      System.out.println(seen.add("a"));
    answer: |
      true
      true
      false
    explanation: add returns true when the element was new and false when an equal element is already in the set.
  - type: choice
    question: A class has `hashCode()` returning the constant 1, and a correct `equals`. What happens with a large HashSet of these objects?
    options:
      - "It keeps duplicates"
      - "It gives correct results but becomes much slower, because everything collides in one bucket"
      - "It does not compile"
      - "It keeps only one element"
    answer: 1
    explanation: The contract is not broken, since equal objects still have equal hash codes. But the hash no longer spreads elements across buckets, so lookups lose their O(1) speed.
exercise:
  prompt: >
    `Student` objects with the same id should be treated as the same student. The program adds the same student
    twice to a HashSet and should print `1`, but prints `2`. Add correct `equals` and `hashCode` methods to
    `Student` (based on `id` only) so the program prints `1`.
  language: java
  starter: |
    import java.util.*;

    class Student {
        private final int id;
        private final String name;

        Student(int id, String name) {
            this.id = id;
            this.name = name;
        }
    }

    public class Main {
        public static void main(String[] args) {
            Set<Student> register = new HashSet<>();
            register.add(new Student(7, "Ayesha"));
            register.add(new Student(7, "Ayesha"));
            System.out.println(register.size());
        }
    }
  expectedOutput: "1"
  hint: Override both methods. equals checks the class and compares id; hashCode returns Integer.hashCode(id) or Objects.hash(id).
  solution: |
    import java.util.*;

    class Student {
        private final int id;
        private final String name;

        Student(int id, String name) {
            this.id = id;
            this.name = name;
        }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof Student other)) return false;
            return id == other.id;
        }

        @Override
        public int hashCode() {
            return Integer.hashCode(id);
        }
    }

    public class Main {
        public static void main(String[] args) {
            Set<Student> register = new HashSet<>();
            register.add(new Student(7, "Ayesha"));
            register.add(new Student(7, "Ayesha"));
            System.out.println(register.size());
        }
    }
---

## Why it matters

Picking the wrong collection rarely breaks a program on your laptop with ten records. It breaks it in production
with ten million: a `contains` on a list inside a loop turns a one-second job into a one-hour job. And a class
with a missing `hashCode` makes a `HashSet` quietly keep "duplicates", which then become duplicate emails, double
charges or a report that counts a customer twice. Both problems come up in code reviews and interviews constantly.

## The simple explanation

### Choosing a collection

Ask three questions, in this order:

1. **Do I look things up by a key?** Yes -> a `Map`.
2. **Must every element be unique?** Yes -> a `Set`.
3. Otherwise -> a `List`.

Then decide on order: none needed (`Hash*`), insertion order (`LinkedHash*`), sorted (`Tree*`).

| Operation | ArrayList | HashSet / HashMap | TreeSet / TreeMap |
|---|---|---|---|
| add at end / put | O(1) amortised | O(1) average | O(log n) |
| get by index | O(1) | - | - |
| contains / get by key | O(n) | O(1) average | O(log n) |
| remove | O(n) | O(1) average | O(log n) |
| iteration order | insertion | unspecified | sorted |

O(1) means "about the same time no matter how big"; O(n) means "time grows with the size"; O(log n) grows very
slowly. `LinkedList` is rarely the right answer in modern Java - `ArrayList` (or `ArrayDeque` for queues) is
faster in almost every real benchmark because its data sits together in memory.

### equals and hashCode

`==` asks "is this the *same object*?". `equals` asks "do these objects *mean* the same thing?". By default,
`equals` inherited from `Object` behaves like `==`.

A `HashSet` (and the keys of a `HashMap`) find elements in two steps:

1. call `hashCode()` to pick a **bucket**;
2. inside that bucket, call `equals()` to compare with the elements already there.

That is why the **contract** says: *if `a.equals(b)` is true, then `a.hashCode() == b.hashCode()` must be true.*
If you override `equals` but not `hashCode`, two equal objects land in different buckets and step 2 never happens.

## Real-world analogy

A library stores books on shelves numbered by the first letter of the author (that is the hash code). To check
whether "Clean Code" is already in the library, the librarian walks to shelf **M** (Martin) and compares titles
only there (that is equals). If two copies of the same book were filed under different letters, the librarian
would never see that the second one is a duplicate - exactly what a missing `hashCode` does.

## Visual explanation

```text
 HashSet<Student>  (buckets chosen by hashCode)

 bucket 0  | 
 bucket 1  | Student(7,"Ayesha")      <- hashCode(id=7) -> bucket 1
 bucket 2  |
 bucket 3  | Student(7,"Ayesha")      <- default hashCode -> some other bucket!
           ^ equals() is only called between objects in the SAME bucket
```

## Code example

```java
import java.util.*;

class Book {
    private final String isbn;
    private final String title;

    Book(String isbn, String title) {
        this.isbn = isbn;
        this.title = title;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Book other)) return false;
        return isbn.equals(other.isbn);            // identity of a book = its ISBN
    }

    @Override
    public int hashCode() {
        return Objects.hash(isbn);                 // same field(s) as equals
    }

    @Override
    public String toString() {
        return title;
    }
}

record Seat(char row, int number) {}               // equals/hashCode/toString generated

public class Main {
    public static void main(String[] args) {
        Set<Book> shelf = new HashSet<>();
        shelf.add(new Book("978-1", "Clean Code"));
        shelf.add(new Book("978-1", "Clean Code (2nd copy)"));
        System.out.println("Books: " + shelf.size());

        Map<Seat, String> booking = new HashMap<>();
        booking.put(new Seat('A', 3), "Rina");
        System.out.println("A3 belongs to " + booking.get(new Seat('A', 3)));

        Map<String, Integer> sorted = new TreeMap<>(Map.of("pear", 3, "apple", 5, "fig", 1));
        System.out.println("Sorted: " + sorted);
    }
}
```

## Step-by-step walkthrough

1. `Book.equals` first checks `this == o` (cheap shortcut), then uses a pattern-matching `instanceof` to make
   sure the other object is a `Book`, then compares the field that defines a book's identity: the ISBN.
2. `Book.hashCode` uses **the same field**. Using a field in `hashCode` that `equals` ignores (like `title`)
   would break the contract.
3. The two books share an ISBN, so the set keeps only the first: `Books: 1`.
4. `record Seat(char row, int number)` is a Java 16+ record. The compiler writes `equals`, `hashCode` and
   `toString` from all components, so a new `Seat('A', 3)` finds the existing map entry.
5. `new TreeMap<>(Map.of(...))` copies an unordered map into a sorted one, printing
   `{apple=5, fig=1, pear=3}`.

## Another worked example

A newsletter form receives the same email address typed in different ways. The shop wants each person once, and wants
to count orders per city and month.

```java
import java.util.*;

record Email(String address) {
    Email {                                               // compact constructor: clean the value first
        address = address.strip().toLowerCase();
    }
}

record CityMonth(String city, String month) {}             // a key made of two values

public class Main {
    public static void main(String[] args) {
        String[] typed = {"Rina@Mail.com", " rina@mail.com ", "karim@mail.com"};
        Set<Email> subscribers = new LinkedHashSet<>();
        for (String text : typed) {
            if (!subscribers.add(new Email(text))) {
                System.out.println("duplicate: '" + text + "'");
            }
        }
        System.out.println(subscribers.size() + " subscribers");

        Map<CityMonth, Integer> orders = new LinkedHashMap<>();
        orders.merge(new CityMonth("Dhaka", "May"), 1, Integer::sum);
        orders.merge(new CityMonth("Sylhet", "May"), 1, Integer::sum);
        orders.merge(new CityMonth("Dhaka", "May"), 1, Integer::sum);
        System.out.println("Dhaka in May: " + orders.get(new CityMonth("Dhaka", "May")));
        System.out.println("keys: " + orders.size());
    }
}
```

What is new here:

* A record's **compact constructor** can normalise the data, so `equals` and `hashCode` compare the cleaned values.
* `add` returns `false` for an element that is already present - a cheap duplicate detector.
* A record with two components makes a safe composite key. No string gluing like `city + "-" + month` is needed.
* The program prints `duplicate: ' rina@mail.com '`, `2 subscribers`, `Dhaka in May: 2` and `keys: 2`.

## Common mistakes

* **Overriding equals without hashCode** (or the other way round). IntelliJ's *Generate -> equals() and
  hashCode()* writes both together - use it, or use a record.
* **Wrong signature.** `public boolean equals(Book other)` *overloads* instead of overriding; collections call
  `equals(Object)` and never see it. Always add `@Override` so the compiler catches this.
* **Mutable keys.** If you change a field used in `hashCode` after putting the object in a `HashSet`, the object
  now sits in the wrong bucket and `contains` returns `false` for it. Prefer immutable keys (final fields,
  records, Strings).
* **`contains` on a list inside a loop.** Converting the list to a `HashSet` once turns O(n x m) into O(n + m).
* **Comparing Strings with `==`.** Use `equals`. `==` only works by accident when both strings come from the
  string pool.
* **TreeSet with a Comparator that disagrees with equals.** A `TreeSet` uses `compareTo`/`compare` (not
  `equals`) to detect duplicates, so two different objects comparing as 0 are treated as one.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Equal or same.** Create `new String("hi")` twice and print the result of `==` and of `equals`.
   *Expected:* `false` then `true`.
2. **Record keys.** Declare `record Id(int value) {}`, add `new Id(1)`, `new Id(1)` and `new Id(2)` to a `HashSet` and
   print its size. *Expected:* `2`.
3. **Plain class.** Replace the record in drill 2 with an ordinary class that has no `equals` or `hashCode`, and print
   the size again. *Expected:* `3`. Then add both methods and get back to `2`.

Whenever a set or map "cannot find" an object, check `equals`, `hashCode` and whether the key changed.

## Mini assignment

Write a class `Product` with `sku`, `name` and `price`. Decide which field(s) define identity, then implement
`equals` and `hashCode` by hand. Put three products in a `HashSet`, two of them with the same SKU, and print the
size. Next, rewrite `Product` as a `record` and observe that now *all* fields take part in equality - is that what
your shop wants? Finally put a mutable key into a `HashSet`, change the key field, and print `contains` before and
after to see the bug with your own eyes.

## Summary

* Choose by asking: key lookup? -> Map. Unique? -> Set. Otherwise List. Then choose the order: hash, linked or
  tree.
* Hash-based collections use `hashCode` to find the bucket and `equals` to confirm the match.
* Equal objects must have equal hash codes; always override both, with the same fields, and add `@Override`.
* Records give you correct `equals`/`hashCode` for free; keys should be immutable.
* Next module: **Generics**, the `<T>` that makes all these collections type-safe.
