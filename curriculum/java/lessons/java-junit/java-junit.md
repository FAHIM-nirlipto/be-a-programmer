---
id: java-junit
title: Unit Testing with JUnit
module: java-junit
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [java-debugging]
objectives:
  - Explain what a unit test is and why automated tests pay for themselves.
  - Add JUnit 5 to a Maven or Gradle project and run the tests.
  - Write tests with @Test, assertions, assertThrows and the Arrange-Act-Assert pattern.
  - Use @BeforeEach, @DisplayName and @ParameterizedTest to keep tests readable.
challenges: [java-junit-ch-read-test]
quiz:
  - type: choice
    question: What is the order of arguments in JUnit 5's assertEquals?
    options: ["assertEquals(actual, expected)", "assertEquals(expected, actual)", "Any order, it does not matter", "assertEquals(message, expected, actual)"]
    answer: 1
    explanation: Expected first, actual second. Swapping them still fails correctly but prints a confusing message.
  - type: choice
    question: Which annotation runs a method before EACH test in the class?
    options: ["@BeforeAll", "@BeforeEach", "@Before", "@Setup"]
    answer: 1
    explanation: "@BeforeEach runs before every test (fresh state). @BeforeAll runs once per class. @Before is JUnit 4."
  - type: choice
    question: How do you test that withdraw(-5) throws IllegalArgumentException in JUnit 5?
    options:
      - "@Test(expected = IllegalArgumentException.class)"
      - "assertThrows(IllegalArgumentException.class, () -> account.withdraw(-5));"
      - "try { account.withdraw(-5); } catch (Exception e) {}"
      - "assertEquals(IllegalArgumentException.class, account.withdraw(-5));"
    answer: 1
    explanation: assertThrows runs the lambda and fails unless it throws that exception type. It also returns the exception so you can check its message. The expected= attribute was JUnit 4.
  - type: output
    question: "Using the tiny helper from this lesson, what does this print?"
    code: |
      static void check(String name, Object expected, Object actual) {
          System.out.println((Objects.equals(expected, actual) ? "PASS " : "FAIL ") + name);
      }
      // in main:
      check("adds", 5, 2 + 3);
      check("upper", "ABC", "abc".toUpperCase());
      check("divides", 2.5, 5 / 2);
    answer: |
      PASS adds
      PASS upper
      FAIL divides
    explanation: 5 / 2 is integer division (2, an Integer), which is not equal to the Double 2.5.
  - type: choice
    question: Which is the best description of a good unit test?
    options:
      - "It tests the whole application through the browser"
      - "It is fast, isolated, repeatable and checks one behaviour"
      - "It prints values so a human can check them"
      - "It depends on the order in which tests run"
    answer: 1
    explanation: "Unit tests should be FIRST - Fast, Isolated, Repeatable, Self-validating and Timely."
  - type: output
    question: "Each test must start from a fresh object. This imitates what goes wrong without @BeforeEach - what does it print?"
    code: |
      import java.util.*;

      public class Main {
          static List<String> cart = new ArrayList<>();

          static void testAddOne() {
              cart.add("pen");
              System.out.println(cart.size() == 1 ? "PASS addOne" : "FAIL addOne");
          }

          static void testAddTwo() {
              cart.add("book");
              cart.add("bag");
              System.out.println(cart.size() == 2 ? "PASS addTwo" : "FAIL addTwo");
          }

          public static void main(String[] args) {
              testAddOne();
              testAddTwo();
          }
      }
    answer: |
      PASS addOne
      FAIL addTwo
    explanation: Both tests share one static list, so the second test finds 3 items instead of 2. The code under test is fine; the tests depend on each other. Creating a new list in @BeforeEach fixes it.
  - type: choice
    question: A shipping rule says orders of 1000 taka or more ship free, and cheaper orders pay 60. Which set of inputs is most likely to catch a bug in the rule?
    options:
      - "100, 200 and 300"
      - "999, 1000 and 1001"
      - "5000 only"
      - "The same value, 1500, run three times"
    answer: 1
    explanation: Mistakes such as writing > instead of >= show up only at the boundary, so test just below, exactly on and just above it.
exercise:
  prompt: >
    Build a tiny test runner in plain Java (the sandbox has no JUnit). Implement `assertEquals(String name,
    Object expected, Object actual)` so it prints `PASS <name>` or `FAIL <name>: expected <e> but was <a>` and counts
    failures. The tests at the bottom of `main` are already written. The third test is deliberately wrong (it expects 66),
    so the expected output is two PASS lines, one FAIL line and then `1 failed`.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        static int failures = 0;

        static int discount(int price, int percent) {
            if (percent < 0 || percent > 100) throw new IllegalArgumentException("bad percent");
            return price - price * percent / 100;
        }

        static void assertEquals(String name, Object expected, Object actual) {
            // TODO: compare with Objects.equals, print PASS/FAIL and count failures
        }

        public static void main(String[] args) {
            assertEquals("10 percent off 200", 180, discount(200, 10));
            assertEquals("no discount", 99, discount(99, 0));
            assertEquals("rounding", 66, discount(99, 33));
            System.out.println(failures + " failed");
        }
    }
  expectedOutput: |
    PASS 10 percent off 200
    PASS no discount
    FAIL rounding: expected 66 but was 67
    1 failed
  hint: Objects.equals(expected, actual) handles nulls. Increase failures in the else branch.
  solution: |
    import java.util.*;

    public class Main {
        static int failures = 0;

        static int discount(int price, int percent) {
            if (percent < 0 || percent > 100) throw new IllegalArgumentException("bad percent");
            return price - price * percent / 100;
        }

        static void assertEquals(String name, Object expected, Object actual) {
            if (Objects.equals(expected, actual)) {
                System.out.println("PASS " + name);
            } else {
                failures++;
                System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
            }
        }

        public static void main(String[] args) {
            assertEquals("10 percent off 200", 180, discount(200, 10));
            assertEquals("no discount", 99, discount(99, 0));
            assertEquals("rounding", 66, discount(99, 33));
            System.out.println(failures + " failed");
        }
    }
---

## Why it matters

Every time you change code you risk breaking something that used to work. Checking everything by hand after each
change is slow and you will skip it when you are tired. **Unit tests** are small programs that check your code
automatically in milliseconds. They let you refactor with confidence, document how a class is supposed to behave,
and catch regressions in the CI pipeline before a customer does. Companies expect tests in every pull request, and
"how would you test this?" is a standard interview follow-up.

## The simple explanation

A **unit test** checks one small piece of behaviour (a method or class) in isolation. **JUnit 5** (also called
JUnit Jupiter) is the standard Java testing framework. Spring Boot 3.5 ships with JUnit 5 via
`spring-boot-starter-test`; current releases are in the 5.11-5.13 range.

Add it with **Maven** (`pom.xml`):

```xml norun
<dependencies>
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <version>5.11.4</version>
        <scope>test</scope>
    </dependency>
</dependencies>
<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-surefire-plugin</artifactId>
            <version>3.5.2</version>
        </plugin>
    </plugins>
</build>
```

or **Gradle** (`build.gradle`):

```groovy norun
dependencies {
    testImplementation platform('org.junit:junit-bom:5.11.4')
    testImplementation 'org.junit.jupiter:junit-jupiter'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}
test {
    useJUnitPlatform()
}
```

Tests live in `src/test/java`, in the same package as the class under test, and run with `mvn test` or
`gradle test` (or the green arrow in the IDE).

The building blocks:

* `@Test` marks a test method (no `public` needed in JUnit 5).
* **Assertions** from `org.junit.jupiter.api.Assertions`: `assertEquals(expected, actual)`, `assertTrue`,
  `assertNull`, `assertThrows`, `assertAll`.
* `@BeforeEach` / `@AfterEach` run around every test; `@BeforeAll` / `@AfterAll` once per class (static).
* `@DisplayName("...")` gives a readable name; `@ParameterizedTest` runs the same test with many inputs.

Structure every test as **Arrange - Act - Assert**: set up the data, call the method once, check the result.

## Real-world analogy

A unit test is a quality-control checklist at a biscuit factory. After every batch, a machine automatically checks
the weight, the shape and the colour of a sample. Nobody tastes every biscuit by hand, yet a bad batch is caught in
seconds - and when the recipe changes, the same checklist tells you immediately whether the new biscuits still meet
the standard.

## Visual explanation

```text
 src/main/java/com/shop/PriceCalculator.java     src/test/java/com/shop/PriceCalculatorTest.java
 +---------------------------------+              +--------------------------------------------+
 | int discount(price, percent)    | <--- calls --| @Test void tenPercentOff() {               |
 +---------------------------------+              |   // Arrange  var calc = new PriceCalc();   |
                                                  |   // Act      int r = calc.discount(200,10);|
 mvn test  ->  Surefire runs JUnit -> report      |   // Assert   assertEquals(180, r);         |
 Tests run: 4, Failures: 0, Errors: 0             | }                                           |
                                                  +--------------------------------------------+
```

## Code example

A real JUnit 5 test class (needs the dependency above, so it does not run in this sandbox):

```java norun
package com.shop;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.*;

class PriceCalculatorTest {

    private PriceCalculator calculator;

    @BeforeEach
    void setUp() {
        calculator = new PriceCalculator();          // fresh object for every test
    }

    @Test
    @DisplayName("10% off 200 is 180")
    void tenPercentOff() {
        int result = calculator.discount(200, 10);   // Act
        assertEquals(180, result);                   // Assert: expected first
    }

    @Test
    void rejectsNegativePercent() {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> calculator.discount(100, -5));
        assertEquals("bad percent", ex.getMessage());
    }

    @ParameterizedTest(name = "{0} with {1}% off = {2}")
    @CsvSource({ "100, 0, 100", "100, 100, 0", "99, 50, 50" })
    void discountTable(int price, int percent, int expected) {
        assertEquals(expected, calculator.discount(price, percent));
    }
}
```

(`@ParameterizedTest` needs the `junit-jupiter-params` module, which the `junit-jupiter` aggregate artifact already
includes.) The same idea in plain, runnable Java - a hand-made `assertEquals` - shows what the framework does for you:

```java
import java.util.*;

public class Main {
    static int passed = 0, failed = 0;

    static int discount(int price, int percent) {
        if (percent < 0 || percent > 100) throw new IllegalArgumentException("bad percent");
        return price - price * percent / 100;
    }

    static void assertEquals(Object expected, Object actual, String name) {
        if (Objects.equals(expected, actual)) { passed++; System.out.println("PASS " + name); }
        else { failed++; System.out.println("FAIL " + name + " expected=" + expected + " actual=" + actual); }
    }

    static void assertThrows(Class<? extends Throwable> type, Runnable code, String name) {
        try {
            code.run();
            failed++; System.out.println("FAIL " + name + " (nothing thrown)");
        } catch (Throwable t) {
            assertEquals(type, t.getClass(), name);
        }
    }

    public static void main(String[] args) {
        assertEquals(180, discount(200, 10), "ten percent off");
        assertEquals(50, discount(99, 50), "rounds down to 50");
        assertThrows(IllegalArgumentException.class, () -> discount(100, -5), "negative percent");
        System.out.println(passed + " passed, " + failed + " failed");
    }
}
```

## Step-by-step walkthrough

1. The test class mirrors the production class name with `Test` added and sits in the same package, so it can use
   package-private methods.
2. `@BeforeEach setUp()` creates a new calculator before every test. Tests must not depend on each other or on the
   order they run in.
3. `tenPercentOff` follows Arrange-Act-Assert. `assertEquals(180, result)` puts the expected value first so the
   failure message reads "expected: <180> but was: <...>".
4. `assertThrows` runs the lambda, fails if nothing (or the wrong type) is thrown, and returns the exception so you
   can assert on its message too.
5. `@ParameterizedTest` with `@CsvSource` runs the same method three times; each row becomes the method arguments.
   One table replaces three copy-pasted tests, and the edge cases (0%, 100%, an odd price) are visible at a glance.
6. The runnable version shows the core mechanism: compare with `Objects.equals`, count results, catch the expected
   exception. `99 * 50 / 100` is `49` in integer arithmetic, so `99 - 49 = 50`.

## Another worked example

The first example checked one method with a few separate assertions. Now test a rule with a **boundary**: orders of
1000 taka or more ship free, cheaper orders pay 60, and a negative amount is rejected. One table of rows covers the
normal and edge cases, and one extra check covers the error, including its message.

```java
public class Main {
    static int shippingFee(int orderTotal) {
        if (orderTotal < 0) throw new IllegalArgumentException("negative total");
        return orderTotal >= 1000 ? 0 : 60;
    }

    public static void main(String[] args) {
        // each row is {input, expected}
        int[][] rows = { {0, 60}, {999, 60}, {1000, 0}, {1001, 0} };
        int failed = 0;
        for (int[] row : rows) {
            int actual = shippingFee(row[0]);
            boolean ok = actual == row[1];
            if (!ok) failed++;
            System.out.println((ok ? "PASS " : "FAIL ") + row[0] + " -> " + actual);
        }
        try {
            shippingFee(-1);
            failed++;
            System.out.println("FAIL -1 (nothing thrown)");
        } catch (IllegalArgumentException e) {
            boolean ok = e.getMessage().equals("negative total");
            if (!ok) failed++;
            System.out.println((ok ? "PASS " : "FAIL ") + "-1 -> " + e.getMessage());
        }
        System.out.println(failed + " failed");
    }
}
```

What is new here:

* The rows are **data**, separate from the checking code. This is what `@ParameterizedTest` with `@CsvSource` does
  for you in JUnit; adding a case is adding one row.
* The rows sit around the boundary: `999`, `1000`, `1001`. If somebody changes `>=` to `>`, only the `1000` row
  fails, and it tells you exactly where the bug is.
* The `try`/`catch` shows what `assertThrows` does. The line after `shippingFee(-1)` is reached only when nothing was
  thrown, which is itself a failure.
* The output is `PASS 0 -> 60`, `PASS 999 -> 60`, `PASS 1000 -> 0`, `PASS 1001 -> 0`, `PASS -1 -> negative total`
  and finally `0 failed`.

## Common mistakes

* **Swapping expected and actual.** The test still fails when it should, but the message lies to you.
* **Testing many behaviours in one test.** When `testEverything` fails, you do not know what broke. One behaviour
  per test, with a descriptive name.
* **Tests that depend on each other** through static fields or execution order. Use `@BeforeEach` for fresh state.
* **No assertion at all.** A test that only calls code and prints output always passes. Every test must assert.
* **Only testing the happy path.** Add empty inputs, zero, negatives, nulls, boundaries (0 and 100 percent).
* **Mixing JUnit 4 and 5.** `org.junit.Test` and `@Before` are JUnit 4; `org.junit.jupiter.api.Test` and
  `@BeforeEach` are JUnit 5. A test with the wrong import may silently not run.
* **Testing private methods directly.** Test through the public behaviour; if a private method needs its own test,
  it may deserve its own class.

## Try it yourself

Three short drills. Use plain Java in the Playground, as in the runnable examples above.

1. **First check.** Write `static int square(int n)` and one check that compares `square(4)` with `16`, printing
   `PASS square` or `FAIL square`. *Expected:* `PASS square`.
2. **Break it on purpose.** In the shipping example change `>=` to `>` and run it again. *Expected:* the line
   `FAIL 1000 -> 60` and, at the end, `1 failed`.
3. **Table with an error case.** Write `static boolean isAdult(int age)` (18 or more) that throws
   `IllegalArgumentException` for a negative age. Check `17`, `18`, `19` and `-1`, and print the number of failures.
   *Expected:* four `PASS` lines and then `0 failed`.

Get into the habit of seeing a test fail once: a test that has never failed may not be checking anything.

## Mini assignment

Create a Maven project (or use Spring Initializr), add a class `PasswordPolicy` with `boolean isStrong(String pw)`
(at least 8 characters, one digit, one upper-case letter). Write JUnit 5 tests that cover: a strong password, each
rule failing on its own, `null` (decide: `false` or an exception, and test your choice with `assertThrows`), and a
`@ParameterizedTest` with at least six `@CsvSource` rows. Run `mvn test`, deliberately break the code, and read the
Surefire failure report.

## Summary

* Unit tests are fast, isolated, automatic checks of one behaviour each.
* Add `org.junit.jupiter:junit-jupiter` with `test` scope (Maven) or `testImplementation` + `useJUnitPlatform()`
  (Gradle); run with `mvn test` / `gradle test`.
* Use `@Test`, `assertEquals(expected, actual)`, `assertThrows`, `@BeforeEach` and `@ParameterizedTest`.
* Follow Arrange-Act-Assert and test edge cases, not just the happy path.
* Next: **Mockito**, for testing a class whose collaborators (databases, APIs) you do not want to call for real.
