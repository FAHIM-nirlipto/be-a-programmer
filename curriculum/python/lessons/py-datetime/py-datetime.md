---
id: py-datetime
title: Dates, Times and Time Zones
module: py-datetime
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [py-regex]
objectives:
  - Create, parse and format dates and times with the datetime module.
  - Calculate with timedelta and handle months of different lengths.
  - Explain the difference between naive and aware datetimes, and store moments in UTC.
  - Convert between time zones and find the start and end of a local day.
challenges: [py-datetime-ch-instalments, py-datetime-ch-wrong-day]
quiz:
  - type: output
    question: What does this print?
    code: |
      from datetime import date, timedelta
      d = date(2026, 2, 27) + timedelta(days=2)
      print(d, (date(2026, 3, 10) - d).days)
    answer: "2026-03-01 9"
    explanation: 2026 is not a leap year, so February ends on the 28th. Subtracting two dates gives a timedelta, and .days is its number of days.
  - type: choice
    question: What makes a datetime object "aware"?
    options:
      - "It was created with datetime.now()"
      - "It has a tzinfo, so it describes one exact moment"
      - "It contains seconds and microseconds"
      - "It was parsed from an ISO string"
    answer: 1
    explanation: An aware datetime knows its offset from UTC. A naive one only shows what a clock on some wall says, without telling you which wall.
  - type: output
    question: What does this print?
    code: |
      from datetime import datetime, timedelta, timezone
      dhaka = timezone(timedelta(hours=6))
      t = datetime(2026, 11, 5, 20, 30, tzinfo=timezone.utc)
      print(t.astimezone(dhaka).strftime("%d/%m %H:%M"))
    answer: "06/11 02:30"
    explanation: Dhaka is six hours ahead of UTC, so 20:30 UTC is already 02:30 on the next day there.
  - type: choice
    question: "What is the difference between `t.replace(tzinfo=zone)` and `t.astimezone(zone)`?"
    options:
      - "There is no difference, both convert the time"
      - "replace changes only the label and keeps the clock reading; astimezone keeps the moment and changes the clock reading"
      - "replace works only for UTC, astimezone for all other zones"
      - "astimezone changes the label, replace changes the hour"
    answer: 1
    explanation: Use replace once, to say which zone a naive time was written in. Use astimezone to show the same moment in another zone.
  - type: output
    question: What does this print?
    code: |
      from datetime import datetime
      a = datetime(2026, 11, 5, 22, 0)
      b = datetime(2026, 11, 7, 1, 30)
      gap = b - a
      print(gap.days, gap.seconds, gap.total_seconds() / 3600)
    answer: "1 12600 27.5"
    explanation: The gap is 1 day and 3.5 hours. The attribute .seconds holds only the part beyond full days; total_seconds() is the whole duration.
  - type: choice
    question: "A server compares `datetime.now()` with a value parsed from `2026-11-05T14:00:00+00:00` and crashes with TypeError. Why?"
    options:
      - "The parsed value is a string"
      - "The two datetimes are in different years"
      - "One is naive and the other is aware, and Python refuses to order them"
      - "fromisoformat cannot read an offset"
    answer: 2
    explanation: Python cannot know which moment a naive value means, so it refuses to guess. Use datetime.now(timezone.utc) to get an aware value.
  - type: choice
    question: An online class starts every Sunday at 9:00 in London. How should the repeating rule be stored?
    options:
      - "As one UTC time, because UTC is always the right choice"
      - "As the local time 09:00 together with the zone name Europe/London"
      - "As the offset +00:00"
      - "As the number of seconds since midnight"
    answer: 1
    explanation: A moment that has already happened belongs in UTC. A future local rule needs the zone name, because London changes its clocks and the UTC time of the class changes with them.
exercise:
  prompt: >
    The log stores times in UTC. Print the same moment as a Dhaka clock shows it, in the form `06/11/2026 01:45`. The
    program now only puts a new label on the time instead of converting it. Fix it.
  language: python
  starter: |
    from datetime import datetime, timedelta, timezone

    DHAKA = timezone(timedelta(hours=6))
    moment = datetime.fromisoformat("2026-11-05T19:45:00+00:00")
    local = moment.replace(tzinfo=DHAKA)
    print(local.strftime("%d/%m/%Y %H:%M"))
  expectedOutput: "06/11/2026 01:45"
  hint: One method keeps the clock reading, another keeps the moment. Which one do you need here?
  solution: |
    from datetime import datetime, timedelta, timezone

    DHAKA = timezone(timedelta(hours=6))
    moment = datetime.fromisoformat("2026-11-05T19:45:00+00:00")
    local = moment.astimezone(DHAKA)
    print(local.strftime("%d/%m/%Y %H:%M"))
---

## Why it matters

Almost every record in a real system has a time: when the order came in, when the fee is due, when the token
expires. Time also looks easy, and that is why it causes so many bugs. A report puts late-evening sales on the
wrong day. A subscription that began on 31 January crashes the program in February. A meeting moves by an hour because
one country changed its clocks. None of these need complicated code to fix. They need a few clear ideas and a few
firm habits, and this lesson gives you both.

## The simple explanation

The `datetime` module has four types you will use all the time:

| Type | Holds | Example |
|---|---|---|
| `date` | a day in the calendar | `date(2026, 11, 5)` |
| `time` | a clock reading | `time(21, 14)` |
| `datetime` | both together | `datetime(2026, 11, 5, 21, 14)` |
| `timedelta` | a duration | `timedelta(days=7, hours=2)` |

**Text to object:** `datetime.fromisoformat("2026-11-05T21:14")` for ISO text, `datetime.strptime(text, pattern)` for
everything else. **Object to text:** `d.isoformat()` for machines, `d.strftime(pattern)` for people. Common codes:
`%d` day, `%m` month, `%Y` year, `%H` hour (00-23), `%M` minute, `%a` / `%A` weekday name, `%b` / `%B` month name.

**Arithmetic:** a date plus a `timedelta` is a date; a date minus a date is a `timedelta`. There is no
`timedelta(months=1)`, because a month is not a fixed length. You must decide yourself what "one month later" means.

**Naive and aware.** `datetime(2026, 11, 5, 21, 14)` is **naive**: it is a clock reading without a place. With a
`tzinfo` it becomes **aware** and stands for one exact moment. Working programs follow three rules:

1. Turn input into an aware datetime as early as possible.
2. Store and compare moments in **UTC**.
3. Convert to the user's zone only when you show the value.

`timezone(timedelta(hours=6))` is a fixed offset. That is enough for Bangladesh as long as the offset stays the same.
For places that change their clocks, use a named zone: `ZoneInfo("Europe/London")` from the `zoneinfo` module knows
the rules for every date.

## Real-world analogy

A friend abroad writes: "I will call at nine." Nine on whose clock? The message is naive. "Nine, Dhaka time" is
aware, and now both of you can work out the same moment. UTC is like the reference clock in an airport control
room: pilots from all countries write that time in their logs, and the board in the arrivals hall shows the local
one. The plane lands once. Only the clocks on the wall differ.

## Visual explanation

```text
 one moment, three clocks

   UTC     5 Nov 19:45   <- store this one
   Dhaka   6 Nov 01:45   (+06:00)   already the next day!
   London  5 Nov 19:45   (+00:00 in winter, +01:00 in summer)

 replace(tzinfo=...)    19:45 UTC -> 19:45 Dhaka     new label, ANOTHER moment
 astimezone(...)        19:45 UTC -> 01:45 Dhaka     new reading, SAME moment

 the day "6 Nov" in Dhaka, measured in UTC:
   5 Nov 18:00  |=========== 24 hours ===========|  6 Nov 18:00
   included                                           not included
```

## Code example

A coaching centre receives a booking as text, stores it in UTC and sends a reminder.

```python
from datetime import date, datetime, timedelta, timezone

DHAKA = timezone(timedelta(hours=6), "Dhaka")

# 1) text -> naive -> aware -> UTC
typed = "05/11/2026 21:14"
local = datetime.strptime(typed, "%d/%m/%Y %H:%M").replace(tzinfo=DHAKA)
stored = local.astimezone(timezone.utc).isoformat()
print("stored:", stored)

# 2) read it back, show it to a person
booked = datetime.fromisoformat(stored)
print("shown:", booked.astimezone(DHAKA).strftime("%a %d %b %Y, %H:%M"))
print("same moment:", booked == local)

# 3) calculate
starts = datetime(2026, 11, 8, 10, 0, tzinfo=DHAKA)
gap = starts - booked
print("starts in", gap.days, "days and", gap.seconds // 3600, "hours")
print("reminder:", (starts - timedelta(hours=24)).strftime("%d %b %H:%M"))

# 4) plain dates: age in completed years
def age_on(birth, day):
    had_birthday = (day.month, day.day) >= (birth.month, birth.day)
    return day.year - birth.year - (0 if had_birthday else 1)

print(age_on(date(2010, 11, 6), date(2026, 11, 5)), age_on(date(2010, 11, 6), date(2026, 11, 6)))
```

## Step-by-step walkthrough

1. `strptime` needs a pattern that fits the text exactly. If it does not, or if the date does not exist (such as
   31/02/2026), it raises `ValueError`. So parsing is also validation.
2. The result is naive. We know that the form was filled in in Dhaka, so `replace(tzinfo=DHAKA)` adds that fact. This is
   the one correct use of `replace` with a zone.
3. `astimezone(timezone.utc)` converts. The stored text is `2026-11-05T15:14:00+00:00`: six hours earlier on the
   clock, and the offset is written down.
4. `fromisoformat` gives back an aware datetime. `booked == local` prints `True`, because aware datetimes compare as
   moments, not as clock readings.
5. `starts - booked` is a `timedelta`: 2 days and 12 hours. `.seconds` holds only the part beyond the full days, so we
   use it together with `.days`. For the complete duration use `total_seconds()`.
6. The reminder is a new datetime, 24 hours earlier: `07 Nov 10:00`. Datetime objects never change; every calculation
   returns a new one.
7. For an age we do not divide days by 365. We compare (month, day) pairs, so the answer changes exactly on the
   birthday: `15 16`.

## Another worked example

Two everyday tasks that a `timedelta` alone cannot solve: "the same day next month", and "all sales of today" when
the database stores UTC.

```python
import calendar
from datetime import date, datetime, time, timedelta, timezone

DHAKA = timezone(timedelta(hours=6))

def add_months(start, months):
    index = start.year * 12 + (start.month - 1) + months
    year, month = index // 12, index % 12 + 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(start.day, last_day))

joined = date(2026, 1, 31)
print([add_months(joined, n).isoformat() for n in (1, 2, 12)])

def day_in_utc(day):
    start = datetime.combine(day, time(0, 0), tzinfo=DHAKA)
    end = start + timedelta(days=1)
    return start.astimezone(timezone.utc), end.astimezone(timezone.utc)

start, end = day_in_utc(date(2026, 11, 6))
print(start.isoformat(), "to", end.isoformat())

sales = {"2026-11-05T17:59:00+00:00": 300, "2026-11-05T18:00:00+00:00": 450, "2026-11-06T09:30:00+00:00": 120}
print(sum(amount for t, amount in sales.items() if start <= datetime.fromisoformat(t) < end))
```

What is new here:

* `add_months` counts months as one running number, so December to January needs no special case.
  `calendar.monthrange(year, month)[1]` is the number of days in that month.
* The rule "use the last day if the month is too short" is a business decision. Here it gives
  `['2026-02-28', '2026-03-31', '2027-01-31']`. We always count from the original date; if we counted from 28 February,
  the customer would stay on the 28th for ever.
* `datetime.combine` joins a date and a time. The Dhaka day of 6 November runs from `2026-11-05T18:00:00+00:00` to
  `2026-11-06T18:00:00+00:00`.
* `start <= t < end` includes the start and excludes the end, so no sale is counted on two days. The sum is `570`; the
  sale at 17:59 UTC belongs to the day before.

Named zones know when clocks change. On Windows, Python may need the extra package `tzdata` for this
(`pip install tzdata`), so the example is not runnable here:

```python norun
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

london = ZoneInfo("Europe/London")
before = datetime(2026, 3, 28, 9, 0, tzinfo=london)      # clocks go forward on 29 March 2026
after = before + timedelta(days=1)                       # 9:00 on the next day
print(after.astimezone(timezone.utc) - before.astimezone(timezone.utc))   # 23:00:00
```

## Common mistakes

* **`datetime.now()` on a server.** It is naive and depends on the settings of the machine. Write
  `datetime.now(timezone.utc)`. The older `utcnow()` also returns a naive value and has been deprecated since
  Python 3.12.
* **`replace` instead of `astimezone`.** It changes the moment by the size of the offset. No error appears; the report
  is just wrong by six hours.
* **Mixing naive and aware.** Comparing the two with `<` raises
  `TypeError: can't compare offset-naive and offset-aware datetimes`.
* **Swapped codes.** `%m` is month and `%M` is minute. `05/11` may be November or May, so agree on the format and use
  ISO text (`2026-11-05`) between programs.
* **Using `.seconds` for a long duration.** For 1 day and 1 hour it is 3600. Use `total_seconds()`.
* **Cutting the date out of a UTC text.** `stamp[:10]` is the UTC day. Convert first, then take `.date()`.
* **Testing against the real clock.** Pass "now" into your function as an argument, and the test gives the same result
  every day.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Days until the exam.** Print how many days lie between 5 November 2026 and 1 February 2027. *Expected:* `88`.
2. **Another format.** Parse `"Nov 05, 2026 09:14 PM"` with `strptime` (you need `%b`, `%I` and `%p`) and print it with
   `isoformat()`. *Expected:* `2026-11-05T21:14:00`.
3. **A flight.** A plane leaves Dhaka (+06:00) at 10:00 on 5 November 2026 and lands in Dubai (+04:00) at 13:05 on the
   same day. Print the flight time as a `timedelta`. *Expected:* `5:05:00`.

If drill 3 prints `3:05:00`, you subtracted clock readings. Give both times a `tzinfo`.

## Mini assignment

Write a small library desk. Each loan has a book, a member and an aware UTC time at which it was borrowed. A book is due
at the end of the 14th day after the borrowing day, on the Dhaka calendar. Print for every loan the due date, whether it
is overdue at a given "now", and the fine: 5 taka for each day that has started since then. Pass "now" to the function.
Test a book borrowed at 23:30 Dhaka time, one that is returned on the last day, and one that is overdue across the end of
the year.

## Summary

* `date`, `time`, `datetime` and `timedelta` cover most work; `strptime` and `strftime` translate to and from text.
* An aware datetime is a moment, a naive one is only a clock reading. `replace` labels, `astimezone` converts.
* Keep moments in UTC and convert when you display them. Keep future local rules with the zone name.
* A month has no fixed length: write down your rule for the 31st.
* Describe a period as start included, end not included.
* Next: **object-oriented programming**, where you build types of your own like these.
