---
title: JUnit দিয়ে Unit Testing
objectives:
  - unit test কী এবং অটোমেটেড টেস্ট কেন নিজের খরচ নিজেই তুলে আনে তা ব্যাখ্যা করা।
  - Maven বা Gradle প্রজেক্টে JUnit 5 যোগ করা এবং টেস্ট রান করা।
  - "@Test, assertion, assertThrows এবং Arrange-Act-Assert প্যাটার্ন দিয়ে টেস্ট লেখা।"
  - "@BeforeEach, @DisplayName ও @ParameterizedTest ব্যবহার করে টেস্ট পড়ার উপযোগী রাখা।"
quiz:
  - question: JUnit 5 এর assertEquals এ আর্গুমেন্টের ক্রম কী?
    options: ["assertEquals(actual, expected)", "assertEquals(expected, actual)", "যেকোনো ক্রম, কিছু যায় আসে না", "assertEquals(message, expected, actual)"]
    explanation: আগে expected, পরে actual। উল্টে দিলেও টেস্ট ঠিকই fail করে, কিন্তু বিভ্রান্তিকর মেসেজ দেখায়।
  - question: কোন annotation ক্লাসের প্রতিটি টেস্টের আগে একটি মেথড চালায়?
    options: ["@BeforeAll", "@BeforeEach", "@Before", "@Setup"]
    explanation: "@BeforeEach প্রতিটি টেস্টের আগে চলে (নতুন state)। @BeforeAll প্রতি ক্লাসে একবার চলে। @Before হলো JUnit 4 এর।"
  - question: JUnit 5 এ withdraw(-5) যে IllegalArgumentException ছোড়ে তা কীভাবে টেস্ট করবেন?
    options:
      - "@Test(expected = IllegalArgumentException.class)"
      - "assertThrows(IllegalArgumentException.class, () -> account.withdraw(-5));"
      - "try { account.withdraw(-5); } catch (Exception e) {}"
      - "assertEquals(IllegalArgumentException.class, account.withdraw(-5));"
    explanation: assertThrows lambda টি চালায় এবং সেটি ওই ধরনের exception না ছুড়লে fail করে। এটি exception টি রিটার্নও করে, ফলে তার মেসেজ যাচাই করা যায়। expected= attribute ছিল JUnit 4 এর।
  - question: "এই লেসনের ছোট helper টি দিয়ে এটি কী প্রিন্ট করে?"
    explanation: 5 / 2 হলো integer division (2, একটি Integer), যা Double 2.5 এর সমান নয়।
  - question: ভালো unit test এর সবচেয়ে সঠিক বর্ণনা কোনটি?
    options:
      - "এটি ব্রাউজারের মাধ্যমে পুরো অ্যাপ্লিকেশন টেস্ট করে"
      - "এটি দ্রুত, বিচ্ছিন্ন (isolated), বারবার একই ফল দেয় এবং একটি আচরণ যাচাই করে"
      - "এটি মান প্রিন্ট করে যাতে একজন মানুষ মিলিয়ে দেখতে পারে"
      - "টেস্টগুলো কোন ক্রমে চলছে তার উপর এটি নির্ভর করে"
    explanation: "Unit test হওয়া উচিত FIRST - Fast, Isolated, Repeatable, Self-validating এবং Timely।"
  - question: "প্রতিটি টেস্টের শুরু হওয়া উচিত নতুন একটি অবজেক্ট থেকে। @BeforeEach না থাকলে কী গোলমাল হয় তা এখানে অনুকরণ করা হয়েছে - এটি কী প্রিন্ট করে?"
    explanation: দুটি টেস্টই একটি static লিস্ট ভাগাভাগি করছে, তাই দ্বিতীয় টেস্ট 2টির বদলে 3টি আইটেম পায়। টেস্টের বিষয় যে কোড সেটি ঠিক আছে; টেস্ট দুটি একটি আরেকটির উপর নির্ভর করছে। @BeforeEach এ নতুন লিস্ট বানালে এটি ঠিক হয়ে যায়।
  - question: শিপিং-এর নিয়ম হলো 1000 টাকা বা তার বেশি অর্ডারে ডেলিভারি ফ্রি, কম হলে 60 দিতে হয়। কোন ইনপুটগুলো নিয়মের বাগ ধরার সম্ভাবনা সবচেয়ে বেশি?
    options:
      - "100, 200 এবং 300"
      - "999, 1000 এবং 1001"
      - "শুধু 5000"
      - "একই মান 1500, তিনবার চালানো"
    explanation: ">= এর জায়গায় > লেখার মতো ভুল শুধু সীমানাতেই (boundary) ধরা পড়ে, তাই সীমার ঠিক নিচে, ঠিক উপরে এবং ঠিক সীমার মানে টেস্ট করুন।"
exercise:
  prompt: >
    সাধারণ জাভায় একটি ছোট test runner বানান (sandbox-এ JUnit নেই)। `assertEquals(String name,
    Object expected, Object actual)` এমনভাবে লিখুন যেন এটি `PASS <name>` অথবা
    `FAIL <name>: expected <e> but was <a>` প্রিন্ট করে এবং failure গোনে। `main` এর নিচের টেস্টগুলো আগেই লেখা আছে।
    তৃতীয় টেস্টটি ইচ্ছা করেই ভুল (এটি 66 আশা করে), তাই প্রত্যাশিত আউটপুট হলো দুটি PASS লাইন, একটি FAIL লাইন এবং
    তারপর `1 failed`।
  hint: Objects.equals(expected, actual) null সামলায়। else ব্রাঞ্চে failures বাড়ান।
---

## কেন এটা গুরুত্বপূর্ণ

প্রতিবার কোড বদলানোর সময় আগে কাজ করত এমন কিছু ভেঙে ফেলার ঝুঁকি থাকে। প্রতিটি পরিবর্তনের পর সবকিছু হাতে যাচাই করা
ধীর, আর ক্লান্ত থাকলে আপনি সেটা বাদই দেবেন। **Unit test** হলো ছোট ছোট প্রোগ্রাম যা মিলিসেকেন্ডের মধ্যে আপনার কোড
স্বয়ংক্রিয়ভাবে যাচাই করে। এগুলো থাকলে আপনি আত্মবিশ্বাস নিয়ে refactor করতে পারেন, একটি ক্লাসের কেমন আচরণ করার কথা
তা এগুলোই documentation হয়ে থাকে, এবং গ্রাহকের আগেই CI pipeline-এ regression ধরা পড়ে। কোম্পানিগুলো প্রতিটি pull
request-এ টেস্ট আশা করে, আর "এটা কীভাবে টেস্ট করবেন?" ইন্টারভিউয়ের একটি সাধারণ follow-up প্রশ্ন।

## সহজ ব্যাখ্যা

একটি **unit test** আচরণের একটি ছোট অংশকে (একটি মেথড বা ক্লাস) আলাদা করে যাচাই করে। **JUnit 5** (JUnit Jupiter নামেও
পরিচিত) হলো জাভার স্ট্যান্ডার্ড টেস্টিং framework। Spring Boot 3.5 এ `spring-boot-starter-test` এর মাধ্যমে JUnit 5
আগে থেকেই থাকে; বর্তমান রিলিজগুলো 5.11-5.13 এর মধ্যে।

**Maven** (`pom.xml`) দিয়ে যোগ করুন:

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

অথবা **Gradle** (`build.gradle`) দিয়ে:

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

টেস্ট থাকে `src/test/java` এ, যে ক্লাস টেস্ট করা হচ্ছে তার একই package-এ, এবং রান হয় `mvn test` বা `gradle test`
দিয়ে (অথবা IDE-এর সবুজ অ্যারো দিয়ে)।

মূল উপাদানগুলো:

* `@Test` একটি মেথডকে টেস্ট মেথড হিসেবে চিহ্নিত করে (JUnit 5 এ `public` লাগে না)।
* `org.junit.jupiter.api.Assertions` থেকে **assertion**: `assertEquals(expected, actual)`, `assertTrue`,
  `assertNull`, `assertThrows`, `assertAll`।
* `@BeforeEach` / `@AfterEach` প্রতিটি টেস্টের আগে-পরে চলে; `@BeforeAll` / `@AfterAll` প্রতি ক্লাসে একবার (static)।
* `@DisplayName("...")` পড়ার উপযোগী নাম দেয়; `@ParameterizedTest` একই টেস্ট অনেক ইনপুট দিয়ে চালায়।

প্রতিটি টেস্টকে **Arrange - Act - Assert** আকারে সাজান: ডেটা প্রস্তুত করুন, মেথডটি একবার কল করুন, ফলাফল যাচাই করুন।

## বাস্তব জীবনের উপমা

Unit test হলো বিস্কুট কারখানার quality-control checklist-এর মতো। প্রতিটি ব্যাচের পর একটি মেশিন স্বয়ংক্রিয়ভাবে একটি
নমুনার ওজন, আকার আর রং পরীক্ষা করে। কেউ হাতে প্রতিটি বিস্কুট চেখে দেখে না, তবু খারাপ ব্যাচ কয়েক সেকেন্ডেই ধরা পড়ে -
আর রেসিপি বদলালে ওই একই checklist সাথে সাথে জানিয়ে দেয় নতুন বিস্কুট আগের মান রাখছে কি না।

## ছবিতে ব্যাখ্যা

```text
 src/main/java/com/shop/PriceCalculator.java     src/test/java/com/shop/PriceCalculatorTest.java
 +---------------------------------+              +--------------------------------------------+
 | int discount(price, percent)    | <--- কল -----| @Test void tenPercentOff() {               |
 +---------------------------------+              |   // Arrange  var calc = new PriceCalc();   |
                                                  |   // Act      int r = calc.discount(200,10);|
 mvn test  ->  Surefire JUnit চালায় -> রিপোর্ট   |   // Assert   assertEquals(180, r);         |
 Tests run: 4, Failures: 0, Errors: 0             | }                                           |
                                                  +--------------------------------------------+
```

## কোড উদাহরণ

একটি আসল JUnit 5 টেস্ট ক্লাস (উপরের dependency লাগে, তাই এই sandbox-এ রান হয় না):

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

(`@ParameterizedTest` এর জন্য `junit-jupiter-params` module লাগে, যা `junit-jupiter` aggregate artifact-এ আগে থেকেই
আছে।) একই ধারণা সাধারণ, রান-করা-যায় এমন জাভায় - হাতে বানানো একটি `assertEquals` - দেখায় framework আপনার হয়ে কী
করে দেয়:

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

## ধাপে ধাপে বিশ্লেষণ

1. টেস্ট ক্লাসের নাম production ক্লাসের নামের সাথে `Test` যোগ করে রাখা হয় এবং একই package-এ থাকে, তাই এটি
   package-private মেথডও ব্যবহার করতে পারে।
2. `@BeforeEach setUp()` প্রতিটি টেস্টের আগে নতুন একটি calculator বানায়। টেস্টগুলো একটি আরেকটির উপর, বা কোন ক্রমে
   চলছে তার উপর, নির্ভর করা চলবে না।
3. `tenPercentOff` Arrange-Act-Assert অনুসরণ করে। `assertEquals(180, result)` expected মান আগে রাখে, যাতে failure
   মেসেজ পড়া যায় "expected: <180> but was: <...>" আকারে।
4. `assertThrows` lambda টি চালায়, কিছুই না ছুড়লে (বা ভুল ধরনের কিছু ছুড়লে) fail করে, এবং exception টি রিটার্ন করে
   যাতে তার মেসেজও assert করা যায়।
5. `@CsvSource` সহ `@ParameterizedTest` একই মেথড তিনবার চালায়; প্রতিটি সারি মেথডের আর্গুমেন্ট হয়ে যায়। একটি টেবিল
   তিনটি copy-paste করা টেস্টের জায়গা নেয়, আর edge case গুলো (0%, 100%, বিজোড় দাম) এক নজরেই দেখা যায়।
6. রান-করা-যায় এমন সংস্করণটি মূল কৌশলটি দেখায়: `Objects.equals` দিয়ে তুলনা, ফলাফল গোনা, আর প্রত্যাশিত exception
   catch করা। integer arithmetic-এ `99 * 50 / 100` হলো `49`, তাই `99 - 49 = 50`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আলাদা আলাদা কয়েকটি assertion দিয়ে একটি মেথড যাচাই করা হয়েছিল। এবার **boundary** (সীমানা) আছে এমন একটি
নিয়ম টেস্ট করা যাক: 1000 টাকা বা তার বেশি অর্ডারে ডেলিভারি ফ্রি, কম হলে 60 দিতে হয়, আর ঋণাত্মক অঙ্ক বাতিল। সারির
একটি টেবিল স্বাভাবিক ও edge case সামলায়, আর একটি বাড়তি যাচাই error টিকে তার মেসেজসহ পরীক্ষা করে।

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

এখানে নতুন যা আছে:

* সারিগুলো হলো **ডেটা**, যাচাই করার কোড থেকে আলাদা। JUnit-এ `@CsvSource` সহ `@ParameterizedTest` আপনার হয়ে ঠিক এটাই
  করে; নতুন case যোগ করা মানে একটি সারি যোগ করা।
* সারিগুলো সীমানার আশপাশে: `999`, `1000`, `1001`। কেউ যদি `>=` বদলে `>` করে ফেলে, শুধু `1000` এর সারিটি fail করবে,
  আর বাগটা ঠিক কোথায় তা জানিয়ে দেবে।
* `try`/`catch` অংশটি দেখায় `assertThrows` কী করে। `shippingFee(-1)` এর পরের লাইনে পৌঁছানো যায় শুধু তখনই, যখন কিছুই
  ছোড়া হয়নি - আর সেটাই একটা failure।
* আউটপুট হলো `PASS 0 -> 60`, `PASS 999 -> 60`, `PASS 1000 -> 0`, `PASS 1001 -> 0`, `PASS -1 -> negative total`
  এবং শেষে `0 failed`।

## সাধারণ ভুলগুলো

* **expected আর actual উল্টে ফেলা।** টেস্ট যখন fail করার তখনও করে, কিন্তু মেসেজটা আপনাকে ভুল তথ্য দেয়।
* **এক টেস্টে অনেক আচরণ যাচাই করা।** `testEverything` fail করলে আপনি জানেন না কী ভাঙল। প্রতি টেস্টে একটি আচরণ, আর
  একটি অর্থবহ নাম।
* static field বা চলার ক্রমের মাধ্যমে **টেস্টগুলো একে অন্যের উপর নির্ভর করা**। নতুন state-এর জন্য `@BeforeEach` ব্যবহার
  করুন।
* **কোনো assertion না থাকা।** যে টেস্ট শুধু কোড কল করে আর আউটপুট প্রিন্ট করে, সেটি সবসময় pass করে। প্রতিটি টেস্টে
  assert থাকতেই হবে।
* **শুধু happy path টেস্ট করা।** খালি ইনপুট, শূন্য, ঋণাত্মক সংখ্যা, null, সীমানা (0 ও 100 percent) যোগ করুন।
* **JUnit 4 আর 5 মেশানো।** `org.junit.Test` ও `@Before` হলো JUnit 4; `org.junit.jupiter.api.Test` ও `@BeforeEach`
  হলো JUnit 5। ভুল import সহ টেস্ট চুপচাপ না-ও চলতে পারে।
* **private মেথড সরাসরি টেস্ট করা।** public আচরণের মাধ্যমে টেস্ট করুন; কোনো private মেথডের আলাদা টেস্ট দরকার মনে হলে
  হয়তো সেটির আলাদা একটি ক্লাস প্রাপ্য।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। উপরের রান-করা-যায় এমন উদাহরণগুলোর মতো Playground-এ সাধারণ জাভা ব্যবহার করুন।

1. **প্রথম যাচাই।** `static int square(int n)` লিখুন এবং `square(4)` কে `16` এর সাথে তুলনা করে `PASS square` বা
   `FAIL square` প্রিন্ট করুন। *প্রত্যাশিত:* `PASS square`।
2. **ইচ্ছা করে ভাঙুন।** শিপিং উদাহরণে `>=` বদলে `>` করে আবার রান করুন। *প্রত্যাশিত:* `FAIL 1000 -> 60` লাইনটি এবং
   শেষে `1 failed`।
3. **error case সহ টেবিল।** `static boolean isAdult(int age)` (18 বা তার বেশি) লিখুন, যা ঋণাত্মক বয়সের জন্য
   `IllegalArgumentException` ছোড়ে। `17`, `18`, `19` ও `-1` যাচাই করুন এবং failure-এর সংখ্যা প্রিন্ট করুন।
   *প্রত্যাশিত:* চারটি `PASS` লাইন এবং তারপর `0 failed`।

একটি টেস্টকে অন্তত একবার fail করতে দেখার অভ্যাস করুন: যে টেস্ট কখনো fail করেনি, সেটি হয়তো কিছুই যাচাই করছে না।

## ছোট অ্যাসাইনমেন্ট

একটি Maven প্রজেক্ট বানান (অথবা Spring Initializr ব্যবহার করুন), `boolean isStrong(String pw)` সহ `PasswordPolicy`
ক্লাস যোগ করুন (কমপক্ষে 8টি অক্ষর, একটি অঙ্ক, একটি বড় হাতের অক্ষর)। JUnit 5 টেস্ট লিখুন যা কভার করে: একটি শক্তিশালী
password, প্রতিটি নিয়ম আলাদাভাবে ভাঙা, `null` (ঠিক করুন: `false` নাকি exception, এবং আপনার সিদ্ধান্তটি `assertThrows`
বা অন্য assertion দিয়ে টেস্ট করুন), এবং অন্তত ছয়টি `@CsvSource` সারি সহ একটি `@ParameterizedTest`। `mvn test` চালান,
ইচ্ছা করে কোড ভাঙুন, তারপর Surefire-এর failure report পড়ুন।

## সারসংক্ষেপ

* Unit test হলো দ্রুত, বিচ্ছিন্ন, স্বয়ংক্রিয় যাচাই, প্রতিটি একটি করে আচরণের।
* `org.junit.jupiter:junit-jupiter` যোগ করুন `test` scope-এ (Maven), অথবা `testImplementation` + `useJUnitPlatform()`
  (Gradle); রান করুন `mvn test` / `gradle test` দিয়ে।
* `@Test`, `assertEquals(expected, actual)`, `assertThrows`, `@BeforeEach` ও `@ParameterizedTest` ব্যবহার করুন।
* Arrange-Act-Assert অনুসরণ করুন, আর শুধু happy path নয়, edge case-ও টেস্ট করুন।
* এরপর: **Mockito**, এমন ক্লাস টেস্ট করার জন্য যার সহযোগীদের (ডেটাবেস, API) আপনি সত্যি সত্যি কল করতে চান না।
