---
id: java-date-time
title: Date and Time API
module: java-date-time
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-files]
objectives:
  - Pick the right type - LocalDate, LocalDateTime, ZonedDateTime or Instant - for a job.
  - Parse and format dates with DateTimeFormatter.
  - Do date arithmetic with plusDays, Period, Duration and ChronoUnit.
  - Convert between time zones such as Asia/Dhaka and UTC correctly.
challenges: [java-date-time-ch-days-between]
quiz:
  - type: choice
    question: Which type best stores a student's birthday?
    options: ["Instant", "LocalDate", "ZonedDateTime", "long milliseconds"]
    answer: 1
    explanation: A birthday is a calendar date with no time and no time zone - exactly LocalDate.
  - type: output
    question: What does this print?
    code: |
      LocalDate d = LocalDate.of(2024, 1, 31).plusMonths(1);
      System.out.println(d);
    answer: "2024-02-29"
    explanation: February 2024 has no 31st, so the API clamps to the last valid day. 2024 is a leap year, so it is the 29th.
  - type: choice
    question: Which type should an audit log use for "the exact moment this payment happened"?
    options: ["LocalDateTime", "LocalDate", "Instant", "String"]
    answer: 2
    explanation: An Instant is a point on the global timeline (UTC). LocalDateTime has no zone, so 10:00 in Dhaka and 10:00 in London would look identical.
  - type: output
    question: What does this print?
    code: |
      LocalDate a = LocalDate.of(2025, 3, 1);
      LocalDate b = LocalDate.of(2025, 3, 31);
      System.out.println(ChronoUnit.DAYS.between(a, b) + " " + a.getDayOfWeek());
    answer: "30 SATURDAY"
    explanation: between counts from a (inclusive) to b (exclusive) - 30 days. 1 March 2025 was a Saturday.
  - type: choice
    question: What is the main problem with java.util.Date and SimpleDateFormat?
    options:
      - "They do not exist any more"
      - "They are mutable, confusingly designed, and SimpleDateFormat is not thread-safe"
      - "They only work in the UTC zone"
      - "They cannot represent years after 2038"
    answer: 1
    explanation: The legacy classes are mutable and error-prone (months start at 0 in Calendar). java.time types are immutable and thread-safe.
  - type: output
    question: What does this print?
    code: |
      LocalDate d = LocalDate.of(2025, 11, 20);
      d.plusDays(30);
      System.out.println(d + " " + d.plusDays(30));
    answer: "2025-11-20 2025-12-20"
    explanation: LocalDate is immutable. The first plusDays result is thrown away, so d is unchanged; the second result is printed directly.
  - type: choice
    question: A bus leaves Dhaka at 23:00 and arrives in Sylhet at 05:00 the next day. Which calculation gives the travel time of 6 hours?
    options:
      - "Duration.between(LocalTime.of(23, 0), LocalTime.of(5, 0))"
      - "Duration.between of two LocalDateTime values that include both dates"
      - "Period.between of the two dates"
      - "Subtracting the hour numbers, 5 - 23"
    answer: 1
    explanation: LocalTime has no date, so 05:00 looks earlier than 23:00 and the result is -18 hours. With both dates the result is 6 hours. Period only counts years, months and days.
exercise:
  prompt: >
    A library lends books for a number of days. Input: a borrow date in the format `dd/MM/yyyy` and the number of
    loan days, on one line (for example `25/12/2025 14`). Print the due date in ISO format followed by its day of
    the week, e.g. `2026-01-08 THURSDAY`. The starter adds the days to the day-of-month by hand and breaks across
    month ends - use the java.time API instead.
  language: java
  input: "25/12/2025 14\n"
  starter: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String date = in.next();
            int days = in.nextInt();
            String[] p = date.split("/");
            int day = Integer.parseInt(p[0]) + days;
            System.out.println(p[2] + "-" + p[1] + "-" + day);
        }
    }
  expectedOutput: "2026-01-08 THURSDAY"
  hint: Parse with DateTimeFormatter.ofPattern("dd/MM/yyyy"), then use plusDays and getDayOfWeek.
  solution: |
    import java.time.LocalDate;
    import java.time.format.DateTimeFormatter;
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String date = in.next();
            int days = in.nextInt();
            LocalDate borrowed = LocalDate.parse(date, DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            LocalDate due = borrowed.plusDays(days);
            System.out.println(due + " " + due.getDayOfWeek());
        }
    }
---

## Why it matters

Dates look simple until they are not. Months have 28 to 31 days, leap years exist, Bangladesh is UTC+6 while a
customer in London is UTC+0 or UTC+1 depending on daylight saving, and a server in Frankfurt may run in yet another
zone. Real bugs from this area include subscriptions that expire a day early, reports that miss every order placed
after 6 p.m., and invoices dated "2025-13-01". Java 8 introduced the `java.time` package to make these mistakes
hard. It is the only date API you should use in new code.

## The simple explanation

Choose the type by asking "what exactly am I describing?":

| Type | Describes | Example |
|---|---|---|
| `LocalDate` | a calendar date, no time, no zone | birthday `2010-03-14` |
| `LocalTime` | a time of day, no date | shop opens `09:30` |
| `LocalDateTime` | date + time, but **no zone** | "the exam starts 2025-11-20 10:00" (local meaning) |
| `ZonedDateTime` | date + time + zone (`Asia/Dhaka`) | a meeting that people in many countries join |
| `Instant` | an exact point on the global timeline (UTC) | "payment captured" timestamp in a database |
| `Duration` | an amount of time in seconds/nanos | "the request took 350 ms" |
| `Period` | an amount in years/months/days | "the loan lasts 3 months" |

All of them are **immutable**: `date.plusDays(1)` returns a *new* date and leaves `date` alone.

**Formatting and parsing** use `DateTimeFormatter`. ISO format (`2025-11-20`) works out of the box with
`toString()` and `parse()`; custom shapes use patterns such as `ofPattern("dd/MM/yyyy HH:mm")`. In patterns,
`MM` is month and `mm` is minutes; `HH` is 0-23 hours and `hh` is 1-12.

**Zones**: store moments as `Instant` (UTC) and convert to a `ZonedDateTime` with `ZoneId.of("Asia/Dhaka")` only
when you show them to a person.

## Real-world analogy

`LocalDate` is the date printed on a wall calendar - the same paper calendar hangs in Dhaka and in Toronto and
says nothing about time zones. `Instant` is the moment a rocket launches: one single moment that the whole planet
shares, even though clocks in Dhaka and Toronto show different hours for it. `ZonedDateTime` is the launch
announcement on a Dhaka TV channel: the shared moment translated into Dhaka's wall-clock time.

## Visual explanation

```text
                   one moment on the global timeline
 Instant:          2025-11-20T04:00:00Z  (UTC)
                         |
          +--------------+---------------+
          | atZone(Asia/Dhaka)           | atZone(Europe/London)
          v                              v
 ZonedDateTime:  2025-11-20T10:00+06:00   2025-11-20T04:00Z
          | toLocalDateTime()            (same instant, different wall clocks)
          v
 LocalDateTime:  2025-11-20T10:00   <- the zone is forgotten!
```

## Code example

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

## Step-by-step walkthrough

1. `LocalDate.of(2025, 1, 15)` - months are 1-based (unlike the old `Calendar`, where January was 0).
2. `plusMonths(10).withDayOfMonth(20)` returns new objects; `admission` never changes. Result: `2025-11-20`, a
   `THURSDAY`, and `ChronoUnit.DAYS.between` counts `309` days.
3. `Period.between` returns years, months and days separately: `15 years 8 months`.
4. `LocalDateTime.parse(text, formatter)` reads the Bangladeshi `dd/MM/yyyy` style; `toString()` prints ISO
   (`2025-11-20T10:00`) and `format(bd)` converts back.
5. `atZone(Asia/Dhaka)` says "this wall-clock time is in Dhaka". `toInstant()` converts to UTC:
   `2025-11-20T04:00:00Z`, and in London (UTC+0 in November) the same moment is `04:00`.
6. `Duration.ofMinutes(95)` prints as `PT1H35M` (ISO-8601). `toMinutesPart()` gives the leftover 35 minutes.
   Adding it to the start time gives `11:35`.

## Another worked example

The first example converted one moment between zones. This one solves a problem every subscription business has:
**a customer joins on 31 January and pays every month**. What is the billing date in February, and what about
March? It also finds the first day the office is open for a payment that is due on a weekend (Friday and Saturday
in Bangladesh).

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

What is new here:

* `plusMonths` clamps to the last valid day. If you keep adding to the *result*, one short February moves every
  later bill to the 28th: `Chained:  [2025-02-28, 2025-03-28, 2025-04-28]`.
* Counting from the original date keeps the month end: `Anchored: [2025-02-28, 2025-03-31, 2025-04-30]`.
* `DayOfWeek` is an enum, so you compare it with `==`. `nextWorkingDay` reassigns `d` because every `plusDays`
  returns a new date.
* The last three lines are `2025-02-28 FRIDAY -> pay on 2025-03-02`, `2025-03-31 MONDAY -> pay on 2025-03-31` and
  `2025-04-30 WEDNESDAY -> pay on 2025-04-30`.

## Common mistakes

* **Using `java.util.Date`, `Calendar` or `SimpleDateFormat` in new code.** They are mutable and
  `SimpleDateFormat` is not thread-safe. Convert legacy values at the boundary with `date.toInstant()`.
* **Storing `LocalDateTime` for events that happen across time zones.** Store an `Instant` (or
  `OffsetDateTime`) and convert for display.
* **`mm` vs `MM`, `hh` vs `HH`, `yyyy` vs `YYYY`.** `YYYY` is the *week-based* year and gives wrong results around
  New Year. Use `yyyy` (or `uuuu`).
* **Calling `LocalDate.now()` deep inside business logic.** It makes code untestable. Pass a `java.time.Clock` (or
  the date) in, so tests can fix "today".
* **Mixing Period and Duration.** "One day" as a `Duration` is exactly 24 hours; as a `Period` it is one calendar
  day, which can be 23 or 25 hours in zones with daylight saving.
* **Forgetting that `plusDays` returns a value.** `date.plusDays(1);` on its own line does nothing useful.

## Try it yourself

Three short drills. Use fixed dates, not `now()`, so your result matches.

1. **Days to Victory Day.** Print the number of days from 1 December 2025 to 16 December 2025 with
   `ChronoUnit.DAYS.between`, and the day of the week of 16 December. *Expected:* `15 TUESDAY`.
2. **Another format.** Parse `"05-08-2025"` with the pattern `dd-MM-yyyy` and print it with
   `ofPattern("d MMM yyyy", Locale.ENGLISH)`. *Expected:* `5 Aug 2025`.
3. **Flight time.** A flight leaves Dhaka at `2025-11-20T10:00` (`Asia/Dhaka`) and lands in London at
   `2025-11-20T15:00` (`Europe/London`). Build two `ZonedDateTime` values and print
   `Duration.between(departure, arrival).toHours()`. *Expected:* `11`.

If a result is off by a day or a few hours, print each intermediate value with its zone - the mistake is usually a
missing zone or a wrong pattern letter.

## Mini assignment

Write a "fee reminder" program. Hard-code a list of students with a fee due date (`LocalDate`) and a fixed
`Clock` for "today" (`Clock.fixed(Instant.parse("2025-11-20T04:00:00Z"), ZoneId.of("Asia/Dhaka"))`). For each
student print the due date in `dd MMM yyyy` format, how many days are left (negative = overdue) and the status
`OK`, `DUE SOON` (7 days or fewer) or `OVERDUE`. Then add a payment timestamp as an `Instant` and print it both in
Dhaka time and in UTC.

## Summary

* `LocalDate`/`LocalTime`/`LocalDateTime` have no zone; `ZonedDateTime` has one; `Instant` is a UTC moment.
* `Period` measures calendar amounts, `Duration` measures exact time; `ChronoUnit.X.between` counts units.
* `DateTimeFormatter` parses and formats - mind the pattern letters.
* All `java.time` types are immutable and thread-safe; avoid the legacy `Date`/`Calendar`.
* Next module: **multithreading**, where `Duration` and `Instant` help you measure work done in parallel.
