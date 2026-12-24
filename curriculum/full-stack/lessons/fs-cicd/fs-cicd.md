---
id: fs-cicd
title: "CI/CD with GitHub Actions"
module: fs-cicd
order: 1
difficulty: intermediate
minutes: 45
language: javascript
prerequisites: [fs-rest]
objectives:
  - Explain continuous integration, continuous delivery and continuous deployment.
  - Read and write a GitHub Actions workflow - triggers, jobs, steps, runners.
  - Build a pipeline that installs, lints, tests and builds a full stack project, using caching and job dependencies.
  - Handle secrets safely and protect the main branch with required checks.
challenges: [fs-cicd-ch-job-order]
projects: [fs-student-portal, fs-ecommerce, fs-social-platform]
quiz:
  - type: choice
    question: What is continuous integration (CI)?
    options:
      - "Deploying to production every hour"
      - "Automatically building and testing every change pushed or proposed, so problems are found within minutes"
      - "Merging all branches once a month"
      - "Writing code in a team"
    answer: 1
    explanation: CI runs the build and tests on every push and pull request. Delivery and deployment build on that.
  - type: choice
    question: "In a workflow, job `deploy` has `needs: [test, build]`. When does it run?"
    options:
      - "In parallel with test and build"
      - "Only after both test and build have finished successfully"
      - "Before test"
      - "Only on Fridays"
    answer: 1
    explanation: needs creates a dependency. Jobs without needs run in parallel by default.
  - type: choice
    question: Where should an API key used during deployment be stored?
    options:
      - "In the workflow YAML file"
      - "In a repository or environment secret, referenced as secrets.NAME"
      - "In the README"
      - "In package.json"
    answer: 1
    explanation: Secrets are encrypted, masked in logs and never committed. Anything in the YAML is visible to everyone with read access.
  - type: output
    question: A matrix runs one job per combination. How many jobs does this create?
    code: |
      const matrix = { node: [18, 20, 22], os: ["ubuntu-latest", "windows-latest"] };
      console.log(matrix.node.length * matrix.os.length);
    answer: "6"
    explanation: Every node version is combined with every OS - 3 x 2 = 6 jobs.
  - type: output
    question: A deploy job has a condition on the event and the branch. What does this print?
    code: |
      const canDeploy = (event, ref) => event === "push" && ref === "refs/heads/main";
      console.log(canDeploy("pull_request", "refs/heads/main"), canDeploy("push", "refs/heads/dev"),
                  canDeploy("push", "refs/heads/main"));
    answer: "false false true"
    explanation: Both conditions must hold. A pull request never deploys, and neither does a push to another branch.
  - type: choice
    question: A job downloads the build artifact and then runs `./deploy.sh`, which is stored in the repository. The job fails with "No such file or directory". Why?
    options:
      - "Artifacts delete shell scripts"
      - "Each job starts on a fresh runner, so this job must check out the repository before it can run the script"
      - "needs: copies only YAML files"
      - "Shell scripts cannot run on ubuntu-latest"
    answer: 1
    explanation: Jobs do not share a filesystem. Files arrive only through actions/checkout, artifacts or caches.
exercise:
  prompt: >
    A pipeline's status is "success" only if every job succeeded, "failure" if any job failed, otherwise "running".
    Complete `pipelineStatus(jobs)` and print the status of three pipelines.
  language: javascript
  starter: |
    function pipelineStatus(jobs) {
      // TODO: jobs is an object like { lint: "success", test: "failure" }
      return "success";
    }

    console.log(pipelineStatus({ lint: "success", test: "success", build: "success" }));
    console.log(pipelineStatus({ lint: "success", test: "failure", build: "running" }));
    console.log(pipelineStatus({ lint: "success", test: "running" }));
  expectedOutput: |
    success
    failure
    running
  hint: "const states = Object.values(jobs); check states.includes('failure') first, then states.every(s => s === 'success')."
  solution: |
    function pipelineStatus(jobs) {
      const states = Object.values(jobs);
      if (states.includes("failure")) return "failure";
      if (states.every(s => s === "success")) return "success";
      return "running";
    }

    console.log(pipelineStatus({ lint: "success", test: "success", build: "success" }));
    console.log(pipelineStatus({ lint: "success", test: "failure", build: "running" }));
    console.log(pipelineStatus({ lint: "success", test: "running" }));
---

## Why it matters

"It works on my machine" is the most expensive sentence in software. Without automation, someone forgets to run the
tests, a broken build reaches the main branch, and the whole team loses an afternoon. **CI/CD** makes a machine run
the same checks on every change and ship the result the same way every time. For your portfolio, a green CI badge on
a repository tells reviewers in one glance that your project builds and its tests pass. For a job, setting up a
pipeline is a skill teams expect even from juniors.

## The simple explanation

* **Continuous Integration (CI)** - every push and pull request is automatically built and tested. If something
  fails, the author hears about it within minutes, while the change is fresh in their mind.
* **Continuous Delivery** - every change that passes CI produces a release artifact (a build, a Docker image) that
  *could* be deployed with one click.
* **Continuous Deployment** - passing changes are deployed automatically, with no manual click.

**GitHub Actions** is GitHub's built-in CI/CD. You describe a **workflow** in a YAML file inside
`.github/workflows/`. Vocabulary:

```text
 workflow (.github/workflows/ci.yml)
   on:        triggers   - push, pull_request, schedule, workflow_dispatch (manual button)
   jobs:      run in PARALLEL by default, each on a fresh virtual machine (runner)
     test:    runs-on: ubuntu-latest
       steps: run in ORDER; each is a shell command (run:) or a reusable action (uses:)
     deploy:  needs: [test]   <- waits for test to succeed
```

Each job starts on a clean machine, so it must check out the code and install dependencies itself. **Caching**
(for npm, Maven, pip) makes repeated installs fast. **Secrets** (tokens, passwords) are stored encrypted in the
repository settings and read as `${{ secrets.NAME }}`; they are masked in logs. **Branch protection** can require
the CI checks to pass before a pull request can be merged - that is what actually keeps `main` green.

## Real-world analogy

CI is the quality-control station at the end of a garment factory's sewing line. Every single shirt is checked -
seams, size, buttons - automatically, not only when the supervisor remembers. A faulty shirt is caught at the
station, not by a customer in another country. Continuous delivery is having every approved shirt folded, labelled
and boxed, ready to ship the moment an order comes in. The `needs:` keyword is the rule that nothing gets boxed
before it passes inspection.

## Code example

A CI workflow for a full stack repository with a React frontend in `frontend/` and a Node or Java backend in
`backend/` (YAML is configuration, so it is not runnable here):

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci                 # exact install from the lock file
      - run: npm run lint
      - run: npm test -- --run      # vitest in CI mode
      - run: npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: frontend-dist
          path: frontend/dist

  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
          cache: maven
      - run: mvn -B verify
        working-directory: backend

  deploy:
    needs: [frontend, backend]
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4   # a fresh runner has no files, and deploy.sh lives in the repository
      - uses: actions/download-artifact@v4
        with:
          name: frontend-dist
          path: dist
      - run: ./deploy.sh dist
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
```

And a small runnable model of how a CI system decides which jobs can start - the same logic as `needs:`:

```javascript
const jobs = { lint: [], unit: [], build: ["lint", "unit"], e2e: ["build"], deploy: ["build", "e2e"] };
const done = new Set();
let wave = 1;
while (done.size < Object.keys(jobs).length) {
  const ready = Object.keys(jobs).filter(j => !done.has(j) && jobs[j].every(d => done.has(d)));
  console.log(`wave ${wave++}: ${ready.join(", ")}`);
  ready.forEach(j => done.add(j));
}
```

## Step-by-step walkthrough

1. `on:` runs the workflow on pushes to `main` and on every pull request, so problems appear *before* merging.
2. The `frontend` and `backend` jobs have no `needs`, so they run in parallel on separate fresh runners.
3. `actions/checkout` fetches the code; `setup-node`/`setup-java` install a specific version with dependency caching.
4. `npm ci` installs exactly what `package-lock.json` specifies - reproducible, unlike `npm install`.
5. Lint, test and build run in order; the first failing step stops the job and marks it red.
6. The built frontend is uploaded as an **artifact** so a later job can use the exact same files.
7. `deploy` needs both jobs, and its `if:` restricts it to pushes on `main` - pull requests never deploy. It
   runs on a fresh runner, so it checks out the repository for `deploy.sh` and then downloads the artifact.
8. `environment: production` can require a manual approval, and the deploy token comes from secrets, never from the
   file.
9. The JavaScript model shows how `needs` produces "waves": jobs whose dependencies are all done start together.

## Another worked example

The wave model assumed every job succeeds. A real pipeline must also decide what happens **after a failure**: jobs
that depend on a failed job are skipped, while unrelated jobs still run.

```javascript
function runPipeline(jobs, failing, event) {
  const result = {};
  let progress = true;
  while (progress) {
    progress = false;
    for (const [name, job] of Object.entries(jobs)) {
      if (result[name] || !job.needs.every(dep => result[dep])) continue;
      const blocked = job.needs.some(dep => result[dep] !== "success");
      const excluded = job.onlyOn && job.onlyOn !== event;
      if (blocked || excluded) result[name] = "skipped";
      else result[name] = failing.includes(name) ? "failure" : "success";
      progress = true;
    }
  }
  return result;
}

const jobs = {
  lint: { needs: [] },
  unit: { needs: [] },
  build: { needs: ["lint", "unit"] },
  docs: { needs: ["lint"] },
  deploy: { needs: ["build"], onlyOn: "push" },
};

const show = result => console.log(Object.entries(result).map(([k, v]) => `${k}=${v}`).join(" "));

show(runPipeline(jobs, [], "push"));
show(runPipeline(jobs, ["unit"], "push"));
show(runPipeline(jobs, [], "pull_request"));
```

What is new here:

* A job waits until everything in `needs` has a **result**, then runs only if every result is `success`.
* Skipping spreads: when `unit` fails, `build` is skipped, and therefore `deploy` is skipped too.
* `docs` does not depend on `unit`, so it still succeeds and gives the author more information from one run.
* `onlyOn` plays the part of `if:`: on a pull request everything is checked but nothing is deployed.
* The output lines are `lint=success unit=success build=success docs=success deploy=success`, then
  `lint=success unit=failure build=skipped docs=success deploy=skipped`, then
  `lint=success unit=success build=success docs=success deploy=skipped`.

## Common mistakes

* **Secrets in YAML or code.** Once committed, assume a secret is leaked and rotate it.
* **`npm install` instead of `npm ci`** - CI may install different versions than you tested locally.
* **No branch protection.** CI that is allowed to fail is just decoration; require the checks.
* **Flaky tests ignored with re-runs.** Fix or quarantine them; otherwise people stop trusting red builds.
* **Slow pipelines.** Cache dependencies, run independent jobs in parallel, and keep end-to-end tests focused.
* **Deploying from pull requests** or from any branch. Gate deployment on `main` (and preferably a tag or approval).
* **Floating versions** such as `node-version: latest`; pin versions so builds are reproducible.

## Try it yourself

Use the two pipeline models.

1. **One more job.** In the wave model, add `security: []` and make `deploy` need it too. *Expected:* `security`
   appears in wave 1 and `deploy` is still in wave 4.
2. **Fail early.** In the second model, make `lint` fail on a push. *Expected:* `unit` succeeds, while `build`,
   `docs` and `deploy` are all `skipped`.
3. **A status line.** Pass each result of the second model to `pipelineStatus` from the exercise, after deciding how
   `skipped` should count. *Expected:* the run with a failing `unit` gives `failure`, and a pull request with no
   failures gives `success`.

When a real pipeline is red, open the **first** failed step and read upwards from the error before you change
anything.

## Mini assignment

Add `.github/workflows/ci.yml` to one of your repositories. Make it install, lint, test and build on every push and
pull request. Open a pull request with a deliberately failing test and confirm the check turns red, then fix it. Add
the workflow status badge to your README and enable branch protection on `main` requiring the check. Bonus: add a
matrix that tests on Node 22 and 24.

## Summary

* CI tests every change automatically; delivery keeps every passing build releasable; deployment ships it.
* GitHub Actions workflows live in `.github/workflows/*.yml` with triggers, parallel jobs and ordered steps.
* `needs:` orders jobs, caching speeds them up, artifacts pass files between them.
* Keep secrets in GitHub secrets, pin tool versions and protect `main` with required checks.
