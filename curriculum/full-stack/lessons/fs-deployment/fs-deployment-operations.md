---
id: fs-deployment-operations
title: "Running in Production: Health Checks, Zero-Downtime Releases, Rollback and Logs"
module: fs-deployment
order: 2
difficulty: intermediate
minutes: 45
language: javascript
prerequisites: [fs-deployment-basics]
objectives:
  - Explain liveness and readiness health checks and what a load balancer does with them.
  - Compare rolling, blue-green and canary releases and how each avoids downtime.
  - Plan a rollback using versioned artifacts and backward-compatible database migrations.
  - Write structured logs to stdout and use them to investigate a production problem.
challenges: [fs-deployment-ch-readiness-mission, fs-deployment-ch-rollback-target]
quiz:
  - type: choice
    question: "The app process is running, but its database connection pool is still starting. Which check should fail?"
    options:
      - "Liveness - restart the process"
      - "Readiness - keep the instance out of the load balancer until it can serve requests"
      - "Both, and delete the server"
      - "Neither - the process is running"
    answer: 1
    explanation: Readiness answers "can I take traffic now?". Liveness answers "am I stuck beyond repair?". Restarting an app because its database is slow only makes things worse.
  - type: choice
    question: What is a blue-green deployment?
    options:
      - "Two colour themes in the frontend"
      - "Running the new version (green) next to the old one (blue) and switching all traffic at once, with the old one kept ready for an instant switch back"
      - "Deploying only on weekdays"
      - "Sending 1% of users to the new version"
    answer: 1
    explanation: Switching the router back to blue is the rollback. Sending a small share of traffic first is a canary release.
  - type: output
    question: Why is comparing versions as strings dangerous? What does this print?
    code: |
      console.log(["1.10.0", "1.9.0", "1.2.0"].sort().join(" "));
    answer: "1.10.0 1.2.0 1.9.0"
    explanation: sort() compares text character by character, and "1" sorts before "2" and "9". A deploy script using this would think 1.9.0 is newer than 1.10.0.
  - type: choice
    question: Version 2.0 renames the database column `name` to `full_name` in one migration. What goes wrong with a rolling deploy?
    options:
      - "Nothing"
      - "Old instances still running during the rollout query `name`, which no longer exists, and a rollback to 1.x is broken too"
      - "The migration runs faster"
      - "Only the frontend breaks"
    answer: 1
    explanation: During a rolling deploy, old and new code run at the same time against one database. Use expand-and-contract - add the new column, deploy, backfill, and drop the old column in a later release.
  - type: choice
    question: Where should a containerised backend write its logs?
    options:
      - "To a file inside the container"
      - "To standard output, one structured (e.g. JSON) line per event, and let the platform collect them"
      - "To the database"
      - "Nowhere, logs slow the app down"
    answer: 1
    explanation: Containers are replaced often and their files vanish. Platforms collect stdout and ship it to a log system where JSON fields can be searched.
exercise:
  prompt: >
    The log system gives you raw lines. Print only the `error` events as `<time> [<requestId>] <msg>`, skip lines that
    are not valid JSON instead of crashing, and finish with a line `<errors> errors, <bad> unparseable line(s)`.
  language: javascript
  starter: |
    const logs = [
      '{"time":"10:00:01","level":"info","requestId":"a1","msg":"GET /api/products 200"}',
      '{"time":"10:00:02","level":"error","requestId":"b7","msg":"POST /api/orders 500 db timeout"}',
      'not json at all',
      '{"time":"10:00:05","level":"warn","requestId":"c3","msg":"slow query 1200ms"}',
      '{"time":"10:00:09","level":"error","requestId":"d9","msg":"GET /api/cart 500 NullPointerException"}',
    ];

    for (const line of logs) {
      const event = JSON.parse(line);
      console.log(`${event.time} [${event.requestId}] ${event.msg}`);
    }
  expectedOutput: |
    10:00:02 [b7] POST /api/orders 500 db timeout
    10:00:09 [d9] GET /api/cart 500 NullPointerException
    2 errors, 1 unparseable line(s)
  hint: "Wrap JSON.parse in try/catch and count failures; use `continue` to skip. Only print when event.level === 'error'."
  solution: |
    const logs = [
      '{"time":"10:00:01","level":"info","requestId":"a1","msg":"GET /api/products 200"}',
      '{"time":"10:00:02","level":"error","requestId":"b7","msg":"POST /api/orders 500 db timeout"}',
      'not json at all',
      '{"time":"10:00:05","level":"warn","requestId":"c3","msg":"slow query 1200ms"}',
      '{"time":"10:00:09","level":"error","requestId":"d9","msg":"GET /api/cart 500 NullPointerException"}',
    ];

    let errors = 0;
    let bad = 0;
    for (const line of logs) {
      let event;
      try {
        event = JSON.parse(line);
      } catch {
        bad++;
        continue;
      }
      if (event.level !== "error") continue;
      errors++;
      console.log(`${event.time} [${event.requestId}] ${event.msg}`);
    }
    console.log(`${errors} errors, ${bad} unparseable line(s)`);
---

## Why it matters

Getting version 1 online is the easy part. The real job starts with version 2: shipping changes several times a
week **without** taking the site down, noticing quickly when a release is broken, getting back to the last good
version in minutes, and finding out *why* something failed from logs alone, because you cannot attach a debugger to
production. Teams judge a developer's maturity by whether their releases are boring - and boring is the goal.

## The simple explanation

**Health checks.** A load balancer or orchestrator (Nginx upstreams, AWS ALB, Kubernetes, Docker Swarm) asks every
instance of your app a question over HTTP, every few seconds:

* **Liveness** - "Is the process alive, or stuck?" If it fails several times, the platform *restarts* the instance.
  Keep it simple: it should not check the database.
* **Readiness** - "Can you serve traffic right now?" It checks what a request needs (database reachable, caches
  warmed, migrations done). If it fails, the instance is *removed from rotation* but left running.

Spring Boot Actuator exposes `/actuator/health/liveness` and `/actuator/health/readiness`; in Django you write a
small view (or use a package such as `django-health-check`).

**Zero-downtime release strategies:**

```text
 rolling     replace instances one (or a few) at a time; each must pass readiness before the next is touched
             [v1 v1 v1] -> [v2 v1 v1] -> [v2 v2 v1] -> [v2 v2 v2]

 blue-green  start a full new set (green) next to the old one (blue), test it, switch the router in one step
             router --> blue(v1)        router --> green(v2)     (blue stays up for an instant switch back)

 canary      send a small share of traffic to v2, watch error rate and latency, then increase step by step
             95% --> v1, 5% --> v2  ...  0% --> v1, 100% --> v2
```

**Rollback** means going back to the previous *artifact*, which is only possible if artifacts are versioned and kept
(a tagged Docker image, a jar in a registry) and the database is still compatible with the old code.

**Logs** are the app's flight recorder. Write one line per event to **stdout**, as JSON, with a level, a timestamp
and a **request id** that follows the request through every service, so one search finds the whole story.

## Real-world analogy

Replacing the tyres of a bus fleet while the bus service keeps running: you never take all buses off the road
(rolling), and each repaired bus is test-driven around the depot before it carries passengers (readiness). If the
new tyre brand keeps puncturing, you have kept the old tyres in the store room and swap them back (rollback). The
conductor's ticket log, with a ticket number on every line, is how you later work out which trip had the problem.

## Code example

A runnable model of a rolling deployment that respects readiness and rolls back automatically:

```javascript
function rollingDeploy(instances, newVersion, isReady) {
  const log = [];
  const previous = instances.map(i => i.version);
  for (let i = 0; i < instances.length; i++) {
    const inst = instances[i];
    log.push(`drain ${inst.name} (stop sending it new requests)`);
    inst.version = newVersion;
    if (!isReady(inst)) {
      log.push(`${inst.name} not ready on ${newVersion} -> ROLLBACK`);
      for (let j = 0; j <= i; j++) instances[j].version = previous[j];
      log.push(`all instances back on ${previous[0]}`);
      return log;
    }
    log.push(`${inst.name} ready on ${newVersion}, back in rotation`);
  }
  log.push(`deployed ${newVersion} to ${instances.length} instances`);
  return log;
}

const fleet = () => ["app-1", "app-2", "app-3"].map(name => ({ name, version: "1.3.0" }));

console.log(rollingDeploy(fleet(), "1.4.0", () => true).join("\n"));
console.log("---");
// 1.4.1 has a bug that only shows up on app-2 (say, a missing environment variable there)
console.log(rollingDeploy(fleet(), "1.4.1", inst => inst.name !== "app-2").join("\n"));
```

The production building blocks look like this (framework configuration, not runnable here):

```yaml norun
# Spring Boot application.yml - separate liveness and readiness groups, graceful shutdown
management:
  endpoint:
    health:
      probes:
        enabled: true          # /actuator/health/liveness and /actuator/health/readiness
server:
  shutdown: graceful           # finish in-flight requests before stopping
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s
```

```json norun
{"time":"2026-12-03T10:00:02Z","level":"ERROR","requestId":"b7f3","userId":42,"path":"/api/orders","status":500,"msg":"db timeout after 5000ms"}
```

## Step-by-step walkthrough

1. The model remembers each instance's `previous` version before touching anything - that is the rollback plan.
2. **Draining** stops new requests to the instance and lets current ones finish. Without it, users get connection
   errors in the middle of a request. `server.shutdown: graceful` is the app-side half of the same idea.
3. The new version is installed and must pass **readiness** before the loop moves on. In the second run, app-2 never
   becomes ready, so the rollout stops with only two instances touched and two still on the old version - most users
   never noticed.
4. Rollback restores the saved versions. In real life that means re-deploying the previous image tag or jar, which
   is why you never deploy `latest` and never delete the previous artifact.
5. The JSON log line has fields a log system can index: you can search `requestId:"b7f3"` to see every line of that
   request, or graph `status:500` per minute after a release.
6. A release is not finished when the deploy command ends. Watch the error rate, latency and logs for a few minutes;
   that is when canary and blue-green releases decide to continue or to switch back.

## Common mistakes

* **A liveness check that calls the database.** When the database hiccups, every instance gets restarted at once and
  a small outage becomes a big one.
* **A health endpoint that always returns 200.** The load balancer then sends traffic to broken instances.
* **Breaking database changes in one step.** Renaming or dropping a column while old code still runs. Use
  expand-and-contract migrations so old and new versions both work for one release.
* **Deploying `latest`** or overwriting the old artifact - then there is nothing to roll back to.
* **Logs that are prose and lack context**: `Error occurred` with no request id, user, path or cause.
* **Logging secrets or personal data** such as passwords, tokens or full card numbers.
* **Comparing versions as text** in scripts - "1.10.0" sorts before "1.9.0".

## Mini assignment

For one of your backends: add a readiness endpoint that checks the database and a liveness endpoint that does not
(Actuator probes for Spring Boot, a small view for Django). Switch logging to one JSON line per request with a
request id (Logback's structured logging in Spring Boot 3.4+, or `python-json-logger`). Then write a short
`RELEASE.md` checklist: how to deploy, what to watch for five minutes afterwards, and the exact commands to roll back
to the previous version.

## Summary

* **Liveness** restarts stuck processes; **readiness** keeps not-yet-ready instances out of rotation.
* Rolling, blue-green and canary releases avoid downtime by never replacing everything at once.
* Rollback needs versioned, retained artifacts and backward-compatible database migrations.
* Log structured JSON to stdout with a request id, never secrets; watch metrics and logs after every release.
* Next: packaging the app and its environment into a container image with **Docker**.
