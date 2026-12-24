---
title: "Selenium WebDriver 4: Locator, Wait এবং Page Object"
objectives:
  - হাতে ড্রাইভার ডাউনলোড না করে Selenium 4 ও Selenium Manager দিয়ে ব্রাউজার চালু করা।
  - টেকসই locator (id, name, CSS, XPath) বেছে নেওয়া এবং ভঙ্গুর locator চিনতে পারা।
  - Thread.sleep এর জায়গায় explicit wait ব্যবহার করা এবং implicit ও explicit wait কেন মেশানো উচিত নয় তা ব্যাখ্যা করা।
  - পেজগুলোকে Page Object এ মুড়ে ফেলা এবং ফর্ম, alert, frame ও বাড়তি উইন্ডো সামলানো।
  - Selenium Grid কী করে এবং একটি টিমের কখন এটি দরকার হয় তা বর্ণনা করা।
quiz:
  - question: একটি "Save" বাটনের id="save-btn", data-testid="save-button" এবং absolute XPath হলো /html/body/div[2]/form/button[3]। পেজের ডিজাইন বদলালে কোন locator সবচেয়ে ভালোভাবে টিকে থাকবে?
    options:
      - "By.xpath(\"/html/body/div[2]/form/button[3]\")"
      - "By.cssSelector(\"[data-testid='save-button']\")"
      - "By.cssSelector(\"div:nth-child(2) > form > button\")"
      - "By.className(\"btn\")"
    explanation: আলাদা test attribute রাখা হয় শুধু অটোমেশনের জন্য, তাই ডিজাইনারদের এটি বদলানোর কোনো কারণ নেই। কোনো এলিমেন্ট যোগ হলে বা সরলেই absolute XPath আর nth-child চেইন ভেঙে যায়, আর "btn" অনেকগুলো এলিমেন্টের সাথে মিলে যায়।
  - question: "new WebDriverWait(driver, Duration.ofSeconds(10)).until(ExpectedConditions.visibilityOfElementLocated(...)) এর মতো একটি explicit wait কী করে?"
    options:
      - "সবসময় ঠিক 10 সেকেন্ড থেমে থাকে"
      - "বারবার শর্তটি পরীক্ষা করে, সত্য হওয়ামাত্র এগিয়ে যায়, আর 10 সেকেন্ড পরও না হলে TimeoutException দিয়ে ব্যর্থ হয়"
      - "প্রতিটি findElement কলের ডিফল্ট timeout বদলে দেয়"
      - "এলিমেন্টটি না আসা পর্যন্ত পেজ রিলোড করতে থাকে"
    explanation: explicit wait পোল করে (ডিফল্টভাবে প্রতি 500 ms) এবং শর্ত পূরণ হওয়ামাত্র ফিরে আসে - অ্যাপ দ্রুত হলে এটি দ্রুত, অ্যাপ ধীর হলে এটি ধৈর্য ধরে।
  - question: explicit wait কীভাবে পোল করে, এটি তার একটি মডেল। এটি কী প্রিন্ট করে?
    explanation: "শর্তটি পরীক্ষা হয় 0, 500, 1000 ও 1500 ms এ। এলিমেন্টটি তৈরি হয়েছে 1300 ms এ, তাই চতুর্থ পরীক্ষাটি (1500 ms এ) সফল হয়।"
  - question: আপনি একটি লিংকে ক্লিক করলেন, নতুন ট্যাবে রসিদ খুলল। এরপর driver.findElement(By.id("receipt-no")) দিল NoSuchElementException, যদিও রসিদটি আপনি চোখে দেখতে পাচ্ছেন। কেন?
    options:
      - "রসিদের পেজ এখনো লোড হচ্ছে"
      - "WebDriver এখনো আগের ট্যাবটিই নিয়ন্ত্রণ করছে; আগে নতুন window handle এ switch করতে হবে"
      - "নতুন ট্যাবে id কাজ করে না"
      - "এলিমেন্টটি shadow DOM এর ভেতরে আছে"
    explanation: Selenium কখনো নিজে থেকে নতুন ট্যাবে যায় না। ক্লিকের আগের ও পরের getWindowHandles() তুলনা করুন এবং driver.switchTo().window(newHandle) কল করুন।
  - question: Selenium এর ডকুমেন্টেশন implicit ও explicit wait মেশাতে কেন নিষেধ করে?
    options:
      - "এতে compile error হয়"
      - "দুটি timeout অপ্রত্যাশিতভাবে একে অন্যের সাথে যোগ হতে পারে, ফলে অপেক্ষার সময় অনিশ্চিত হয়ে যায়"
      - "implicit wait সেট করা থাকলে explicit wait উপেক্ষিত হয়"
      - "implicit wait শুধু Firefox এ কাজ করে"
    explanation: explicit wait ভেতরে ভেতরে findElement কল করে; সেই প্রতিটি কল আবার implicit timeout পর্যন্ত আটকে থাকতে পারে, তাই 10 s এর wait আসলে 10 s এর অনেক বেশি সময় নিতে পারে। explicit wait বেছে নিন এবং implicit wait শূন্য রাখুন।
  - question: একটি রিভিউ স্ক্রিপ্ট ভঙ্গুর locator চিহ্নিত করে। এটি কী প্রিন্ট করে?
    explanation: অবস্থান-নির্ভর XPath আর ember এর তৈরি করা id সহজেই ভেঙে যায়; test attribute ও name attribute স্থিতিশীল।
  - question: একটি টেস্ট একটি সারিকে WebElement এ রেখে দিল, তারপর টেবিল sort করল, তারপর সারিটি পড়তে গিয়ে পেল StaleElementReferenceException। সঠিক সমাধান কোনটি?
    options:
      - "সারিটি পড়ার আগে Thread.sleep(3000) দিন"
      - "By locator টি রেখে দিন এবং টেবিল নতুন করে render হওয়ার পর এলিমেন্টটি আবার খুঁজুন"
      - "implicit wait 60 সেকেন্ড করে দিন"
      - "প্রতিবার sort এর পর ব্রাউজার রিস্টার্ট করুন"
    explanation: পুরনো reference টি এমন একটি node কে দেখাচ্ছে যা পেজ থেকে সরিয়ে ফেলা হয়েছে। বেশিক্ষণ অপেক্ষা করলে সেটি আর ফিরে আসে না; শুধু নতুন করে খুঁজলেই হয়।
exercise:
  prompt: >
    "Download receipt" এ ক্লিক করলে একটি নতুন ট্যাব খোলে। `findNewWindow(before, after)` সম্পূর্ণ করুন, যাতে এটি সেই
    একটিমাত্র window handle ফেরত দেয় যেটি `after` এ আছে কিন্তু `before` এ নেই - আসল Selenium এ getWindowHandles() দিয়ে
    আপনি ঠিক এই কৌশলই ব্যবহার করেন। এরপর প্রোগ্রামটি নতুন ট্যাবে যায়, তার title পড়ে এবং আবার ফিরে আসে।
  hint: "'after' এর উপর লুপ চালান এবং প্রথম যে handle এর জন্য before.contains(handle) false সেটি ফেরত দিন (অথবা 'after' এর একটি কপি নিয়ে removeAll(before) কল করুন)।"
---

## কেন এটা গুরুত্বপূর্ণ

এক দশকেরও অনেক বেশি সময় ধরে Selenium WebDriver ব্রাউজার অটোমেশনের মেরুদণ্ড। Playwright আর Cypress এর মতো নতুন টুল
জনপ্রিয়, কিন্তু বিপুল সংখ্যক কোম্পানি - ব্যাংক, টেলিকম, সরকারি পোর্টাল, আউটসোর্সিং প্রতিষ্ঠান - TestNG বা JUnit সহ
জাভায় লেখা বড় বড় Selenium suite চালায়, আর "QA Automation Engineer" এর চাকরির বিজ্ঞাপনে এখনো অন্য যেকোনো কিছুর চেয়ে
Selenium এর নাম বেশি আসে। তার ওপর WebDriver একটি **W3C standard**: প্রতিটি বড় ব্রাউজার নির্মাতা একই protocol এ কথা বলা
ড্রাইভার সরবরাহ করে। তাই এখানে শেখা দক্ষতা (টেকসই locator, সৎ wait, page object) অন্য সব UI টুলেও কাজে লাগে।

## সহজ ব্যাখ্যা

Selenium হলো একটি আসল ব্রাউজারের রিমোট কন্ট্রোল। আপনার টেস্ট কোড কমান্ড পাঠায়, যেমন "এই URL খোলো", "id email ওয়ালা
এলিমেন্টটি খোঁজো", "টেক্সট লেখো", "ক্লিক করো"; একটি **driver** প্রোগ্রাম (chromedriver, geckodriver, msedgedriver)
সেগুলোকে ব্রাউজারের ভেতরের কাজে অনুবাদ করে এবং ফলাফল ফেরত পাঠায়।

```text
 আপনার টেস্ট (Java / Python / C# / JS)
        |   W3C WebDriver protocol (HTTP + JSON)
        v
 ব্রাউজার ড্রাইভার (chromedriver)  --->  Chrome
```

Selenium 4.6 থেকে **Selenium Manager** ভেতরেই দেওয়া আছে: আপনি `new ChromeDriver()` লিখলেই এটি আপনার ব্রাউজারের ভার্সন
শনাক্ত করে মানানসই ড্রাইভার নিজে থেকে ডাউনলোড করে নেয়। পুরনো টিউটোরিয়ালে যে হাতে `webdriver.chrome.driver` সেট করা বা
WebDriverManager library ব্যবহার করা দেখানো হয়, তা আর দরকার নেই।

স্থিতিশীল suite আর flaky suite এর পার্থক্য গড়ে দেয় চারটি দক্ষতা:

* **Locator** - আপনি কীভাবে এলিমেন্ট খোঁজেন: `By.id`, `By.name`, `By.cssSelector`, `By.xpath`, `By.linkText`। পছন্দের ক্রম
  হলো: test attribute (`data-testid`), স্থিতিশীল id, `name`, ছোট CSS selector, দৃশ্যমান টেক্সট দিয়ে লেখা relative XPath।
  absolute XPath (`/html/body/div[2]/...`), `nth-child` চেইন এবং `ember1234` বা `:r5:` এর মতো স্বয়ংক্রিয় id এড়িয়ে চলুন।
* **Wait** - ওয়েব পেজ টুকরো টুকরো করে লোড হয়। **implicit wait** প্রতিটি `findElement` কে সর্বোচ্চ N সেকেন্ড পর্যন্ত বারবার
  চেষ্টা করায়। **explicit wait** (`WebDriverWait` + `ExpectedConditions`) একটি নির্দিষ্ট শর্তের জন্য অপেক্ষা করে: দৃশ্যমান,
  ক্লিকযোগ্য, টেক্সট উপস্থিত, alert উপস্থিত। explicit wait ব্যবহার করুন, implicit wait 0 রাখুন, আর `Thread.sleep` কখনো নয়।
* **Page Object Model** - প্রতিটি পেজের (বা component এর) জন্য একটি ক্লাস, যেটি তার locator গুলোর মালিক এবং
  `login(email, password)` এর মতো অর্থপূর্ণ মেথড দেয়। টেস্ট কথা বলে page object এর সাথে, কখনো সরাসরি locator এর সাথে নয়।
* **Context switching** - alert, iframe ও বাড়তি উইন্ডো আলাদা আলাদা context। সেখানে ঢুকতে এবং ফিরে আসতে
  `driver.switchTo()` ব্যবহার করুন।

## বাস্তব জীবনের উপমা

ভাবুন হোটেলের একজন অতিথি রিসেপশনে ফোন করছেন। `Thread.sleep(5000)` মানে বলা "আমি ঠিক পাঁচ মিনিট পরে আবার ফোন করব" - ঘর
এক মিনিটে তৈরি হয়ে গেলে আপনার চার মিনিট নষ্ট, আর ছয় মিনিট লাগলে আপনি গিয়ে পাবেন তালাবন্ধ দরজা। explicit wait হলো
"ঘর তৈরি হওয়ামাত্র আমাকে ফোন দিন, তবে দশ মিনিটেও না হলে আমি অভিযোগ করব" - আপনাকে কখনো দরকারের চেয়ে বেশি অপেক্ষা করতে
হয় না, আর সত্যিই কিছু গড়বড় হলে পরিষ্কার একটি failure পান।

## কোড উদাহরণ

একটি login page object এবং একটি TestNG টেস্ট (`selenium-java` ও `testng` dependency লাগে, তাই `norun`):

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

alert, frame, window ও dropdown, সব এক জায়গায়:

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

পাইথনের দিক থেকে একটি নোট - একই ধারণা পাইথন binding দিয়ে (`pip install selenium`):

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

## ধাপে ধাপে বিশ্লেষণ

1. `LoginPage` তার locator গুলো private `By` field হিসেবে রাখে। email field এর id বদলালে আপনি একটি লাইন ঠিক করবেন, যতগুলো
   টেস্ট login করে তার প্রতিটিতে নয়।
2. `open()` পেজে যায় এবং ফেরত আসার আগে **পেজ তৈরি হওয়ার একটি চিহ্নের জন্য অপেক্ষা করে** (email বক্সটি দৃশ্যমান)।
3. `type()` লেখার আগে field টি পরিষ্কার করে - `sendKeys` আগের লেখার পেছনে যোগ করে, তাই ব্যর্থ login এর পর আবার চেষ্টা করলে
   email দুবার টাইপ হয়ে যেত।
4. `loginAs()` *পরের* page object টি ফেরত দেয়। page object গুলো এভাবে chain করলে টেস্টে ব্যবহারকারীর যাত্রাপথ পড়া যায়।
5. প্রতিটি wait explicit এবং একটি শর্তের সাথে বাঁধা: URL এ `/dashboard` আছে, error message দৃশ্যমান, alert উপস্থিত। কোনো
   sleep নেই, তাই অ্যাপ্লিকেশন যত দ্রুত পারে টেস্টও তত দ্রুত।
6. `@BeforeMethod` প্রতিটি টেস্টকে একটি নতুন ব্রাউজার দেয়; `@AfterMethod(alwaysRun = true)` টেস্ট ব্যর্থ হলেও `quit()` কল
   করে, ফলে CI মেশিনে পরিত্যক্ত ব্রাউজার প্রসেস জমে থাকে না।
7. নতুন ট্যাবের জন্য snippet টি ক্লিকের *আগে* handle গুলো টুকে রাখে, নতুন handle যোগ হওয়া পর্যন্ত অপেক্ষা করে, তারপর যেটি
   নতুন সেটিতে switch করে - নিচের exercise এও একই ধারণা।

### এক অনুচ্ছেদে Selenium Grid

যখন suite বেড়ে শত শত টেস্টে পৌঁছায় বা একাধিক ব্রাউজারে চালাতে হয়, তখন আপনি সেটি **Selenium Grid** এ চালান: এটি একটি
সার্ভার যা session গ্রহণ করে এবং ব্রাউজার চালানো node গুলোর কাছে পৌঁছে দেয়। `java -jar selenium-server-<version>.jar standalone`
দিয়ে এক মেশিনেই সব চালু করুন, অথবা অফিসিয়াল Docker image (`selenium/standalone-chrome`) ব্যবহার করুন। আপনার টেস্টে শুধু
driver এর লাইনটি বদলায়: `new RemoteWebDriver(new URL("http://localhost:4444"), new ChromeOptions())`। Grid এর সাথে TestNG
এর `parallel="methods"` মেলালে 40 মিনিটের suite পাঁচ মিনিটে শেষ হতে পারে। তখন প্রতিটি
thread এর নিজস্ব driver লাগে, যেমন একটি `ThreadLocal<WebDriver>` এ: উপরের উদাহরণের সাধারণ `driver` field টি সব thread
ভাগাভাগি করত। Cloud service গুলো (BrowserStack, Sauce Labs,
LambdaTest) আসলে hosted Grid।

## আরেকটি উদাহরণ

অর্ডারের পেজে দাম নতুন করে হিসাব হওয়ার সময় মোট অঙ্কটি আবার আঁকা হয়, তাই একটু আগে খুঁজে পাওয়া এলিমেন্টও stale হয়ে যেতে
পারে। এই প্রোগ্রামটি এমন একটি wait এর মডেল যা সেই redraw এর মধ্যেও চেষ্টা চালিয়ে যায়, আর timeout দেখতে কেমন তাও দেখায়।
এতে নকল ঘড়ি ব্যবহার করা হয়েছে, তাই এটি মুহূর্তেই শেষ হয়।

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

এখানে নতুন যা আছে:

* শর্তটি একটি ফাংশন, যা **প্রতিটি পোলে আবার কল হয়**, তাই প্রতিবার এলিমেন্টটি নতুন করে খোঁজা হয়।
* এক ধরনের exception ধরে "এখনো হয়নি" হিসেবে গণ্য করা হয়। আসল Selenium এ এটি করা হয়
  `wait.ignoring(StaleElementReferenceException.class)` দিয়ে।
* আউটপুট হলো `stale at 500 ms, finding it again`, তারপর `ok after 4 attempts at 1500 ms`, তারপর `total: 1,250 taka`,
  এবং শেষে `timeout after 7 attempts`।
* যে wait কখনো সফল হয় না, তাকে অবশ্যই জোরে ব্যর্থ হতে হবে। CI build লাল হলে আপনি এই timeout message টিই পড়েন।

## সাধারণ ভুলগুলো

* **সব জায়গায় `Thread.sleep`** - অ্যাপ দ্রুত হলে ধীর, অ্যাপ ধীর হলে flaky। `WebDriverWait` ব্যবহার করুন।
* **implicit ও explicit wait মেশানো** - timeout গুলো অনিশ্চিতভাবে যোগ হতে থাকে। implicit wait শূন্য রাখুন।
* **ব্রাউজারের "Copy XPath" মেনু থেকে কপি করা absolute XPath ও স্বয়ংক্রিয় id।** ডেভেলপারদের কাছে `data-testid` চান।
* **পেজ নতুন করে render হওয়ার পরও পুরনো `WebElement` ধরে রাখা** - পাবেন `StaleElementReferenceException`। এলিমেন্টটি আবার
  খুঁজুন (যে page object `WebElement` নয়, `By` রাখে সেটি এই সমস্যা এড়ায়)।
* **frame বা window থেকে ফিরে আসতে ভুলে যাওয়া** - পরের প্রতিটি `findElement` চুপচাপ ভুল context এ খোঁজে।
* **teardown এ `driver.quit()` এর বদলে `driver.close()`** - `close` একটি উইন্ডো বন্ধ করে, `quit` পুরো session শেষ করে।
* **page object এর ভেতরে assert করা** - business assertion টেস্টে রাখুন, যাতে failure দেখে বোঝা যায় কী আশা করা হয়েছিল।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **locator বাছুন।** `<button id="ember991" data-testid="pay-now" class="btn">Pay now</button>` এর জন্য সবচেয়ে স্থিতিশীল
   CSS selector টি লিখুন। *প্রত্যাশিত:* `[data-testid='pay-now']`।
2. **পোলিং অনুমান করুন।** পোলিং নিয়ে কুইজের প্রোগ্রামে `readyAt` বদলে `2600` করুন। আগে কাগজে হিসাব করুন, তারপর রান করুন।
   *প্রত্যাশিত:* `3000 ms, 7 checks`।
3. **interval বদলান।** উপরের আরেকটি উদাহরণে দুটি `500` পোল interval ই `1000` করুন। *প্রত্যাশিত:* কোনো `stale` লাইন নেই,
   `ok after 3 attempts at 2000 ms` এবং `timeout after 4 attempts`।

পোল interval বড় হলে অল্প সময় স্থায়ী অবস্থা চোখ এড়িয়ে যেতে পারে এবং সাড়া আসে দেরিতে, তাই কারণ ছাড়া এটি বদলাবেন না।

## ছোট অ্যাসাইনমেন্ট

`selenium-java` ও `testng` সহ একটি Maven প্রজেক্ট তৈরি করুন। অনুশীলনের জন্য কোনো public সাইট (যেমন
`the-internet.herokuapp.com`) অটোমেট করুন: এর login পেজ, JavaScript alerts পেজ, iframe editor এবং "multiple windows" পেজের
জন্য page object লিখুন। প্রতিটি টেস্টে শুধু explicit wait ব্যবহার করতে হবে। suite টি headless চালান, তারপর একটি system
property (`-Dgrid=http://localhost:4444`) দিয়ে নিয়ন্ত্রিত `RemoteWebDriver` অপশন যোগ করুন এবং Selenium standalone Docker
container এর বিরুদ্ধে চালান।

## সারসংক্ষেপ

* Selenium WebDriver W3C protocol দিয়ে আসল ব্রাউজার চালায়; Selenium Manager আপনার হয়ে ড্রাইভার ডাউনলোড করে।
* test attribute, স্থিতিশীল id ও ছোট CSS কে অগ্রাধিকার দিন; absolute XPath, `nth-child` চেইন ও স্বয়ংক্রিয় id এড়ান।
* explicit wait একটি শর্ত পোল করে এবং পূরণ হওয়ামাত্র থামে; `Thread.sleep` আর মেশানো wait থেকে flaky suite তৈরি হয়।
* page object গুলো locator ও action এর মালিক, তাই টেস্ট ব্যবহারকারীর যাত্রাপথের মতো পড়া যায় এবং UI বদলালেও টিকে থাকে।
* alert, frame ও window এর জন্য `switchTo()` লাগে; Selenium Grid session গুলো দূরবর্তী মেশিনে এবং parallel এ চালায়।
