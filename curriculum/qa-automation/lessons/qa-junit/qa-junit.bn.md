---
title: "JUnit 5: জাভায় Unit ও Integration টেস্ট"
objectives:
  - "@Test, assertion ও Arrange-Act-Assert কাঠামো ব্যবহার করে JUnit 5 টেস্ট লেখা।"
  - Lifecycle annotation (@BeforeEach, @AfterEach, @BeforeAll) এবং @DisplayName ব্যবহার করা।
  - "@CsvSource দিয়ে boundary-value টেবিলকে @ParameterizedTest এ রূপ দেওয়া।"
  - assertThrows দিয়ে exception টেস্ট করা এবং assertAll দিয়ে কয়েকটি যাচাই একত্র করা।
quiz:
  - question: কোন annotation ক্লাসের প্রতিটি টেস্টের আগে একটি মেথড চালায়?
    options: ["@BeforeAll", "@BeforeEach", "@Test", "@Setup"]
    explanation: "@BeforeEach প্রতিটি টেস্টের আগে চলে (নতুন অবস্থা); @BeforeAll ক্লাস প্রতি একবার চলে এবং ডিফল্টভাবে static হতে হয়।"
  - question: JUnit 5 এ assertEquals এর আর্গুমেন্টের ক্রম কী?
    options: ["assertEquals(actual, expected)", "assertEquals(expected, actual)", "যেকোনো ক্রম", "assertEquals(message, actual)"]
    explanation: প্রথমে expected, পরে actual - উল্টে দিলে বিভ্রান্তিকর failure message আসে ("expected 0 but was 700")।
  - question: এই সাধারণ জাভা প্রোগ্রামটি একটি টেস্টের অনুকরণ করে। এটি কী প্রিন্ট করে?
    explanation: তিনটি boundary case ই প্রত্যাশিত discount এর সাথে মেলে।
  - question: আলাদা আলাদা কয়েকটি assertEquals কলের তুলনায় assertAll(...) আপনাকে কী দেয়?
    options:
      - "দ্রুততর টেস্ট"
      - "গ্রুপের সব assertion যাচাই হয় এবং প্রথমটিতে না থেমে সব failure একসাথে রিপোর্ট হয়"
      - "এটি failure উপেক্ষা করে"
      - "এটি flaky assertion আবার চেষ্টা করে"
    explanation: একটি অবজেক্টের কয়েকটি field যাচাই করে এক রানেই সব গরমিল দেখতে assertAll কাজে লাগে।
  - question: JUnit কীভাবে টেস্ট অবজেক্ট তৈরি করে, এটি তার অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: instance field প্রতিটি নতুন অবজেক্টে 0 থেকে শুরু হয়, কিন্তু static field ক্লাসের সম্পত্তি, তাই টেস্ট থেকে টেস্টে বাড়তেই থাকে।
  - question: একটি @ParameterizedTest এ পাঁচটি সারি আছে এবং তৃতীয়টি ব্যর্থ হলো। কী ঘটে?
    options:
      - "চতুর্থ ও পঞ্চম সারি বাদ পড়ে"
      - "প্রতিটি সারি আলাদা টেস্ট, তাই বাকি চারটিও চলে এবং শুধু তৃতীয়টি failed হিসেবে রিপোর্ট হয়"
      - "পুরো মেথডটি একটি টেস্ট এবং তৃতীয় সারিতে থেমে যায়"
      - "JUnit তৃতীয় সারিটি পাস না করা পর্যন্ত আবার চালায়"
    explanation: প্রতিটি সারি নিজের আলাদা invocation ও নতুন fixture পায়; একটি টেস্টের ভেতরে লুপ লেখার চেয়ে এটাই এর সুবিধা।
exercise:
  prompt: >
    "rounding" এর JUnit ধাঁচের যাচাইটি ব্যর্থ হচ্ছে: VAT (15%) কে নিকটতম পয়সায় half-up round করতে হবে, কিন্তু
    `vatPoisha` integer division ব্যবহার করে, যা ভগ্নাংশ কেটে ফেলে। 19 পয়সার 15% হলো 2.85, তাই প্রত্যাশিত VAT 3।
    `vatPoisha` ঠিক করুন (পূর্ণসংখ্যাই ব্যবহার করুন - টাকার হিসাবে double নয়) যাতে তিনটি যাচাই-ই পাস করে।
  hint: "ভাগ করার আগে ভাজকের অর্ধেক যোগ করলে half-up round হয়: (amountPoisha * 15 + 50) / 100।"
---

## কেন এটা গুরুত্বপূর্ণ

Enterprise backend এর সবচেয়ে প্রচলিত ভাষাগুলোর একটি হলো জাভা, আর **JUnit** তার standard টেস্টিং framework। ডেভেলপাররা
নিজেদের কোডের জন্য JUnit টেস্ট লেখেন; QA automation engineer রা Selenium, REST Assured ও API suite চালানোর runner হিসেবে
JUnit (বা TestNG) ব্যবহার করেন। JUnit 5 ভালোভাবে জানলে - assertion, lifecycle, parameterised টেস্ট - আপনি টিমের বিদ্যমান
টেস্ট পড়তে পারবেন, তাদের বাদ পড়া boundary case যোগ করতে পারবেন এবং মজবুত ভিত্তির উপর automation framework গড়তে পারবেন।

## সহজ ব্যাখ্যা

JUnit 5 এর টেস্ট হলো একটি টেস্ট ক্লাসের ভেতরে `@Test` annotation দেওয়া একটি মেথড (সাধারণত `src/test/java` তে থাকে, Maven এ
`mvn test` বা Gradle এ `gradle test` দিয়ে চলে)। ভেতরে **Arrange - Act - Assert** মেনে চলুন:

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

প্রধান হাতিয়ারগুলো:

* **Assertion**: `assertEquals(expected, actual)`, `assertTrue`, `assertFalse`, `assertNull`, `assertNotNull`,
  `assertThrows(Exception.class, () -> ...)`, একসাথে কয়েকটি failure রিপোর্ট করতে `assertAll(...)`, `assertTimeout(...)`।
* **Lifecycle**: `@BeforeAll`/`@AfterAll` ক্লাস প্রতি একবার (static), `@BeforeEach`/`@AfterEach` প্রতিটি টেস্টের আগে-পরে।
* **সাজানো**: `@DisplayName`, গ্রুপ করার জন্য `@Nested` ক্লাস, বাছাই করা অংশ চালাতে `@Tag("smoke")`, `@Disabled("reason")`
  (কম ব্যবহার করুন এবং সবসময় কারণ লিখুন)।
* **Parameterised টেস্ট** (`junit-jupiter-params`): একটি টেস্ট মেথড, অনেক ডেটার সারি - EP ও BVA টেবিলের জন্য আদর্শ।

```java norun
@ParameterizedTest(name = "score {0} -> {1}% discount")
@CsvSource({ "59, 0", "60, 10", "79, 10", "80, 25", "100, 25" })
void discountByScore(int score, int expected) {
    assertEquals(expected, Pricing.discountPercent(score));
}
```

## বাস্তব জীবনের উপমা

JUnit টেস্ট ক্লাস অনেকটা ল্যাবরেটরির protocol এর মতো। `@BeforeEach` হলো প্রতিটি নমুনার আগে যন্ত্রপাতি পরিষ্কার ও calibrate
করা; প্রতিটি `@Test` হলো লিখে রাখা প্রত্যাশিত ফলাফল সহ একটি পরীক্ষা; `@AfterEach` হলো পরে সব পরিষ্কার করা, যাতে পরের পরীক্ষা
দূষিত না হয়। parameterised টেস্ট হলো প্রতিটি নমুনার জন্য নতুন protocol না লিখে label লাগানো নমুনার পুরো র‍্যাকের উপর একই
পরীক্ষা চালানো।

## ছবিতে ব্যাখ্যা

ডিফল্টভাবে JUnit 5 **প্রতিটি টেস্ট মেথডের জন্য টেস্ট ক্লাসের একটি নতুন instance** তৈরি করে ("per-method" test instance
lifecycle)। তাই `@BeforeEach` এ সেট করা instance field সবসময় নতুন থাকে, আর `@BeforeAll` কে `static` হতে হয় - এটি চলে কোনো
instance তৈরি হওয়ার আগেই।

```text
 mvn test -> Surefire -> JUnit Platform -> Jupiter engine খুঁজে পায় AccountTest
   @BeforeAll  (static, একবার)         যেমন embedded server চালু করা, বড় fixture ফাইল লোড করা
   |
   +-- new AccountTest()  -> @BeforeEach -> @Test withdrawReducesBalance   -> @AfterEach
   +-- new AccountTest()  -> @BeforeEach -> @Test cannotOverdraw           -> @AfterEach
   +-- new AccountTest()  -> @BeforeEach -> [1] withdraw 1 leaves 999      -> @AfterEach
   +-- new AccountTest()  -> @BeforeEach -> [2] withdraw 999 leaves 1      -> @AfterEach
   |
   @AfterAll   (static, একবার)         server বন্ধ করা, অস্থায়ী ডেটা মুছে ফেলা
 report: Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
```

খেয়াল করুন, parameterised টেস্টের প্রতিটি সারি নিজস্ব নতুন fixture সহ একটি আলাদা টেস্ট। **failure** মানে কোনো assertion
মেলেনি; **error** মানে টেস্ট অপ্রত্যাশিত exception ছুড়েছে - দুটোই build লাল করে, কিন্তু দুই ভিন্ন ধরনের সমস্যার দিকে ইঙ্গিত
করে।

## কোড উদাহরণ

একটি পূর্ণাঙ্গ টেস্ট ক্লাস (classpath এ JUnit 5 লাগে, তাই `norun`), তারপর একটি চালানোর যোগ্য সাধারণ জাভা প্রোগ্রাম যা
framework এর ভেতরের কাজটি দেখায়।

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

## ধাপে ধাপে বিশ্লেষণ

1. `@BeforeEach` প্রতিটি টেস্টের আগে একটি নতুন `Account` তৈরি করে, তাই এক টেস্টে টাকা তুললে অন্য টেস্টের শুরুর balance
   বদলায় না।
2. `@CsvSource` সহ `@ParameterizedTest` তিনটি boundary case চালায়; `name` pattern রিপোর্টে প্রতিটি সারিকে পড়ার যোগ্য করে।
3. `assertThrows` exception টি ফেরত দেয়, তাই আপনি তার message ও যাচাই করতে পারেন।
4. `assertAll` message এবং অপরিবর্তিত balance একসাথে যাচাই করে, আর দুটোই ভুল হলে দুটো failure ই রিপোর্ট করে।
5. চালানোর যোগ্য প্রোগ্রামটিতে `outcome` প্রতিটি case এর জন্য নতুন account বানায় (fixture), কাজটি চালায়, আর exception হলে
   সেটিকে তার নামে রূপান্তর করে - `assertThrows` মূলত এটাই করে।
6. `check` JUnit এর "expected X but was Y" message সহ `assertEquals` এর অনুকরণ করে; শেষ লাইনটি সেই সারাংশ যা build tool
   প্রিন্ট করে। এটি চালান, তারপর `withdraw` কে ভেঙে দিন (যেমন `amount >= balance`) এবং একটি boundary টেস্ট ব্যর্থ হতে দেখুন।

## আরেকটি উদাহরণ

JUnit কেন প্রতিটি মেথডের জন্য নতুন টেস্ট অবজেক্ট বানায়? এই চালানোর যোগ্য প্রোগ্রামটি একই তিনটি cart টেস্ট দুবার চালায়:
একবার প্রতি টেস্টে নতুন অবজেক্ট নিয়ে, আরেকবার একটিমাত্র shared অবজেক্ট নিয়ে।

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

এখানে নতুন যা আছে:

* প্রতি টেস্টে নতুন অবজেক্ট থাকলে তিনটি লাইনই `PASS` বলে।
* একটি shared অবজেক্টে `addsOneItem` পাস করে, কিন্তু তারপর পাবেন
  `FAIL addsTwoItems - expected: <2> but was: <3>` এবং `FAIL startsEmpty - expected: <0> but was: <3>`।
* টেস্টগুলো বদলায়নি; বদলেছে শুধু আগের থেকে থেকে যাওয়া ডেটা। ক্রমের উপর নির্ভরশীল failure এভাবেই জন্মায়।
* JUnit এ `@TestInstance(TestInstance.Lifecycle.PER_CLASS)` দিয়ে একটি অবজেক্ট ভাগাভাগি করা যায়। তা করলে `@BeforeEach` এ
  অবস্থা reset করুন।

## আরও গভীরে

**যে ডেটা CSV লাইনে আঁটে না।** সংখ্যা ও ছোট স্ট্রিংয়ের জন্য `@CsvSource` আদর্শ। সারিতে যখন অবজেক্ট লাগে (order line এর
তালিকা, তারিখ), তখন একটি `static Stream<Arguments>` factory মেথডকে নির্দেশ করে `@MethodSource("orders")` ব্যবহার করুন।
প্রতি সারিতে একটিমাত্র আর্গুমেন্ট থাকলে `@ValueSource(ints = {0, -1, 101})` সবচেয়ে সংক্ষিপ্ত রূপ - "এগুলোর সবই অবৈধ" ধরনের
টেস্টে খুব সুবিধাজনক। `@CsvSource` এর একটি অদ্ভুত আচরণ মনে রাখুন: quote ছাড়া ফাঁকা মান হয় `null`, আর `''` (দুটি single
quote) হলো ফাঁকা স্ট্রিং।

**`@Nested` দিয়ে গ্রুপ করা।** `@Nested` দেওয়া non-static inner class নিজের `@BeforeEach` পায়, যা বাইরেরটির *পরে* চলে। এতে
আপনি একটি গল্প সাজাতে পারেন: বাইরের ক্লাস একটি account তৈরি করে, "account টি frozen হলে" নামের nested class সেটিকে freeze
করে, আর তার টেস্টগুলো যাচাই করে যে টাকা তোলা প্রত্যাখ্যাত হয়। রিপোর্টে এই স্তরবিন্যাস দেখা যায়, তাই এটি specification এর
মতো পড়া যায়।

**ইচ্ছা করে বাদ দেওয়া।** `Assumptions.assumeTrue(System.getenv("CI") != null)` পূর্বশর্ত পূরণ না হলে টেস্টটি বাতিল করে
(রিপোর্টে *skipped*, failed নয়) - যে টেস্টের জন্য আসল ব্রাউজার বা ডেটাবেস লাগে যা শুধু CI agent এ আছে, তার জন্য কাজের।

**Unit বনাম integration।** unit টেস্ট কোনো network, disk বা ডেটাবেস ছাড়া একটি ক্লাস যাচাই করে এবং মিলিসেকেন্ডে শেষ হয়।
integration টেস্ট যাচাই করে আসল অংশগুলো একসাথে কাজ করে কি না - container এ চলা আসল PostgreSQL এর বিরুদ্ধে আপনার
repository, stub server এর বিরুদ্ধে আপনার REST client। দুটোই JUnit 5 এ লেখা যায়; এগুলোতে tag দিন
(`@Tag("integration")`), যাতে দ্রুত unit suite প্রতি save এ চলে আর ধীর suite টি চলে pipeline এ।

## সাধারণ ভুলগুলো

* **`assertEquals` এ expected ও actual উল্টে দেওয়া** - failure message বিভ্রান্তিকর হয়ে যায়।
* **টেস্টগুলোর মধ্যে static field এ shared mutable state** - তখন টেস্টের ক্রম বদলালে ফলাফলও বদলায়।
* **এক টেস্টে কয়েকটি আচরণ যাচাই করা** - ব্যর্থ হলে বোঝা যায় না কোনটি ভেঙেছে।
* **assertThrows এর বদলে try/catch** - কোনো exception না এলে টেস্ট চুপচাপ পাস করে যায়।
* **double এর হুবহু তুলনা** - `assertEquals(expected, actual, 0.001)` ব্যবহার করুন, আর টাকার ক্ষেত্রে পূর্ণসংখ্যার ক্ষুদ্র
  একক।
* **কারণ বা ticket ছাড়া `@Disabled`** - বন্ধ করা টেস্ট চিরকালের জন্য ভুলে যাওয়া হয়।
* **JUnit 5 প্রজেক্টে JUnit 4 এর `org.junit.Test` import করা।** classpath এ Vintage engine না থাকলে মেথডটি খুঁজেই পাওয়া যায়
  না - build সবুজ, অথচ টেস্টটি কখনো চলেনি। `org.junit.jupiter.api.Test` ব্যবহার করুন।
* **ক্লাসের নাম `AccountChecks` রাখা** - Maven Surefire ডিফল্টভাবে শুধু `*Test`, `*Tests`, `Test*` ও `*TestCase` এর মতো
  pattern এর সাথে মেলা ক্লাস নেয়, তাই পুরো ক্লাসটি নীরবে বাদ পড়ে।
* **`assertThrows` যে subclass ও মেনে নেয় তা ভুলে যাওয়া** - `assertThrows(RuntimeException.class, ...)` একটি
  `IllegalStateException` এর জন্যও পাস করে। সবচেয়ে নির্দিষ্ট type টি assert করুন, অথবা `assertThrowsExactly` (JUnit 5.8+)
  ব্যবহার করুন।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **Boundary সারি।** 18 থেকে 60 বয়স বৈধ। `@CsvSource` এর জন্য চারটি boundary সারি লিখুন। *প্রত্যাশিত:* `17, false`,
   `18, true`, `60, true`, `61, false`।
2. **shared cart পরিষ্কার করুন।** উপরের আরেকটি উদাহরণে প্রতিটি টেস্ট চালানোর আগে `shared.cart.clear();` কল করুন।
   *প্রত্যাশিত:* দুই রানেই তিনটি টেস্ট `PASS` প্রিন্ট করে।
3. **আরও একটি case।** কোড উদাহরণের চালানোর যোগ্য প্রোগ্রামে এমন একটি `check` যোগ করুন যা `-5` তোলে, নাম দিন
   `negative amount`। *প্রত্যাশিত:* `PASS negative amount` এবং সারাংশ `5 passed, 0 failed`।

নতুন টেস্টে ভরসা করার আগে একবার ইচ্ছা করে সেটিকে ব্যর্থ করান।

## ছোট অ্যাসাইনমেন্ট

JUnit 5 (`junit-jupiter` dependency) সহ একটি Maven প্রজেক্ট তৈরি করুন, কোর্স-ফি র নিয়মের জন্য একটি
`Pricing.discountPercent(int score)` মেথড লিখুন, এবং সেটি টেস্ট করুন এমন একটি `@ParameterizedTest` দিয়ে যা প্রতিটি boundary
ঢাকে, অবৈধ score এর জন্য একটি `assertThrows` টেস্ট এবং 25% band এর জন্য একটি `@Nested` class। `mvn test` চালান, Surefire
রিপোর্ট পড়ুন, তারপর একটি off-by-one বাগ ঢুকিয়ে নিশ্চিত করুন যে ঠিক একটি parameter সারি ব্যর্থ হয়।

## সারসংক্ষেপ

* JUnit 5 টেস্ট হলো Arrange - Act - Assert কাঠামোয় সাজানো `@Test` মেথড।
* Lifecycle annotation প্রতিটি টেস্টকে নতুন, আলাদা অবস্থা দেয়।
* `@ParameterizedTest` + `@CsvSource` boundary টেবিলকে সংক্ষিপ্ত টেস্টে রূপ দেয়।
* `assertThrows` ও `assertAll` exception এবং একাধিক field এর যাচাইকে নিখুঁত করে।
* প্রথমে expected, পরে actual - আর প্রতি টেস্টে একটি আচরণ।
