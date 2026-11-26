---
id: qa-cicd
title: "CI/CD for Testers: Automated Suites in the Pipeline"
module: qa-cicd
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [qa-pytest, qa-playwright]
objectives:
  - Decide which tests run at which pipeline stage - commit, pull request, nightly, release.
  - Run pytest and Playwright suites in GitHub Actions with reports and artifacts.
  - Detect, quarantine and fix flaky tests instead of hiding them with retries.
  - Use test results as quality gates for merging and deployment.
challenges: [qa-cicd-ch-flaky-detector]
projects: [qa-regression-suite, qa-e2e-framework, qa-ui-automation-framework]
quiz:
  - type: choice
    question: A full UI regression suite takes 50 minutes. Where should it usually run?
    options:
      - "On every commit, blocking developers"
      - "Nightly and before releases, while a fast smoke subset runs on every pull request"
      - "Never - UI tests do not belong in CI"
      - "Only on the tester's laptop"
    answer: 1
    explanation: Fast feedback on each change comes from unit, API and smoke tests; slow full suites run on a schedule or before release.
  - type: choice
    question: A test failed on one run and passed on the re-run with the same commit. What is it?
    options: ["A regression", "A flaky test", "A performance test", "A passed test"]
    answer: 1
    explanation: Different results for the same code and environment mean the test (or the app) is non-deterministic - flaky.
  - type: output
    question: What does this print?
    code: |
      runs = {"test_login": ["PASS", "PASS", "FAIL", "PASS"], "test_search": ["PASS"] * 4}
      flaky = [name for name, results in runs.items() if len(set(results)) > 1]
      print(flaky)
    answer: "['test_login']"
    explanation: A test with both PASS and FAIL results for the same code is flaky.
  - type: choice
    question: Why upload the Playwright HTML report and traces as CI artifacts?
    options:
      - "To make the pipeline slower"
      - "So anyone can download them and see exactly what happened in a failed run, including screenshots and traces"
      - "Because GitHub requires it"
      - "To store passwords"
    answer: 1
    explanation: CI machines are temporary; artifacts preserve the evidence needed to debug a failure.
exercise:
  prompt: >
    Complete `gate(results)` - a quality gate for a pull request. `results` maps suite name to (passed, failed,
    skipped). For each suite, in order: it fails the gate if it has failures (reason `<suite> has <n> failure(s)`) and
    if it skipped more than 10% of its own tests (reason `<suite> skipped <pct>% of its tests`, one decimal).
    Return "PASS" or "FAIL: " followed by the reasons joined with "; ".
  language: python
  starter: |
    def gate(results):
        # TODO
        return "PASS"

    print(gate({"unit": (420, 0, 2), "api": (88, 0, 0), "smoke-ui": (12, 0, 0)}))
    print(gate({"unit": (420, 1, 2), "api": (60, 0, 30), "smoke-ui": (10, 2, 0)}))
  expectedOutput: |
    PASS
    FAIL: unit has 1 failure(s); api skipped 33.3% of its tests; smoke-ui has 2 failure(s)
  hint: "Loop over results.items(); total = passed + failed + skipped; check failed > 0, then skipped / total > 0.10."
  solution: |
    def gate(results):
        reasons = []
        for suite, (passed, failed, skipped) in results.items():
            total = passed + failed + skipped
            if failed:
                reasons.append(f"{suite} has {failed} failure(s)")
            if total and skipped / total > 0.10:
                reasons.append(f"{suite} skipped {skipped / total * 100:.1f}% of its tests")
        return "PASS" if not reasons else "FAIL: " + "; ".join(reasons)

    print(gate({"unit": (420, 0, 2), "api": (88, 0, 0), "smoke-ui": (12, 0, 0)}))
    print(gate({"unit": (420, 1, 2), "api": (60, 0, 30), "smoke-ui": (10, 2, 0)}))
---

## Why it matters

Automated tests only protect a product if they run - every time, on every change, without anyone remembering to start
them. **Continuous integration** turns your suites into a safety net: a pull request that breaks login is marked red
before it can be merged. But a pipeline full of slow or flaky tests is worse than useless: developers learn to ignore
red builds. QA automation engineers are increasingly responsible for designing *which* tests run *where*, keeping them
fast and trustworthy, and making their results visible.

## The simple explanation

Different checks belong at different stages, trading speed for depth:

```text
 commit / PR (minutes)     lint -> unit -> API tests -> UI smoke (5-10 key journeys)   => gate for merging
 after merge to main       full API suite, contract tests, deploy to staging
 nightly (hours allowed)   full UI regression on several browsers, performance smoke, security scans
 before release            regression + exploratory testing + sign-off against exit criteria
```

A **quality gate** is a rule the pipeline enforces: no failing tests, coverage not decreasing, no critical security
findings. Branch protection makes the gate mandatory for merging.

What a test job needs in CI:

* a clean, reproducible environment - pinned tool versions, dependencies from lock files, services started in
  containers (`docker compose`) or as CI service containers;
* test data created by the tests themselves (no reliance on a shared, manually edited database);
* machine-readable results (JUnit XML) and human-readable reports (pytest-html, Playwright HTML report) uploaded as
  **artifacts**, plus traces, screenshots and videos for failures;
* parallelism (sharding) when suites grow.

**Flaky tests** pass and fail on the same code. Causes: timing (fixed sleeps, missing waits), shared state between
tests, test-order dependence, unstable test data, external services, time zones and dates. Handling them:
detect (re-run history), **quarantine** (move to a non-blocking job with a ticket), find the root cause, fix, and return
to the gate. Automatic retries can reduce noise, but a test that needs a retry to pass is still reported and tracked.

## Real-world analogy

A pipeline is the security process at an airport. Quick checks happen for everyone (boarding pass, bag scan - unit and
smoke tests); deeper checks happen for some bags and on a schedule (full regression). A scanner that randomly beeps for
harmless bags (a flaky test) is dangerous: staff start waving people through when it beeps - including the one time it
is real. Fixing the scanner matters more than adding more scanners.

## Code example

A GitHub Actions workflow that runs an API suite with pytest on every pull request and a Playwright UI suite nightly.

```yaml
name: tests
on:
  pull_request:
  schedule:
    - cron: "0 20 * * *"          # 02:00 in Dhaka (UTC+6)

jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker compose up -d --wait api db          # start the system under test
      - uses: actions/setup-python@v5
        with: { python-version: "3.12", cache: pip }
      - run: pip install -r tests/api/requirements.txt
      - run: pytest tests/api -m "not slow" --junitxml=reports/api.xml --html=reports/api.html
      - uses: actions/upload-artifact@v4
        if: always()                                    # upload even (especially) when tests fail
        with: { name: api-report, path: reports/ }

  ui-regression:
    if: github.event_name == 'schedule'
    runs-on: ubuntu-latest
    strategy:
      matrix: { browser: [chromium, firefox] }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci && npx playwright install --with-deps ${{ matrix.browser }}
      - run: npx playwright test --project=${{ matrix.browser }}
      - uses: actions/upload-artifact@v4
        if: always()
        with: { name: playwright-${{ matrix.browser }}, path: playwright-report/ }
```

And a runnable piece of the tooling around it: finding flaky tests from CI history (same commit, different results).

```python
history = [
    # (commit, test, result)
    ("a1f", "test_login", "PASS"), ("a1f", "test_login", "FAIL"),
    ("a1f", "test_search", "PASS"), ("a1f", "test_search", "PASS"),
    ("b27", "test_checkout", "FAIL"), ("b27", "test_checkout", "FAIL"),
    ("b27", "test_login", "PASS"), ("c90", "test_login", "FAIL"), ("c90", "test_login", "PASS"),
]

outcomes = {}
for commit, test, result in history:
    outcomes.setdefault((commit, test), set()).add(result)

flaky = sorted({test for (commit, test), results in outcomes.items() if len(results) > 1})
broken = sorted({test for (commit, test), results in outcomes.items() if results == {"FAIL"}})
print("flaky (quarantine + investigate):", flaky)
print("consistently failing (real regression?):", broken)
```

## Step-by-step walkthrough

1. The workflow triggers on pull requests (fast feedback) and on a nightly schedule (deep checks).
2. `docker compose up -d --wait` starts the application and database in the CI machine, so tests run against a known,
   disposable environment.
3. pytest writes JUnit XML (for CI dashboards) and an HTML report (for humans); `-m "not slow"` keeps the PR job fast.
4. `if: always()` uploads reports even when the test step failed - that is exactly when you need them.
5. The UI job runs only on schedule, in a browser matrix, and uploads the Playwright report with traces.
6. The Python script groups results by commit and test. A test with both PASS and FAIL on the **same commit** is flaky;
   one that fails every time is a real, reproducible failure - very different actions follow.

## Common mistakes

* **Running everything everywhere.** A 60-minute PR pipeline makes developers bypass it. Layer the suites.
* **Retries as a fix.** They hide flakiness and real intermittent bugs; track every retried test.
* **Shared test environments edited by hand.** Tests then fail because of someone else's data.
* **No artifacts.** "It failed in CI, cannot reproduce" - without reports and traces you are guessing.
* **Ignoring red builds** ("it's just that flaky test") - quarantine it properly or fix it the same day.
* **Secrets in test code.** Use CI secrets for credentials and never print them.

## Mini assignment

Add a GitHub Actions workflow to your API test suite project: start the backend with docker compose, run pytest with
JUnit XML and HTML reports, and upload them as artifacts. Add a `smoke` marker and run only smoke tests on pull requests
and everything nightly. Then deliberately make one test flaky (random failure), run the workflow several times, and use
the flaky-detection script on the results.

## Summary

* Layer tests by speed: unit/API/smoke on every PR, full regression nightly and before release.
* Pipelines need reproducible environments, self-created test data, and reports uploaded as artifacts.
* Quality gates plus branch protection turn test results into enforced decisions.
* Detect flaky tests from history, quarantine them visibly, fix the root cause - do not hide them with retries.
