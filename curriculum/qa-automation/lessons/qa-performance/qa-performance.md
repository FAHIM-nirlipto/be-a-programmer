---
id: qa-performance
title: "Performance Testing: Load Types, Percentiles and SLAs"
module: qa-performance
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [qa-api-testing]
objectives:
  - Tell load, stress, spike and soak tests apart and choose the right one for a question.
  - Read response-time percentiles (p50, p95, p99) and explain why the average misleads.
  - Calculate throughput and error rate, and use think time to model real users.
  - Turn a requirement into a measurable SLA with pass/fail thresholds.
  - Describe what JMeter, k6 and Gatling do and where common bottlenecks hide.
challenges: [qa-performance-ch-percentiles, qa-performance-ch-sla-verdict, qa-performance-ch-percentile-bug]
quiz:
  - type: choice
    question: "You want to know whether the API leaks memory or exhausts its database connections after many hours of normal traffic. Which test is that?"
    options: ["Spike test", "Stress test", "Soak (endurance) test", "Smoke test"]
    answer: 2
    explanation: A soak test holds a normal, realistic load for a long time to reveal problems that grow slowly, such as memory leaks or connection pool exhaustion.
  - type: output
    question: What does this print?
    code: |
      latencies = [100, 200, 300, 400, 1000]
      print(sum(latencies) / len(latencies), sorted(latencies)[len(latencies) // 2])
    answer: "400.0 300"
    explanation: One slow request pulls the average up to 400 ms while the median (p50) is 300 ms. Averages hide the shape of the distribution; percentiles show it.
  - type: choice
    question: "The SLA says \"p95 response time below 800 ms\". What does that mean?"
    options:
      - "The average response is below 800 ms"
      - "At least 95% of requests completed in under 800 ms; at most 5% may be slower"
      - "95 requests per second are served"
      - "The slowest request took 800 ms"
    answer: 1
    explanation: The 95th percentile is the value below which 95% of the measurements fall. It describes what almost every user experiences, while still tolerating a few outliers.
  - type: output
    question: A 60-second run made 1200 requests and 18 of them failed. What does this print?
    code: |
      requests, seconds, errors = 1200, 60, 18
      print(requests / seconds, f"{errors / requests:.1%}")
    answer: "20.0 1.5%"
    explanation: Throughput is requests divided by duration (20 requests per second); error rate is failed divided by total (1.5%).
  - type: choice
    question: Why do load scripts add think time (a pause) between a virtual user's requests?
    options:
      - "To make the test finish sooner"
      - "Real users read and type between clicks; without pauses, 100 virtual users generate far more load than 100 real users"
      - "Think time is required by HTTP"
      - "To hide slow responses"
    answer: 1
    explanation: Each virtual user should behave like a person. Without think time, the user count in a report says little about the real traffic it represents.
  - type: output
    question: What does this print?
    code: |
      import math

      values = [100] * 18 + [900, 3000]
      rank = math.ceil(95 * len(values) / 100)
      print(rank, sorted(values)[rank - 1])
    answer: "19 900"
    explanation: With 20 values the nearest rank for p95 is 19, so the value is 900 ms. The single slowest request, 3000 ms, is above the 95th percentile.
  - type: choice
    question: You double the virtual users. Throughput stays the same and response time roughly doubles. What does this tell you?
    options:
      - "The system became faster"
      - "The system has reached its capacity and the extra requests are waiting in a queue for a limited resource"
      - "Performance testing is not possible for this system"
      - "The error rate must be zero"
    answer: 1
    explanation: When more load produces no more completed work, the extra time is spent waiting. Find the saturated resource, such as CPU or a connection pool.
exercise:
  prompt: >
    Throughput over a whole run can hide stalls. Complete `per_second(timestamps)` so it returns the number of
    requests that started in each whole second, from second 0 to the last second that has a request - including
    seconds with zero requests. Timestamps are milliseconds since the test started.
  language: python
  starter: |
    def per_second(timestamps):
        # TODO: count requests per second bucket, keep empty seconds as 0
        return []

    timestamps_ms = [5, 120, 480, 950, 1010, 1100, 1999, 2000, 2500, 2501, 2502, 2999, 4200]
    buckets = per_second(timestamps_ms)
    for sec, n in enumerate(buckets):
        print(f"second {sec}: {n} req")
    print("peak:", max(buckets, default=0), "req/s")
  expectedOutput: |
    second 0: 4 req
    second 1: 3 req
    second 2: 5 req
    second 3: 0 req
    second 4: 1 req
    peak: 5 req/s
  hint: "The bucket of a timestamp is t // 1000. Create a list of zeros of length max(timestamps) // 1000 + 1 and increment the right bucket."
  solution: |
    def per_second(timestamps):
        if not timestamps:
            return []
        buckets = [0] * (max(timestamps) // 1000 + 1)
        for t in timestamps:
            buckets[t // 1000] += 1
        return buckets

    timestamps_ms = [5, 120, 480, 950, 1010, 1100, 1999, 2000, 2500, 2501, 2502, 2999, 4200]
    buckets = per_second(timestamps_ms)
    for sec, n in enumerate(buckets):
        print(f"second {sec}: {n} req")
    print("peak:", max(buckets, default=0), "req/s")
---

## Why it matters

A feature that works for one tester can collapse when ten thousand students open the exam results page at the same
minute. Slow pages lose customers, time-outs corrupt half-finished orders, and an outage on the busiest day of the
year is the most expensive kind. Functional tests answer "does it work?"; performance tests answer "does it still
work, fast enough, with real traffic - and where does it break?". QA engineers who can design a load test, read its
numbers honestly and point at the bottleneck are rare and valuable.

## The simple explanation

Performance testing means sending realistic traffic with a tool and measuring how the system responds. The main
types differ only in the *shape* of the load:

```text
 users
   ^            LOAD: expected peak, held steady       STRESS: keep increasing until it breaks
   |          ______________                                        /
   |         /              \                                   /
   |  ______/                \______                      /
   +----------------------------------> time        +-------------------> time

   ^   SPIKE: sudden jump, then back                SOAK: normal load for hours
   |        |\                                       ______________________________
   |        | \                                     /
   |  ______|  \______                           __/
   +----------------------------------> time   +--------------------------------> time
```

* **Load test** - can we handle the expected peak (say 300 requests per second) within our targets?
* **Stress test** - where is the breaking point, how does the system fail, and does it recover afterwards?
* **Spike test** - what happens when traffic jumps from 20 to 2000 users in seconds (a sale starts, results go live)?
* **Soak (endurance) test** - does anything degrade over hours: memory, disk, connection pools?

The numbers you report:

* **Response time (latency)** per request, summarised as **percentiles**. p50 (the median) is the typical request,
  p95 means 95% of requests were at least this fast, p99 shows the slow tail. The average is easy to compute but
  easily distorted by a few very slow or very fast requests.
* **Throughput** - completed requests (or business transactions) per second.
* **Error rate** - failed requests divided by all requests, as a percentage. Timeouts and 5xx count; whether 4xx
  counts depends on the scenario.
* **Concurrency** - virtual users active at once. Each virtual user waits **think time** between steps, like a
  person reading a page. A useful rule (Little's Law): users = throughput x (response time + think time). So 200
  users with 1 s responses and 4 s think time produce about 200 / 5 = 40 requests per second.

An **SLA** (or the internal version, an SLO) turns "fast enough" into numbers: "at 300 req/s, p95 below 800 ms, p99
below 2 s and error rate below 1%". Without such a target, a load test produces graphs but no verdict.

## Real-world analogy

Picture a supermarket checkout. A load test is a normal Friday evening. A stress test keeps sending shoppers in
until the queues reach the door. A spike test is the moment a bus of forty tourists arrives at once. A soak test is
staying open for 24 hours to see whether the cashiers, the receipt printers or the cash drawers give up first.
The average waiting time can look fine while one queue with a broken scanner makes 5% of customers wait twenty
minutes - that 5% is your p95.

## Code example

The program below summarises a small recorded run of 20 requests over 10 seconds. It computes percentiles with the
**nearest-rank** method: sort the values, rank = ceil(p / 100 x n), take the value at that rank (1-based).

```python
import math

# (status, latency_ms) recorded during a 10-second test
samples = [
    (200, 120), (200, 135), (200, 110), (200, 640), (200, 150),
    (200, 140), (500, 30), (200, 125), (200, 2300), (200, 160),
    (200, 145), (200, 130), (200, 118), (200, 175), (200, 990),
    (200, 128), (200, 133), (503, 25), (200, 142), (200, 155),
]
DURATION_S = 10


def percentile(values, p):
    ordered = sorted(values)
    rank = math.ceil(p * len(ordered) / 100)      # nearest-rank method
    return ordered[max(rank, 1) - 1]


ok = [ms for status, ms in samples if status < 400]
error_rate = (len(samples) - len(ok)) * 100 / len(samples)

print(f"requests: {len(samples)}, throughput: {len(samples) / DURATION_S:.1f} req/s")
print(f"error rate: {error_rate:.1f}%")
print(f"average: {sum(ok) / len(ok):.0f} ms")
for p in (50, 95, 99):
    print(f"p{p}: {percentile(ok, p)} ms")

sla = {"p95_ms": 1000, "error_rate_pct": 1.0}
passed = percentile(ok, 95) <= sla["p95_ms"] and error_rate <= sla["error_rate_pct"]
print("SLA:", "PASS" if passed else "FAIL")
```

The same kind of test written for **k6** (JavaScript scripts, run with `k6 run -e BASE_URL=... load.js`). It needs
the k6 tool, so it does not run here:

```javascript norun
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "1m", target: 50 },  // ramp up to 50 virtual users
    { duration: "3m", target: 50 },  // hold
    { duration: "1m", target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_duration: ["p(95)<800", "p(99)<2000"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/api/students?page=0&size=20`);
  check(res, { "status is 200": (r) => r.status === 200 });
  sleep(1 + Math.random() * 2); // think time: 1-3 seconds
}
```

## Step-by-step walkthrough

1. Errors (the 500 and 503) are separated first. They often return very fast and would make latency look *better*,
   so the percentiles use successful responses only, and errors are reported as their own number.
2. Throughput is 20 requests / 10 s = 2.0 req/s; the error rate is 2 / 20 = 10.0%.
3. The average of the 18 successful requests is 333 ms - which sounds acceptable.
4. The percentiles tell the real story: p50 is 140 ms (most users are fine), but p95 and p99 are 2300 ms. With
   18 values, rank ceil(0.95 x 18) = 18 is the slowest request. Small samples make high percentiles jumpy, which is
   why real runs collect thousands of requests.
5. The SLA check fails on both the error rate and p95. A verdict in code, not a feeling about a graph, is what lets a
   pipeline block a slow release.
6. In k6, `stages` shape the load (here a load test), `thresholds` are the SLA, and k6 exits with a non-zero code
   when a threshold fails - so CI can gate on it. `check` records a functional assertion without stopping the run,
   and `sleep` is the think time.

**Tools overview.** **Apache JMeter** (Java) builds test plans in a GUI (thread groups, samplers, timers,
assertions) and runs them headless in CI with `jmeter -n -t plan.jmx -l results.jtl -e -o report/`. **k6** uses JavaScript
scripts with a fast Go engine and first-class thresholds. **Gatling** writes simulations in Java, Kotlin or Scala
and produces detailed HTML reports. **Locust** does the same in Python. All of them measure the same metrics; pick
the one your team can maintain.

**Finding bottlenecks.** Load tools only show *symptoms*. Watch the system while testing: CPU and memory of each
service, garbage-collection pauses, database slow-query logs and locks, connection-pool and thread-pool usage, and
calls to external services. Latency that grows while throughput stays flat usually means requests are queueing for
a limited resource.

## Another worked example

A team runs the same scenario in five steps, doubling the virtual users each time, to find where the system stops
coping. The SLA is p95 up to 800 ms and at most 1% errors.

```python
# (virtual users, requests completed in 60 s, p95 in ms, failed requests)
steps = [
    (50, 1500, 220, 0),
    (100, 3000, 240, 2),
    (200, 5900, 390, 12),
    (400, 6100, 1900, 95),
    (800, 6000, 4800, 720),
]

previous = 0
knee = None
print("users  req/s   p95  errors  verdict")
for users, requests, p95, failed in steps:
    rps = requests / 60
    error_rate = failed * 100 / requests
    verdict = "ok" if p95 <= 800 and error_rate <= 1 else "SLA broken"
    if knee is None and previous and rps - previous < previous * 0.10:
        knee = users
    print(f"{users:5} {rps:6.1f} {p95:5} {error_rate:6.1f}%  {verdict}")
    previous = rps
print("throughput stopped growing at", knee, "users")
```

What is new here:

* A **step load** compares several load levels instead of judging one run.
* The first three rows are `ok` (25.0, 50.0 and 98.3 req/s). At 400 and 800 users the verdict is `SLA broken`.
* Throughput climbs to about 100 req/s and then stays flat while p95 jumps from 390 ms to 1900 ms: requests are
  queueing. The last line is `throughput stopped growing at 400 users`.
* The capacity to report is the last level that met the SLA (200 users, about 98 req/s), not the biggest number the
  tool could send.

## Common mistakes

* **Reporting only the average.** Always give percentiles, the error rate and the load level they were measured at.
* **No think time and no ramp-up**, so 100 virtual users behave like 10,000 real ones and the test measures the
  wrong thing.
* **Testing a tiny environment** (one small container, an empty database) and promising production numbers. Use
  realistic data volumes and a production-like setup, or state the limits clearly.
* **The load generator is the bottleneck.** If the machine running JMeter is at 100% CPU, the numbers describe it,
  not the system under test.
* **Load testing production or a shared environment without permission.** Agree on time, scope and a stop button.
* **Ignoring errors** because the latency looks good. Fast failures are still failures.

## Try it yourself

Three short drills, from easy to harder.

1. **Nearest rank.** Find the p90 of the ten values `10, 20, 30, ... 100` with the method from the code example.
   *Expected:* `90`.
2. **Little's Law.** 500 users, 0.5 s response time and 4.5 s think time give how many requests per second?
   *Expected:* `100`.
3. **A stricter SLA.** In the worked example above, change the p95 limit to 300 ms. *Expected:* the 200-user row now
   says `SLA broken`, and the last line does not change.

Write the target down before the run, so the numbers cannot talk you into a softer one.

## Mini assignment

Pick one endpoint of a starter backend (for example `GET /api/students?page=0&size=20`). Write a one-paragraph test
plan: which test type, target load, duration, think time and an SLA with p95, p99 and error-rate thresholds. Write
the k6 or JMeter script, run a 2-minute load test on your own machine, and report p50, p95, p99, throughput and
error rate. Then double the users and describe what changed and where you think the bottleneck is.

## Summary

* Load, stress, spike and soak tests differ in the shape and duration of the traffic, and answer different questions.
* Report percentiles (p50, p95, p99), throughput and error rate together; the average alone misleads.
* Think time and ramp-up make virtual users behave like real ones.
* An SLA turns "fast enough" into thresholds that a script - and a CI pipeline - can pass or fail.
* JMeter, k6, Gatling and Locust measure the same things; monitoring the system is how you find the bottleneck.
