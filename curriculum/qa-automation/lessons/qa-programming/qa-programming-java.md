---
id: qa-programming-java
title: "Java for Testers: Collections, Records, Exceptions and Page Objects"
module: qa-programming
order: 2
difficulty: intermediate
minutes: 55
language: java
prerequisites: [qa-programming-python]
objectives:
  - Model test data with records and compare expected and actual collections with Set and Map operations.
  - Avoid the String and parsing traps that make Java tests flaky or wrong.
  - Throw, catch and assert exceptions deliberately instead of swallowing them.
  - Write small reusable helpers (such as a retry) that keep test methods short and readable.
  - Explain the Page Object idea and why it keeps UI tests maintainable.
challenges: [qa-programming-ch-expected-vs-actual, qa-programming-ch-retry-helper]
quiz:
  - type: output
    question: What does this print?
    code: |
      record User(String name, int age) {}
      System.out.println(new User("Rina", 20).equals(new User("Rina", 20)));
    answer: "true"
    explanation: Records generate equals and hashCode from their components, so two records with equal values are equal - perfect for comparing expected and actual test data.
  - type: output
    question: What does this print?
    code: |
      Set<String> expected = new TreeSet<>(List.of("a", "b", "c"));
      expected.removeAll(Set.of("b", "d"));
      System.out.println(expected);
    answer: "[a, c]"
    explanation: removeAll removes every element that is also in the argument; "d" is simply ignored. A TreeSet prints in sorted order.
  - type: output
    question: A CSV row has two empty trailing fields. What does this print?
    code: |
      System.out.println("rina,9,,".split(",").length);
    answer: "2"
    explanation: String.split drops trailing empty strings by default. Use split(",", -1) to keep them, otherwise a row with empty last columns looks like it has too few fields.
  - type: choice
    question: What is the main benefit of the Page Object pattern in UI automation?
    options:
      - "Tests run faster in the browser"
      - "Locators and page actions live in one class per page, so a UI change is fixed in one place and tests read like user steps"
      - "It removes the need for assertions"
      - "It lets tests share one browser window forever"
    answer: 1
    explanation: When a button's id changes, you update one page class instead of thirty tests. Tests call loginPage.loginAs(...) instead of repeating locators.
  - type: choice
    question: "A retry helper catches every exception, retries 3 times and then returns null. Why is that a bad design?"
    options:
      - "Three attempts are too many"
      - "It hides the final error - the test later fails with a NullPointerException far from the real cause - and it also retries failures that will never succeed, such as assertion errors"
      - "Java cannot return null from a generic method"
      - "Retries are never allowed in tests"
    answer: 1
    explanation: A good retry only retries transient errors and rethrows (or wraps) the last exception so the report shows the real problem.
  - type: output
    question: What does this print?
    code: |
      Map<String, Integer> count = new TreeMap<>();
      for (String s : List.of("b", "a", "b")) count.merge(s, 1, Integer::sum);
      System.out.println(count);
    answer: "{a=1, b=2}"
    explanation: merge stores 1 for a new key and adds 1 to an existing one. A TreeMap prints its keys in sorted order.
  - type: choice
    question: You want the ids that are expected but not returned. Why write new TreeSet<>(exp.keySet()) before removeAll?
    options:
      - "removeAll does not work on a Set"
      - "keySet() is a view of the map, so removing from it directly would delete entries from the map"
      - "A TreeSet makes equals faster"
      - "It converts the ids to strings"
    answer: 1
    explanation: The copy can be changed safely. It also sorts the ids, which keeps the report stable.
exercise:
  prompt: >
    Complete `parse(String line)` so it turns `id,name,grade` into a `Student` record. Trim the parts, require exactly
    three fields (keep empty trailing fields!) and a grade from 1 to 12. On any problem throw
    `IllegalArgumentException` with the message shown in the expected output.
  language: java
  starter: |
    import java.util.List;

    public class Main {
        record Student(int id, String name, int grade) {}

        static Student parse(String line) {
            String[] parts = line.split(",");
            // TODO: validate field count, numbers and grade range; trim values
            return new Student(Integer.parseInt(parts[0]), parts[1], Integer.parseInt(parts[2]));
        }

        public static void main(String[] args) {
            for (String line : List.of("1, Rina ,9", "2,Arif,", "3,Mitu,13", "x,Joy,5")) {
                try {
                    System.out.println(parse(line));
                } catch (IllegalArgumentException e) {
                    System.out.println("rejected: " + e.getMessage());
                }
            }
        }
    }
  expectedOutput: |
    Student[id=1, name=Rina, grade=9]
    rejected: not a number: ''
    rejected: grade out of range: 13
    rejected: not a number: 'x'
  hint: "Use line.split(\",\", -1), check parts.length == 3, and write a small toInt helper that catches NumberFormatException and throws IllegalArgumentException(\"not a number: '\" + text + \"'\")."
  solution: |
    import java.util.List;

    public class Main {
        record Student(int id, String name, int grade) {}

        static int toInt(String text) {
            try {
                return Integer.parseInt(text);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("not a number: '" + text + "'", e);
            }
        }

        static Student parse(String line) {
            String[] parts = line.split(",", -1);
            if (parts.length != 3) {
                throw new IllegalArgumentException("expected 3 fields, got " + parts.length);
            }
            int id = toInt(parts[0].strip());
            String name = parts[1].strip();
            int grade = toInt(parts[2].strip());
            if (grade < 1 || grade > 12) {
                throw new IllegalArgumentException("grade out of range: " + grade);
            }
            return new Student(id, name, grade);
        }

        public static void main(String[] args) {
            for (String line : List.of("1, Rina ,9", "2,Arif,", "3,Mitu,13", "x,Joy,5")) {
                try {
                    System.out.println(parse(line));
                } catch (IllegalArgumentException e) {
                    System.out.println("rejected: " + e.getMessage());
                }
            }
        }
    }
---

## Why it matters

Many QA automation teams work in Java: Selenium, TestNG, JUnit 5 and REST Assured are standard in companies whose
backend is Java. Interviewers for "SDET" and "automation engineer" roles routinely ask you to write a small Java
program - compare two lists, parse a log line, write a wait helper - because that is what the job is between tool
calls. Strong basics also make you a better colleague: developers trust test code that looks like well-written
production code.

The previous lesson showed these ideas in Python. Here you will see their Java form, plus two patterns that belong
to test frameworks: small reusable helpers and the Page Object.

## The simple explanation

| Need | Java tool | Note |
|---|---|---|
| Ordered cases | `List<T>` (`List.of(...)` is immutable) | use `new ArrayList<>(...)` if you must modify |
| Lookup by id | `Map<K, V>` (`HashMap`, `LinkedHashMap` keeps insertion order) | |
| Missing / extra | `Set<T>` with `removeAll` / `retainAll` | copy first - these methods change the set |
| Test data record | `record Student(int id, String name, int grade)` | `equals`, `hashCode`, `toString` generated |

Traps worth knowing by heart:

* Compare strings with `equals`, never `==`. `equalsIgnoreCase` and `strip()` exist for deliberate normalising.
* `"a,b,,".split(",")` drops trailing empty fields - pass `-1` as the limit when parsing CSV-like data.
* `Integer.parseInt` throws `NumberFormatException`; catch it where you can add context, such as the line number.
* `String.format("%.1f", x)` uses the machine's locale (a comma in some countries). Use `Locale.ROOT` in reports
  that CI compares as text.

**Exceptions**: a test fails by throwing. Assertion libraries throw `AssertionError`; JUnit's
`assertThrows(IllegalArgumentException.class, () -> parse("x"))` checks that code *does* throw. Never catch
`Exception` in a helper just to keep going - you remove the very signal the test exists to produce.

**Page Objects**: one class per page or component. It owns the locators and exposes actions in business language
(`loginAs`, `searchFor`). Tests call those actions and assert on results; they never touch locators directly.

## Real-world analogy

A Page Object is like a TV remote. You press "volume up" without knowing which infrared code the TV expects. If the
manufacturer changes the codes, they ship a new remote, and you keep pressing the same button. Your tests are the
person on the sofa; the page class is the remote; the locators are the infrared codes.

## Code example

A runnable program that compares expected and actual records the way a reconciliation test does:

```java
import java.util.*;

public class Main {
    record Student(int id, String email, int grade) {}

    static Map<Integer, Student> byId(List<Student> students) {
        Map<Integer, Student> map = new LinkedHashMap<>();
        for (Student s : students) map.put(s.id(), s);
        return map;
    }

    public static void main(String[] args) {
        List<Student> expected = List.of(
                new Student(1, "rina@example.org", 9),
                new Student(2, "arif@example.org", 10),
                new Student(3, "mitu@example.org", 7));
        List<Student> actual = List.of(
                new Student(2, "arif@example.org", 11),
                new Student(1, "rina@example.org", 9),
                new Student(4, "joy@example.org", 8));

        Map<Integer, Student> exp = byId(expected);
        Map<Integer, Student> act = byId(actual);

        Set<Integer> missing = new TreeSet<>(exp.keySet());
        missing.removeAll(act.keySet());
        Set<Integer> unexpected = new TreeSet<>(act.keySet());
        unexpected.removeAll(exp.keySet());

        System.out.println("missing: " + missing);
        System.out.println("unexpected: " + unexpected);
        for (Integer id : exp.keySet()) {
            if (act.containsKey(id) && !exp.get(id).equals(act.get(id))) {
                System.out.println("differs: " + exp.get(id) + " vs " + act.get(id));
            }
        }
    }
}
```

And the Page Object idea with Selenium (needs a browser and the Selenium library, so it does not run here):

```java norun
public class LoginPage {
    private final WebDriver driver;
    private final By username = By.id("username");
    private final By password = By.id("password");
    private final By submit = By.cssSelector("button[type=submit]");
    private final By error = By.cssSelector("[role=alert]");

    public LoginPage(WebDriver driver) { this.driver = driver; }

    public DashboardPage loginAs(String user, String pass) {
        driver.findElement(username).sendKeys(user);
        driver.findElement(password).sendKeys(pass);
        driver.findElement(submit).click();
        return new DashboardPage(driver);
    }

    public String errorMessage() { return driver.findElement(error).getText(); }
}

// in a JUnit 5 test class
@Test
void adminSeesDashboard() {
    DashboardPage dashboard = new LoginPage(driver).loginAs("admin", secret("ADMIN_PASSWORD"));
    assertEquals("Welcome, Admin", dashboard.greeting());
}
```

## Step-by-step walkthrough

1. `record Student(...)` declares the test data shape in one line. Two records with the same values are `equals`,
   and `toString` prints `Student[id=2, email=arif@example.org, grade=10]` - a readable failure message for free.
2. `byId` converts a list to a `LinkedHashMap`, so lookups are by id and iteration keeps the expected order.
3. `missing` starts as a **copy** of the expected ids, then `removeAll` takes away the actual ids. Copying matters:
   calling `removeAll` on `exp.keySet()` directly would delete entries from the map itself.
4. A `TreeSet` sorts the ids, giving a stable report: `missing: [3]` and `unexpected: [4]`.
5. The loop compares records present on both sides with `equals` and prints only real differences - student 2's
   grade. Order in the actual list does not matter because we look records up by id.
6. In the Page Object, locators are private fields. A test never sees `By.id("username")`, so a renamed id is a
   one-line fix in `LoginPage`.
7. `loginAs` returns the next page object. Tests read like a user story:
   log in, land on the dashboard, check the greeting.
8. The password comes from a `secret(...)` helper reading an environment variable, not from a literal in the test.

## Another worked example

Testers often have to summarise a log: how many calls failed per endpoint, and how slow were they on average? A broken
line must be reported with its number, without stopping the rest of the run.

```java
import java.util.*;

public class Main {
    record Call(String path, int status, int millis) {}

    static Call parse(String line) {
        String[] parts = line.split(" ");
        if (parts.length != 3) {
            throw new IllegalArgumentException("expected 3 fields, got " + parts.length);
        }
        return new Call(parts[0], Integer.parseInt(parts[1]), Integer.parseInt(parts[2]));
    }

    public static void main(String[] args) {
        List<String> log = List.of("/api/students 200 120", "/api/courses 200 95",
                "/api/students 500 2300", "/api/students 200", "/api/courses 404 80");
        Map<String, Integer> errors = new TreeMap<>();
        long totalMillis = 0;
        int parsed = 0;
        for (int i = 0; i < log.size(); i++) {
            try {
                Call call = parse(log.get(i));
                parsed++;
                totalMillis += call.millis();
                if (call.status() >= 400) errors.merge(call.path(), 1, Integer::sum);
            } catch (IllegalArgumentException e) {
                System.out.println("line " + (i + 1) + " skipped: " + e.getMessage());
            }
        }
        System.out.println("errors by path: " + errors);
        System.out.println(String.format(Locale.ROOT, "average: %.1f ms over %d calls",
                (double) totalMillis / parsed, parsed));
    }
}
```

What is new here:

* `errors.merge(key, 1, Integer::sum)` counts per key: it stores 1 the first time and adds 1 afterwards.
* `TreeMap` keeps the paths sorted, so the report is the same on every run.
* `NumberFormatException` is a kind of `IllegalArgumentException`, so one `catch` handles bad numbers and a wrong
  field count.
* The output is `line 4 skipped: expected 3 fields, got 2`, then
  `errors by path: {/api/courses=1, /api/students=1}`, then `average: 648.8 ms over 4 calls`.

## Common mistakes

* **`==` on Strings or boxed Integers.** It compares references. `Integer` values above 127 are usually different
  objects, so `a == b` can be false for equal numbers.
* **Modifying `List.of(...)`** - it throws `UnsupportedOperationException`. Copy into an `ArrayList` first.
* **Calling `removeAll` on a map's `keySet()`** and accidentally deleting test data.
* **Catch-and-ignore** (`catch (Exception e) {}`) in helpers and page objects. The test then fails later with a
  confusing `NullPointerException`, or worse, passes.
* **Assertions inside page objects.** Page classes perform actions and return state; tests decide what is right.
  Mixing them makes the page class impossible to reuse for negative tests.
* **`Thread.sleep(5000)` instead of a condition-based wait or a bounded retry** - slow when the app is fast and
  still flaky when it is slow.

## Try it yourself

Three small programs.

1. **Common ids.** Put `1, 2, 3` in one set and `2, 3, 4` in another, then use `retainAll` on a copy of the first.
   *Expected:* `[2, 3]`.
2. **Count the fields.** Print `"x,,".split(",").length` and `"x,,".split(",", -1).length`.
   *Expected:* `1` then `3`.
3. **Slow calls.** Extend the log example to count parsed calls slower than 1000 ms and print the count.
   *Expected:* `slow calls: 1`.

Compile often and read the first error message before the others.

## Mini assignment

Write a `record Order(String id, String customer, double total)` and a program that reads two blocks of orders from
stdin (expected and actual), compares them by id and prints missing, unexpected and differing orders with a stable
order. Then sketch (on paper or in your editor) a Page Object for the academy's login page with `loginAs`,
`errorMessage` and `isLoaded`, and write two test method outlines that use it - one valid login, one wrong password.

## Summary

* Records give test data equality and readable output; maps look records up by id; sets answer "missing or extra?".
* Know the String traps: `equals` not `==`, `split(",", -1)` for empty fields, `Locale.ROOT` for formatted numbers.
* Exceptions are how tests fail: throw with context, assert them with `assertThrows`, never swallow them.
* Helpers keep tests short, but a helper must report the real error, not hide it.
* Page Objects hide locators behind business-level actions so UI changes are fixed in one place.
