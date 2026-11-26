---
id: java-syntax-cheatsheet
title: Java Syntax Cheat Sheet (Java 21)
category: cheatsheet
tracks: [java]
languages: [java]
summary: One-page reference for core Java 21 syntax - types, operators, control flow, methods, arrays, Strings, OOP, interfaces, records and exceptions.
---

A quick reference for the **Java Core** and **Object-Oriented Java** stages. Every snippet is valid Java 21. Features
newer than Java 8 are marked with the version that introduced them.

## Program skeleton and running it

```java norun
import java.util.Scanner;              // imports go at the top

public class Main {                    // file must be Main.java
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String line = in.nextLine();   // read a line from stdin
        System.out.println("Hi " + line);
    }
}
```

```bash
javac Main.java && java Main     # compile, then run the class
java Main.java                   # single-file launcher (Java 11+)
java -version; javac -version    # both should say 21
```

## Variables and types

| Type | Size / range | Literal |
|---|---|---|
| `byte` / `short` | 8 / 16 bit | `(byte) 10` |
| `int` | 32 bit, about ±2.1 billion | `42`, `1_000_000` |
| `long` | 64 bit | `8_000_000_000L` |
| `float` / `double` | 32 / 64 bit decimals | `3.5f` / `3.5` |
| `char` | one UTF-16 character | `'A'` |
| `boolean` | `true` / `false` | `true` |
| `String` | text (reference type) | `"hello"` |

```java norun
int age = 21;                     // declare + initialise
final double VAT = 0.15;          // constant: cannot be reassigned
var count = 10;                   // Java 10+: type inferred (int) - local variables only
double d = 7 / 2;                 // 3.0  (integer division happens first!)
double e = (double) 7 / 2;        // 3.5  (cast)
int i = (int) 3.99;               // 3    (truncates)
int n = Integer.parseInt("42");   // String -> int
String s = String.valueOf(42);    // int -> String
```

Default field values: `0`, `0.0`, `false`, `'\u0000'`, `null`. Local variables have **no** default - assign before use.

## Operators

```text
Arithmetic   + - * / %          7 / 2 = 3   7 % 2 = 1   -7 % 3 = -1
Assignment   = += -= *= /= %=   x += 5  ->  x = x + 5
Increment    x++ (use, then add)   ++x (add, then use)
Comparison   == != < > <= >=    (Strings: use equals!)
Logical      && || !            short-circuit: right side may be skipped
Ternary      cond ? a : b
Precedence   unary > * / % > + - > comparisons > == != > && > || > assignment
```

## Conditions

```java norun
if (score >= 80) {
    grade = "A";
} else if (score >= 60) {
    grade = "B";
} else {
    grade = "C";
}

// Switch expression with arrows (Java 14+): no fall-through, returns a value
String type = switch (day) {
    case "Sat", "Sun" -> "weekend";
    case "Mon", "Tue", "Wed", "Thu", "Fri" -> "weekday";
    default -> {
        String msg = "unknown " + day;
        yield msg;                      // yield returns a value from a block
    }
};

// Classic switch statement: needs break, or it falls through
switch (code) {
    case 1:
        System.out.println("one");
        break;
    default:
        System.out.println("other");
}
```

## Loops

```java norun
for (int i = 0; i < n; i++) { ... }          // counting
for (String name : names) { ... }            // for-each over arrays / collections
while (balance < goal) { ... }               // repeat while condition is true
do { ... } while (choice != 0);              // body runs at least once
break;                                       // leave the nearest loop
continue;                                    // skip to the next iteration
outer:                                       // label + break outer; leaves both loops
for (...) { for (...) { if (found) break outer; } }
```

## Methods

```java norun
static double average(int a, int b) {        // return type, name, parameters
    return (a + b) / 2.0;
}
static void log(String msg) { System.out.println(msg); }   // void: no return value
static int sum(int... values) { ... }        // varargs: sum(1, 2, 3)
// Overloading: same name, different parameter lists
static double area(double r) { ... }
static double area(double w, double h) { ... }
```

Java is **pass-by-value**: a method gets copies of primitives and copies of references.

## Arrays

```java norun
int[] a = new int[5];                 // five zeros
int[] b = {3, 1, 2};
a[0] = 10;  int len = a.length;       // length is a field (no parentheses)
int last = b[b.length - 1];           // valid indexes: 0 .. length-1
int[][] grid = new int[3][4];         // 3 rows, 4 columns
Arrays.toString(b);  Arrays.sort(b);  Arrays.fill(a, 7);
int[] copy = Arrays.copyOf(b, b.length);  Arrays.equals(b, copy);
```

## Strings

```java norun
s.length()  s.charAt(0)  s.substring(2, 5)  s.indexOf("x")  s.contains("ab")
s.toUpperCase()  s.toLowerCase()  s.strip()  s.isBlank()  s.repeat(3)
s.replace("a", "b")  s.split(",")  s.split("\\s+")  s.startsWith("pre")
a.equals(b)  a.equalsIgnoreCase(b)  a.compareTo(b)   // never a == b for content
String.format("%s is %d (%.2f%%)", name, age, pct)   // %n = newline
String.join(", ", list)
```

Strings are **immutable** - methods return new Strings: `s = s.strip();`

```java norun
StringBuilder sb = new StringBuilder();
sb.append("a").append(1).insert(0, ">").reverse();
sb.setLength(0);  String result = sb.toString();

String json = """
    {"name": "Rina"}
    """;                               // text block (Java 15+)
```

## Classes, objects, constructors

```java norun
public class Account {
    private final String id;           // encapsulated, set once
    private double balance;
    private static int created = 0;    // shared by all objects

    public Account(String id, double balance) {
        if (balance < 0) throw new IllegalArgumentException("negative");
        this.id = id;                  // this.field = parameter
        this.balance = balance;
        created++;
    }
    public Account(String id) { this(id, 0); }   // constructor chaining - first statement

    public double getBalance() { return balance; }
    public void deposit(double amount) { ... }

    @Override
    public String toString() { return id + ": " + balance; }
}

Account acc = new Account("A-1", 500);
Account same = acc;                    // copies the REFERENCE, not the object
```

Access: `private` (class) < package-private (no keyword) < `protected` (+subclasses) < `public` (everyone).

## Records (Java 16+)

```java norun
record Point(int x, int y) {
    Point {                            // compact constructor for validation
        if (x < 0) throw new IllegalArgumentException("x < 0");
    }
    double distance() { return Math.sqrt(x * x + y * y); }
}
Point p = new Point(3, 4);
p.x();  p.equals(new Point(3, 4));  // true - equals/hashCode/toString generated
```

## Inheritance, polymorphism, abstraction

```java norun
class Animal {
    protected String name;
    Animal(String name) { this.name = name; }
    String sound() { return "..."; }
}
class Dog extends Animal {                       // single inheritance
    Dog(String name) { super(name); }            // parent constructor first
    @Override String sound() { return "Woof"; }  // override
}

Animal a = new Dog("Rex");                       // upcast: always allowed
a.sound();                                       // "Woof" - dynamic dispatch
if (a instanceof Dog d) { ... }                  // pattern matching (Java 16+)

abstract class Shape {                           // cannot be instantiated
    abstract double area();                      // subclasses must implement
    final String describe() { return "area " + area(); }   // template method
}

sealed interface Vehicle permits Car, Bike {}    // restricted hierarchy (Java 17+)
final class Car implements Vehicle {}
final class Bike implements Vehicle {}
```

`final class` - cannot be extended. `final` method - cannot be overridden. Every class extends `Object`.

## Interfaces

```java norun
interface Payable {
    double MAX = 1_000_000;                      // constant (public static final)
    String pay(double amount);                   // abstract (public)
    default String receipt(double amount) {      // inherited implementation (Java 8+)
        return "RECEIPT " + pay(amount);
    }
    static Payable cash() { return amt -> "cash " + amt; }   // static helper + lambda
}
class Card implements Payable, Comparable<Card> { ... }      // many interfaces allowed
```

| | Interface | Abstract class |
|---|---|---|
| Multiple per class | yes | no (one parent) |
| Instance fields / constructors | no | yes |
| Use for | contracts / capabilities | related classes sharing code |

## Exceptions

```java norun
try {
    int n = Integer.parseInt(text);
    System.out.println(100 / n);
} catch (NumberFormatException e) {
    System.out.println("Not a number: " + e.getMessage());
} catch (ArithmeticException | IllegalStateException e) {    // multi-catch
    System.out.println("Problem: " + e.getMessage());
} finally {
    System.out.println("always runs");
}

try (Scanner sc = new Scanner(System.in)) { ... }  // try-with-resources: auto close()

static String load(String path) throws IOException { ... }   // checked: declare or catch
throw new IllegalArgumentException("age must be >= 0");

class InsufficientFundsException extends RuntimeException {  // custom, unchecked
    InsufficientFundsException(String msg) { super(msg); }
}
throw new WrapperException("could not save", cause);       // keep the cause
```

```text
Throwable
 ├── Error                      (OutOfMemoryError, StackOverflowError) - don't catch
 └── Exception                  checked: IOException, SQLException ...
      └── RuntimeException      unchecked: NullPointerException, IllegalArgumentException,
                                ArrayIndexOutOfBoundsException, ArithmeticException,
                                NumberFormatException, ClassCastException ...
```

## Reading a stack trace

```text
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 7 out of bounds for length 7
	at Main.dailyChanges(Main.java:8)      <- where it was thrown (look here first)
	at Main.main(Main.java:34)             <- who called it
```

1. Read the exception type and message. 2. Find the first `at` line in **your** code. 3. Look for `Caused by:` further
down. Java 14+ NPE messages name the null value: `because the return value of "Customer.getAddress()" is null`.

## Naming conventions

| Thing | Style | Example |
|---|---|---|
| Class, interface, record | PascalCase | `BankAccount`, `Payable` |
| Method, variable | camelCase | `getBalance()`, `totalPrice` |
| Constant | UPPER_SNAKE_CASE | `MAX_LOANS` |
| Package | lowercase, reversed domain | `com.acme.billing` |
| Boolean method | is / has / can | `isEmpty()`, `hasNext()` |
