---
title: "Date and Time API"
objectives:
  - "কাজ অনুযায়ী সঠিক type বেছে নেওয়া - LocalDate, LocalDateTime, ZonedDateTime বা Instant।"
  - "DateTimeFormatter দিয়ে তারিখ parse ও format করা।"
  - "plusDays, Period, Duration এবং ChronoUnit দিয়ে তারিখের হিসাব করা।"
  - "Asia/Dhaka ও UTC এর মতো time zone এর মধ্যে সঠিকভাবে রূপান্তর করা।"
quiz:
  - question: একজন ছাত্রের জন্মদিন রাখতে কোন type সবচেয়ে উপযুক্ত?
    options: ["Instant", "LocalDate", "ZonedDateTime", "long milliseconds"]
    explanation: জন্মদিন হলো সময় ও time zone ছাড়া ক্যালেন্ডারের একটি তারিখ - ঠিক LocalDate।
  - question: এটি কী প্রিন্ট করে?
    explanation: ফেব্রুয়ারি 2024 এ 31 তারিখ নেই, তাই API শেষ বৈধ দিনে নামিয়ে আনে। 2024 leap year, তাই সেটি 29 তারিখ।
  - question: "\"এই পেমেন্টটি ঠিক কোন মুহূর্তে হলো\" তা audit log এ রাখতে কোন type ব্যবহার করা উচিত?"
    options: ["LocalDateTime", "LocalDate", "Instant", "String"]
    explanation: Instant হলো বৈশ্বিক timeline (UTC) এর একটি বিন্দু। LocalDateTime এর কোনো zone নেই, তাই ঢাকার 10:00 আর লন্ডনের 10:00 হুবহু একই দেখাত।
  - question: এটি কী প্রিন্ট করে?
    explanation: between a (সহ) থেকে b (বাদে) পর্যন্ত গোনে - 30 দিন। 2025 সালের 1 মার্চ ছিল শনিবার।
  - question: java.util.Date আর SimpleDateFormat এর মূল সমস্যা কী?
    options:
      - "এগুলো আর নেই"
      - "এগুলো mutable, বিভ্রান্তিকরভাবে নকশা করা, আর SimpleDateFormat thread-safe নয়"
      - "এগুলো কেবল UTC zone এ কাজ করে"
      - "এগুলো 2038 এর পরের বছর প্রকাশ করতে পারে না"
    explanation: পুরোনো class গুলো mutable ও ভুলপ্রবণ (Calendar এ মাস শুরু হয় 0 থেকে)। java.time এর type গুলো immutable ও thread-safe।
  - question: এটি কী প্রিন্ট করে?
    explanation: LocalDate immutable। প্রথম plusDays এর ফলাফল ফেলে দেওয়া হয়, তাই d অপরিবর্তিত; দ্বিতীয় ফলাফলটি সরাসরি প্রিন্ট হয়।
  - question: একটি বাস ঢাকা ছাড়ে 23:00 টায় এবং পরদিন 05:00 টায় সিলেটে পৌঁছায়। কোন হিসাব 6 ঘণ্টার যাত্রাসময় দেবে?
    options:
      - "Duration.between(LocalTime.of(23, 0), LocalTime.of(5, 0))"
      - "দুই তারিখ সহ দুটি LocalDateTime মানের Duration.between"
      - "দুই তারিখের Period.between"
      - "ঘণ্টার সংখ্যা বিয়োগ, 5 - 23"
    explanation: LocalTime এ কোনো তারিখ নেই, তাই 05:00 কে 23:00 এর আগের মনে হয় এবং ফল আসে -18 ঘণ্টা। দুই তারিখ দিলে ফল 6 ঘণ্টা। Period শুধু বছর, মাস আর দিন গোনে।
exercise:
  prompt: >
    একটি লাইব্রেরি নির্দিষ্ট দিনের জন্য বই ধার দেয়। ইনপুট: এক লাইনে `dd/MM/yyyy` format এ ধারের তারিখ আর ধারের দিনসংখ্যা
    (যেমন `25/12/2025 14`)। ফেরতের তারিখ ISO format এ এবং তারপর সপ্তাহের বার প্রিন্ট করুন, যেমন
    `2026-01-08 THURSDAY`। starter কোড দিনগুলো হাতে হাতে মাসের দিনের সাথে যোগ করে এবং মাসের শেষে ভেঙে পড়ে - এর বদলে
    java.time API ব্যবহার করুন।
  hint: DateTimeFormatter.ofPattern("dd/MM/yyyy") দিয়ে parse করুন, তারপর plusDays আর getDayOfWeek ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

তারিখ সহজ দেখায়, যতক্ষণ না আর সহজ থাকে না। মাসে 28 থেকে 31 দিন, leap year আছে, বাংলাদেশ UTC+6 আর লন্ডনের গ্রাহক
daylight saving অনুযায়ী UTC+0 বা UTC+1, আর Frankfurt এর সার্ভার হয়তো আরেক zone এ চলছে। এই এলাকার বাস্তব বাগের মধ্যে
আছে এক দিন আগে মেয়াদ ফুরানো subscription, সন্ধ্যা 6টার পরের সব অর্ডার বাদ পড়া রিপোর্ট, আর "2025-13-01" তারিখের ইনভয়েস।
এই ভুলগুলো কঠিন করে তুলতে Java 8 এ এসেছে `java.time` প্যাকেজ। নতুন কোডে আপনার এটিই একমাত্র date API হওয়া উচিত।

## সহজ ব্যাখ্যা

"আমি ঠিক কী বর্ণনা করছি?" প্রশ্ন করে type বেছে নিন:

| Type | কী বর্ণনা করে | উদাহরণ |
|---|---|---|
| `LocalDate` | ক্যালেন্ডারের তারিখ, সময় নেই, zone নেই | জন্মদিন `2010-03-14` |
| `LocalTime` | দিনের একটি সময়, তারিখ নেই | দোকান খোলে `09:30` |
| `LocalDateTime` | তারিখ + সময়, কিন্তু **zone নেই** | "পরীক্ষা শুরু 2025-11-20 10:00" (স্থানীয় অর্থে) |
| `ZonedDateTime` | তারিখ + সময় + zone (`Asia/Dhaka`) | অনেক দেশের মানুষ যোগ দেয় এমন মিটিং |
| `Instant` | বৈশ্বিক timeline (UTC) এর একটি নির্দিষ্ট বিন্দু | ডেটাবেসে "payment captured" timestamp |
| `Duration` | সেকেন্ড/ন্যানোতে সময়ের পরিমাণ | "রিকোয়েস্টে লেগেছে 350 ms" |
| `Period` | বছর/মাস/দিনে পরিমাণ | "ঋণের মেয়াদ 3 মাস" |

সবগুলোই **immutable**: `date.plusDays(1)` একটি *নতুন* তারিখ ফেরত দেয়, `date` যেমন ছিল তেমনই থাকে।

**Format ও parse** করা হয় `DateTimeFormatter` দিয়ে। ISO format (`2025-11-20`) কোনো ঝামেলা ছাড়াই `toString()` আর
`parse()` দিয়ে চলে; নিজস্ব আকারের জন্য pattern লাগে, যেমন `ofPattern("dd/MM/yyyy HH:mm")`। pattern এ `MM` মাস আর `mm`
মিনিট; `HH` 0-23 ঘণ্টা আর `hh` 1-12।

**Zone**: মুহূর্তগুলো `Instant` (UTC) হিসেবে জমা রাখুন, আর কেবল মানুষকে দেখানোর সময় `ZoneId.of("Asia/Dhaka")` দিয়ে
`ZonedDateTime` এ রূপান্তর করুন।

## বাস্তব জীবনের উপমা

`LocalDate` হলো দেওয়াল ক্যালেন্ডারে ছাপা তারিখ - একই কাগজের ক্যালেন্ডার ঢাকায় আর টরন্টোয় ঝোলে, time zone নিয়ে কিছুই বলে
না। `Instant` হলো রকেট উৎক্ষেপণের মুহূর্ত: পুরো পৃথিবীর ভাগ করা একটিই মুহূর্ত, যদিও ঢাকা আর টরন্টোর ঘড়ি তাকে ভিন্ন ঘণ্টা
দেখায়। `ZonedDateTime` হলো ঢাকার টিভি চ্যানেলে সেই উৎক্ষেপণের ঘোষণা: ভাগ করা মুহূর্তটি ঢাকার ঘড়ির সময়ে অনুবাদ করা।

## ছবিতে ব্যাখ্যা

```text
                   বৈশ্বিক timeline এর একটি মুহূর্ত
 Instant:          2025-11-20T04:00:00Z  (UTC)
                         |
          +--------------+---------------+
          | atZone(Asia/Dhaka)           | atZone(Europe/London)
          v                              v
 ZonedDateTime:  2025-11-20T10:00+06:00   2025-11-20T04:00Z
          | toLocalDateTime()            (একই instant, ভিন্ন দেওয়াল ঘড়ি)
          v
 LocalDateTime:  2025-11-20T10:00   <- zone হারিয়ে গেছে!
```

## কোড উদাহরণ

```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

public class Main {
    public static void main(String[] args) {
        // Calendar dates
        LocalDate admission = LocalDate.of(2025, 1, 15);
        LocalDate exam = admission.plusMonths(10).withDayOfMonth(20);
        System.out.println("Exam: " + exam + " (" + exam.getDayOfWeek() + ")");
        System.out.println("Days until exam: " + ChronoUnit.DAYS.between(admission, exam));

        // Period: human units
        LocalDate birthday = LocalDate.of(2010, 3, 14);
        Period age = Period.between(birthday, LocalDate.of(2025, 11, 20));
        System.out.println("Age: " + age.getYears() + " years " + age.getMonths() + " months");

        // Parsing and formatting
        DateTimeFormatter bd = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        LocalDateTime classStart = LocalDateTime.parse("20/11/2025 10:00", bd);
        System.out.println("ISO: " + classStart + ", back: " + classStart.format(bd));

        // Time zones: the same moment in two places
        ZonedDateTime dhaka = classStart.atZone(ZoneId.of("Asia/Dhaka"));
        Instant moment = dhaka.toInstant();
        ZonedDateTime london = moment.atZone(ZoneId.of("Europe/London"));
        System.out.println("UTC: " + moment);
        System.out.println("London: " + london.toLocalTime());

        // Duration: machine units
        Duration lesson = Duration.ofMinutes(95);
        System.out.println("Lesson: " + lesson + " = " + lesson.toHours() + "h " + lesson.toMinutesPart() + "m");
        System.out.println("Ends at: " + classStart.plus(lesson).toLocalTime());
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `LocalDate.of(2025, 1, 15)` - মাস গোনা হয় 1 থেকে (পুরোনো `Calendar` এর মতো নয়, যেখানে জানুয়ারি ছিল 0)।
2. `plusMonths(10).withDayOfMonth(20)` নতুন অবজেক্ট ফেরত দেয়; `admission` কখনো বদলায় না। ফলাফল: `2025-11-20`, একটি
   `THURSDAY`, আর `ChronoUnit.DAYS.between` গোনে `309` দিন।
3. `Period.between` বছর, মাস ও দিন আলাদা করে দেয়: `15 years 8 months`।
4. `LocalDateTime.parse(text, formatter)` বাংলাদেশি `dd/MM/yyyy` ধাঁচ পড়ে; `toString()` ISO প্রিন্ট করে
   (`2025-11-20T10:00`) আর `format(bd)` আবার আগের আকারে ফেরায়।
5. `atZone(Asia/Dhaka)` বলে "এই ঘড়ির সময়টি ঢাকার"। `toInstant()` UTC তে রূপান্তর করে: `2025-11-20T04:00:00Z`, আর
   লন্ডনে (নভেম্বরে UTC+0) একই মুহূর্ত `04:00`।
6. `Duration.ofMinutes(95)` প্রিন্ট হয় `PT1H35M` (ISO-8601)। `toMinutesPart()` বাকি থাকা 35 মিনিট দেয়। শুরুর সময়ের
   সাথে যোগ করলে হয় `11:35`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি মুহূর্তকে বিভিন্ন zone এ রূপান্তর করেছি। এবার এমন একটি সমস্যা যা প্রতিটি subscription ব্যবসার আছে:
**একজন গ্রাহক 31 জানুয়ারি যোগ দেন এবং প্রতি মাসে টাকা দেন**। ফেব্রুয়ারিতে billing date কবে, আর মার্চে? সাথে সপ্তাহান্তে
(বাংলাদেশে শুক্র ও শনিবার) পড়া পেমেন্টের জন্য অফিস প্রথম কোন দিন খোলা, সেটিও বের করা হয়।

```java
import java.time.*;
import java.util.*;

public class Main {
    static LocalDate nextWorkingDay(LocalDate d) {
        while (d.getDayOfWeek() == DayOfWeek.FRIDAY || d.getDayOfWeek() == DayOfWeek.SATURDAY) {
            d = d.plusDays(1);
        }
        return d;
    }

    public static void main(String[] args) {
        LocalDate joined = LocalDate.of(2025, 1, 31);

        // Wrong: each step starts from the already shortened date
        LocalDate drifting = joined;
        List<LocalDate> wrong = new ArrayList<>();
        for (int i = 1; i <= 3; i++) {
            drifting = drifting.plusMonths(1);
            wrong.add(drifting);
        }
        System.out.println("Chained:  " + wrong);

        // Right: always count from the original date
        List<LocalDate> right = new ArrayList<>();
        for (int i = 1; i <= 3; i++) {
            right.add(joined.plusMonths(i));
        }
        System.out.println("Anchored: " + right);

        for (LocalDate due : right) {
            System.out.println(due + " " + due.getDayOfWeek() + " -> pay on " + nextWorkingDay(due));
        }
    }
}
```

এখানে নতুন যা আছে:

* `plusMonths` শেষ বৈধ দিনে নামিয়ে আনে। আপনি যদি *ফলাফলের* সাথেই যোগ করতে থাকেন, একটি ছোট ফেব্রুয়ারি পরের সব বিলকে 28
  তারিখে সরিয়ে দেয়: `Chained:  [2025-02-28, 2025-03-28, 2025-04-28]`।
* মূল তারিখ থেকে গুনলে মাসের শেষ দিনটি বজায় থাকে: `Anchored: [2025-02-28, 2025-03-31, 2025-04-30]`।
* `DayOfWeek` একটি enum, তাই `==` দিয়ে তুলনা করেন। প্রতিটি `plusDays` নতুন তারিখ দেয় বলে `nextWorkingDay` `d` তে আবার মান
  বসায়।
* শেষ তিনটি লাইন হলো `2025-02-28 FRIDAY -> pay on 2025-03-02`, `2025-03-31 MONDAY -> pay on 2025-03-31` এবং
  `2025-04-30 WEDNESDAY -> pay on 2025-04-30`।

## সাধারণ ভুলগুলো

* **নতুন কোডে `java.util.Date`, `Calendar` বা `SimpleDateFormat` ব্যবহার।** এগুলো mutable, আর `SimpleDateFormat`
  thread-safe নয়। পুরোনো মান সীমানাতেই `date.toInstant()` দিয়ে রূপান্তর করুন।
* **বিভিন্ন time zone জুড়ে ঘটা event এর জন্য `LocalDateTime` জমা রাখা।** `Instant` (বা `OffsetDateTime`) রাখুন এবং
  দেখানোর জন্য রূপান্তর করুন।
* **`mm` বনাম `MM`, `hh` বনাম `HH`, `yyyy` বনাম `YYYY`।** `YYYY` হলো *সপ্তাহ-ভিত্তিক* বছর এবং নববর্ষের আশপাশে ভুল ফল
  দেয়। `yyyy` (অথবা `uuuu`) ব্যবহার করুন।
* **ব্যবসায়িক লজিকের গভীরে `LocalDate.now()` ডাকা।** এতে কোড টেস্ট করা যায় না। `java.time.Clock` (বা তারিখটি) বাইরে থেকে
  পাঠান, যাতে টেস্ট "আজ" কে স্থির রাখতে পারে।
* **Period আর Duration মিশিয়ে ফেলা।** `Duration` হিসেবে "এক দিন" ঠিক 24 ঘণ্টা; `Period` হিসেবে এটি এক ক্যালেন্ডার দিন,
  যা daylight saving ওয়ালা zone এ 23 বা 25 ঘণ্টা হতে পারে।
* **`plusDays` যে মান ফেরত দেয় তা ভুলে যাওয়া।** আলাদা লাইনে `date.plusDays(1);` কাজের কিছুই করে না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। `now()` নয়, নির্দিষ্ট তারিখ ব্যবহার করুন, যাতে আপনার ফলাফল মেলে।

1. **বিজয় দিবস পর্যন্ত দিন।** `ChronoUnit.DAYS.between` দিয়ে 1 ডিসেম্বর 2025 থেকে 16 ডিসেম্বর 2025 পর্যন্ত দিনসংখ্যা আর
   16 ডিসেম্বরের বার প্রিন্ট করুন। *প্রত্যাশিত:* `15 TUESDAY`।
2. **আরেক format।** `dd-MM-yyyy` pattern দিয়ে `"05-08-2025"` parse করুন এবং
   `ofPattern("d MMM yyyy", Locale.ENGLISH)` দিয়ে প্রিন্ট করুন। *প্রত্যাশিত:* `5 Aug 2025`।
3. **ফ্লাইটের সময়।** একটি ফ্লাইট `2025-11-20T10:00` এ (`Asia/Dhaka`) ঢাকা ছাড়ে এবং `2025-11-20T15:00` এ
   (`Europe/London`) লন্ডনে নামে। দুটি `ZonedDateTime` মান বানিয়ে
   `Duration.between(departure, arrival).toHours()` প্রিন্ট করুন। *প্রত্যাশিত:* `11`।

ফলাফল এক দিন বা কয়েক ঘণ্টা এদিক-ওদিক হলে প্রতিটি মধ্যবর্তী মান তার zone সহ প্রিন্ট করুন - ভুলটি সাধারণত একটি বাদ পড়া zone
বা ভুল pattern অক্ষর।

## ছোট অ্যাসাইনমেন্ট

একটি "ফি reminder" প্রোগ্রাম লিখুন। ফি জমার শেষ তারিখ (`LocalDate`) সহ ছাত্রদের একটি তালিকা কোডেই লিখে রাখুন, আর "আজ" এর
জন্য একটি স্থির `Clock` রাখুন
(`Clock.fixed(Instant.parse("2025-11-20T04:00:00Z"), ZoneId.of("Asia/Dhaka"))`)। প্রতিটি ছাত্রের জন্য জমার তারিখ
`dd MMM yyyy` format এ, কত দিন বাকি (ঋণাত্মক = পার হয়ে গেছে) এবং অবস্থা `OK`, `DUE SOON` (7 দিন বা কম) অথবা `OVERDUE`
প্রিন্ট করুন। তারপর একটি পেমেন্ট timestamp `Instant` হিসেবে যোগ করে সেটি ঢাকার সময়ে ও UTC তে প্রিন্ট করুন।

## সারসংক্ষেপ

* `LocalDate`/`LocalTime`/`LocalDateTime` এর কোনো zone নেই; `ZonedDateTime` এর আছে; `Instant` একটি UTC মুহূর্ত।
* `Period` মাপে ক্যালেন্ডারের পরিমাণ, `Duration` মাপে নিখুঁত সময়; `ChronoUnit.X.between` একক গোনে।
* `DateTimeFormatter` parse ও format করে - pattern এর অক্ষরগুলো খেয়াল রাখুন।
* `java.time` এর সব type immutable ও thread-safe; পুরোনো `Date`/`Calendar` এড়িয়ে চলুন।
* পরের মডিউল: **multithreading**, যেখানে সমান্তরালে করা কাজ মাপতে `Duration` আর `Instant` কাজে লাগে।
