---
title: "টেস্টারদের জন্য জাভা: Collection, Record, Exception এবং Page Object"
objectives:
  - record দিয়ে test data মডেল করা এবং Set ও Map অপারেশন দিয়ে expected ও actual collection তুলনা করা।
  - যেসব String ও parsing এর ফাঁদ জাভা টেস্টকে flaky বা ভুল করে তা এড়ানো।
  - exception গিলে না ফেলে ভেবেচিন্তে throw, catch ও assert করা।
  - টেস্ট মেথডগুলো ছোট ও পাঠযোগ্য রাখতে পুনর্ব্যবহারযোগ্য ছোট helper (যেমন retry) লেখা।
  - Page Object ধারণা এবং কেন এটি UI test রক্ষণাবেক্ষণযোগ্য রাখে তা ব্যাখ্যা করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: record তার component গুলো থেকে equals ও hashCode তৈরি করে, তাই একই মানের দুটি record সমান - expected ও actual test data তুলনার জন্য আদর্শ।
  - question: এটি কী প্রিন্ট করে?
    explanation: removeAll আর্গুমেন্টে থাকা প্রতিটি উপাদান সরিয়ে দেয়; "d" কে শুধু উপেক্ষা করা হয়। TreeSet সাজানো ক্রমে প্রিন্ট করে।
  - question: একটি CSV row র শেষে দুটি খালি ফিল্ড আছে। এটি কী প্রিন্ট করে?
    explanation: String.split ডিফল্টভাবে শেষের খালি স্ট্রিংগুলো ফেলে দেয়। সেগুলো রাখতে split(",", -1) ব্যবহার করুন, নইলে শেষ কলাম খালি থাকা row দেখে মনে হয় ফিল্ড কম।
  - question: UI automation এ Page Object প্যাটার্নের প্রধান সুবিধা কী?
    options:
      - "browser এ টেস্ট দ্রুত চলে"
      - "locator ও পেজের কাজগুলো প্রতি পেজে একটি ক্লাসে থাকে, তাই UI বদলালে এক জায়গায় ঠিক করলেই হয় এবং টেস্ট পড়তে ব্যবহারকারীর ধাপের মতো লাগে"
      - "assertion এর প্রয়োজন থাকে না"
      - "টেস্টগুলো চিরকাল একটি browser window ভাগ করে ব্যবহার করতে পারে"
    explanation: কোনো বাটনের id বদলালে ত্রিশটি টেস্টের বদলে একটি page ক্লাস বদলান। টেস্ট বারবার locator না লিখে loginPage.loginAs(...) কল করে।
  - question: "একটি retry helper প্রতিটি exception ধরে, 3 বার চেষ্টা করে, তারপর null রিটার্ন করে। এটি খারাপ ডিজাইন কেন?"
    options:
      - "তিনবার চেষ্টা অনেক বেশি"
      - "এটি শেষ error টি লুকিয়ে ফেলে - টেস্ট পরে আসল কারণ থেকে অনেক দূরে NullPointerException দিয়ে ফেল করে - আর যে failure কখনো সফল হবে না (যেমন assertion error) সেগুলোও retry করে"
      - "জাভার generic মেথড null রিটার্ন করতে পারে না"
      - "টেস্টে retry কখনোই অনুমোদিত নয়"
    explanation: ভালো retry শুধু সাময়িক error retry করে এবং শেষ exception টি আবার throw (বা wrap) করে, যাতে রিপোর্টে আসল সমস্যাটি দেখা যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: merge নতুন key র জন্য 1 রাখে আর আগের key র সাথে 1 যোগ করে। TreeMap তার key গুলো সাজানো ক্রমে প্রিন্ট করে।
  - question: আপনি সেই id গুলো চান যা প্রত্যাশিত ছিল কিন্তু ফেরত আসেনি। removeAll এর আগে new TreeSet<>(exp.keySet()) কেন লিখবেন?
    options:
      - "removeAll Set এ কাজ করে না"
      - "keySet() হলো map এর একটি view, তাই সরাসরি সেখান থেকে সরালে map এর entry মুছে যেত"
      - "TreeSet equals কে দ্রুত করে"
      - "এটি id গুলোকে স্ট্রিংয়ে বদলে দেয়"
    explanation: কপিটি নিরাপদে বদলানো যায়। এটি id গুলো সাজিয়েও দেয়, ফলে রিপোর্ট স্থির থাকে।
exercise:
  prompt: >
    `parse(String line)` সম্পূর্ণ করুন যাতে এটি `id,name,grade` কে একটি `Student` record এ পরিণত করে। অংশগুলো trim করুন,
    ঠিক তিনটি ফিল্ড (শেষের খালি ফিল্ড রাখুন!) এবং 1 থেকে 12 এর grade বাধ্যতামূলক করুন। যেকোনো সমস্যায় expected output এ
    দেখানো বার্তাসহ `IllegalArgumentException` throw করুন।
  hint: "line.split(\",\", -1) ব্যবহার করুন, parts.length == 3 যাচাই করুন, আর একটি ছোট toInt helper লিখুন যা NumberFormatException ধরে IllegalArgumentException(\"not a number: '\" + text + \"'\") throw করে।"
---

## কেন এটা গুরুত্বপূর্ণ

অনেক QA automation টিম জাভায় কাজ করে: যেসব কোম্পানির backend জাভায়, সেখানে Selenium, TestNG, JUnit 5 আর REST Assured
প্রচলিত। "SDET" ও "automation engineer" পদের ইন্টারভিউতে প্রায় নিয়মিতই ছোট একটি জাভা প্রোগ্রাম লিখতে বলা হয় - দুটি list
তুলনা করা, একটি log লাইন parse করা, একটি wait helper লেখা - কারণ tool এর কলগুলোর ফাঁকে ফাঁকে কাজটা আসলে এটাই। মজবুত
ভিত্তি আপনাকে ভালো সহকর্মীও বানায়: যে test code দেখতে ভালোভাবে লেখা production code এর মতো, ডেভেলপাররা সেটিকে বিশ্বাস
করেন।

আগের লেসনে এই ধারণাগুলো পাইথনে দেখানো হয়েছে। এখানে দেখবেন সেগুলোর জাভা রূপ, সাথে test framework এর দুটি প্যাটার্ন: ছোট
পুনর্ব্যবহারযোগ্য helper এবং Page Object।

## সহজ ব্যাখ্যা

| দরকার | জাভার tool | মন্তব্য |
|---|---|---|
| ক্রমযুক্ত case | `List<T>` (`List.of(...)` অপরিবর্তনীয়) | বদলাতে হলে `new ArrayList<>(...)` ব্যবহার করুন |
| id দিয়ে খোঁজা | `Map<K, V>` (`HashMap`; `LinkedHashMap` ঢোকানোর ক্রম রাখে) | |
| বাদ পড়া / বাড়তি | `Set<T>` এর `removeAll` / `retainAll` | আগে কপি করুন - এই মেথডগুলো set টিকেই বদলে দেয় |
| test data র record | `record Student(int id, String name, int grade)` | `equals`, `hashCode`, `toString` নিজে থেকেই তৈরি হয় |

মুখস্থ রাখার মতো ফাঁদগুলো:

* স্ট্রিং তুলনা করুন `equals` দিয়ে, কখনো `==` দিয়ে নয়। ইচ্ছাকৃত normalise এর জন্য আছে `equalsIgnoreCase` ও `strip()`।
* `"a,b,,".split(",")` শেষের খালি ফিল্ডগুলো ফেলে দেয় - CSV ধরনের ডেটা parse করার সময় limit হিসেবে `-1` দিন।
* `Integer.parseInt` throw করে `NumberFormatException`; এমন জায়গায় catch করুন যেখানে লাইন নম্বরের মতো প্রসঙ্গ যোগ করতে
  পারেন।
* `String.format("%.1f", x)` মেশিনের locale ব্যবহার করে (কিছু দেশে দশমিকের জায়গায় কমা)। যে রিপোর্ট CI লেখা হিসেবে তুলনা
  করে, সেখানে `Locale.ROOT` ব্যবহার করুন।

**Exception**: টেস্ট ফেল করে throw করার মাধ্যমে। assertion library গুলো throw করে `AssertionError`; JUnit এর
`assertThrows(IllegalArgumentException.class, () -> parse("x"))` যাচাই করে যে কোডটি সত্যিই throw *করে*। শুধু চালিয়ে
যাওয়ার জন্য কোনো helper এ `Exception` catch করবেন না - টেস্ট যে সংকেত দেওয়ার জন্য আছে, আপনি সেটিই মুছে ফেলছেন।

**Page Object**: প্রতি পেজ বা component এর জন্য একটি ক্লাস। locator গুলো তার মালিকানায় থাকে এবং সে ব্যবসার ভাষায় কাজগুলো
প্রকাশ করে (`loginAs`, `searchFor`)। টেস্ট সেই কাজগুলো কল করে ফলাফল assert করে; কখনো সরাসরি locator ছোঁয় না।

## বাস্তব জীবনের উপমা

Page Object হলো TV র রিমোটের মতো। TV কোন infrared code চায় তা না জেনেই আপনি "volume up" চাপেন। নির্মাতা code বদলালে তারা
নতুন রিমোট পাঠায়, আর আপনি একই বাটন চাপতে থাকেন। আপনার টেস্ট হলো সোফায় বসা মানুষটি; page ক্লাস হলো রিমোট; আর locator
গুলো হলো infrared code।

## কোড উদাহরণ

একটি চালানোর মতো প্রোগ্রাম, যা reconciliation test এর মতো করে expected ও actual record তুলনা করে:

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

আর Selenium দিয়ে Page Object ধারণা (browser ও Selenium library লাগে, তাই এখানে চলে না):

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

## ধাপে ধাপে বিশ্লেষণ

1. `record Student(...)` এক লাইনে test data র গঠন ঘোষণা করে। একই মানের দুটি record `equals`, আর `toString` প্রিন্ট করে
   `Student[id=2, email=arif@example.org, grade=10]` - বিনামূল্যে পাঠযোগ্য failure বার্তা।
2. `byId` একটি list কে `LinkedHashMap` এ বদলায়, তাই id দিয়ে খোঁজা যায় এবং iteration প্রত্যাশিত ক্রম বজায় রাখে।
3. `missing` শুরু হয় প্রত্যাশিত id গুলোর একটি **কপি** দিয়ে, তারপর `removeAll` আসল id গুলো সরিয়ে দেয়। কপি করাটা জরুরি:
   সরাসরি `exp.keySet()` এ `removeAll` কল করলে map থেকেই entry মুছে যেত।
4. `TreeSet` id গুলো সাজিয়ে একটি স্থির রিপোর্ট দেয়: `missing: [3]` এবং `unexpected: [4]`।
5. লুপটি দুই পাশেই থাকা record গুলো `equals` দিয়ে তুলনা করে এবং শুধু আসল পার্থক্য প্রিন্ট করে - শিক্ষার্থী 2 এর grade।
   আমরা id দিয়ে খুঁজি, তাই actual list এর ক্রমে কিছু যায় আসে না।
6. Page Object এ locator গুলো private ফিল্ড। টেস্ট কখনো `By.id("username")` দেখে না, তাই id র নাম বদলালে `LoginPage` এ
   এক লাইনের fix।
7. `loginAs` পরের page object রিটার্ন করে। টেস্ট পড়তে লাগে user story র মতো: login করুন, dashboard এ পৌঁছান, greeting
   যাচাই করুন।
8. password আসে environment variable পড়া একটি `secret(...)` helper থেকে, টেস্টে লেখা কোনো literal থেকে নয়।

## আরেকটি উদাহরণ

টেস্টারদের প্রায়ই একটি log এর সারাংশ বের করতে হয়: কোন endpoint এ কয়টি কল ফেল করল, আর গড়ে কলগুলো কত ধীর ছিল? ভাঙা
লাইনের নম্বরসহ জানাতে হবে, কিন্তু বাকি রান থামানো যাবে না।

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

এখানে নতুন যা আছে:

* `errors.merge(key, 1, Integer::sum)` প্রতি key তে গোনে: প্রথমবার 1 রাখে, পরে প্রতিবার 1 যোগ করে।
* `TreeMap` path গুলো সাজিয়ে রাখে, তাই প্রতি রানে রিপোর্ট একই থাকে।
* `NumberFormatException` হলো এক ধরনের `IllegalArgumentException`, তাই একটি `catch` ই ভুল সংখ্যা ও ভুল ফিল্ড সংখ্যা দুটোই
  সামলায়।
* আউটপুট হলো `line 4 skipped: expected 3 fields, got 2`, তারপর `errors by path: {/api/courses=1, /api/students=1}`,
  তারপর `average: 648.8 ms over 4 calls`।

## সাধারণ ভুলগুলো

* **String বা boxed Integer এ `==`।** এটি reference তুলনা করে। 127 এর বেশি `Integer` মান সাধারণত আলাদা অবজেক্ট, তাই সমান
  সংখ্যার ক্ষেত্রেও `a == b` false হতে পারে।
* **`List.of(...)` বদলানো** - এটি `UnsupportedOperationException` throw করে। আগে একটি `ArrayList` এ কপি করুন।
* **map এর `keySet()` এ `removeAll` কল করে** ভুলে test data মুছে ফেলা।
* helper ও page object এ **catch করে উপেক্ষা** (`catch (Exception e) {}`)। টেস্ট পরে বিভ্রান্তিকর `NullPointerException`
  দিয়ে ফেল করে, বা আরও খারাপ - পাস করে যায়।
* **page object এর ভেতরে assertion।** page ক্লাস কাজ করে ও অবস্থা ফেরত দেয়; কোনটি সঠিক তা ঠিক করে টেস্ট। দুটো মেশালে
  negative test এ page ক্লাসটি আর ব্যবহার করা যায় না।
* condition-ভিত্তিক wait বা সীমিত retry র বদলে **`Thread.sleep(5000)`** - অ্যাপ দ্রুত হলে ধীর, আর অ্যাপ ধীর হলে তবুও
  flaky।

## নিজে চেষ্টা করুন

তিনটি ছোট প্রোগ্রাম।

1. **সাধারণ id।** `1, 2, 3` একটি set এ এবং `2, 3, 4` আরেকটিতে রাখুন, তারপর প্রথমটির একটি কপিতে `retainAll` ব্যবহার করুন।
   *প্রত্যাশিত:* `[2, 3]`।
2. **ফিল্ড গুনুন।** `"x,,".split(",").length` এবং `"x,,".split(",", -1).length` প্রিন্ট করুন।
   *প্রত্যাশিত:* `1` তারপর `3`।
3. **ধীর কল।** log উদাহরণটি বাড়িয়ে 1000 ms এর চেয়ে ধীর parse হওয়া কলগুলো গুনুন এবং সংখ্যাটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `slow calls: 1`।

ঘন ঘন compile করুন এবং বাকিগুলোর আগে প্রথম error message টি পড়ুন।

## ছোট অ্যাসাইনমেন্ট

একটি `record Order(String id, String customer, double total)` এবং এমন একটি প্রোগ্রাম লিখুন যা stdin থেকে দুই ব্লক order
(expected ও actual) পড়ে, id দিয়ে তুলনা করে এবং একটি স্থির ক্রমে missing, unexpected ও ভিন্ন order গুলো প্রিন্ট করে।
তারপর (কাগজে বা editor এ) একাডেমির login পেজের জন্য `loginAs`, `errorMessage` ও `isLoaded` সহ একটি Page Object এর খসড়া
করুন, এবং সেটি ব্যবহার করে দুটি test method এর রূপরেখা লিখুন - একটি সঠিক login, একটি ভুল password।

## সারসংক্ষেপ

* record test data কে equality ও পাঠযোগ্য আউটপুট দেয়; map id দিয়ে record খোঁজে; set উত্তর দেয় "বাদ পড়ল নাকি বাড়তি?"।
* String এর ফাঁদগুলো জানুন: `==` নয় `equals`, খালি ফিল্ডের জন্য `split(",", -1)`, ফরম্যাট করা সংখ্যায় `Locale.ROOT`।
* টেস্ট ফেল করে exception দিয়ে: প্রসঙ্গসহ throw করুন, `assertThrows` দিয়ে assert করুন, কখনো গিলে ফেলবেন না।
* helper টেস্ট ছোট রাখে, তবে helper কে আসল error জানাতে হবে, লুকানো নয়।
* Page Object ব্যবসার স্তরের কাজের আড়ালে locator লুকায়, তাই UI বদলালে এক জায়গায় ঠিক করলেই হয়।
