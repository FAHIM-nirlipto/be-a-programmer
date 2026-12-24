---
title: "TestNG: Suite, Data Provider এবং Parallel Run"
objectives:
  - TestNG এর configuration annotation (@BeforeSuite, @BeforeClass, @BeforeMethod ও তাদের @After জুটি) সঠিকভাবে ব্যবহার করা।
  - priority, groups ও dependsOnMethods দিয়ে execution নিয়ন্ত্রণ করা, এবং ক্রম-নির্ভর টেস্ট কেন ঝুঁকিপূর্ণ তা জানা।
  - "@DataProvider দিয়ে একটি টেস্টকে অনেক সারির ডেটায় চালানো।"
  - testng.xml এ suite, group ও parallel run কনফিগার করা।
  - hard ও soft assertion এর মধ্যে বেছে নেওয়া, রিপোর্টিংয়ের জন্য listener যোগ করা এবং TestNG কে JUnit 5 এর সাথে তুলনা করা।
quiz:
  - question: একটি টেস্ট মেথডের জন্য TestNG এর এই configuration মেথডগুলো কোন ক্রমে চলে?
    options:
      - "@BeforeMethod, @BeforeClass, @BeforeSuite, @Test"
      - "@BeforeSuite, @BeforeClass, @BeforeMethod, @Test"
      - "@BeforeClass, @BeforeSuite, @Test, @BeforeMethod"
      - "প্রথমে @Test, তারপর সব @Before মেথড"
    explanation: "সবচেয়ে বড় scope থেকে সবচেয়ে ছোট: suite, তারপর <test> (@BeforeTest), তারপর class, তারপর method। @After মেথডগুলো উল্টো ক্রমে চলে।"
  - question: কোনো dependency না থাকলে TestNG যেভাবে টেস্ট মেথড সাজায় - আগে priority, তারপর নাম - এটি সেভাবে সাজায়। এটি কী প্রিন্ট করে?
    explanation: ছোট priority আগে চলে (ডিফল্ট 0, ঋণাত্মকও চলে); সমান priority র মেথড তাদের নামের বর্ণানুক্রমে চলে।
  - question: "checkout() এ আছে @Test(dependsOnMethods = \"login\") এবং login() ব্যর্থ হলো। checkout() এর কী হবে?"
    options:
      - "তবুও চলবে এবং সম্ভবত ব্যর্থ হবে"
      - "রিপোর্টে SKIPPED দেখানো হবে"
      - "পুরো suite থেমে যাবে"
      - "এটি login() এর আগে চলবে"
    explanation: যে মেথডের dependency ব্যর্থ হয়েছে সেটি skip হয়, তাই রিপোর্টে বিভ্রান্তিকর failure এর সারি না এসে একটি আসল failure আর কয়েকটি skip দেখা যায়। alwaysRun = true দিলে জোর করে চলবে।
  - question: আপনি একটি প্রোফাইল পেজের দশটি field যাচাই করছেন এবং এক রানেই প্রতিটি ভুল field দেখতে চান। কী ব্যবহার করবেন?
    options:
      - "দশটি Assert.assertEquals কল"
      - "একটি SoftAssert: প্রতিটি field এর জন্য softly.assertEquals এবং শেষে softly.assertAll()"
      - "প্রতিটি assertion ঘিরে try/catch দিয়ে error প্রিন্ট করা"
      - "@Test(enabled = false)"
    explanation: hard Assert প্রথম failure এ থেমে যায়। SoftAssert প্রতিটি failure টুকে রাখে এবং assertAll() সবগুলোর তালিকা দিয়ে টেস্টটিকে একবার ব্যর্থ করে। assertAll() ভুলে গেলে টেস্ট নীরবে পাস করে।
  - question: org.testng.Assert.assertEquals এর আর্গুমেন্টের ক্রম কী?
    options:
      - "assertEquals(expected, actual) - JUnit 5 এর মতোই"
      - "assertEquals(actual, expected) - JUnit 5 এর উল্টো"
      - "assertEquals(message, expected, actual)"
      - "TestNG এ ক্রমে কিছু যায় আসে না"
    explanation: TestNG এ actual আগে। JUnit ও TestNG এর মধ্যে টেস্ট স্থানান্তরের সময় উল্টে যাওয়া আর্গুমেন্ট থেকে প্রায়ই "expected [700] but found [0]" ধরনের বিভ্রান্তিকর message আসে।
  - question: একটি soft assertion যা জমা করে, এটি তার মডেল। এটি কী প্রিন্ট করে?
    explanation: soft assertion গরমিল পেলেও এগিয়ে যায়, তাই দুটি ভুল field ই একসাথে রিপোর্ট হয়। hard assertion হলে city তেই থেমে যেত।
  - question: parallel="methods" দিয়ে চালালে UI টেস্টগুলো মাঝে মাঝে একে অন্যের ব্রাউজার উইন্ডোতে টাইপ করে। সঠিক সমাধান কোনটি?
    options:
      - "thread-count বাড়ানো"
      - "ThreadLocal<WebDriver> দিয়ে প্রতিটি thread কে নিজের ড্রাইভার দেওয়া, এবং প্রতি টেস্টের পর quit করে সরিয়ে ফেলা"
      - "প্রতিটি টেস্টে priority যোগ করা"
      - "ধাপগুলোর মাঝে Thread.sleep যোগ করা"
    explanation: thread গুলো একটি driver অবজেক্ট ভাগাভাগি করছে। driver আলাদা করলেই কেবল সমস্যাটি দূর হয়; priority ও sleep শুধু কত ঘন ঘন দেখা দেবে তা বদলায়।
exercise:
  prompt: >
    TestNG এর @DataProvider ফেরত দেয় Object[][] - প্রতিটি সারি মানে টেস্টের একবার চলা। `main` সম্পূর্ণ করুন যাতে এটি
    `fees()` এর প্রতিটি সারির জন্য `deliveryFee(total, member)` চালায়,
    `PASS deliveryFee(<total>, <member>) = <fee>` অথবা
    `FAIL deliveryFee(<total>, <member>): expected [<expected>] but found [<actual>]` প্রিন্ট করে, এবং শেষে TestNG এর
    সারাংশ লাইন দেয়। `deliveryFee` বদলাবেন না - data provider এর কাজই এর boundary বাগটি ধরিয়ে দেওয়া।
  hint: "for (Object[] row : fees()) { ... int actual = deliveryFee(total, member); if (actual == expected) { passes++; ... } else { failures++; ... } }"
---

## কেন এটা গুরুত্বপূর্ণ

TestNG ("Test Next Generation") একটি জাভা টেস্ট framework, যা শুধু unit টেস্টের চেয়ে বেশি কিছুর জন্য তৈরি: XML এ সংজ্ঞায়িত
suite, group, টেস্টের মধ্যে dependency, data provider এবং parallel execution - সবই বাক্স থেকে বের করেই পাওয়া যায়। এই কারণেই
ব্যাংক, টেলিকম ও আউটসোর্সিং কোম্পানির অনেক Selenium ও REST Assured automation framework JUnit নয়, TestNG এর উপর গড়া। কোনো
জাভা QA টিমে যোগ দিলে খুব সম্ভব প্রথমেই আপনি খুলবেন একটি `testng.xml` ফাইল আর `@Test(groups = "smoke")` মেথডে ভরা একটি
ক্লাস।

## সহজ ব্যাখ্যা

JUnit 5 আপনি আগেই জানেন (JUnit লেসনটি দেখুন)। TestNG এর মূল ধারণা একই - assertion সহ annotation দেওয়া মেথড - সাথে বড় suite
চালানোর জন্য বাড়তি নিয়ন্ত্রণ:

* **Configuration annotation**, বড় থেকে ছোট scope: `@BeforeSuite` (পুরো রানে একবার - Grid session pool চালু করা, config লোড
  করা), `@BeforeTest` (`testng.xml` এর প্রতিটি `<test>` ব্লকে একবার), `@BeforeClass` (ক্লাস প্রতি একবার), `@BeforeMethod`
  (প্রতিটি টেস্ট মেথডের আগে - নতুন ব্রাউজার খোলা)। প্রত্যেকটির একটি `@After...` জুটি আছে, যা উল্টো ক্রমে চলে।
* **`@Test` attribute**: `priority` (ছোট আগে চলে, ডিফল্ট 0), `groups = {"smoke", "regression"}`,
  `dependsOnMethods = "login"`, `dataProvider = "fees"`, `timeOut = 5000`, `expectedExceptions = ...`,
  `invocationCount`, `enabled = false`।
* **`@DataProvider`**: যে মেথড `Object[][]` (বা `Iterator<Object[]>`) ফেরত দেয়; প্রতিটি সারির জন্য টেস্টটি একবার চলে।
* **Assertion**: `org.testng.Assert` (hard - প্রথম failure এ থামে, আর্গুমেন্ট হলো **actual, expected**) এবং
  `org.testng.asserts.SoftAssert` (`assertAll()` পর্যন্ত failure জমিয়ে রাখে)।
* **`testng.xml`**: কোন class, package ও group চলবে তা বেছে দেয়, parameter ও parallelism ঠিক করে।
* **Listener**: `ITestListener` implement করা ক্লাস, যা ঘটনার সাড়া দেয় (`onTestFailure` -> screenshot নেওয়া)। TestNG
  `test-output/` এ HTML ও XML রিপোর্ট লেখে; টিমগুলো প্রায়ই Allure বা ExtentReports যোগ করে।

priority বা dependency না থাকলে TestNG মেথডগুলো চালায় তাদের **নামের বর্ণানুক্রমে** - ফাইলে যে ক্রমে লেখা আছে সে ক্রমে নয়।
ভালো টেস্ট এমনিতেই ক্রমের উপর নির্ভর করে না; `dependsOnMethods` সত্যিকারের workflow এর জন্য, আর সেখানেও সাধারণত API দিয়ে
setup করাই ভালো।

## বাস্তব জীবনের উপমা

TestNG suite যেন স্কুলের পরীক্ষার দিন। `@BeforeSuite` হলো সকালে ভবনের তালা খোলা, `@BeforeClass` একটি পরীক্ষার হল সাজানো,
`@BeforeMethod` প্রতিটি শিক্ষার্থীর হাতে নতুন উত্তরপত্র দেওয়া। group হলো রুটিন ("আজ শুধু বিজ্ঞানের পরীক্ষা"),
`dependsOnMethods` হলো "Part A তে পাস করলেই কেবল Part B দিতে পারবে", আর data provider হলো একই প্রশ্নপত্র, প্রতিটি সারির
শিক্ষার্থীদের জন্য ভিন্ন সংখ্যা দিয়ে ছাপানো।

## কোড উদাহরণ

একটি টেস্ট ক্লাস এবং সেটি চালানোর suite ফাইল (`testng` dependency লাগে, তাই `norun`):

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

Maven দিয়ে চালান (Surefire `<suiteXmlFiles>` এর মাধ্যমে ফাইলটি নেয়): `mvn test -Dsurefire.suiteXmlFiles=testng.xml`।

## ধাপে ধাপে বিশ্লেষণ

1. `@BeforeClass` ক্লাসের সব মেথডের জন্য একটি API client তৈরি করে; প্রতি টেস্টের আলাদা অবস্থা যেত `@BeforeMethod` এ।
2. `login` এর priority 1 আর `cartStartsEmpty` এর 2, এবং dependency উদ্দেশ্যটি স্পষ্ট করে: login ব্যর্থ হলে `cartStartsEmpty`
   ও `profileShowsSavedDetails` দুটি বাড়তি failure না হয়ে **skipped** দেখায়।
3. `fees()` একটি data provider; `deliveryFee` চারবার চলে, প্রতি সারির জন্য একবার, এবং রিপোর্টে প্রতিটি সারি আলাদা দেখা যায়
   (যেমন `deliveryFee(1000, false, 0)`)। `parallel = true` সারিগুলো কয়েকটি thread এ চলতে দেয়।
4. `Assert.assertEquals(actual, expected)` - ক্রমটি খেয়াল করুন, JUnit 5 এর উল্টো।
5. profile টেস্টটি `SoftAssert` ব্যবহার করে, তাই ভুল name ও ভুল city এক রানেই রিপোর্ট হয়; `assertAll()` ই আসলে টেস্টটিকে
   ব্যর্থ করে।
6. `testng.xml` এ `<groups>` ব্লক শুধু `smoke` মেথড চালায়, `thread-count="4"` সহ `parallel="classes"` একসাথে সর্বোচ্চ চারটি
   ক্লাস চালায়, আর কোনো UI টেস্ট ব্যর্থ হলে listener একটি screenshot নেয়।
7. নিচের exercise দেখায় data provider ভেতরে কী করে: সারিগুলোর উপর লুপ, মেথড কল, পাস ও ফেল গোনা, সারাংশ প্রিন্ট - আর একটি
   boundary সারি (`1000`) ধরে ফেলে এমন একটি `>` যা হওয়া উচিত ছিল `>=`।

### TestNG না JUnit 5?

| | TestNG 7 | JUnit 5 |
|---|---|---|
| Suite ও group | `testng.xml`, `groups` | `@Suite`, `@Tag` + build tool এর filter |
| টেস্টের dependency | `dependsOnMethods`, `dependsOnGroups` | সমর্থন করে না (ইচ্ছা করেই) |
| Data-driven | `@DataProvider` (`Object[][]`) | `@ParameterizedTest` + `@CsvSource`, `@MethodSource` |
| Parallel run | ভেতরেই আছে (`parallel=` methods / classes / tests / instances) | `junit-platform.properties` দিয়ে চালু করতে হয় |
| Soft assertion | `SoftAssert` | `assertAll(...)` |
| Assert এর ক্রম | actual, expected | expected, actual |

দুটোই পরিণত framework। XML configuration এ চালিত বড় UI ও API suite এ TestNG উজ্জ্বল; ডেভেলপারদের unit টেস্ট ও Spring Boot
প্রজেক্টে JUnit 5 ডিফল্ট। অনেক কোম্পানি দুটোই ব্যবহার করে।

## আরেকটি উদাহরণ

দুটি UI টেস্ট parallel এ চলছে। এই চালানোর যোগ্য প্রোগ্রামটি আসল জাভা thread ও একটি নকল ব্রাউজার দিয়ে একটি shared driver এর
সাথে `ThreadLocal` driver এর তুলনা করে।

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

এখানে নতুন যা আছে:

* কোড একটি static field পড়লেও `ThreadLocal` প্রতিটি thread কে নিজস্ব অবজেক্ট দেয়।
* `one static driver:` এর নিচে `rina` ও `karim` দুজনেই প্রিন্ট করে `FAIL (entries in my browser: 2)`।
* `ThreadLocal driver:` এর নিচে দুজনেই প্রিন্ট করে `PASS (entries in my browser: 1)`।
* barrier দুটি টেস্টকে একই সময়ে চলতে বাধ্য করে, তাই প্রতিবারই failure ঘটে। আসল suite এ এটি ঘটে মাঝে মাঝে, আর এ জন্যই
  খুঁজে পাওয়া কঠিন।
* `DRIVER.remove()` জরুরি কারণ TestNG thread পুনরায় ব্যবহার করে; WebDriver এর ক্ষেত্রে আগে `quit()` কল করবেন।

## সাধারণ ভুলগুলো

* **priority বা dependency ছাড়া মেথডের ক্রমের উপর ভরসা করা** - TestNG নাম অনুযায়ী সাজায়, ফাইলের অবস্থান অনুযায়ী নয়।
* **লম্বা `dependsOnMethods` চেইন** - একটি failure এ অর্ধেক suite skip হয়। API দিয়ে setup করা স্বাধীন টেস্টকে অগ্রাধিকার দিন।
* **`softly.assertAll()` ভুলে যাওয়া** - সব soft failure নীরবে উপেক্ষিত হয় এবং টেস্ট পাস করে।
* **কয়েকটি টেস্টে একটি `SoftAssert` field ব্যবহার** - failure পরের টেস্টে চুইয়ে যায়। প্রতি টেস্ট মেথডে একটি করে তৈরি করুন।
* **`parallel="methods"` সহ static field এ shared WebDriver** - টেস্টগুলো একে অন্যের ব্রাউজারে টাইপ করে।
  `ThreadLocal<WebDriver>` বা প্রতি টেস্টে একটি driver ব্যবহার করুন।
* **JUnit ও TestNG এর মধ্যে টেস্ট সরানোর সময় actual ও expected উল্টে ফেলা।**
* **`@AfterMethod` cleanup এ `alwaysRun = true` না দেওয়া** - কোনো configuration মেথড ব্যর্থ হলে cleanup skip হয় এবং ব্রাউজার
  খোলা থেকে যায়।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **annotation টি লিখুন।** একটি টেস্ট `smoke` ও `regression` group এ আছে এবং তার সারিগুলো নেয় `fees` data provider থেকে।
   *প্রত্যাশিত:* `@Test(groups = {"smoke", "regression"}, dataProvider = "fees")`।
2. **boundary ঠিক করুন।** exercise সমাধানের পর `total > 1000` বদলে `total >= 1000` করে আবার চালান। *প্রত্যাশিত:*
   `Total tests run: 5, Passes: 5, Failures: 0, Skips: 0`।
3. **তিনজন ব্যবহারকারী।** উপরের আরেকটি উদাহরণে তৃতীয় একজন ব্যবহারকারী যোগ করুন, pool ও barrier এর আকার 3 করে।
   *প্রত্যাশিত:* একটি static driver এ তিনজনই 3টি entry সহ ব্যর্থ; `ThreadLocal` এ তিনজনই 1টি entry সহ পাস।

আগে টেস্টগুলোকে স্বাধীন করুন, তারপর parallel execution চালু করুন।

## ছোট অ্যাসাইনমেন্ট

TestNG সহ একটি Maven প্রজেক্ট তৈরি করুন। একটি `ShopTest` ক্লাস লিখুন যাতে থাকবে একটি `login` টেস্ট, তার উপর নির্ভরশীল দুটি
টেস্ট, delivery fee র নিয়মের জন্য কমপক্ষে ছয়টি boundary সারির একটি data provider, এবং প্রোফাইল অবজেক্টের চারটি field যাচাই
করা একটি soft-assert টেস্ট। `smoke` ও `regression` দুটি test block সহ একটি `testng.xml` যোগ করুন, সেগুলো
`parallel="methods" thread-count="3"` দিয়ে চালান, প্রতিটি ব্যর্থ টেস্টের নাম প্রিন্ট করে এমন একটি `ITestListener` লিখুন, এবং
রিপোর্ট পড়তে `test-output/index.html` খুলুন।

## সারসংক্ষেপ

* TestNG এর configuration annotation suite থেকে method scope এ চলে এবং উল্টো ক্রমে গুটিয়ে আসে।
* `priority`, `groups` ও `dependsOnMethods` ঠিক করে কী কখন চলবে; dependency ব্যর্থ হলে skip হয়।
* `@DataProvider` সারির একটি টেবিলকে অনেকগুলো টেস্ট invocation এ রূপ দেয়।
* `testng.xml` group ও class বাছে এবং parallel execution চালু করে; listener ও রিপোর্ট ফলাফল দেখায়।
* hard assert প্রথম failure এ থামে, soft assert `assertAll()` পর্যন্ত জমায়; TestNG এর ক্রম actual, expected।
