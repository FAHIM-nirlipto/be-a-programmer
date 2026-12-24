---
id: qa-selenium
title: "Selenium WebDriver 4: Locators, Waits and Page Objects"
module: qa-selenium
order: 1
difficulty: intermediate
minutes: 60
language: java
prerequisites: [qa-test-design]
objectives:
  - Start a browser with Selenium 4 and Selenium Manager, without downloading drivers by hand.
  - Choose robust locators (id, name, CSS, XPath) and recognise fragile ones.
  - Replace Thread.sleep with explicit waits and explain why implicit and explicit waits should not be mixed.
  - Wrap pages in Page Objects and handle forms, alerts, frames and extra windows.
  - Describe what Selenium Grid does and when a team needs it.
challenges: [qa-selenium-ch-robust-locator, qa-selenium-ch-explicit-wait, qa-selenium-ch-page-object]
projects: [qa-ui-automation-framework]
quiz:
  - type: choice
    question: A "Save" button has id="save-btn", data-testid="save-button" and the absolute XPath /html/body/div[2]/form/button[3]. Which locator survives a page redesign best?
    options:
      - "By.xpath(\"/html/body/div[2]/form/button[3]\")"
      - "By.cssSelector(\"[data-testid='save-button']\")"
      - "By.cssSelector(\"div:nth-child(2) > form > button\")"
      - "By.className(\"btn\")"
    answer: 1
    explanation: A dedicated test attribute exists only for automation, so designers have no reason to change it. Absolute XPath and nth-child chains break as soon as an element is added or moved, and "btn" matches many elements.
  - type: choice
    question: What does an explicit wait such as new WebDriverWait(driver, Duration.ofSeconds(10)).until(ExpectedConditions.visibilityOfElementLocated(...)) do?
    options:
      - "Always pauses for exactly 10 seconds"
      - "Checks the condition repeatedly and continues as soon as it is true, failing with TimeoutException after 10 seconds"
      - "Changes the default timeout of every findElement call"
      - "Reloads the page until the element appears"
    answer: 1
    explanation: An explicit wait polls (every 500 ms by default) and returns the moment the condition holds - fast when the app is fast, patient when it is slow.
  - type: output
    question: This models how an explicit wait polls. What does it print?
    code: |
      public class Main {
          public static void main(String[] args) {
              int readyAt = 1300, poll = 500, t = 0, checks = 0;
              while (true) {
                  checks++;
                  if (t >= readyAt) break;
                  t += poll;
              }
              System.out.println(t + " ms, " + checks + " checks");
          }
      }
    answer: "1500 ms, 4 checks"
    explanation: "The condition is checked at 0, 500, 1000 and 1500 ms. The element became ready at 1300 ms, so the fourth check (at 1500 ms) succeeds."
  - type: choice
    question: You click a link that opens a receipt in a new tab, then driver.findElement(By.id("receipt-no")) throws NoSuchElementException although you can see the receipt. Why?
    options:
      - "The receipt page is still loading"
      - "WebDriver still controls the original tab; you must switch to the new window handle first"
      - "Ids do not work in new tabs"
      - "The element is inside a shadow DOM"
    answer: 1
    explanation: Selenium never follows new tabs automatically. Compare getWindowHandles() before and after the click and call driver.switchTo().window(newHandle).
  - type: choice
    question: Why does the Selenium documentation warn against mixing implicit and explicit waits?
    options:
      - "It is a compile error"
      - "The two timeouts can combine in surprising ways, producing unpredictable wait times"
      - "Explicit waits are ignored when an implicit wait is set"
      - "Implicit waits only work in Firefox"
    answer: 1
    explanation: An explicit wait calls findElement internally; each of those calls may itself block for the implicit timeout, so a 10 s wait can take much longer than 10 s. Pick explicit waits and keep the implicit wait at zero.
  - type: output
    question: A review script flags fragile locators. What does it print?
    code: |
      public class Main {
          public static void main(String[] args) {
              String[] locators = {"//div[2]/form/button[1]", "[data-testid='pay']", "#ember1234", "input[name='email']"};
              int fragile = 0;
              for (String l : locators)
                  if (l.startsWith("//div[") || l.startsWith("#ember")) fragile++;
              System.out.println(fragile + " of " + locators.length + " fragile");
          }
      }
    answer: "2 of 4 fragile"
    explanation: The positional XPath and the generated ember id break easily; the test attribute and the name attribute are stable.
  - type: choice
    question: A test stores a row in a WebElement, sorts the table, then reads the row and gets StaleElementReferenceException. What is the right fix?
    options:
      - "Add Thread.sleep(3000) before reading the row"
      - "Keep the By locator and find the element again after the table has re-rendered"
      - "Set the implicit wait to 60 seconds"
      - "Restart the browser after every sort"
    answer: 1
    explanation: The old reference points at a node that was removed from the page. Waiting longer never revives it; only finding the element again does.
exercise:
  prompt: >
    Clicking "Download receipt" opens a new tab. Complete `findNewWindow(before, after)` so it returns the one window
    handle that exists in `after` but not in `before` - the same trick you use with getWindowHandles() in real
    Selenium. The program then switches to the new tab, reads its title and switches back.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        // A fake driver standing in for WebDriver's window API.
        static class FakeDriver {
            private final Set<String> handles = new LinkedHashSet<>(List.of("W-checkout", "W-help"));
            private String current = "W-checkout";

            String getWindowHandle() { return current; }
            Set<String> getWindowHandles() { return new LinkedHashSet<>(handles); }
            void clickDownloadReceipt() { handles.add("W-receipt"); }
            void switchToWindow(String handle) {
                current = handle;
                System.out.println("switched to " + handle);
            }
            String getTitle() {
                if ("W-receipt".equals(current)) return "Payment receipt";
                if ("W-help".equals(current)) return "Help centre";
                return "Checkout";
            }
        }

        static String findNewWindow(Set<String> before, Set<String> after) {
            // TODO: return the handle that is in 'after' but not in 'before'
            return before.iterator().next();
        }

        public static void main(String[] args) {
            FakeDriver driver = new FakeDriver();
            String original = driver.getWindowHandle();
            Set<String> before = driver.getWindowHandles();
            driver.clickDownloadReceipt();
            String receipt = findNewWindow(before, driver.getWindowHandles());
            driver.switchToWindow(receipt);
            System.out.println("title: " + driver.getTitle());
            driver.switchToWindow(original);
            System.out.println("title: " + driver.getTitle());
        }
    }
  expectedOutput: |
    switched to W-receipt
    title: Payment receipt
    switched to W-checkout
    title: Checkout
  hint: "Loop over 'after' and return the first handle for which before.contains(handle) is false (or copy 'after' and call removeAll(before))."
  solution: |
    import java.util.*;

    public class Main {
        // A fake driver standing in for WebDriver's window API.
        static class FakeDriver {
            private final Set<String> handles = new LinkedHashSet<>(List.of("W-checkout", "W-help"));
            private String current = "W-checkout";

            String getWindowHandle() { return current; }
            Set<String> getWindowHandles() { return new LinkedHashSet<>(handles); }
            void clickDownloadReceipt() { handles.add("W-receipt"); }
            void switchToWindow(String handle) {
                current = handle;
                System.out.println("switched to " + handle);
            }
            String getTitle() {
                if ("W-receipt".equals(current)) return "Payment receipt";
                if ("W-help".equals(current)) return "Help centre";
                return "Checkout";
            }
        }

        static String findNewWindow(Set<String> before, Set<String> after) {
            for (String handle : after) {
                if (!before.contains(handle)) {
                    return handle;
                }
            }
            throw new IllegalStateException("no new window was opened");
        }

        public static void main(String[] args) {
            FakeDriver driver = new FakeDriver();
            String original = driver.getWindowHandle();
            Set<String> before = driver.getWindowHandles();
            driver.clickDownloadReceipt();
            String receipt = findNewWindow(before, driver.getWindowHandles());
            driver.switchToWindow(receipt);
            System.out.println("title: " + driver.getTitle());
            driver.switchToWindow(original);
            System.out.println("title: " + driver.getTitle());
        }
    }
---

## Why it matters

Selenium WebDriver has been the backbone of browser automation for well over a decade. Newer tools such as Playwright
and Cypress are popular, but a huge number of companies - banks, telecoms, government portals, outsourcing firms - run
large Selenium suites written in Java with TestNG or JUnit, and job adverts for "QA Automation Engineer" still list
Selenium more often than anything else. WebDriver is also a **W3C standard**: every major browser vendor ships a driver
that speaks the same protocol, so the skills you learn here (robust locators, honest waits, page objects) carry over
to every other UI tool.

## The simple explanation

Selenium is a remote control for a real browser. Your test code sends commands such as "open this URL", "find the
element with id email", "type text", "click"; a **driver** program (chromedriver, geckodriver, msedgedriver) translates
them into actions inside the browser and sends back results.

```text
 Your test (Java / Python / C# / JS)
        |   W3C WebDriver protocol (HTTP + JSON)
        v
 Browser driver (chromedriver)  --->  Chrome
```

Since Selenium 4.6, **Selenium Manager** is built in: when you write `new ChromeDriver()` it detects your browser
version and downloads the matching driver automatically. Older tutorials that set `webdriver.chrome.driver` by hand or
use the WebDriverManager library are no longer necessary.

The four skills that separate a stable suite from a flaky one:

* **Locators** - how you find elements: `By.id`, `By.name`, `By.cssSelector`, `By.xpath`, `By.linkText`. Prefer, in
  this order: a test attribute (`data-testid`), a stable id, `name`, a short CSS selector, a relative XPath using
  visible text. Avoid absolute XPath (`/html/body/div[2]/...`), `nth-child` chains and generated ids like `ember1234`
  or `:r5:`.
* **Waits** - web pages load in pieces. An **implicit wait** makes every `findElement` retry for up to N seconds. An
  **explicit wait** (`WebDriverWait` + `ExpectedConditions`) waits for one specific condition: visible, clickable,
  text present, alert present. Use explicit waits, keep the implicit wait at 0, and never use `Thread.sleep`.
* **Page Object Model** - one class per page (or component) that owns its locators and offers meaningful methods like
  `login(email, password)`. Tests talk to page objects, never to raw locators.
* **Context switching** - alerts, iframes and extra windows are separate contexts. Use `driver.switchTo()` to enter
  them and to come back.

## Real-world analogy

Think of a hotel guest phoning reception. `Thread.sleep(5000)` is saying "I will call back in exactly five minutes" -
if the room is ready after one minute you waste four, and if it needs six you arrive to a locked door. An explicit wait
is "please ring me the moment the room is ready, but if it is not ready in ten minutes I will complain" - you never
wait longer than necessary and you still get a clear failure when something is really wrong.

## Code example

A login page object and a TestNG test (needs the `selenium-java` and `testng` dependencies, so `norun`):

```java norun
// src/test/java/pages/LoginPage.java
public class LoginPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By email = By.id("email");
    private final By password = By.name("password");
    private final By submit = By.cssSelector("[data-testid='login-submit']");
    private final By error = By.cssSelector(".alert-error");

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public LoginPage open(String baseUrl) {
        driver.get(baseUrl + "/login");
        wait.until(ExpectedConditions.visibilityOfElementLocated(email));
        return this;
    }

    public DashboardPage loginAs(String user, String pass) {
        type(email, user);
        type(password, pass);
        driver.findElement(submit).click();
        wait.until(ExpectedConditions.urlContains("/dashboard"));
        return new DashboardPage(driver);
    }

    public String errorAfterLogin(String user, String pass) {
        type(email, user);
        type(password, pass);
        driver.findElement(submit).click();
        return wait.until(ExpectedConditions.visibilityOfElementLocated(error)).getText();
    }

    private void type(By locator, String text) {
        WebElement field = driver.findElement(locator);
        field.clear();
        field.sendKeys(text);
    }
}
```

```java norun
// src/test/java/tests/LoginTest.java
public class LoginTest {
    private WebDriver driver;

    @BeforeMethod
    public void startBrowser() {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new");
        driver = new ChromeDriver(options);          // Selenium Manager finds the driver
    }

    @Test
    public void validUserReachesDashboard() {
        DashboardPage dashboard = new LoginPage(driver).open("http://localhost:5173")
                .loginAs("rina@example.com", "S3cret!");
        Assert.assertEquals(dashboard.heading(), "Dashboard");
    }

    @Test
    public void wrongPasswordShowsError() {
        String message = new LoginPage(driver).open("http://localhost:5173")
                .errorAfterLogin("rina@example.com", "wrong");
        Assert.assertEquals(message, "Invalid email or password");
    }

    @AfterMethod(alwaysRun = true)
    public void quitBrowser() {
        driver.quit();                                // close every window and end the session
    }
}
```

Alerts, frames, windows and dropdowns, in one place:

```java norun
wait.until(ExpectedConditions.alertIsPresent()).accept();          // JavaScript confirm() -> OK

driver.switchTo().frame("payment-frame");                           // enter an iframe by name or id
driver.findElement(By.id("card-number")).sendKeys("4111111111111111");
driver.switchTo().defaultContent();                                 // back to the main page

String original = driver.getWindowHandle();
Set<String> before = driver.getWindowHandles();
driver.findElement(By.linkText("Download receipt")).click();
wait.until(d -> d.getWindowHandles().size() > before.size());
for (String h : driver.getWindowHandles()) if (!before.contains(h)) driver.switchTo().window(h);
// ... check the receipt, then driver.close() and driver.switchTo().window(original)

new Select(driver.findElement(By.id("district"))).selectByVisibleText("Sylhet");
```

Python side note - the same ideas with the Python bindings (`pip install selenium`):

```python norun
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

driver = webdriver.Chrome()                       # Selenium Manager again
driver.get("http://localhost:5173/login")
WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "email"))).send_keys("rina@example.com")
driver.find_element(By.NAME, "password").send_keys("S3cret!")
driver.find_element(By.CSS_SELECTOR, "[data-testid='login-submit']").click()
driver.quit()
```

## Step-by-step walkthrough

1. `LoginPage` keeps its locators as private `By` fields. If the email field's id changes, you fix one line, not every
   test that logs in.
2. `open()` navigates and **waits for a sign that the page is ready** (the email box is visible) before returning.
3. `type()` clears a field before typing - `sendKeys` appends, so a retry after a failed login would otherwise type
   the email twice.
4. `loginAs()` returns the *next* page object. Chaining page objects makes the user journey readable in the test.
5. Every wait is explicit and tied to a condition: URL contains `/dashboard`, error message visible, alert present.
   No sleeps, so the test is as fast as the application allows.
6. `@BeforeMethod` gives every test a fresh browser; `@AfterMethod(alwaysRun = true)` calls `quit()` even when the test
   fails, so no zombie browser processes pile up on the CI machine.
7. For a new tab, the snippet records the handles *before* the click, waits until a handle is added, then switches to
   the one that is new - the same idea as the exercise below.

### Selenium Grid in one paragraph

When the suite grows to hundreds of tests or must cover several browsers, you run it on **Selenium Grid**: a server
that receives sessions and hands them to nodes running browsers. Start everything on one machine with
`java -jar selenium-server-<version>.jar standalone`, or use the official Docker images (`selenium/standalone-chrome`).
Your test only changes the driver line: `new RemoteWebDriver(new URL("http://localhost:4444"), new ChromeOptions())`.
Combine Grid with TestNG's `parallel="methods"` and a 40-minute suite can finish in five. Each
thread then needs its own driver, for example in a `ThreadLocal<WebDriver>`: the simple `driver` field of the example
above would be shared by all threads. Cloud services
(BrowserStack, Sauce Labs, LambdaTest) are hosted Grids.

## Another worked example

The order page redraws its total while prices are being recalculated, so an element you found a moment ago can go
stale. This program models a wait that keeps trying through that redraw, and shows what a timeout looks like. It uses
a fake clock, so it finishes instantly.

```java
import java.util.function.Supplier;

public class Main {
    static class StaleElement extends RuntimeException {}

    static int clock;                       // fake time in ms, so the run is instant

    static String waitFor(Supplier<String> condition, int timeoutMs, int pollMs) {
        int attempts = 0;
        for (clock = 0; clock <= timeoutMs; clock += pollMs) {
            attempts++;
            try {
                String value = condition.get();
                if (value != null) {
                    System.out.println("ok after " + attempts + " attempts at " + clock + " ms");
                    return value;
                }
            } catch (StaleElement e) {
                System.out.println("stale at " + clock + " ms, finding it again");
            }
        }
        throw new IllegalStateException("timeout after " + attempts + " attempts");
    }

    public static void main(String[] args) {
        Supplier<String> total = () -> {
            if (clock == 500) throw new StaleElement();     // the table is re-rendering
            return clock >= 1500 ? "1,250 taka" : null;     // null = not there yet
        };
        System.out.println("total: " + waitFor(total, 3000, 500));
        try {
            waitFor(() -> null, 3000, 500);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

What is new here:

* The condition is a function that is **called again on every poll**, so it always looks up a fresh element.
* One kind of exception is caught and treated as "not yet". Real Selenium does this with
  `wait.ignoring(StaleElementReferenceException.class)`.
* The output is `stale at 500 ms, finding it again`, then `ok after 4 attempts at 1500 ms`, then
  `total: 1,250 taka`, and finally `timeout after 7 attempts`.
* A wait that never succeeds must fail loudly. The timeout message is what you read in a red CI build.

## Common mistakes

* **`Thread.sleep` everywhere** - slow when the app is fast, flaky when it is slow. Use `WebDriverWait`.
* **Mixing implicit and explicit waits** - the timeouts stack up unpredictably. Set the implicit wait to zero.
* **Absolute XPath and generated ids** copied from the browser's "Copy XPath" menu. Ask developers for `data-testid`.
* **Holding on to old `WebElement` objects** after the page re-renders - you get `StaleElementReferenceException`.
  Find the element again (page objects that store `By`, not `WebElement`, avoid this).
* **Forgetting to switch back** after a frame or window - every later `findElement` silently searches the wrong context.
* **`driver.close()` instead of `driver.quit()`** in teardown - `close` closes one window, `quit` ends the session.
* **Asserting inside page objects** - keep business assertions in the test so failures explain what was expected.

## Try it yourself

Three short drills, from easy to harder.

1. **Pick the locator.** For `<button id="ember991" data-testid="pay-now" class="btn">Pay now</button>`, write the
   most stable CSS selector. *Expected:* `[data-testid='pay-now']`.
2. **Predict the polling.** In the quiz program about polling, change `readyAt` to `2600`. Work it out on paper first,
   then run it. *Expected:* `3000 ms, 7 checks`.
3. **Change the interval.** In the worked example above, change both `500` poll intervals to `1000`. *Expected:* no
   `stale` line, `ok after 3 attempts at 2000 ms`, and `timeout after 4 attempts`.

A longer poll interval can jump over short states and react later, so change it only when you have a reason.

## Mini assignment

Create a Maven project with `selenium-java` and `testng`. Automate a public practice site (for example
`the-internet.herokuapp.com`): write page objects for its login page, its JavaScript alerts page, its iframe editor and
its "multiple windows" page. Each test must use explicit waits only. Run the suite headless, then add a
`RemoteWebDriver` option driven by a system property (`-Dgrid=http://localhost:4444`) and run it against a Selenium
standalone Docker container.

## Summary

* Selenium WebDriver drives real browsers through the W3C protocol; Selenium Manager downloads drivers for you.
* Prefer test attributes, stable ids and short CSS; avoid absolute XPath, `nth-child` chains and generated ids.
* Explicit waits poll a condition and stop as soon as it holds; `Thread.sleep` and mixed waits cause flaky suites.
* Page objects own locators and actions, so tests read like user journeys and survive UI changes.
* Alerts, frames and windows need `switchTo()`; Selenium Grid runs sessions remotely and in parallel.
