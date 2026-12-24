---
id: qa-testng
title: "TestNG: Suites, Data Providers and Parallel Runs"
module: qa-testng
order: 1
difficulty: intermediate
minutes: 55
language: java
prerequisites: [qa-junit]
objectives:
  - Use TestNG's configuration annotations (@BeforeSuite, @BeforeClass, @BeforeMethod and their @After partners) correctly.
  - Control execution with priority, groups and dependsOnMethods, and know why order-dependent tests are risky.
  - Drive one test with many rows using @DataProvider.
  - Configure suites, groups and parallel runs in testng.xml.
  - Choose between hard and soft assertions, add listeners for reporting, and compare TestNG with JUnit 5.
challenges: [qa-testng-ch-execution-order, qa-testng-ch-soft-assert]
projects: [qa-regression-suite]
quiz:
  - type: choice
    question: In what order do these TestNG configuration methods run for a single test method?
    options:
      - "@BeforeMethod, @BeforeClass, @BeforeSuite, @Test"
      - "@BeforeSuite, @BeforeClass, @BeforeMethod, @Test"
      - "@BeforeClass, @BeforeSuite, @Test, @BeforeMethod"
      - "@Test first, then all @Before methods"
    answer: 1
    explanation: "From the widest scope to the narrowest: suite, then <test> (@BeforeTest), then class, then method. The @After methods unwind in the opposite order."
  - type: output
    question: This sorts test methods the way TestNG does when there are no dependencies - by priority, then by name. What does it print?
    code: |
      import java.util.*;

      public class Main {
          record T(String name, int priority) {}

          public static void main(String[] args) {
              List<T> tests = new ArrayList<>(List.of(
                      new T("logout", 2), new T("search", 0), new T("addToCart", 0), new T("login", -1)));
              tests.sort(Comparator.comparingInt(T::priority).thenComparing(T::name));
              List<String> names = new ArrayList<>();
              for (T t : tests) names.add(t.name());
              System.out.println(String.join(" ", names));
          }
      }
    answer: "login addToCart search logout"
    explanation: Lower priority values run first (the default is 0, negatives are allowed); methods with equal priority run in alphabetical order of their names.
  - type: choice
    question: "checkout() has @Test(dependsOnMethods = \"login\") and login() fails. What happens to checkout()?"
    options:
      - "It runs anyway and probably fails"
      - "It is reported as SKIPPED"
      - "The whole suite stops"
      - "It runs before login()"
    answer: 1
    explanation: A method whose dependency failed is skipped, so the report shows one real failure plus skips instead of a cascade of misleading failures. alwaysRun = true would force it to run.
  - type: choice
    question: You verify ten fields on a profile page and want to see every wrong field in one run. What should you use?
    options:
      - "Ten Assert.assertEquals calls"
      - "A SoftAssert: call softly.assertEquals for each field and softly.assertAll() at the end"
      - "try/catch around each assertion that prints the error"
      - "@Test(enabled = false)"
    answer: 1
    explanation: A hard Assert stops at the first failure. SoftAssert records every failure and assertAll() fails the test once, listing all of them. Forgetting assertAll() makes the test pass silently.
  - type: choice
    question: What is the argument order of org.testng.Assert.assertEquals?
    options:
      - "assertEquals(expected, actual) - the same as JUnit 5"
      - "assertEquals(actual, expected) - the opposite of JUnit 5"
      - "assertEquals(message, expected, actual)"
      - "Order does not matter in TestNG"
    answer: 1
    explanation: TestNG puts actual first. When you migrate tests between JUnit and TestNG, swapped arguments are a classic source of confusing "expected [700] but found [0]" messages.
  - type: output
    question: This models what a soft assertion collects. What does it print?
    code: |
      import java.util.*;

      public class Main {
          public static void main(String[] args) {
              String[][] checks = {{"name", "Rina", "Rina"}, {"city", "Dhaka", "Khulna"}, {"plan", "pro", "free"}};
              List<String> errors = new ArrayList<>();
              for (String[] c : checks)
                  if (!c[1].equals(c[2])) errors.add(c[0]);
              System.out.println(errors.size() + " failures: " + String.join(", ", errors));
          }
      }
    answer: "2 failures: city, plan"
    explanation: A soft assertion keeps going after a mismatch, so both wrong fields are reported together. A hard assertion would have stopped at city.
  - type: choice
    question: With parallel="methods", UI tests sometimes type into each other's browser windows. What is the right fix?
    options:
      - "Raise thread-count"
      - "Give every thread its own driver with ThreadLocal<WebDriver>, and quit and remove it after each test"
      - "Add priority to every test"
      - "Add Thread.sleep between the steps"
    answer: 1
    explanation: The threads share one driver object. Only separating the drivers removes the problem; priorities and sleeps merely change how often it shows.
exercise:
  prompt: >
    A TestNG @DataProvider returns Object[][] - one row per test invocation. Complete `main` so it runs
    `deliveryFee(total, member)` for every row of `fees()`, prints `PASS deliveryFee(<total>, <member>) = <fee>` or
    `FAIL deliveryFee(<total>, <member>): expected [<expected>] but found [<actual>]`, and ends with TestNG's summary
    line. Do not change `deliveryFee` - the data provider is supposed to reveal its boundary bug.
  language: java
  starter: |
    public class Main {
        // Code under test. Rule: members and orders of 1000 taka or more ship free;
        // orders of 500-999 pay 40 taka; smaller orders pay 60 taka.
        static int deliveryFee(int total, boolean member) {
            if (member || total > 1000) return 0;
            return total >= 500 ? 40 : 60;
        }

        // In TestNG: @DataProvider(name = "fees")
        static Object[][] fees() {
            return new Object[][] {
                {200, false, 60},
                {500, false, 40},
                {999, false, 40},
                {1000, false, 0},
                {200, true, 0},
            };
        }

        public static void main(String[] args) {
            int passes = 0, failures = 0;
            // TODO: for each row: int total = (int) row[0]; boolean member = (boolean) row[1]; int expected = (int) row[2];
            // call deliveryFee, print the PASS or FAIL line and count it
            System.out.println("Total tests run: " + (passes + failures) + ", Passes: " + passes
                    + ", Failures: " + failures + ", Skips: 0");
        }
    }
  expectedOutput: |
    PASS deliveryFee(200, false) = 60
    PASS deliveryFee(500, false) = 40
    PASS deliveryFee(999, false) = 40
    FAIL deliveryFee(1000, false): expected [0] but found [40]
    PASS deliveryFee(200, true) = 0
    Total tests run: 5, Passes: 4, Failures: 1, Skips: 0
  hint: "for (Object[] row : fees()) { ... int actual = deliveryFee(total, member); if (actual == expected) { passes++; ... } else { failures++; ... } }"
  solution: |
    public class Main {
        // Code under test. Rule: members and orders of 1000 taka or more ship free;
        // orders of 500-999 pay 40 taka; smaller orders pay 60 taka.
        static int deliveryFee(int total, boolean member) {
            if (member || total > 1000) return 0;
            return total >= 500 ? 40 : 60;
        }

        // In TestNG: @DataProvider(name = "fees")
        static Object[][] fees() {
            return new Object[][] {
                {200, false, 60},
                {500, false, 40},
                {999, false, 40},
                {1000, false, 0},
                {200, true, 0},
            };
        }

        public static void main(String[] args) {
            int passes = 0, failures = 0;
            for (Object[] row : fees()) {
                int total = (int) row[0];
                boolean member = (boolean) row[1];
                int expected = (int) row[2];
                int actual = deliveryFee(total, member);
                String call = "deliveryFee(" + total + ", " + member + ")";
                if (actual == expected) {
                    passes++;
                    System.out.println("PASS " + call + " = " + actual);
                } else {
                    failures++;
                    System.out.println("FAIL " + call + ": expected [" + expected + "] but found [" + actual + "]");
                }
            }
            System.out.println("Total tests run: " + (passes + failures) + ", Passes: " + passes
                    + ", Failures: " + failures + ", Skips: 0");
        }
    }
---

## Why it matters

TestNG ("Test Next Generation") is a Java test framework built for more than unit tests: it has suites defined in XML,
groups, dependencies between tests, data providers and parallel execution out of the box. That is why so many
Selenium and REST Assured automation frameworks in banks, telecoms and outsourcing companies are built on TestNG
rather than JUnit. If you join a Java QA team, there is a good chance the first thing you open is a `testng.xml` file
and a class full of `@Test(groups = "smoke")` methods.

## The simple explanation

You already know JUnit 5 (see the JUnit lesson). TestNG has the same core idea - annotated methods with assertions -
plus extra controls for running large suites:

* **Configuration annotations**, from widest to narrowest scope: `@BeforeSuite` (once for the whole run - start a
  Grid session pool, load config), `@BeforeTest` (once per `<test>` block in `testng.xml`), `@BeforeClass` (once per
  class), `@BeforeMethod` (before every test method - open a fresh browser). Each has an `@After...` partner that runs
  in reverse order.
* **`@Test` attributes**: `priority` (lower runs first, default 0), `groups = {"smoke", "regression"}`,
  `dependsOnMethods = "login"`, `dataProvider = "fees"`, `timeOut = 5000`, `expectedExceptions = ...`,
  `invocationCount`, `enabled = false`.
* **`@DataProvider`**: a method returning `Object[][]` (or `Iterator<Object[]>`); the test runs once per row.
* **Assertions**: `org.testng.Assert` (hard - stops at the first failure, arguments are **actual, expected**) and
  `org.testng.asserts.SoftAssert` (collects failures until `assertAll()`).
* **`testng.xml`**: chooses which classes, packages and groups to run, sets parameters and parallelism.
* **Listeners**: classes implementing `ITestListener` react to events (`onTestFailure` -> take a screenshot).
  TestNG writes HTML and XML reports to `test-output/`; teams often add Allure or ExtentReports.

When there are no priorities or dependencies, TestNG runs methods in **alphabetical order of their names** - not
in the order they appear in the file. Good tests never rely on order anyway; `dependsOnMethods` is for genuine
workflows, and even then API-based setup is usually better.

## Real-world analogy

A TestNG suite is like a school exam day. `@BeforeSuite` is unlocking the building in the morning, `@BeforeClass` is
setting up one exam hall, `@BeforeMethod` is handing each student a fresh answer sheet. Groups are the timetable
("today only the science papers"), `dependsOnMethods` is "you may only sit Part B if you passed Part A", and a data
provider is the same question paper printed with different numbers for each row of students.

## Code example

A test class and the suite file that runs it (needs the `testng` dependency, so `norun`):

```java norun
import org.testng.Assert;
import org.testng.annotations.*;
import org.testng.asserts.SoftAssert;

public class CheckoutTest {
    private ApiClient api;
    private String token;

    @BeforeClass
    public void connect() {
        api = new ApiClient(System.getProperty("baseUrl", "http://localhost:8080"));
    }

    @Test(groups = {"smoke"}, priority = 1)
    public void login() {
        token = api.login("rina@example.com", "S3cret!");
        Assert.assertNotNull(token, "login must return a token");
    }

    @Test(groups = {"smoke"}, priority = 2, dependsOnMethods = "login")
    public void cartStartsEmpty() {
        Assert.assertEquals(api.cart(token).items().size(), 0);    // actual, expected
    }

    @DataProvider(name = "fees", parallel = true)
    public Object[][] fees() {
        return new Object[][] { {200, false, 60}, {500, false, 40}, {1000, false, 0}, {200, true, 0} };
    }

    @Test(groups = {"regression"}, dataProvider = "fees")
    public void deliveryFee(int total, boolean member, int expected) {
        Assert.assertEquals(api.quoteDelivery(total, member), expected);
    }

    @Test(groups = {"regression"}, dependsOnMethods = "login")
    public void profileShowsSavedDetails() {
        Profile p = api.profile(token);
        SoftAssert softly = new SoftAssert();
        softly.assertEquals(p.name(), "Rina Akter", "name");
        softly.assertEquals(p.city(), "Dhaka", "city");
        softly.assertTrue(p.emailVerified(), "email verified");
        softly.assertAll();                    // fails once, listing every mismatch
    }
}
```

```xml
<!-- testng.xml -->
<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="Shop regression" parallel="classes" thread-count="4">
  <listeners>
    <listener class-name="framework.ScreenshotOnFailureListener"/>
  </listeners>
  <test name="Smoke">
    <groups><run><include name="smoke"/></run></groups>
    <classes>
      <class name="tests.CheckoutTest"/>
      <class name="tests.SearchTest"/>
    </classes>
  </test>
</suite>
```

Run it with Maven (Surefire picks up the file through `<suiteXmlFiles>`): `mvn test -Dsurefire.suiteXmlFiles=testng.xml`.

## Step-by-step walkthrough

1. `@BeforeClass` creates one API client for all methods in the class; per-test state would go in `@BeforeMethod`.
2. `login` has priority 1 and `cartStartsEmpty` priority 2, and the dependency makes the intent explicit: if login
   fails, `cartStartsEmpty` and `profileShowsSavedDetails` are reported as **skipped**, not as two extra failures.
3. `fees()` is a data provider; `deliveryFee` runs four times, once per row, and each row appears separately in the
   report (for example `deliveryFee(1000, false, 0)`). `parallel = true` lets rows run on several threads.
4. `Assert.assertEquals(actual, expected)` - note the order, the reverse of JUnit 5.
5. The profile test uses `SoftAssert`, so a wrong name and a wrong city are both reported in one run;
   `assertAll()` is what actually fails the test.
6. In `testng.xml`, the `<groups>` block runs only `smoke` methods, `parallel="classes"` with `thread-count="4"` runs
   up to four classes at the same time, and the listener takes a screenshot whenever a UI test fails.
7. The exercise below shows what a data provider does under the hood: loop over rows, call the method, count passes
   and failures, print the summary - and a boundary row (`1000`) catches a `>` that should be `>=`.

### TestNG or JUnit 5?

| | TestNG 7 | JUnit 5 |
|---|---|---|
| Suites and groups | `testng.xml`, `groups` | `@Suite`, `@Tag` + build-tool filters |
| Test dependencies | `dependsOnMethods`, `dependsOnGroups` | not supported (by design) |
| Data-driven | `@DataProvider` (`Object[][]`) | `@ParameterizedTest` + `@CsvSource`, `@MethodSource` |
| Parallel runs | built in (`parallel=` methods / classes / tests / instances) | opt-in via `junit-platform.properties` |
| Soft assertions | `SoftAssert` | `assertAll(...)` |
| Assert order | actual, expected | expected, actual |

Both are mature. TestNG shines for large UI and API suites driven by XML configuration; JUnit 5 is the default for
developer unit tests and Spring Boot projects. Many companies use both.

## Another worked example

Two UI tests run in parallel. This runnable program uses real Java threads and a fake browser to compare one shared
driver with a `ThreadLocal` driver.

```java
import java.util.*;
import java.util.concurrent.*;

public class Main {
    static final class Browser { final List<String> typed = new ArrayList<>(); }
    static final ThreadLocal<Browser> DRIVER = ThreadLocal.withInitial(Browser::new);

    static String test(String user, Browser shared, CyclicBarrier barrier, boolean isolated) throws Exception {
        Browser browser = isolated ? DRIVER.get() : shared;
        barrier.await();                    // both tests are now running at the same time
        synchronized (browser) { browser.typed.add(user); }
        barrier.await();                    // both have typed before either one checks
        DRIVER.remove();                    // what @AfterMethod(alwaysRun = true) should do
        String result = browser.typed.size() == 1 ? "PASS" : "FAIL";
        return user + " " + result + " (entries in my browser: " + browser.typed.size() + ")";
    }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        for (boolean isolated : new boolean[] {false, true}) {
            Browser shared = new Browser();
            CyclicBarrier barrier = new CyclicBarrier(2);
            Future<String> a = pool.submit(() -> test("rina", shared, barrier, isolated));
            Future<String> b = pool.submit(() -> test("karim", shared, barrier, isolated));
            System.out.println(isolated ? "ThreadLocal driver:" : "one static driver:");
            System.out.println("  " + a.get());
            System.out.println("  " + b.get());
        }
        pool.shutdown();
    }
}
```

What is new here:

* `ThreadLocal` gives every thread its own object, although the code reads one static field.
* Under `one static driver:` both `rina` and `karim` print `FAIL (entries in my browser: 2)`.
* Under `ThreadLocal driver:` both print `PASS (entries in my browser: 1)`.
* The barrier forces the two tests to overlap, so the failure happens every time. In a real suite it happens only
  sometimes, which is what makes it hard to find.
* `DRIVER.remove()` matters because TestNG reuses threads; with WebDriver you call `quit()` first.

## Common mistakes

* **Relying on method order** without priorities or dependencies - TestNG sorts by name, not by position in the file.
* **Long `dependsOnMethods` chains** - one failure skips half the suite. Prefer independent tests with API setup.
* **Forgetting `softly.assertAll()`** - every soft failure is silently ignored and the test passes.
* **Reusing one `SoftAssert` field across tests** - failures leak into the next test. Create one per test method.
* **Shared WebDriver in a static field with `parallel="methods"`** - tests type into each other's browsers. Use a
  `ThreadLocal<WebDriver>` or one driver per test.
* **Swapping actual and expected** when moving tests between JUnit and TestNG.
* **No `alwaysRun = true` on `@AfterMethod` cleanup** - after a failed configuration method, cleanup is skipped and
  browsers stay open.

## Try it yourself

Three short drills, from easy to harder.

1. **Write the annotation.** A test belongs to the `smoke` and `regression` groups and takes its rows from the data
   provider `fees`. *Expected:* `@Test(groups = {"smoke", "regression"}, dataProvider = "fees")`.
2. **Fix the boundary.** After solving the exercise, change `total > 1000` to `total >= 1000` and run it again.
   *Expected:* `Total tests run: 5, Passes: 5, Failures: 0, Skips: 0`.
3. **Three users.** In the worked example above, add a third user with a pool and a barrier of size 3. *Expected:*
   with one static driver all three fail with 3 entries; with `ThreadLocal` all three pass with 1.

Make tests independent first, and only then switch parallel execution on.

## Mini assignment

Create a Maven project with TestNG. Write a `ShopTest` class with a `login` test, two tests that depend on it, a data
provider with at least six boundary rows for a delivery-fee rule, and a soft-assert test that checks four fields of a
profile object. Add a `testng.xml` with a `smoke` test block and a `regression` test block, run them with
`parallel="methods" thread-count="3"`, write an `ITestListener` that prints the name of every failed test, and open
`test-output/index.html` to read the report.

## Summary

* TestNG's configuration annotations run from suite to method scope and unwind in reverse.
* `priority`, `groups` and `dependsOnMethods` control what runs and when; failed dependencies cause skips.
* `@DataProvider` turns a table of rows into many test invocations.
* `testng.xml` selects groups and classes and switches on parallel execution; listeners and reports show results.
* Hard asserts stop at the first failure, soft asserts collect them until `assertAll()`; TestNG's order is actual, expected.
