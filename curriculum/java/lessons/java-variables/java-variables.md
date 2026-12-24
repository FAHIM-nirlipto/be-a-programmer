---
id: java-variables
title: Variables and Data Types
module: java-variables
order: 1
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-hello-world]
objectives:
  - Explain what a variable is and why every Java variable has a type.
  - Choose between int, long, double, boolean, char and String.
  - Declare, initialise and update variables.
  - Avoid integer division and overflow surprises.
challenges: [java-variables-ch-temperature-converter, java-variables-ch-predict-integer-division]
quiz:
  - type: choice
    question: Which type should you use to store a price such as 149.50 in a simple program?
    options: ["int", "double", "boolean", "char"]
    answer: 1
    explanation: double stores numbers with a fractional part. (Real money systems use BigDecimal - you will meet it later.)
  - type: output
    question: What does this print?
    code: |
      int apples = 7;
      int people = 2;
      System.out.println(apples / people);
    answer: "3"
    explanation: Both operands are int, so Java performs integer division and throws away the .5.
  - type: choice
    question: Which line does NOT compile?
    options: ['int age = 25;', 'String name = "Rina";', 'boolean ready = "true";', 'char grade = ''A'';']
    answer: 2
    explanation: '"true" in double quotes is a String, not a boolean. A boolean literal is written true without quotes.'
  - type: choice
    question: What is the difference between declaring and initialising a variable?
    options:
      - "Declaring gives it a value; initialising gives it a type"
      - "Declaring creates the named box with a type; initialising puts the first value into it"
      - "There is no difference"
      - "Initialising can only happen inside a method called init"
    answer: 1
    explanation: "int score; declares. score = 0; initialises. int score = 0; does both in one line."
  - type: output
    question: What does this print?
    code: |
      double d = 7.9;
      int i = (int) d;
      System.out.println(i + " " + d);
    answer: "7 7.9"
    explanation: A cast to int cuts off the fraction (it does not round), and it does not change the original variable d.
  - type: choice
    question: You must store the number of people on Earth, about 8 billion. Which type fits?
    options: ["int", "long", "char", "boolean"]
    answer: 1
    explanation: int stops at about 2.1 billion. long holds far bigger whole numbers; write the literal with an L, e.g. 8_000_000_000L.
exercise:
  prompt: >
    The program below should print the total cost of 3 notebooks that cost 45.5 each. It prints the wrong value.
    Fix the type of `price` (and anything else needed) so it prints `136.5`.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int price = 45;
            int quantity = 3;
            System.out.println(price * quantity);
        }
    }
  expectedOutput: "136.5"
  hint: An int cannot hold 45.5. Which type can?
  solution: |
    public class Main {
        public static void main(String[] args) {
            double price = 45.5;
            int quantity = 3;
            System.out.println(price * quantity);
        }
    }
---

## Why it matters

Every program you will ever write remembers things: a user's name, the number of items in a cart, whether a
payment succeeded, the temperature in Dhaka right now. A program that cannot remember anything can only do one
fixed thing. **Variables** are how a program remembers, and **types** are how Java makes sure you do not
accidentally store a name where a number should be.

Java is *statically typed*: the type of every variable is known before the program runs. That sounds strict, and
it is - but it means the compiler catches whole families of bugs for you before a single user sees them.

## The simple explanation

A **variable** is a named box in memory that holds one value.

* The **name** is how you refer to the box (`age`, `totalPrice`, `isLoggedIn`).
* The **type** says what kind of value fits in the box (`int` for whole numbers, `String` for text...).
* The **value** is what is currently inside. You can replace it later - that is why it is called a *variable*.

```java norun
int age = 25;
```

Read that line from left to right: *"create a box for an `int`, call it `age`, and put `25` in it."*

The types you will use most often:

| Type | Holds | Example | Notes |
|---|---|---|---|
| `int` | whole numbers | `42`, `-7` | about ±2.1 billion |
| `long` | big whole numbers | `8_000_000_000L` | note the `L` |
| `double` | decimal numbers | `3.14`, `-0.5` | approximate, see mistakes below |
| `boolean` | true / false | `true` | no quotes |
| `char` | one character | `'A'` | single quotes |
| `String` | text | `"Hello"` | double quotes; a class, not a primitive |

`int`, `long`, `double`, `boolean` and `char` are **primitive types** - the value lives directly in the box.
`String` is a **reference type** - the box holds a reference (an address) to a String object. You will learn why
that difference matters in the Classes and Objects module.

## Real-world analogy

Think of the labelled storage jars in a kitchen. One jar says **SUGAR**, another **RICE**. The label is the
variable *name*. The jar's size and shape is the *type*: a tall thin spaghetti jar does not hold rice well, and a
salt shaker cannot hold a litre of oil. The contents are the *value* - you can empty the sugar jar and refill it,
but you would not pour rice into it, because everybody in the house trusts the label.

Java is the strict cook who refuses to pour rice into the sugar jar. That strictness feels annoying for a week
and then saves you for the rest of your career.

## Visual explanation

```text
 Memory (simplified)

 name       type      value
 +---------+---------+-------------------------+
 | age     | int     | 25                      |   primitive: value stored directly
 +---------+---------+-------------------------+
 | price   | double  | 45.5                    |
 +---------+---------+-------------------------+
 | ready   | boolean | true                    |
 +---------+---------+-------------------------+
 | name    | String  | ref ---> [ "Rina" ]     |   reference: points to an object
 +---------+---------+-------------------------+
```

## Code example

```java
public class Main {
    public static void main(String[] args) {
        String name = "Rina";       // text
        int age = 21;               // whole number
        double height = 1.62;       // decimal number (metres)
        boolean isStudent = true;   // yes / no
        char grade = 'A';           // one character

        System.out.println(name + " is " + age + " years old.");
        System.out.println("Height: " + height + " m, student: " + isStudent + ", grade: " + grade);

        age = age + 1;              // a birthday! update the value
        System.out.println("Next year " + name + " will be " + age);

        int apples = 7;
        int people = 2;
        System.out.println("Each person gets " + apples / people + " apples");          // integer division
        System.out.println("Exactly: " + (double) apples / people + " apples each");    // cast first
    }
}
```

Press **Run** and compare the last two lines.

## Step-by-step walkthrough

1. `String name = "Rina";` declares a `String` variable and initialises it with the text `Rina`.
2. `int age = 21;` creates an `int` box named `age` holding `21`.
3. `double height = 1.62;` uses `double` because a height has a fractional part.
4. `boolean isStudent = true;` - only `true` or `false` fit in a boolean box.
5. `char grade = 'A';` - a single character in **single** quotes.
6. `name + " is " + age + ...` - when one side of `+` is a String, Java converts the other side to text and joins
   them. This is called *string concatenation*.
7. `age = age + 1;` reads the current value (21), adds 1 and stores 22 back into the same box. There is no `int`
   at the start because the variable already exists - writing `int age = ...` again would be a compile error.
8. `apples / people` is `7 / 2` with two `int`s, so Java does **integer division** and the answer is `3`.
9. `(double) apples / people` first converts `apples` to `7.0` (a *cast*), so the division becomes decimal and the
   answer is `3.5`.

## Another worked example

The first example described a person. Now you write the numbers behind a video download screen, where values get
large and types start to matter: the size in bytes does not fit in an `int`.

```java
public class Main {
    public static void main(String[] args) {
        final int BYTES_PER_KB = 1024;          // a constant: it cannot change
        int fileSizeMb = 3000;

        int wrong = fileSizeMb * BYTES_PER_KB * BYTES_PER_KB;              // int * int: overflows
        long right = (long) fileSizeMb * BYTES_PER_KB * BYTES_PER_KB;      // long from the start
        System.out.println("int result : " + wrong);
        System.out.println("long result: " + right);

        double speedMbPerSecond = 7.5;
        double seconds = fileSizeMb / speedMbPerSecond;
        int wholeMinutes = (int) (seconds / 60);                           // cut the fraction
        System.out.println("Seconds: " + seconds);
        System.out.println("Whole minutes: " + wholeMinutes);

        char quality = 'A';
        quality++;                               // a char is stored as a number
        System.out.println("Next quality level: " + quality);
    }
}
```

What is new here:

* **`final`** makes a variable that can be assigned only once. Constants are written in `UPPER_CASE` by
  convention.
* **Overflow in the middle of a calculation.** `int * int` is calculated as an `int` even if you store it later, so
  one operand is cast to `long` *before* multiplying. The first two lines are `int result : -1149239296` and
  `long result: 3145728000`.
* **Casting from `double` to `int`** drops the fraction: `400.0 / 60` is `6.66...`, so the last lines of that part
  are `Seconds: 400.0` and `Whole minutes: 6`.
* **A `char` is a small number** (its Unicode code), so `quality++` moves from `'A'` to `'B'`:
  `Next quality level: B`.

## Common mistakes

* **Integer division.** `7 / 2` is `3`, not `3.5`. If you need decimals, make at least one operand a `double`:
  `7.0 / 2` or `(double) a / b`.
* **Re-declaring a variable.** `int age = 21; int age = 22;` does not compile ("variable age is already
  defined"). Update it with `age = 22;`.
* **Quotes confusion.** `'A'` is a `char`, `"A"` is a `String`, `"true"` is a `String`, `true` is a `boolean`.
* **Using a variable before giving it a value.** A local variable declared as `int total;` must be assigned before
  you read it, or the compiler reports "variable total might not have been initialized".
* **Overflow.** `int` cannot go above 2,147,483,647. `int big = 2_000_000_000 + 2_000_000_000;` silently wraps to a
  negative number. Use `long` for big counts such as population or milliseconds.
* **Trusting `double` with money.** `0.1 + 0.2` prints `0.30000000000000004`. For real financial code use
  `java.math.BigDecimal`.

```java norun
int total;
System.out.println(total); // compile error: variable total might not have been initialized
```

## Try it yourself

Three short drills. Write each one in the Playground and compare with the expected result.

1. **Rectangle.** Store a width of `8` and a height of `5` and print the area. *Expected:* `40`.
2. **Swap.** With `int a = 3;` and `int b = 9;`, swap the two values using a third variable, then print
   `a + " " + b`. *Expected:* `9 3`.
3. **Exact share.** Split `100` taka among `8` friends and print the exact share as a decimal. *Expected:* `12.5`.

If a result looks "cut off", check the types on both sides of `/`.

## Mini assignment

Write a program that stores facts about yourself (or an imaginary person) in **at least five variables of five
different types**: name, age, height, whether they have a laptop, and the first letter of their city. Print one
sentence that uses all of them. Then add a line that calculates their age in months (`age * 12`) and prints it.
Finally, try to put `"twenty"` into the `int` variable, run it, and read the compiler error carefully - that error
message is the compiler protecting you.

## Summary

* A variable is a named box with a **type** and a **value**; Java checks the type before the program runs.
* Use `int` for whole numbers, `long` for very large ones, `double` for decimals, `boolean` for yes/no,
  `char` for a single character and `String` for text.
* Declare once (`int age = 21;`), update many times (`age = 22;`).
* `int / int` is integer division - cast to `double` when you need the fraction.
* Next you will combine variables with **operators** to make your programs calculate and decide.
