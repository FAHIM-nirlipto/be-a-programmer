---
title: Checked বনাম Unchecked, Custom Exception আর try-with-resources
objectives:
  - Exception hierarchy ব্যাখ্যা করা - Throwable, Error, Exception, RuntimeException।
  - Checked আর unchecked exception আলাদা করা এবং throw ও throws সঠিকভাবে ব্যবহার করা।
  - কাজের তথ্য বহন করে এমন custom exception ক্লাস বানানো, আর cause মুড়ে রাখা (wrap)।
  - try-with-resources আর AutoCloseable দিয়ে নিরাপদে resource বন্ধ করা।
quiz:
  - question: কোনটি CHECKED exception (compiler আপনাকে handle বা declare করতে বাধ্য করে)?
    options: ["NullPointerException", "IllegalArgumentException", "IOException", "ArithmeticException"]
    explanation: IOException Exception-কে extend করে কিন্তু RuntimeException-কে নয়, তাই এটি checked। বাকি তিনটি RuntimeException-কে extend করে, তাই unchecked।
  - question: "`throw` আর `throws`-এর পার্থক্য কী?"
    options:
      - "দুটো সমার্থক"
      - "throw আসলে একটি exception অবজেক্ট ছোড়ে; মেথড signature-এ throws ঘোষণা করে কোন checked exception মেথড থেকে বেরোতে পারে"
      - "throws শুধু catch ব্লকের ভেতরে ব্যবহার হয়"
      - "throw checked exception-এর জন্য, throws unchecked-এর জন্য"
    explanation: "throw new X(...) একটি statement। throws X মেথড ঘোষণার অংশ এবং caller-কে সতর্ক করে।"
  - question: লাইনগুলো কোন ক্রমে প্রিন্ট হয়?
    explanation: Resource ক্রমানুসারে খোলা হয় এবং try ব্লক শেষ হলে উল্টো ক্রমে স্বয়ংক্রিয়ভাবে বন্ধ হয়।
  - question: কখন একটি custom exception-এর Exception-এর বদলে RuntimeException extend করা উচিত?
    options:
      - "কখনোই না; custom exception অবশ্যই checked"
      - "যখন caller সাধারণত অর্থবহভাবে recover করতে পারে না, অথবা এটি programming/business rule-এর ভুল যা ওপরে উঠে যাওয়া উচিত"
      - "শুধু যখন exception-এর কোনো message নেই"
      - "যখন এটি constructor থেকে throw হয়"
    explanation: আধুনিক Java কোড (আর Spring) বেশিরভাগ unchecked exception ব্যবহার করে; checked ব্যবহার করুন যখন caller-এর কাছ থেকে বাস্তবেই recover করা আশা করা হয়, যেমন হারানো ফাইল যা ব্যবহারকারী আবার বেছে দিতে পারেন।
  - question: এটি কী প্রিন্ট করে?
    explanation: নতুন exception-এর নিজের message আছে এবং মূল exception-টি cause হিসেবে রেখে দেয়, যা getCause() ফেরত দেয়।
  - question: একটি মেথড এমন checked exception throw করে যা আপনি `class PaymentFailedException extends Exception` হিসেবে ঘোষণা করেছেন। Caller-কে কী করতে হবে?
    options:
      - "কিছু না, custom exception সবসময় unchecked"
      - "ধরতে হবে, অথবা throws দিয়ে ঘোষণা করতে হবে"
      - "একটি finally ব্লক যোগ করতে হবে"
      - "try-with-resources ব্যবহার করতে হবে"
    explanation: Exception checked কি না তা নির্ভর করে তার parent ক্লাসের ওপর। RuntimeException নয়, Exception extend করলে সেটি checked, তাই compiler সামলানো বা ঘোষণা করা বাধ্যতামূলক করে।
exercise:
  prompt: >
    একটি custom unchecked exception `InvalidAgeException` বানান (`RuntimeException` extend করবে, message নেওয়া একটি constructor
    সহ)। বয়স 0-এর কম বা 150-এর বেশি হলে `register` এটি throw করবে। প্রোগ্রাম প্রথমে `Registered 30` এবং তারপর
    `Error: age must be 0-150, got 200` প্রিন্ট করবে।
  hint: 'Main-এর ওপরে class InvalidAgeException extends RuntimeException { InvalidAgeException(String msg) { super(msg); } } ঘোষণা করুন, তারপর register-এ: if (age < 0 || age > 150) throw new InvalidAgeException("age must be 0-150, got " + age);'
---

## কেন এটা গুরুত্বপূর্ণ

Exception ধরা গল্পের অর্ধেক মাত্র। পেশাদার কোড সঠিক exception *throw*-ও করে, এমন নাম আর message দিয়ে যা সমস্যাটি ব্যবসার ভাষায়
ব্যাখ্যা করে: `InsufficientFundsException: balance 500, requested 800` পাঠককে `IllegalStateException`-এর চেয়ে অনেক বেশি কিছু
বলে। Spring Boot-এর error handling গড়ে উঠেছে HTTP status code-এর সাথে map করা custom exception type-এর ওপর। আর যে প্রোগ্রাম
ফাইল, database connection বা network socket খোলে, তাকে কিছু ব্যর্থ হলেও সেটি বন্ধ করতে হয় - ভুলে গেলে resource leak হতে হতে
একসময় server ভেঙে পড়ে। এই লেসনে এর সবকিছুর হাতিয়ার আছে।

## সহজ ব্যাখ্যা

### Hierarchy

```text
                     Throwable
                    /         \
               Error           Exception
    (JVM problems: OutOfMemoryError,   \
     StackOverflowError - don't catch)  \--------------------------+
                                     RuntimeException           IOException, SQLException,
                                     (UNCHECKED)                InterruptedException ...
                              NullPointerException,             (CHECKED)
                              IllegalArgumentException,
                              IllegalStateException,
                              ArithmeticException ...
```

* **Checked exception** - `Exception`-এর যেসব subclass `RuntimeException` *নয়*। Compiler জোর করে যে আপনি হয় ধরবেন, নয়তো `throws`
  দিয়ে ঘোষণা করবেন। এগুলো বাইরের জগতের প্রত্যাশিত সমস্যা বোঝায় (ফাইল না থাকলে `IOException`)।
* **Unchecked exception** - `RuntimeException` ও তার subclass (এবং `Error`)। Compiler সামলাতে বাধ্য করে না। এগুলো সাধারণত
  programming ভুল বা ভাঙা নিয়ম বোঝায়।
* **`Error`** - JVM-এর গুরুতর সমস্যা। সাধারণ কোডে এগুলো ধরবেন না।

### `throw` আর `throws`

```java norun
static String readConfig(String path) throws IOException {     // declares: may throw IOException
    if (path.isBlank()) {
        throw new IllegalArgumentException("path is blank");    // throw: actually throws
    }
    return Files.readString(Path.of(path));                     // may throw IOException
}
```

`readConfig`-এর caller-কে হয় `IOException` সামলাতে হবে (try/catch), নয়তো নিজেও `throws IOException` ঘোষণা করতে হবে।

### Custom exception

`RuntimeException` (unchecked) বা `Exception` (checked) extend করুন, `super(...)`-এ message দিন, আর কাজের ডেটার জন্য ফিল্ড যোগ
করুন। মূল **cause** ধরে রাখতে নিচু স্তরের exception-কে wrap করুন:

```java norun
catch (SQLException e) {
    throw new OrderStorageException("could not save order " + id, e);   // e becomes the "Caused by:"
}
```

### try-with-resources (Java 7+)

**`AutoCloseable`** implement করা যেকোনো অবজেক্ট (ফাইল, stream, database connection, `Scanner`) `try`-এর পরের বন্ধনীতে ঘোষণা
করা যায়। ব্লক শেষ হলে - স্বাভাবিকভাবে *বা* exception-এ - Java নিজেই খোলার উল্টো ক্রমে `close()` কল করে। এটি লম্বা ও ভুলপ্রবণ
`finally { if (x != null) x.close(); }` কোডের জায়গা নেয়।

## বাস্তব জীবনের উপমা

Checked exception হলো গ্যাস সিলিন্ডারের গায়ের নিরাপত্তা সতর্কবার্তার মতো: আইন (compiler) জোর করে যে প্রতিটি installer সেগুলো পড়বে
এবং পরিকল্পনা রাখবে। Unchecked exception হলো রাঁধুনির আঙুল কেটে যাওয়ার মতো - আগে থেকে কেউ এ নিয়ে চুক্তি লেখে না, কিন্তু ঘটলে
জানাতেই হয়। Custom exception হলো সুনির্দিষ্ট একটি incident report form: "কিছু একটা খারাপ হয়েছে" নয়, বরং "Fridge 3-এর তাপমাত্রা
12°C, সীমা 5°C"। Try-with-resources হলো সেই নিয়ম "যে কল খোলে সে-ই বন্ধ করে, ফোন বাজলেও" - স্বয়ংক্রিয়ভাবে, প্রতিবার।

## ছবিতে ব্যাখ্যা

```text
 try (Connection c = open(); Statement s = c.create()) {     c খোলে, তারপর s
     ... কাজ ... (throw হতে পারে)                               |
 }                                                            v
 -> s.close()   তারপর   c.close()      সবসময়, উল্টো ক্রমে
 -> তারপর exception (থাকলে) catch / caller-এর দিকে এগোয়
```

## কোড উদাহরণ

```java
class InsufficientFundsException extends RuntimeException {
    private final double balance;
    private final double requested;

    InsufficientFundsException(double balance, double requested) {
        super("balance " + balance + ", requested " + requested);
        this.balance = balance;
        this.requested = requested;
    }

    double shortfall() { return requested - balance; }
}

class AuditLog implements AutoCloseable {
    private final String name;

    AuditLog(String name) {
        this.name = name;
        System.out.println("[" + name + "] opened");
    }

    void write(String line) { System.out.println("[" + name + "] " + line); }

    @Override
    public void close() { System.out.println("[" + name + "] closed"); }
}

class Account {
    private double balance;

    Account(double balance) { this.balance = balance; }

    void withdraw(double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amount);
        }
        if (amount > balance) {
            throw new InsufficientFundsException(balance, amount);
        }
        balance -= amount;
    }

    double getBalance() { return balance; }
}

public class Main {

    static void checkedDemo(boolean fail) throws Exception {   // checked: caller must handle
        if (fail) {
            throw new Exception("checked problem");
        }
    }

    public static void main(String[] args) {
        Account acc = new Account(500);
        double[] requests = {200, 800, -5};

        for (double r : requests) {
            try (AuditLog log = new AuditLog("tx-" + (int) r)) {
                acc.withdraw(r);
                log.write("withdrew " + r + ", balance " + acc.getBalance());
            } catch (InsufficientFundsException e) {
                System.out.println("Declined (" + e.getMessage() + "), short by " + e.shortfall());
            } catch (IllegalArgumentException e) {
                System.out.println("Invalid request: " + e.getMessage());
            }
        }

        try {
            checkedDemo(true);
        } catch (Exception e) {
            RuntimeException wrapped = new RuntimeException("demo failed", e);
            System.out.println(wrapped.getMessage() + " <- caused by: " + wrapped.getCause().getMessage());
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `InsufficientFundsException` `RuntimeException`-কে extend করে, `super(...)` দিয়ে পরিষ্কার message বানায় এবং সংখ্যাগুলো ফিল্ডে
   রাখে, তাই handler টেক্সট parse না করেই `shortfall()` হিসাব করতে পারে।
2. `Account.withdraw` দুটি ভিন্ন ভাঙা নিয়মের জন্য দুটি ভিন্ন exception **throw** করে।
3. লুপে `AuditLog` try-with-resources header-এ ঘোষিত। 200-এর অনুরোধে: খোলা হলো, উত্তোলন log হলো, তারপর **নিজে থেকেই বন্ধ** হলো।
4. 800-এর ক্ষেত্রে: `withdraw` throw করে, log **আগে বন্ধ হয়**, তারপরই মিলে যাওয়া catch চলে - তাই
   `Declined (balance 300.0, requested 800.0), short by 500.0`-এর আগে `[tx-800] closed` দেখবেন।
5. -5-এর ক্ষেত্রে `IllegalArgumentException` দিয়ে একই ধাঁচ।
6. `checkedDemo` `throws Exception` ঘোষণা করে, তাই compiler `main`-কে এটি ধরতে বাধ্য করে। আমরা মূলটিকে **cause** রেখে একটি
   `RuntimeException`-এ মুড়ি - এভাবেই বিভিন্ন layer তথ্য না হারিয়ে নিচু স্তরের error অনুবাদ করে।

## আরেকটি উদাহরণ

একটি অ্যাপ একটি setting থেকে server port পড়ে। ভুল setting এমন কিছু যা থেকে caller recover করতে পারে (default ব্যবহার করে), তাই এবার
custom exception-টি **checked**।

```java
class ConfigException extends Exception {             // checked: callers must deal with it
    ConfigException(String message, Throwable cause) {
        super(message, cause);
    }
}

public class Main {

    static int readPort(String value) throws ConfigException {
        try {
            int port = Integer.parseInt(value);
            if (port < 1 || port > 65535) {
                throw new ConfigException("port out of range: " + port, null);
            }
            return port;
        } catch (NumberFormatException e) {
            throw new ConfigException("port is not a number: " + value, e);    // wrap the cause
        }
    }

    public static void main(String[] args) {
        String[] settings = {"8080", "eighty", "70000"};
        for (String setting : settings) {
            int port;
            try {
                port = readPort(setting);
            } catch (ConfigException e) {
                System.out.println("warning: " + e.getMessage() + " (cause: "
                        + (e.getCause() == null ? "none" : e.getCause().getClass().getSimpleName()) + ")");
                port = 3000;                          // recover with a default
            }
            System.out.println("using port " + port);
        }
    }
}
```

এখানে নতুন যা আছে:

* `ConfigException` `Exception`-কে extend করে, তাই `readPort`-কে `throws ConfigException` লিখতে হয় এবং `main`-কে ধরতে হয়।
* নিচু স্তরের `NumberFormatException` একটি অর্থবহ type-এ অনুবাদ হয়, আর cause হিসেবে রাখা থাকে।
* Handler একটি default বেছে নিয়ে **recover** করে। Checked exception ঠিক এই পরিস্থিতিতেই তার জায়গা পাওয়ার যোগ্য।
* আউটপুট: `using port 8080`; তারপর `warning: port is not a number: eighty (cause: NumberFormatException)` আর
  `using port 3000`; তারপর `warning: port out of range: 70000 (cause: none)` আর `using port 3000`।

## সাধারণ ভুলগুলো

* Checked exception নিয়ে **compiler-কে চুপ করাতে `catch (Exception e) {}`** লেখা। হয় সামলান, নয়তো `throws` ঘোষণা করুন।
* **Cause হারানো।** `throw new MyException(e.getMessage())` মূল stack trace ফেলে দেয়; `e`-কে cause হিসেবে পাঠান।
* **ঝাপসা custom exception।** `MyException("error")` কাউকে সাহায্য করে না। জড়িত মানগুলো লিখুন।
* **Programming ভুলের জন্য checked exception।** অবৈধ argument আর ভাঙা invariant unchecked
  (`IllegalArgumentException`, `IllegalStateException`)।
* **`finally`-তে হাতে resource বন্ধ করা।** `close()` নিজে throw করলে ভুল করা সহজ। Try-with-resources ব্যবহার করুন।
* **`Throwable` বা `Error` ধরা।** Catch ব্লকে আপনি `OutOfMemoryError` ঠিক করতে পারবেন না।
* **`finally` থেকে throw করা।** এটি মূল exception-টিকে প্রতিস্থাপন করে, যা তখন হারিয়ে যায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নিজের type।** Message constructor সহ `class EmptyCartException extends RuntimeException` বানান, `"cart is empty"` দিয়ে
   throw করে ধরুন। *প্রত্যাশিত:* `cart is empty`।
2. **ঘোষণা করুন।** `static void save(String name) throws Exception` লিখুন যা ফাঁকা নামের জন্য `new Exception("no name")` throw
   করে। `""` দিয়ে কল করে ধরুন। *প্রত্যাশিত:* `no name`।
3. **স্বয়ংক্রিয় বন্ধ।** এমন একটি `AutoCloseable` ক্লাস লিখুন যা `close()`-এ `closed` প্রিন্ট করে। Try-with-resources-এ ব্যবহার করুন
   এবং ভেতরে `working` প্রিন্ট করুন। *প্রত্যাশিত:* `working` তারপর `closed`।

অনুশীলন 2 থেকে `catch` সরিয়ে unreported exception নিয়ে compiler-এর message পড়ুন।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট "লাইব্রেরি ধার" মডিউল বানান: custom unchecked exception `BookNotFoundException` (চাওয়া title রাখে) এবং
`LoanLimitExceededException` (member-এর নাম আর সীমা রাখে)। `borrow(String member, String title)` সহ একটি `Library` ক্লাস
এগুলো throw করবে। প্রতিটি borrow কল এমন try-with-resources-এ মুড়ুন যা আপনার নিজের `LoanReceipt implements AutoCloseable`
ব্যবহার করে (`close()`-এ "receipt printed" প্রিন্ট করে)। প্রতিটি পথ চালিয়ে দেখতে পাঁচটি borrow চেষ্টা করুন এবং যাচাই করুন যে
ব্যর্থতাতেও রসিদ সবসময় প্রিন্ট হয়।

## সারসংক্ষেপ

* `Throwable` → `Error` (ধরবেন না) আর `Exception`; `RuntimeException` ও তার subclass **unchecked**, বাকি `Exception`
  **checked**।
* Checked exception ধরতে হবে অথবা `throws` দিয়ে ঘোষণা করতে হবে; `throw` একটি exception অবজেক্ট ছোড়ে।
* Custom exception বহন করে domain-নির্দিষ্ট নাম, পরিষ্কার message, কাজের ফিল্ড আর মূল cause।
* try-with-resources প্রতিটি `AutoCloseable` স্বয়ংক্রিয়ভাবে, উল্টো ক্রমে, ব্যর্থতাতেও বন্ধ করে।
* কখনো exception গিলবেন না, কখনো cause হারাবেন না।
* আপনি OOP ধাপ শেষ করেছেন! পরের ধাপ: Collections Framework আর অন্যান্য advanced Java হাতিয়ার।
