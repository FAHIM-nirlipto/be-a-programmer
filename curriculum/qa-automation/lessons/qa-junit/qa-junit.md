---
id: qa-junit
title: "JUnit 5: Unit and Integration Tests in Java"
module: qa-junit
order: 1
difficulty: intermediate
minutes: 50
language: java
prerequisites: [qa-test-design]
objectives:
  - Write JUnit 5 tests with @Test, assertions and the Arrange-Act-Assert structure.
  - Use lifecycle annotations (@BeforeEach, @AfterEach, @BeforeAll) and @DisplayName.
  - Turn boundary-value tables into @ParameterizedTest with @CsvSource.
  - Test exceptions with assertThrows and group checks with assertAll.
challenges: [qa-junit-ch-leap-year-bug]
projects: [qa-regression-suite, qa-ui-automation-framework]
quiz:
  - type: choice
    question: Which annotation runs a method before EACH test in the class?
    options: ["@BeforeAll", "@BeforeEach", "@Test", "@Setup"]
    answer: 1
    explanation: "@BeforeEach runs before every test (fresh state); @BeforeAll runs once per class and must be static by default."
  - type: choice
    question: What is the argument order of assertEquals in JUnit 5?
    options: ["assertEquals(actual, expected)", "assertEquals(expected, actual)", "Any order", "assertEquals(message, actual)"]
    answer: 1
    explanation: Expected first, actual second - swapping them produces confusing failure messages ("expected 0 but was 700").
  - type: output
    question: This plain Java program imitates a test. What does it print?
    code: |
      public class Main {
          static int discount(int score) { return score >= 80 ? 25 : score >= 60 ? 10 : 0; }
          public static void main(String[] args) {
              int[][] cases = {{59, 0}, {60, 10}, {80, 25}};
              int passed = 0;
              for (int[] c : cases) if (discount(c[0]) == c[1]) passed++;
              System.out.println(passed + "/" + cases.length);
          }
      }
    answer: "3/3"
    explanation: All three boundary cases match the expected discount.
  - type: choice
    question: What does assertAll(...) give you compared with several separate assertEquals calls?
    options:
      - "Faster tests"
      - "All grouped assertions are evaluated and every failure is reported together, instead of stopping at the first"
      - "It ignores failures"
      - "It retries flaky assertions"
    answer: 1
    explanation: assertAll is useful for checking several fields of one object and seeing every mismatch in one run.
  - type: output
    question: This imitates how JUnit creates test objects. What does it print?
    code: |
      public class Main {
          static int shared = 0;
          int own = 0;

          public static void main(String[] args) {
              for (int i = 0; i < 3; i++) {
                  Main test = new Main();          // a new object for every test method
                  test.own++;
                  shared++;
                  System.out.println(test.own + " " + shared);
              }
          }
      }
    answer: "1 1\n1 2\n1 3"
    explanation: The instance field starts from 0 in every new object, but the static field belongs to the class and keeps growing across tests.
  - type: choice
    question: A @ParameterizedTest has five rows and the third row fails. What happens?
    options:
      - "Rows four and five are skipped"
      - "Each row is a separate test, so the other four still run and only the third is reported as failed"
      - "The whole method is one test and stops at row three"
      - "JUnit retries the third row until it passes"
    answer: 1
    explanation: Every row gets its own invocation and its own fresh fixture, which is the advantage over a loop inside one test.
exercise:
  prompt: >
    The JUnit-style check for "rounding" fails: VAT (15%) must be rounded half-up to the nearest poisha, but
    `vatPoisha` uses integer division, which truncates. 15% of 19 poisha is 2.85, so the expected VAT is 3. Fix
    `vatPoisha` (keep using whole numbers - no doubles for money) so all three checks pass.
  language: java
  starter: |
    public class Main {
        static void assertEquals(String name, long expected, long actual) {
            if (expected == actual) {
                System.out.println("PASS " + name);
            } else {
                System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
            }
        }

        static long vatPoisha(long amountPoisha) {
            return amountPoisha * 15 / 100;
        }

        public static void main(String[] args) {
            assertEquals("zero", 0, vatPoisha(0));
            assertEquals("100 taka", 1500, vatPoisha(10000));
            assertEquals("rounding", 3, vatPoisha(19));
        }
    }
  expectedOutput: |
    PASS zero
    PASS 100 taka
    PASS rounding
  hint: "Adding half of the divisor before dividing rounds half-up: (amountPoisha * 15 + 50) / 100."
  solution: |
    public class Main {
        static void assertEquals(String name, long expected, long actual) {
            if (expected == actual) {
                System.out.println("PASS " + name);
            } else {
                System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
            }
        }

        static long vatPoisha(long amountPoisha) {
            return (amountPoisha * 15 + 50) / 100;
        }

        public static void main(String[] args) {
            assertEquals("zero", 0, vatPoisha(0));
            assertEquals("100 taka", 1500, vatPoisha(10000));
            assertEquals("rounding", 3, vatPoisha(19));
        }
    }
---

## Why it matters

Java remains one of the most common languages for enterprise backends, and **JUnit** is its standard testing framework.
Developers write JUnit tests for their code; QA automation engineers use JUnit (or TestNG) as the runner for Selenium,
REST Assured and API suites. Knowing JUnit 5 well - assertions, lifecycle, parameterised tests - lets you read the
team's existing tests, add the boundary cases they forgot, and build automation frameworks on a solid base.

## The simple explanation

A JUnit 5 test is a method annotated with `@Test` inside a test class (usually in `src/test/java`, run by Maven with
`mvn test` or by Gradle with `gradle test`). Inside, follow **Arrange - Act - Assert**:

```java norun
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.*;

class AccountTest {
    private Account account;

    @BeforeEach
    void setUp() {                       // Arrange: fresh object for every test
        account = new Account("Rina", 1000);
    }

    @Test
    @DisplayName("withdrawing reduces the balance")
    void withdrawReducesBalance() {
        long remaining = account.withdraw(300);   // Act
        assertEquals(700, remaining);             // Assert (expected first!)
    }
}
```

Key tools:

* **Assertions**: `assertEquals(expected, actual)`, `assertTrue`, `assertFalse`, `assertNull`, `assertNotNull`,
  `assertThrows(Exception.class, () -> ...)`, `assertAll(...)` to report several failures at once,
  `assertTimeout(...)`.
* **Lifecycle**: `@BeforeAll`/`@AfterAll` once per class (static), `@BeforeEach`/`@AfterEach` around every test.
* **Organisation**: `@DisplayName`, `@Nested` classes for grouping, `@Tag("smoke")` for selecting subsets,
  `@Disabled("reason")` (use sparingly and always with a reason).
* **Parameterised tests** (`junit-jupiter-params`): one test method, many data rows - perfect for EP and BVA tables.

```java norun
@ParameterizedTest(name = "score {0} -> {1}% discount")
@CsvSource({ "59, 0", "60, 10", "79, 10", "80, 25", "100, 25" })
void discountByScore(int score, int expected) {
    assertEquals(expected, Pricing.discountPercent(score));
}
```

## Real-world analogy

A JUnit test class is like a laboratory protocol. `@BeforeEach` is cleaning and calibrating the equipment before every
sample; each `@Test` is one experiment with a recorded expected result; `@AfterEach` is cleaning up afterwards so the
next experiment is not contaminated. A parameterised test is running the same experiment on a rack of labelled samples
instead of writing a new protocol for each one.

## Visual explanation

By default JUnit 5 creates a **new instance of the test class for every test method** (the "per-method" test
instance lifecycle). That is why an instance field set in `@BeforeEach` is always fresh, and why `@BeforeAll` must be
`static` - it runs before any instance exists.

```text
 mvn test -> Surefire -> JUnit Platform -> Jupiter engine finds AccountTest
   @BeforeAll  (static, once)          e.g. start an embedded server, load a big fixture file
   |
   +-- new AccountTest()  -> @BeforeEach -> @Test withdrawReducesBalance   -> @AfterEach
   +-- new AccountTest()  -> @BeforeEach -> @Test cannotOverdraw           -> @AfterEach
   +-- new AccountTest()  -> @BeforeEach -> [1] withdraw 1 leaves 999      -> @AfterEach
   +-- new AccountTest()  -> @BeforeEach -> [2] withdraw 999 leaves 1      -> @AfterEach
   |
   @AfterAll   (static, once)          stop the server, delete temp data
 report: Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
```

Notice that every row of a parameterised test is a separate test with its own fresh fixture. A **failure** means an
assertion did not hold; an **error** means the test threw an unexpected exception - both turn the build red, but they
point you to different kinds of problem.

## Code example

A full test class (needs JUnit 5 on the classpath, so `norun`), followed by a runnable plain-Java program that shows
what the framework does underneath.

```java norun
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class AccountTest {
    private Account account;

    @BeforeEach
    void setUp() { account = new Account("Rina", 1000); }

    @ParameterizedTest(name = "withdraw {0} leaves {1}")
    @CsvSource({ "1, 999", "999, 1", "1000, 0" })
    void withdrawBoundaries(long amount, long remaining) {
        assertEquals(remaining, account.withdraw(amount));
    }

    @Test
    void cannotOverdraw() {
        IllegalStateException e = assertThrows(IllegalStateException.class, () -> account.withdraw(1001));
        assertAll(
            () -> assertTrue(e.getMessage().contains("insufficient")),
            () -> assertEquals(1000, account.getBalance(), "balance must be unchanged")
        );
    }

    @Test
    void rejectsNonPositiveAmounts() {
        assertThrows(IllegalArgumentException.class, () -> account.withdraw(0));
    }
}
```

```java
public class Main {
    static class Account {
        private long balance;
        Account(long balance) { this.balance = balance; }
        long withdraw(long amount) {
            if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
            if (amount > balance) throw new IllegalStateException("insufficient funds");
            balance -= amount;
            return balance;
        }
    }

    static int passed = 0, failed = 0;

    static void check(String name, Object expected, Object actual) {
        if (expected.equals(actual)) { passed++; System.out.println("PASS " + name); }
        else { failed++; System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual); }
    }

    static String outcome(long amount) {
        Account account = new Account(1000);          // like @BeforeEach: fresh state per case
        try {
            return String.valueOf(account.withdraw(amount));
        } catch (RuntimeException e) {
            return e.getClass().getSimpleName();
        }
    }

    public static void main(String[] args) {
        check("withdraw 1", "999", outcome(1));
        check("withdraw whole balance", "0", outcome(1000));
        check("overdraw", "IllegalStateException", outcome(1001));
        check("zero amount", "IllegalArgumentException", outcome(0));
        System.out.println(passed + " passed, " + failed + " failed");
    }
}
```

## Step-by-step walkthrough

1. `@BeforeEach` creates a new `Account` before every test, so a withdrawal in one test cannot change another test's
   starting balance.
2. `@ParameterizedTest` with `@CsvSource` runs three boundary cases; the `name` pattern makes each row readable in the
   report.
3. `assertThrows` returns the exception, so you can check its message too.
4. `assertAll` checks the message and the unchanged balance together and reports both failures if both are wrong.
5. In the runnable program, `outcome` builds a fresh account per case (the fixture), runs the action, and converts an
   exception into its name - that is essentially what `assertThrows` does.
6. `check` mimics `assertEquals` with JUnit's "expected X but was Y" message; the final line is the summary a build tool
   prints. Run it and then break `withdraw` (for example `amount >= balance`) to watch a boundary test fail.

## Another worked example

Why does JUnit create a new test object for every method? This runnable program runs the same three cart tests twice:
once with a fresh object per test, and once with one shared object.

```java
import java.util.*;
import java.util.function.Consumer;

public class Main {
    static class CartTest {
        final List<String> cart = new ArrayList<>();
        void addsOneItem()  { cart.add("pen"); assertSize(1); }
        void addsTwoItems() { cart.add("pen"); cart.add("khata"); assertSize(2); }
        void startsEmpty()  { assertSize(0); }
        void assertSize(int expected) {
            if (cart.size() != expected)
                throw new AssertionError("expected: <" + expected + "> but was: <" + cart.size() + ">");
        }
    }

    static void run(String title, boolean freshObject) {
        Map<String, Consumer<CartTest>> tests = new LinkedHashMap<>();
        tests.put("addsOneItem", CartTest::addsOneItem);
        tests.put("addsTwoItems", CartTest::addsTwoItems);
        tests.put("startsEmpty", CartTest::startsEmpty);
        CartTest shared = new CartTest();
        System.out.println(title);
        tests.forEach((name, test) -> {
            try {
                test.accept(freshObject ? new CartTest() : shared);
                System.out.println("  PASS " + name);
            } catch (AssertionError e) {
                System.out.println("  FAIL " + name + " - " + e.getMessage());
            }
        });
    }

    public static void main(String[] args) {
        run("new object per test", true);
        run("one shared object", false);
    }
}
```

What is new here:

* With a new object per test, all three lines say `PASS`.
* With one shared object, `addsOneItem` passes, but then you get
  `FAIL addsTwoItems - expected: <2> but was: <3>` and `FAIL startsEmpty - expected: <0> but was: <3>`.
* The tests did not change; only the leftover data did. That is how order-dependent failures are born.
* JUnit can share one object with `@TestInstance(TestInstance.Lifecycle.PER_CLASS)`. If you use it, reset the state
  in `@BeforeEach`.

## Going further

**Data that does not fit in a CSV line.** `@CsvSource` is ideal for numbers and short strings. When a row needs
objects (a list of order lines, a date), use `@MethodSource("orders")` pointing at a `static Stream<Arguments>`
factory method. `@ValueSource(ints = {0, -1, 101})` is the shortest form when every row has a single argument - handy
for "all of these are invalid" tests. Remember a quirk of `@CsvSource`: an empty unquoted value becomes `null`,
while `''` (two single quotes) is an empty string.

**Grouping with `@Nested`.** A non-static inner class annotated with `@Nested` gets its own `@BeforeEach`, which
runs *after* the outer one. That lets you build a story: the outer class creates an account, a nested class
"when the account is frozen" freezes it, and its tests check that withdrawals are refused. The report shows the
nesting, so it reads like a specification.

**Skipping on purpose.** `Assumptions.assumeTrue(System.getenv("CI") != null)` aborts a test (reported as
*skipped*, not failed) when its precondition is not met - useful for tests that need a real browser or database
available only on the CI agent.

**Unit versus integration.** A unit test exercises one class with no network, disk or database and runs in
milliseconds. An integration test checks that real pieces work together - your repository against a real
PostgreSQL in a container, your REST client against a stub server. Both can be written in JUnit 5; tag them
(`@Tag("integration")`) so the fast unit suite runs on every save and the slower suite runs in the pipeline.

## Common mistakes

* **Swapping expected and actual** in `assertEquals` - the failure message becomes misleading.
* **Shared mutable state** in static fields between tests - test order then changes results.
* **Testing several behaviours in one test** - when it fails you do not know which behaviour broke.
* **try/catch instead of assertThrows** - the test silently passes when no exception is thrown.
* **Comparing doubles exactly** - use `assertEquals(expected, actual, 0.001)` or, for money, integer minor units.
* **`@Disabled` without a reason or a ticket** - disabled tests are forgotten forever.
* **Importing JUnit 4's `org.junit.Test`** in a JUnit 5 project. Without the Vintage engine on the classpath the
  method is simply not discovered - the build is green and the test never ran. Use `org.junit.jupiter.api.Test`.
* **Naming the class `AccountChecks`** - Maven Surefire only picks up classes matching patterns such as `*Test`,
  `*Tests`, `Test*` and `*TestCase` by default, so the whole class is silently skipped.
* **Forgetting that `assertThrows` accepts subclasses** - `assertThrows(RuntimeException.class, ...)` also passes
  for an `IllegalStateException`. Assert the most specific type, or use `assertThrowsExactly` (JUnit 5.8+).

## Try it yourself

Three short drills, from easy to harder.

1. **Boundary rows.** An age is valid from 18 to 60. Write the four boundary rows for `@CsvSource`. *Expected:*
   `17, false`, `18, true`, `60, true`, `61, false`.
2. **Clean the shared cart.** In the worked example above, call `shared.cart.clear();` before each test runs.
   *Expected:* all three tests print `PASS` in both runs.
3. **One more case.** In the runnable program of the code example, add a `check` that withdraws `-5` and name it
   `negative amount`. *Expected:* `PASS negative amount` and the summary `5 passed, 0 failed`.

Before you trust a new test, make it fail once on purpose.

## Mini assignment

Create a Maven project with JUnit 5 (`junit-jupiter` dependency), write a `Pricing.discountPercent(int score)` method
for the course-fee rules, and test it with a `@ParameterizedTest` covering every boundary, an `assertThrows` test for
invalid scores and a `@Nested` class for the 25% band. Run `mvn test`, read the Surefire report, then introduce an
off-by-one bug and confirm exactly one parameter row fails.

## Summary

* JUnit 5 tests are `@Test` methods structured as Arrange - Act - Assert.
* Lifecycle annotations give every test fresh, isolated state.
* `@ParameterizedTest` + `@CsvSource` turn boundary tables into compact tests.
* `assertThrows` and `assertAll` make exception and multi-field checks precise.
* Expected first, actual second - and one behaviour per test.
