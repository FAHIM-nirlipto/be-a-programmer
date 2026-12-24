---
title: JDK 21 ইনস্টল করা এবং টুল গুছিয়ে নেওয়া
objectives:
  - Windows, Linux বা macOS-এ JDK 21 ইনস্টল করে টার্মিনাল থেকে তা যাচাই করতে পারবেন।
  - JAVA_HOME ও PATH ঠিকভাবে সেট করতে পারবেন এবং কোনটি কেন দরকার তা বুঝিয়ে বলতে পারবেন।
  - javac ও java দিয়ে, এবং single-file launcher দিয়ে প্রোগ্রাম compile ও রান করতে পারবেন।
  - IntelliJ IDEA বা VS Code-এ একটি জাভা প্রজেক্ট খুলে রান করতে পারবেন।
quiz:
  - question: "আপনি `javac -version` লিখলেন, আর টার্মিনাল বলল \"javac is not recognized\" (বা \"command not found\")। সবচেয়ে সম্ভাব্য কারণ কী?"
    options:
      - "আপনার জাভা কোডে syntax error আছে"
      - "JDK-র bin ফোল্ডারটি আপনার PATH-এ নেই (অথবা কোনো JDK ইনস্টলই করা নেই)"
      - "javac শুধু IntelliJ-এর ভেতরে কাজ করে"
      - "compile করতে ইন্টারনেট সংযোগ লাগে"
    explanation: শেল PATH-এ লেখা ফোল্ডারগুলো খুঁজে প্রোগ্রাম বের করে। JDK-র bin ফোল্ডার সেখানে না থাকলে javac পাওয়া যায় না।
  - question: JAVA_HOME কোথায় নির্দেশ করা উচিত?
    options:
      - "JDK-র ভেতরের bin ফোল্ডার, যেমন C:\\Java\\jdk-21\\bin"
      - "JDK ইনস্টলেশনের মূল ফোল্ডারটি, যেমন C:\\Java\\jdk-21"
      - "যে ফোল্ডারে আপনার Main.java আছে"
      - "IntelliJ ইনস্টলেশনের ফোল্ডার"
    explanation: JAVA_HOME হলো JDK-র রুট ফোল্ডার। Maven ও Gradle-এর মতো টুল নিজেরাই \bin জুড়ে নেয়। PATH-এ যোগ করতে হয় bin ফোল্ডারটি।
  - question: কোন কমান্ড একটি single-file প্রোগ্রামকে এক ধাপে compile করে এবং রানও করে (Java 11+)?
    options: ["javac Main", "java Main.java", "run Main.java", "jar Main.java"]
    explanation: source-file launcher Main.java-কে মেমরিতে compile করে রান করে, কোনো .class ফাইল রেখে যায় না। ছোট পরীক্ষা-নিরীক্ষার জন্য চমৎকার।
  - question: "`javac Main.java` সফল হওয়ার পর আপনি এই প্রোগ্রাম নিয়ে `java Main` চালালেন। কী প্রিন্ট হবে?"
    explanation: javac Main.class তৈরি করেছে; java Main সেটি রান করে লেখাটি প্রিন্ট করেছে।
  - question: ঠিকভাবে ইনস্টল করা JDK 21-এ এটি কী প্রিন্ট করবে?
    explanation: প্রতিটি জাভা রিলিজের নিজস্ব class file version আছে। Java 17 সর্বোচ্চ 61 পর্যন্ত, আর Java 21 সর্বোচ্চ 65 পর্যন্ত লিখতে ও চালাতে পারে।
  - question: "`javac` দিয়ে প্রোগ্রাম ঠিকঠাক compile হলো, কিন্তু `java Main` `UnsupportedClassVersionError` দিয়ে ব্যর্থ হলো। সবচেয়ে সম্ভাব্য কারণ কী?"
    options:
      - "source code-এ একটি semicolon বাদ পড়েছে"
      - "javac আর java আলাদা আলাদা JDK ভার্সনের, এবং java-টি পুরোনো"
      - "Main.java ভুল ফোল্ডারে আছে"
      - "JAVA_HOME-এ একটি space আছে"
    explanation: নতুন javac এমন class file লিখেছে যা পুরোনো java পড়তে পারে না। `javac -version` আর `java -version` মিলিয়ে দেখুন এবং PATH-এর ক্রম ঠিক করুন।
exercise:
  prompt: >
    JDK ইনস্টল করার পর যে "installation check" প্রোগ্রামটি চালাবেন, সেটি লিখুন। প্রথম লাইনে হুবহু `JDK works!` এবং
    দ্বিতীয় লাইনে `Running on Java 21` প্রিন্ট করতে হবে। 21 নিজে হাতে না লিখে major version-টি
    `Runtime.version().feature()` থেকে নিন।
  hint: '"Running on Java " + Runtime.version().feature() দ্বিতীয় লাইনটি তৈরি করে।'
---

## কেন এটা গুরুত্বপূর্ণ

এই একাডেমির ব্রাউজার playground শেখার জন্য দারুণ, কিন্তু আসল জাভার কাজ হয় আপনার নিজের মেশিনে: টার্মিনালে, IDE-তে,
Maven ও Gradle-এর মতো build tool দিয়ে। প্রথম কয়েক মাসের প্রায় সব "আমার প্রজেক্ট চালু হচ্ছে না" সমস্যার মূলে থাকে
ভাঙা ইনস্টলেশন - ভুল জাভা ভার্সন, `JAVA_HOME` না থাকা, কিংবা `PATH`-এ দুটো JDK-র ঠেলাঠেলি। এখন মন দিয়ে ত্রিশটা মিনিট
খরচ করলে পরে অনেক দিনের বিভ্রান্তি থেকে বাঁচবেন।

## সহজ ব্যাখ্যা

জাভা সেটআপ করা মানে চারটি ধাপ:

1. **একটি JDK 21 build ইনস্টল করুন** (আমরা adoptium.net থেকে Eclipse Temurin নিতে বলি; Oracle OpenJDK, Amazon
   Corretto এবং Microsoft Build of OpenJDK-ও ভালো এবং বিনামূল্যে পাওয়া যায়)।
2. **`JAVA_HOME` সেট করুন** - এটি একটি environment variable, যাতে JDK-র রুট ফোল্ডারের ঠিকানা থাকে। build tool ও IDE
   এটি পড়ে।
3. **`JAVA_HOME/bin` আপনার `PATH`-এ যোগ করুন** - যাতে টার্মিনাল `java`, `javac` ও `jshell` খুঁজে পায়।
4. `java -version` ও `javac -version` দিয়ে **যাচাই করুন**। দুটোতেই 21 দেখাতে হবে।

### Windows 10/11

* Temurin 21-এর **.msi** installer (x64) ডাউনলোড করুন। ইনস্টলেশনের সময় *Set JAVA_HOME variable* এবং *Add to PATH*
  অপশন দুটো চালু করে দিন।
* অথবা winget দিয়ে: `winget install EclipseAdoptium.Temurin.21.JDK`।
* হাতে সেটআপ (zip ইনস্টল): খুলুন *Start → "Edit the system environment variables" → Environment Variables*।
  `JAVA_HOME` = `C:\Program Files\Eclipse Adoptium\jdk-21.x.x-hotspot` তৈরি করুন (আপনার আসল ফোল্ডারটি দিন), তারপর
  `Path` সম্পাদনা করে `%JAVA_HOME%\bin` যোগ করুন। পুরোনো যেকোনো জাভা এন্ট্রির ওপরে এটিকে তুলে দিন।
* টার্মিনাল **বন্ধ করে আবার খুলুন** - environment-এর পরিবর্তন শুধু নতুন উইন্ডোতে পৌঁছায়।

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install openjdk-21-jdk
# JAVA_HOME (add to ~/.bashrc or ~/.zshrc):
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export PATH="$JAVA_HOME/bin:$PATH"
```

Fedora-তে ব্যবহার করুন `sudo dnf install java-21-openjdk-devel`। একাধিক JDK ইনস্টল থাকলে `sudo update-alternatives
--config java` দিয়ে ডিফল্টটি বেছে নেওয়া যায়। ভার্সন বদলাবদলি করার জন্য SDKMAN (`sdk install java 21-tem`) বেশ কাজের
টুল।

### macOS

```bash
brew install --cask temurin@21
# add to ~/.zshrc:
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
export PATH="$JAVA_HOME/bin:$PATH"
```

অথবা adoptium.net থেকে `.pkg` installer ডাউনলোড করুন (Apple Silicon M-series Mac-এর জন্য *aarch64*, Intel Mac-এর
জন্য *x64*)।

### যাচাই (সব সিস্টেমে)

```bash
java -version      # openjdk version "21.0.x" ...
javac -version     # javac 21.0.x
echo $JAVA_HOME    # Windows PowerShell: echo $env:JAVA_HOME
```

## বাস্তব জীবনের উপমা

JDK ইনস্টল করা অনেকটা নতুন ওয়ার্কশপে টুলবক্স নিয়ে যাওয়ার মতো। শুধু টুলবক্স (installer) কিনলেই হয় না। দরজায় একটা
সাইনবোর্ডও লাগাতে হয় যে টুলবক্সটা কোথায় আছে (`JAVA_HOME`), যাতে Maven আর IntelliJ-এর মতো বাইরের কর্মীরা খুঁজে পায়।
আর সবচেয়ে বেশি লাগে এমন যন্ত্রগুলো কাজের টেবিলের পাশের দেয়ালে ঝুলিয়ে রাখেন (`PATH`), যাতে `javac` নিতে বারবার
স্টোররুমে যেতে না হয়। আশপাশে যদি পুরোনো দুটো টুলবক্সও পড়ে থাকে, তাহলে নিশ্চিত করতে হবে সবাই যেন সঠিকটার দিকেই হাত
বাড়ায়।

## ছবিতে ব্যাখ্যা

```text
 JAVA_HOME = C:\Program Files\Eclipse Adoptium\jdk-21.0.5-hotspot
                    |
                    +-- bin\       <-- add THIS to PATH
                    |     java.exe  javac.exe  jar.exe  jshell.exe
                    +-- lib\       (standard library modules)
                    +-- conf\

 Terminal: "javac"  -> searches each PATH folder in order -> finds JAVA_HOME\bin\javac.exe
```

## কোড উদাহরণ

`java-practice` নামের মতো একটি ফোল্ডার বানান, তার ভেতরে এটি `Main.java` নামে সেভ করুন, তারপর ওই ফোল্ডারে টার্মিনাল
খুলে নিচের কমান্ডগুলো চালান। (চাইলে এখানেই **Run** চাপতে পারেন।)

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("JDK is installed correctly.");
        System.out.println("Java home: " + System.getProperty("java.home"));
        System.out.println("Version  : " + Runtime.version());
    }
}
```

```bash
javac Main.java      # compile: creates Main.class
java Main            # run the class (no .class extension!)
java Main.java       # Java 11+: compile in memory and run, one step
```

### IDE

* **IntelliJ IDEA Community Edition** (বিনামূল্যে, jetbrains.com থেকে): *New Project → Java*, JDK dropdown থেকে
  *JDK 21* বেছে নিন (চাইলে সে নিজেই ডাউনলোড করে দিতে পারে), *Add sample code*-এ টিক দিন, তারপর `main`-এর পাশের সবুজ ▶
  চিহ্নে ক্লিক করুন। "Project JDK is not defined" দেখলে *File → Project Structure → Project* খুলে JDK 21 নির্বাচন
  করুন।
* **VS Code**: (Microsoft-এর) *Extension Pack for Java* ইনস্টল করুন। আপনার ফোল্ডার খুলুন, `Main.java` খুলুন এবং
  `main`-এর ওপরের *Run*-এ ক্লিক করুন। extension-টি `JAVA_HOME` পড়ে; কোন JDK ব্যবহার করছে তা *Java: Configure Java
  Runtime* কমান্ডে দেখা যায়।

## ধাপে ধাপে বিশ্লেষণ

1. `javac Main.java` - শেল `PATH` খুঁজে `JAVA_HOME\bin`-এ `javac` পায় এবং compile করে। কোনো আউটপুট না এলে বুঝবেন সফল
   হয়েছে; ফোল্ডারে একটি নতুন `Main.class` দেখা যাবে।
2. `java Main` - একটি JVM চালু করে `Main` ক্লাসটি রান করে। আপনি দেন **ক্লাসের নাম**, ফাইলের নাম নয়; তাই
   `java Main.class` লিখলে error হবে।
3. `System.getProperty("java.home")` আসলে কোন JDK চলছে তা প্রিন্ট করে - "ভুল জাভা" সমস্যা ধরার জন্য একদম আদর্শ।
4. `Runtime.version()` পুরো ভার্সন প্রিন্ট করে, যেমন `21.0.5+11-LTS`।
5. `java Main.java` ব্যবহার করে **source-file launcher**: সে মেমরিতে compile করে সঙ্গে সঙ্গে রান করে। দ্রুত
   পরীক্ষার জন্য এটি ব্যবহার করুন; আসল প্রজেক্টে `javac` (বা Maven/Gradle) ব্যবহার হয়, যাতে compile করা ক্লাসগুলো
   প্যাকেজ করা যায়।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি দেখিয়েছে জাভা *কোথায়* আছে। এবারেরটি অন্য একটি প্রশ্নের উত্তর দেয়, যা সহকর্মীর মেশিনে প্রায়ই ওঠে:
*এটা কি পূর্ণ JDK, আর এটি কোন class file চালাতে পারে?* এটিকে `Main.java` নামে সেভ করে `java Main.java` দিয়ে চালান।

```java
import javax.tools.ToolProvider;

public class Main {
    public static void main(String[] args) {
        // the major version of the Java that is running this program
        int major = Runtime.version().feature();

        // a compiler object exists only when a full JDK is running
        boolean hasCompiler = ToolProvider.getSystemJavaCompiler() != null;

        // the newest class file format this Java can read
        String classVersion = System.getProperty("java.class.version");

        System.out.println("Running Java " + major);
        System.out.println("Compiler available: " + hasCompiler);
        System.out.println("Class file version: " + classVersion);
    }
}
```

এখানে নতুন যা আছে:

* **`ToolProvider.getSystemJavaCompiler()`** আপনাকে JDK-র ভেতরে থাকা compiler-টি দেয়। শুধু runtime ইনস্টল করা
  থাকলে এটি `null` ফেরত দেয়, মানে "এখানে কোনো compiler নেই"।
* **Class file version** হলো প্রতিটি `.class` ফাইলে ছাপ দেওয়া একটি সংখ্যা। Java 21 ব্যবহার করে `65`; Java 17 ব্যবহার
  করে `61`। পুরোনো `java` নতুন ফাইল নিতে অস্বীকার করে `UnsupportedClassVersionError` দিয়ে - এক মেশিনে দুটো JDK থাকার
  চিরচেনা লক্ষণ।
* ওপরের **`import`** compiler-কে জানায় `ToolProvider` কোথা থেকে আসছে।
* JDK 21-এ আউটপুট হুবহু তিন লাইনে `Running Java 21`, `Compiler available: true` এবং `Class file version: 65.0`।

## সাধারণ ভুলগুলো

* environment variable বদলানোর পর **টার্মিনাল আবার না খোলা**। পুরোনো উইন্ডোতে এখনও পুরোনো `PATH`-ই থাকে।
* **`JAVA_HOME`-কে `bin` ফোল্ডারে নির্দেশ করা।** এটি হতে হবে JDK-র রুট; `bin` ফোল্ডার যায় `PATH`-এ।
* **`PATH`-এ আগে থেকে পুরোনো জাভা থাকা।** Windows-এ `C:\Program Files\Common Files\Oracle\Java\javapath` আপনার
  JDK-কে আড়াল করে দিতে পারে। সব মিল ক্রমানুসারে দেখতে `where java` (Windows) বা `which -a java` (Linux/macOS) চালান।
* **`java Main.class` বা `java main` চালানো।** হুবহু ক্লাসের নামটি দিন, ছোট-বড় হাতের অক্ষর মিলিয়ে: `java Main`।
* **ফাইল `Main.java.txt` নামে সেভ হওয়া।** Windows ডিফল্টভাবে পরিচিত extension লুকিয়ে রাখে; Explorer-এ *File name
  extensions* চালু করুন।
* **IDE আর টার্মিনালে আলাদা JDK ব্যবহার হওয়া।** IDE-তে প্রজেক্টের SDK সেটিং দেখে নিন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আপনার নিজের মেশিনের টার্মিনালে করুন।

1. **সবগুলো জাভা খুঁজুন।** `where java` (Windows) বা `which -a java` (Linux/macOS) চালান। *প্রত্যাশিত:* তালিকার
   প্রথম লাইনটি আপনার JDK 21 ফোল্ডারের ভেতরের।
2. **ইচ্ছে করে একটি চিরচেনা ভুল করুন।** `javac` দিয়ে `Main.java` compile করে তারপর `java Main.class` চালান।
   *প্রত্যাশিত:* `Error: Could not find or load main class Main.class`।
3. **পুরোনো জাভার জন্য compile করুন।** `javac --release 17 Main.java` চালান, তারপর `javap -v Main.class` চালিয়ে
   ওপরের দিকে দেখুন। *প্রত্যাশিত:* `major version: 61`।

কোনো কমান্ড অদ্ভুত আচরণ করলে আগে `java -version` ও `javac -version` চালান - সেটআপের বেশিরভাগ ধাঁধা ওই দুই লাইনেই
মিটে যায়।

## ছোট অ্যাসাইনমেন্ট

আপনার মেশিনে JDK 21 ইনস্টল করুন। `java -version`, `javac -version` এবং আপনার `JAVA_HOME`-এর মান - এগুলোর স্ক্রিনশট
নিন (বা লেখা কপি করে রাখুন)। কোড উদাহরণ থেকে `Main.java` তৈরি করুন, `javac` দিয়ে compile করুন, ফোল্ডারের তালিকা দেখে
`Main.class` আছে কি না দেখুন, `java Main` দিয়ে চালান, তারপর `Main.class` মুছে `java Main.java` চালান। শেষে একই ফোল্ডার
IntelliJ বা VS Code-এ খুলে সেখানেও রান করুন। কোনো error পেলে সেটি কী ছিল আর কীভাবে ঠিক করলেন, এক বাক্যে লিখে রাখুন -
ওই নোট পরে অন্যদের সাহায্য করতে আপনার কাজে লাগবে।

## সারসংক্ষেপ

* **JDK 21** build (Temurin, Oracle OpenJDK, Corretto, Microsoft) ইনস্টল করুন - শুধু runtime নয়।
* `JAVA_HOME` = JDK-র রুট ফোল্ডার; `JAVA_HOME/bin` যোগ করুন `PATH`-এ; টার্মিনাল আবার খুলুন।
* `java -version` ও `javac -version` দিয়ে যাচাই করুন; দুটোতেই 21 দেখাতে হবে।
* প্রথমে `javac Main.java` তারপর `java Main`, অথবা এক ধাপে চালাতে `java Main.java`।
* IntelliJ IDEA Community এবং Java Extension Pack-সহ VS Code - দুটোই চমৎকার ও বিনামূল্যের IDE।
* এরপর: আপনার প্রথম সত্যিকারের প্রোগ্রাম Hello World লিখে লাইন ধরে ধরে বুঝে নেওয়া।
