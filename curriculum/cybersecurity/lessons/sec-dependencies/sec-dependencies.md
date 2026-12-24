---
id: sec-dependencies
title: "Dependency and Supply-Chain Security: CVEs, Versions, Lock Files and SBOMs"
module: sec-dependencies
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-secure-coding]
objectives:
  - Explain what a CVE and a security advisory are and how to read an affected version range.
  - Compare semantic versions correctly and interpret ranges such as ^1.4.2, ~1.4.2 and ~=1.4.2.
  - Explain why lock files and SBOMs matter and what they contain.
  - Describe a practical update policy for third-party dependencies.
challenges: [sec-dependencies-ch-advisory-check, sec-dependencies-ch-version-compare-bug, sec-dependencies-ch-caret-range]
quiz:
  - type: output
    question: What does this print?
    code: |
      print("1.10.0" > "1.9.0")
    answer: "False"
    explanation: Strings compare character by character; at the third character "1" < "9", so "1.10.0" looks smaller. Versions must be compared as numbers.
  - type: output
    question: What does this print?
    code: |
      def parse(v):
          return tuple(int(p) for p in v.split("."))
      print(parse("1.10.0") > parse("1.9.0"), parse("2.1") == parse("2.1.0"))
    answer: "True False"
    explanation: Tuples of ints compare numerically, so 10 > 9 is handled. But (2, 1) and (2, 1, 0) are different tuples - pad versions to the same length before comparing.
  - type: choice
    question: "In npm, a dependency is declared as \"^1.4.2\". Which versions may be installed?"
    options: [">=1.4.2 and <1.5.0", ">=1.4.2 and <2.0.0", "exactly 1.4.2", "any version"]
    answer: 1
    explanation: The caret allows minor and patch updates within the same major version (for 1.x and above). ~1.4.2 would allow only patch updates, <1.5.0.
  - type: choice
    question: What is the main security benefit of committing a lock file (package-lock.json, poetry.lock, uv.lock)?
    options:
      - "It makes installs faster"
      - "Every build installs exactly the reviewed versions (often with hashes), so a newly published - possibly malicious - release cannot slip in silently"
      - "It encrypts the dependencies"
      - "It removes vulnerabilities automatically"
    answer: 1
    explanation: Lock files pin the full dependency tree, including transitive dependencies. Updates then happen on purpose, in a reviewed pull request.
  - type: choice
    question: What is an SBOM?
    options:
      - "A list of known attackers"
      - "A machine-readable inventory of every component (name, version, supplier, licence) in a piece of software"
      - "A type of firewall rule"
      - "A CVSS score"
    answer: 1
    explanation: A Software Bill of Materials (common formats - CycloneDX and SPDX) lets you answer "are we affected?" in minutes when a new advisory is published.
  - type: output
    question: What does this print?
    code: |
      def parse(v):
          parts = [int(p) for p in v.split(".")]
          return tuple(parts + [0] * (3 - len(parts)))
      print(parse("2.0") == parse("2.0.0"), parse("2.0.10") < parse("2.0.7"))
    answer: "True False"
    explanation: Padding makes 2.0 and 2.0.0 the same tuple, and 10 is compared with 7 as a number, so 2.0.10 is the newer release.
  - type: choice
    question: An advisory names a package that is not in your requirements.txt, but it is in your lock file. What does that mean?
    options:
      - "You are not affected, because you never asked for it"
      - "It is a transitive dependency that you ship, so check its installed version against the affected range"
      - "The lock file is wrong and should be deleted"
      - "Only the author of the package that needs it can do anything"
    answer: 1
    explanation: Code you did not choose still runs in your application. Check the version, then upgrade it directly or upgrade the dependency that pulls it in.
exercise:
  prompt: >
    The release script sorts versions with sorted(), which compares strings, so 1.10.0 comes before 1.2.0.
    Write `parse(version)` so the list is sorted numerically, oldest first.
  language: python
  starter: |
    def parse(version):
        return version

    versions = ["1.10.0", "1.2.0", "2.0.0", "1.9.3", "1.2.10"]
    print(sorted(versions, key=parse))
  expectedOutput: "['1.2.0', '1.2.10', '1.9.3', '1.10.0', '2.0.0']"
  hint: Split on "." and turn every part into an int - tuples of ints compare the way versions should.
  solution: |
    def parse(version):
        return tuple(int(part) for part in version.split("."))

    versions = ["1.10.0", "1.2.0", "2.0.0", "1.9.3", "1.2.10"]
    print(sorted(versions, key=parse))
---

## Why it matters

A typical web application contains far more code from other people than from its own team: frameworks, libraries,
and the libraries those libraries use (transitive dependencies). When one of them has a hole, you have a hole.
Log4Shell (CVE-2021-44228) showed this in December 2021: a logging library hidden deep inside thousands of Java
products allowed remote code execution, and many companies spent weeks simply finding out *where* they used it.
In 2024 a backdoor was discovered in xz Utils versions 5.6.0 and 5.6.1 (CVE-2024-3094), planted by a contributor
who had built trust over years. This is why **A03:2025 Software Supply Chain Failures** is now the third biggest
risk in the OWASP Top 10.

## The simple explanation

**CVE** (Common Vulnerabilities and Exposures) is a public catalogue that gives each known vulnerability an id such
as `CVE-2021-44228`. An **advisory** (from the vendor, the GitHub Advisory Database, OSV or a national database such
as the NVD) says which package is affected, which **version range** is vulnerable, which version **fixes** it, and
usually a CVSS severity score.

**Semantic versioning** (`MAJOR.MINOR.PATCH`) promises: patch = bug fixes, minor = new features without breaking
changes, major = breaking changes. Ranges let you accept updates automatically:

| Syntax | Ecosystem | Means |
|---|---|---|
| `^1.4.2` | npm | `>=1.4.2, <2.0.0` (for `^0.4.2`: `<0.5.0`) |
| `~1.4.2` | npm | `>=1.4.2, <1.5.0` |
| `~=1.4.2` | Python (PEP 440) | `>=1.4.2, ==1.4.*` |
| `>=2.0,<2.3.1` | advisories | the affected range |

Ranges are convenient, but they mean "whatever is newest today" - which may be a release published an hour ago
from a stolen maintainer account. So:

* A **lock file** records the exact version (and usually a hash) of *every* package in the tree. Builds install
  exactly that; updates happen in a reviewed pull request.
* An **SBOM** (Software Bill of Materials, in CycloneDX or SPDX format) is an inventory of all components that you
  ship, so "are we affected by today's advisory?" becomes a quick search.
* An **update policy** decides how fast you act: for example critical fixes within days, others in the next
  sprint, with tools such as Dependabot or Renovate opening the pull requests and `pip-audit` or `npm audit`
  running in CI.

```text
 your code ──> requests 2.31.0 ──> urllib3 2.0.4   <- transitive: you never chose it,
           └─> jinja2 3.1.2   ──> markupsafe 2.1.3     but you ship it and must patch it

 advisory: urllib3 >=2.0.0,<2.0.7 fixed in 2.0.7  ->  2.0.4 is inside the range -> VULNERABLE
```

A lock file entry and an SBOM entry look roughly like this:

```text
# requirements.lock (pip-tools / uv style)
urllib3==2.0.4 \
    --hash=sha256:<64 hex characters>

# CycloneDX SBOM (JSON, shortened)
{"components": [{"type": "library", "name": "urllib3", "version": "2.0.4",
                 "purl": "pkg:pypi/urllib3@2.0.4"}]}
```

## Real-world analogy

A restaurant buys ingredients from suppliers. A food-safety recall ("batch 2.0.0 to 2.0.6 of this flour is
contaminated") is an advisory. The restaurant can only react quickly if it keeps a list of which batch is in which
dish - that is the SBOM. Buying "whatever flour the shop has today" instead of a specific batch is an unpinned range;
a lock file is writing down the exact batch number and refusing any other.

## Code example

This checker compares a small lock file with an advisory list. The advisory ids and ranges are simplified examples for practice - in real work, read the actual advisory.

```python
LOCKED = {"urllib3": "2.0.4", "jinja2": "3.1.4", "pillow": "10.0.0"}

ADVISORIES = [
    ("ADV-0001", "urllib3", ">=2.0.0,<2.0.7", "2.0.7"),
    ("ADV-0002", "jinja2", "<3.1.3", "3.1.3"),
    ("ADV-0003", "pillow", ">=9.0,<10.0.1", "10.0.1"),
]

def parse(version, width=4):
    parts = [int(p) for p in version.split(".")]
    return tuple(parts + [0] * (width - len(parts)))   # "10.0" == "10.0.0"

OPS = {
    ">=": lambda a, b: a >= b, "<=": lambda a, b: a <= b,
    ">": lambda a, b: a > b, "<": lambda a, b: a < b, "==": lambda a, b: a == b,
}

def in_range(version, spec):
    for condition in spec.split(","):
        for op in (">=", "<=", "==", ">", "<"):          # two-character operators first
            if condition.startswith(op):
                if not OPS[op](parse(version), parse(condition[len(op):])):
                    return False
                break
    return True

for adv_id, package, spec, fixed in ADVISORIES:
    installed = LOCKED.get(package)
    if installed and in_range(installed, spec):
        print(f"{adv_id}: {package} {installed} is affected ({spec}) - upgrade to {fixed}")
    elif installed:
        print(f"{adv_id}: {package} {installed} not affected")
```

Output:

```text
ADV-0001: urllib3 2.0.4 is affected (>=2.0.0,<2.0.7) - upgrade to 2.0.7
ADV-0002: jinja2 3.1.4 not affected
ADV-0003: pillow 10.0.0 is affected (>=9.0,<10.0.1) - upgrade to 10.0.1
```

## Step-by-step walkthrough

1. `LOCKED` plays the role of the lock file: exact versions, nothing vague.
2. `parse` turns `"2.0.4"` into `(2, 0, 4, 0)`. Padding makes `9.0` and `9.0.0` equal, and integer parts make
   `10` greater than `9` (string comparison gets both wrong).
3. A range like `>=2.0.0,<2.0.7` is a list of conditions joined by AND. `in_range` checks each one; the
   two-character operators are tested first, otherwise `>=` would be read as `>` followed by `=2.0.0`.
4. For each advisory we look up the installed version and report affected packages with the fixed version.
5. Real versions can be messier (`2.0.0rc1`, `1.2.3-beta`, epochs). Production tools use the ecosystem's rules -
   in Python, the `packaging` library - so use `pip-audit`, `npm audit` or OSV-Scanner rather than this toy in CI.

## Another worked example

The checker above tells you that `urllib3` is affected. The next question in real work is "we never asked for it, so
who pulled it in?". The answer tells you which direct dependency to upgrade. This program walks a small dependency
tree and prints every chain that leads to a package.

```python
DEPENDS_ON = {
    "my-shop": ["requests", "boto3", "jinja2"],
    "requests": ["urllib3", "idna"],
    "boto3": ["botocore"],
    "botocore": ["urllib3"],
    "jinja2": ["markupsafe"],
}

def chains_to(target, package="my-shop", path=()):
    path = path + (package,)
    if package == target:
        return [path]
    found = []
    for child in DEPENDS_ON.get(package, []):
        if child not in path:                       # never walk in a circle
            found += chains_to(target, child, path)
    return found

chains = chains_to("urllib3")
for chain in chains:
    print(" -> ".join(chain))
print("upgrade or check:", sorted({chain[1] for chain in chains}))
print("unused package:", chains_to("flask"))
```

What is new here:

* A dependency tree is a **graph**: the same package can be reached along several roads, and fixing only one of them
  may leave the old version in place.
* `chains_to` calls itself for each child and carries the `path` so far. The `child not in path` check stops an
  endless loop if two packages depend on each other.
* The program prints `my-shop -> requests -> urllib3` and `my-shop -> boto3 -> botocore -> urllib3`, then
  `upgrade or check: ['boto3', 'requests']`.
* For `flask` there is no chain, so the last line is `unused package: []` - a quick way to say "we are not affected".
* Real tools give the same answer: `npm ls <package>` in npm and `pipdeptree -r -p <package>` in Python.

## Common mistakes

* **Comparing versions as strings.** `"1.10.0" < "1.9.0"` is `True` in Python.
* **Checking only direct dependencies.** Most vulnerable code arrives transitively; scan the lock file, not just
  `requirements.txt` or `package.json`.
* **No lock file, or not committing it.** Two builds of the same commit can then contain different code.
* **Updating only when something breaks.** Old versions pile up until an urgent fix needs a risky jump over three
  major versions. Small, regular updates are safer.
* **Trusting a package because of its name.** Typosquats (`reqeusts`) and dependency confusion (a public package
  with the same name as your internal one) are real attacks. Use trusted registries and verify names.

## Try it yourself

Three short drills. Run the code ones on your own computer and compare with the expected result.

1. **Numbers, not text.** Turn `"3.10.2"` and `"3.9.18"` into tuples of ints and print the larger version as text.
   *Expected:* `3.10.2`.
2. **Read a caret range.** For npm's `^2.3.0`, decide which of `2.3.0`, `2.9.1`, `3.0.0` and `2.2.9` may be
   installed. *Expected:* `2.3.0` and `2.9.1`.
3. **Extend the tree.** Add `"idna"` to the list under `"botocore"` in the worked example and call
   `chains_to("idna")`. *Expected:* two chains, one through `requests` and one through `boto3`.

When an advisory arrives, write down the installed version, the affected range and the chain before you change
anything.

## Mini assignment

In one of your own projects, generate a lock file if it has none, run `pip-audit` (Python) or `npm audit`
(JavaScript), and write a short table: package, installed version, advisory id, fixed version, and your decision
(upgrade now / upgrade later / not reachable, with a reason). Then generate an SBOM with a CycloneDX tool for your
ecosystem and find one transitive dependency you did not know you had.

## Summary

* CVEs and advisories name affected version ranges and the fixed version; compare versions numerically.
* Know your range syntax: `^` and `~` in npm, `~=` in Python.
* Lock files pin the whole tree; SBOMs (CycloneDX, SPDX) list everything you ship.
* Automate scanning in CI and follow a written update policy with deadlines by severity.
* Supply-chain attacks target trust - pin, verify and review what you install.
