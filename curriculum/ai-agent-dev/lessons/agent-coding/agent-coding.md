---
id: agent-coding
title: Coding Agents and Sandboxes
module: agent-coding
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [agent-multi-agent]
objectives:
  - List the small set of tools a coding agent needs, and say what each one returns.
  - Keep file access inside a workspace by checking the resolved path.
  - Apply an edit only when it matches exactly one place in the file.
  - Run code in a separate process with a time limit, and use the test result as feedback.
  - Explain which protections need an operating-system sandbox and not only Python code.
challenges: [agent-coding-ch-workspace-path, agent-coding-ch-unique-edit]
quiz:
  - type: choice
    question: Why are tests so useful to a coding agent?
    options:
      - "They make the model write shorter code, which costs fewer tokens in every later step"
      - "They give an answer from outside the model about whether the change works"
      - "They stop the agent from using tools"
      - "They remove the need for a step limit"
    answer: 1
    explanation: A test result is evidence that does not depend on the model's opinion of its own work, so the loop can correct itself.
  - type: choice
    question: An edit tool finds the old text in three places. What should it do?
    options:
      - "Return an error that says it found 3 matches and asks for more surrounding lines"
      - "Change the first match and report success, because the first one is probably the right one"
      - "Change all three matches"
    answer: 0
    explanation: Guessing can damage the wrong place without any warning. A clear error lets the model try again with more context.
  - type: output
    question: What does this print?
    code: |
      from pathlib import PurePosixPath
      root = "/work/app"
      path = "/work/app-secrets/key.txt"
      print(path.startswith(root))
      print(PurePosixPath(path).is_relative_to(root))
    answer: |
      True
      False
    explanation: Text comparison sees the same first letters. Path comparison works on whole folder names, and app-secrets is a different folder.
  - type: choice
    question: Which statement about running model-written code with subprocess and a timeout is correct?
    options:
      - "It is a complete sandbox, because the code runs in another process"
      - "It blocks network access by default"
      - "It protects the disk, because the working directory is temporary and the code cannot open files outside it"
      - "It limits the running time, but the code can still read files and use the network with your user's rights"
    answer: 3
    explanation: A child process has the same user rights. Real isolation needs a container, a virtual machine or another operating-system sandbox.
  - type: output
    question: What does this print?
    code: |
      text = "result = 0\nresult = price\nreturn result\n"
      print(text.count("result"), text.count("result = price"))
    answer: "3 1"
    explanation: The short text matches 3 places, so an exact edit would be refused. The longer text matches only one.
  - type: choice
    question: Why does a search tool return only a limited number of matches?
    options:
      - "Because files cannot be searched completely"
      - "So that the result does not fill the context, while a note tells the model that more exist"
      - "So that the model cannot edit more than three files"
      - "Because a limit turns the tool into a sandbox"
    answer: 1
    explanation: Long tool output costs tokens in every later step. Saying how many hits are hidden lets the model narrow its search.
exercise:
  prompt: >
    The agent below accepts any final answer. Make it accept only when the tests pass: print `attempt 1: 1 of 2 tests pass`
    style lines for each attempt, and stop after the first attempt that passes every test with `accepted attempt 2`.
  language: python
  starter: |
    ATTEMPTS = ["def is_even(n): return n % 2", "def is_even(n): return n % 2 == 0"]
    TESTS = [(4, True), (7, False)]

    for number, source in enumerate(ATTEMPTS, start=1):
        space = {}
        exec(source, space)                 # our own fixed strings, not real model output
        print(f"accepted attempt {number}")
        break
        # TODO: count passing tests with `is`, print the count, accept only if all pass
  expectedOutput: |
    attempt 1: 0 of 2 tests pass
    attempt 2: 2 of 2 tests pass
    accepted attempt 2
  hint: Use sum(space["is_even"](n) is want for n, want in TESTS) and compare it with len(TESTS).
  solution: |
    ATTEMPTS = ["def is_even(n): return n % 2", "def is_even(n): return n % 2 == 0"]
    TESTS = [(4, True), (7, False)]

    for number, source in enumerate(ATTEMPTS, start=1):
        space = {}
        exec(source, space)                 # our own fixed strings, not real model output
        passed = sum(space["is_even"](n) is want for n, want in TESTS)
        print(f"attempt {number}: {passed} of {len(TESTS)} tests pass")
        if passed == len(TESTS):
            print(f"accepted attempt {number}")
            break
---

## Why it matters

Coding is one of the best jobs for an agent. The work is text, the path is hard to plan in advance, and there is a
strong check at the end: the program runs and the tests pass, or they do not.

It is also one of the riskiest. An agent that can run commands can delete files, print secrets or upload your code, by
mistake or because a file told it to. So a coding agent has two halves: a tight **feedback loop** and a hard
**boundary**. This lesson builds a small version of both.

## The simple explanation

A coding agent uses the loop you already know, with a small set of tools:

```text
           goal: "make the tests pass"
                      |
                      v
   +------------> [ MODEL ] ------------> final message
   |                  | tool call
   |   +--------------+------------------------------+
   |   |  THE BOUNDARY (your code + the OS sandbox)   |
   |   |                                              |
   |   |  list / search   find the right file         |
   |   |  read            see exact text              |
   |   |  edit            replace one exact piece     |
   |   |  run tests       time limit, short output    |
   |   +--------------+------------------------------+
   |                  |
   +---- observation -+    "test_total failed: got 3, expected 6"
```

* **Search and read** let the agent look before it changes anything.
* **Edit** replaces an exact piece of text. Sending only the changed piece costs less than rewriting the file, and it
  cannot lose the other 900 lines.
* **Run** gives the truth. The failing test message becomes the next observation.

The **boundary** answers a different question: what is the worst thing that can happen if the model is wrong, or is being
tricked? Everything inside the boundary must be something you can afford to lose. Usually that is a copy of the project
in a container, with no secrets and no network, on its own Git branch.

## Real-world analogy

A trainee chemist works in a teaching lab. She has a bench, a fixed set of tools and a fume hood with a glass door. She
may try anything that fits inside the hood. The teacher does not need to predict every mistake, because the hood contains
them. And the litmus paper does not care how confident she feels: it turns red or it does not. The hood is the sandbox,
and the paper is the test suite.

## Code example

A complete small coding agent. The model is scripted; the workspace, the edit rule, the process and the time limit are
real. The academy's own sandbox does not let a lesson start a new process, which is exactly the kind of boundary this
lesson is about. Copy the program into a file and run it on your computer.

```python norun
import subprocess
import sys
import tempfile
from pathlib import Path

class ToolError(Exception):
    pass

class Workspace:
    def __init__(self, root):
        self.root = Path(root).resolve()

    def path(self, name):
        full = (self.root / name).resolve()          # removes ".." and follows links
        if not full.is_relative_to(self.root):
            raise ToolError(f"{name} is outside the workspace")
        return full

    def read(self, name):
        return self.path(name).read_text(encoding="utf-8")

    def edit(self, name, old, new):
        text = self.read(name)
        count = text.count(old)
        if count != 1:
            raise ToolError(f"old text found {count} times, expected exactly 1")
        self.path(name).write_text(text.replace(old, new), encoding="utf-8")
        return "edited"

    def run(self, name, seconds=10):
        try:
            done = subprocess.run([sys.executable, str(self.path(name))], cwd=self.root,
                                  capture_output=True, text=True, timeout=seconds)
        except subprocess.TimeoutExpired:
            raise ToolError(f"stopped after {seconds} seconds") from None
        output = (done.stdout + done.stderr).strip().splitlines()
        return f"exit {done.returncode}: {output[-1] if output else 'no output'}"

SCRIPT = [
    ("read", ["../../passwords.txt"]),
    ("read", ["cart.py"]),
    ("edit", ["cart.py", "result", "total"]),
    ("edit", ["cart.py", "result = price", "result += price"]),
    ("run", ["test_cart.py"]),
]

with tempfile.TemporaryDirectory() as folder:
    ws = Workspace(folder)
    ws.path("cart.py").write_text(
        "def total(prices):\n    result = 0\n    for price in prices:\n"
        "        result = price\n    return result\n", encoding="utf-8")
    ws.path("test_cart.py").write_text(
        "from cart import total\nassert total([1, 2, 3]) == 6, total([1, 2, 3])\nprint('all tests pass')\n",
        encoding="utf-8")

    print("before:", ws.run("test_cart.py"))
    for tool, args in SCRIPT:                        # a real loop asks the model here
        try:
            result = getattr(ws, tool)(*args)
        except (ToolError, OSError) as problem:
            result = f"ERROR {problem}"
        print(f"{tool} {args[0]} -> {result.splitlines()[0]}")
```

## Step-by-step walkthrough

1. `Workspace.path` joins the name to the root and then calls `resolve()`. The check happens **after** the `..` parts are
   removed. `is_relative_to` compares whole folder names, so `app-secrets` is not confused with `app`.
2. The first scripted call tries to read a file outside the workspace. It gets an error observation, and the program
   continues.
3. The first edit is refused, because `result` appears several times. The count in the message tells the model to send a
   longer piece of text.
4. The second edit matches one line and is applied.
5. `run` starts a **new process** with the same Python. The command is a list, not a shell string, so a strange file name
   cannot become a second command. If the time limit passes, `subprocess.run` kills the child process and raises
   `TimeoutExpired`.
6. Only the last output line is returned. Real agents return the last part of the output with a size limit, because ten
   thousand lines of log would fill the context.

### What this example does not protect

The child process has **your** user rights. It can read your home folder and use the network. Python code cannot fix that.
For code you did not write, use an operating-system boundary:

| Risk | Protection |
|---|---|
| Reads secrets | no secrets in the environment or the files; a separate user or container |
| Uploads data | network off, or a short list of allowed hosts |
| Damages files | mount only a copy of the project; work on a branch |
| Uses all memory or CPU | limits set by the container or the virtual machine |
| Changes the tests so that they pass | test files read-only; a person reviews the difference |

## Another worked example

Before an agent can edit anything, it must find the right place. Here is a **search tool** that returns file names and
line numbers, and never more lines than the limit. The files are a dictionary, so you can run it anywhere.

```python
FILES = {
    "shop/cart.py": "def total(prices):\n    return sum(prices)\n",
    "shop/invoice.py": "from shop.cart import total\n\ndef invoice(prices):\n    return total(prices) * 1.05\n",
    "tests/test_cart.py": "from shop.cart import total\nassert total([1, 2]) == 3\n",
    ".env": "API_KEY=total-secret\n",
}

def search(text, limit=3):
    if not text.strip():
        return "ERROR search text is empty"
    hits = []
    for name in sorted(FILES):
        if name.startswith("."):
            continue                               # hidden files stay hidden
        for number, line in enumerate(FILES[name].splitlines(), start=1):
            if text in line:
                hits.append(f"{name}:{number}: {line.strip()}")
    if not hits:
        return f"no match for {text!r}"
    shown = hits[:limit]
    if len(hits) > limit:
        shown.append(f"... {len(hits) - limit} more, use a longer search text")
    return "\n".join(shown)

print(search("total"))
print("---")
print(search("def total"))
print(search("API_KEY"))
```

What is new here:

* The result gives `file:line`, so the next step can read exactly that place.
* A limit keeps the context small. The last line tells the model **how many** hits are missing and what to do.
* The tool skips hidden files such as `.env`. A secret that the tool never returns cannot reach the model through it.
* The first search prints `shop/cart.py:1: def total(prices):`, `shop/invoice.py:1: from shop.cart import total`,
  `shop/invoice.py:4: return total(prices) * 1.05` and `... 2 more, use a longer search text`.
* After `---` the output is `shop/cart.py:1: def total(prices):` and then `no match for 'API_KEY'`.

## Common mistakes

* **Checking the path as text.** `startswith` accepts `/work/app-secrets`, and looking for `..` misses links and absolute
  paths. Resolve first, then compare paths.
* **`shell=True` with model text.** One `;` can start another command.
* **Passing your whole environment.** API keys in environment variables go to every child process. Send a small, clean
  `env`.
* **Accepting "I fixed it".** The agent is finished when your code has run the tests, not when the model says so.
* **Letting the agent weaken the tests.** Compare the test files before and after, and refuse the change if they differ.
* **Merging without review.** Passing tests prove only what the tests check. A person should still read the change.

## Try it yourself

Start from the search tool above.

1. Call `search("invoice")`. *Expected:* one line, `shop/invoice.py:3: def invoice(prices):`.
2. Make the search ignore upper and lower case, then call `search("DEF")`. *Expected:* two lines, one from each file in
   `shop`.
3. Add a `folder` argument that searches only names starting with that folder. Call `search("total", folder="tests/")`.
   *Expected:* two lines, both from `tests/test_cart.py`, and no `more` line.

Give every tool an output limit before you give it to a model.

## Mini assignment

Add a `protected` set to `Workspace` that contains `test_cart.py`. The `edit` tool must refuse to change a protected file
with a clear message. Then add a script step that tries to edit the test, and confirm that it fails. Finally, write a
file with `while True: pass` into the workspace, run it with a limit of 1 second, and check the observation.

## Summary

* Coding agents work well because tests give feedback from outside the model.
* A few tools are enough: search, read, exact edit, run.
* Resolve a path before you check it, and edit only when the match is unique.
* Run code in a separate process with a time limit and short output.
* A process is not a sandbox. Use a container or virtual machine, with no secrets and limited network, for untrusted code.
