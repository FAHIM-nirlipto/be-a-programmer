---
title: "Coding Agent এবং Sandbox"
objectives:
  - একটি coding agent-এর যে অল্প কয়েকটি tool লাগে সেগুলো লিস্ট করা, এবং প্রতিটি কী রিটার্ন করে তা বলা।
  - resolve করা path যাচাই করে ফাইল access একটি workspace-এর ভেতরে রাখা।
  - ফাইলে ঠিক একটি জায়গায় মিললে তবেই edit প্রয়োগ করা।
  - সময়সীমা সহ আলাদা process-এ কোড চালানো, এবং টেস্টের result-কে feedback হিসেবে ব্যবহার করা।
  - কোন সুরক্ষাগুলোর জন্য শুধু পাইথন কোড নয়, operating-system sandbox লাগে তা ব্যাখ্যা করা।
quiz:
  - question: coding agent-এর কাছে টেস্ট এত কাজের কেন?
    options:
      - "টেস্ট মডেলকে ছোট কোড লিখতে বাধ্য করে, যাতে পরের প্রতিটি ধাপে কম token খরচ হয়"
      - "পরিবর্তনটি কাজ করছে কি না, সে বিষয়ে টেস্ট মডেলের বাইরে থেকে উত্তর দেয়"
      - "টেস্ট agent-কে tool ব্যবহার করতে দেয় না"
      - "টেস্ট থাকলে step limit লাগে না"
    explanation: টেস্টের result এমন প্রমাণ যা নিজের কাজ সম্পর্কে মডেলের মতামতের উপর নির্ভর করে না, তাই লুপ নিজেকে শুধরে নিতে পারে।
  - question: একটি edit tool পুরনো টেক্সটটি তিন জায়গায় পেল। এর কী করা উচিত?
    options:
      - "একটি error রিটার্ন করা যা বলে 3টি match পাওয়া গেছে এবং আশেপাশের আরও লাইন চায়"
      - "প্রথম match বদলে success জানানো, কারণ প্রথমটিই সম্ভবত ঠিক"
      - "তিনটি match-ই বদলানো"
    explanation: অনুমান করলে কোনো সতর্কতা ছাড়াই ভুল জায়গা নষ্ট হতে পারে। পরিষ্কার error মডেলকে আরও context দিয়ে আবার চেষ্টা করতে দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: টেক্সট তুলনা শুরুর অক্ষরগুলো একই দেখে। path তুলনা পুরো ফোল্ডারের নাম ধরে কাজ করে, আর app-secrets আলাদা একটি ফোল্ডার।
  - question: subprocess ও timeout দিয়ে মডেলের লেখা কোড চালানো নিয়ে কোন কথাটি সঠিক?
    options:
      - "এটি একটি পূর্ণ sandbox, কারণ কোডটি অন্য process-এ চলে"
      - "এটি default-ভাবে network access বন্ধ রাখে"
      - "এটি disk রক্ষা করে, কারণ working directory অস্থায়ী এবং কোড তার বাইরের ফাইল খুলতে পারে না"
      - "এটি চলার সময় সীমিত করে, কিন্তু কোডটি আপনার ইউজারের অধিকার নিয়ে এখনো ফাইল পড়তে ও network ব্যবহার করতে পারে"
    explanation: child process-এর ইউজার অধিকার একই। আসল isolation-এর জন্য container, virtual machine বা অন্য operating-system sandbox লাগে।
  - question: এটি কী প্রিন্ট করে?
    explanation: ছোট টেক্সটটি 3 জায়গায় মেলে, তাই exact edit প্রত্যাখ্যাত হতো। লম্বা টেক্সটটি মেলে শুধু এক জায়গায়।
  - question: একটি search tool সীমিত সংখ্যক match রিটার্ন করে কেন?
    options:
      - "কারণ ফাইল পুরোপুরি খোঁজা যায় না"
      - "যাতে result context ভরিয়ে না ফেলে, আর একটি note মডেলকে জানায় যে আরও আছে"
      - "যাতে মডেল তিনটির বেশি ফাইল edit করতে না পারে"
      - "কারণ limit থাকলে tool টি sandbox হয়ে যায়"
    explanation: লম্বা tool আউটপুটের token খরচ পরের প্রতিটি ধাপে হয়। কতগুলো hit লুকানো আছে জানালে মডেল তার search সংকীর্ণ করতে পারে।
exercise:
  prompt: >
    নিচের agent যেকোনো চূড়ান্ত উত্তর মেনে নেয়। এমন করুন যাতে টেস্ট পাস করলেই কেবল মেনে নেয়: প্রতিটি attempt-এর জন্য
    `attempt 1: 1 of 2 tests pass` ধরনের লাইন প্রিন্ট করুন, এবং প্রথম যে attempt সব টেস্ট পাস করে তার পরে
    `accepted attempt 2` দিয়ে থামুন।
  hint: "sum(space[\"is_even\"](n) is want for n, want in TESTS) ব্যবহার করুন এবং len(TESTS)-এর সাথে তুলনা করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

coding হলো agent-এর জন্য সেরা কাজগুলোর একটি। কাজটি টেক্সটের, পথ আগে থেকে পরিকল্পনা করা কঠিন, আর শেষে একটি শক্ত যাচাই আছে:
প্রোগ্রাম চলে ও টেস্ট পাস করে, অথবা করে না।

এটি সবচেয়ে ঝুঁকিপূর্ণ কাজগুলোরও একটি। যে agent command চালাতে পারে সে ভুল করে, বা কোনো ফাইল তাকে বলেছে বলে, ফাইল মুছতে,
secret প্রিন্ট করতে বা আপনার কোড upload করতে পারে। তাই coding agent-এর দুটি অর্ধেক: একটি আঁটসাঁট **feedback loop** আর একটি
শক্ত **boundary**। এই লেসনে দুটিরই ছোট সংস্করণ বানানো হবে।

## সহজ ব্যাখ্যা

coding agent আপনার চেনা লুপটিই ব্যবহার করে, অল্প কয়েকটি tool সহ:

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

* **Search ও read** agent-কে কিছু বদলানোর আগে দেখে নিতে দেয়।
* **Edit** টেক্সটের ঠিক একটি টুকরো বদলায়। শুধু বদলানো টুকরোটি পাঠানো পুরো ফাইল নতুন করে লেখার চেয়ে সস্তা, আর এতে বাকি 900
  লাইন হারানোর সুযোগ নেই।
* **Run** সত্যটা জানায়। ব্যর্থ টেস্টের মেসেজ পরের observation হয়ে যায়।

**boundary** অন্য একটি প্রশ্নের উত্তর দেয়: মডেল ভুল করলে, বা কেউ তাকে ধোঁকা দিলে, সবচেয়ে খারাপ কী হতে পারে? boundary-র ভেতরের
সবকিছু এমন হতে হবে যা হারানোর সামর্থ্য আপনার আছে। সাধারণত সেটা হলো একটি container-এ প্রজেক্টের একটি কপি, কোনো secret ও network
ছাড়া, নিজস্ব Git branch-এ।

## বাস্তব জীবনের উপমা

একজন শিক্ষানবিশ রসায়নবিদ শেখার ল্যাবে কাজ করেন। তাঁর আছে একটি bench, নির্দিষ্ট কিছু যন্ত্র আর কাচের দরজা দেওয়া একটি fume hood।
hood-এর ভেতরে আঁটে এমন যেকোনো কিছু তিনি চেষ্টা করতে পারেন। শিক্ষকের প্রতিটি ভুল আগে থেকে অনুমান করতে হয় না, কারণ hood সেগুলো
আটকে রাখে। আর তিনি কতটা আত্মবিশ্বাসী তাতে litmus paper-এর কিছু যায় আসে না: সেটা লাল হয়, অথবা হয় না। hood হলো sandbox, আর
কাগজটি হলো test suite।

## কোড উদাহরণ

একটি পূর্ণ ছোট coding agent। মডেল scripted; workspace, edit-এর নিয়ম, process আর সময়সীমা আসল। academy-র নিজস্ব sandbox কোনো
লেসনকে নতুন process চালু করতে দেয় না, আর এই লেসন ঠিক এ ধরনের boundary নিয়েই। প্রোগ্রামটি একটি ফাইলে কপি করে আপনার কম্পিউটারে
চালান।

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

## ধাপে ধাপে বিশ্লেষণ

1. `Workspace.path` নামটি root-এর সাথে জোড়ে, তারপর `resolve()` কল করে। যাচাইটি হয় `..` অংশগুলো সরে যাওয়ার **পরে**।
   `is_relative_to` পুরো ফোল্ডারের নাম তুলনা করে, তাই `app-secrets`-কে `app` বলে ভুল করে না।
2. প্রথম scripted কলটি workspace-এর বাইরের একটি ফাইল পড়তে চায়। সে একটি error observation পায়, আর প্রোগ্রাম চলতে থাকে।
3. প্রথম edit প্রত্যাখ্যাত হয়, কারণ `result` কয়েকবার আছে। মেসেজের সংখ্যাটি মডেলকে আরও লম্বা টেক্সট পাঠাতে বলে।
4. দ্বিতীয় edit একটি লাইনে মেলে এবং প্রয়োগ হয়।
5. `run` একই পাইথন দিয়ে একটি **নতুন process** চালু করে। command টি একটি লিস্ট, shell স্ট্রিং নয়, তাই অদ্ভুত কোনো ফাইলের নাম
   দ্বিতীয় একটি command হয়ে যেতে পারে না। সময়সীমা পার হলে `subprocess.run` child process-টি kill করে `TimeoutExpired` দেয়।
6. শুধু আউটপুটের শেষ লাইনটি ফেরত আসে। আসল agent আকারের সীমা সহ আউটপুটের শেষ অংশ ফেরত দেয়, কারণ দশ হাজার লাইন log context
   ভরিয়ে ফেলবে।

### এই উদাহরণ যা রক্ষা করে না

child process-এর আছে **আপনার** ইউজার অধিকার। সে আপনার home ফোল্ডার পড়তে পারে এবং network ব্যবহার করতে পারে। পাইথন কোড দিয়ে তা
ঠিক করা যায় না। যে কোড আপনি লেখেননি তার জন্য operating-system boundary ব্যবহার করুন:

| ঝুঁকি | সুরক্ষা |
|---|---|
| secret পড়ে ফেলা | environment বা ফাইলে কোনো secret নেই; আলাদা ইউজার বা container |
| data upload করা | network বন্ধ, বা অনুমোদিত host-এর ছোট একটি লিস্ট |
| ফাইল নষ্ট করা | শুধু প্রজেক্টের একটি কপি mount করুন; একটি branch-এ কাজ করুন |
| সব memory বা CPU খেয়ে ফেলা | container বা virtual machine-এর বেঁধে দেওয়া limit |
| টেস্ট বদলে পাস করানো | টেস্ট ফাইল read-only; একজন মানুষ difference টি review করেন |

## আরেকটি উদাহরণ

agent কিছু edit করার আগে তাকে সঠিক জায়গাটি খুঁজে পেতে হয়। এখানে একটি **search tool** আছে যা ফাইলের নাম ও লাইন নম্বর রিটার্ন
করে, এবং কখনো limit-এর বেশি লাইন দেয় না। ফাইলগুলো একটি dictionary, তাই আপনি এটি যেকোনো জায়গায় চালাতে পারবেন।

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

এখানে নতুন যা আছে:

* result দেয় `file:line`, তাই পরের ধাপে ঠিক ওই জায়গাটি পড়া যায়।
* limit context ছোট রাখে। শেষ লাইনটি মডেলকে বলে **কতগুলো** hit বাদ আছে এবং কী করতে হবে।
* tool টি `.env`-এর মতো hidden ফাইল এড়িয়ে যায়। যে secret tool কখনো ফেরত দেয় না, তা এর মাধ্যমে মডেলের কাছে পৌঁছাতে পারে না।
* প্রথম search প্রিন্ট করে `shop/cart.py:1: def total(prices):`, `shop/invoice.py:1: from shop.cart import total`,
  `shop/invoice.py:4: return total(prices) * 1.05` এবং `... 2 more, use a longer search text`।
* `---`-এর পরে আউটপুট হলো `shop/cart.py:1: def total(prices):` এবং তারপর `no match for 'API_KEY'`।

## সাধারণ ভুলগুলো

* **path-কে টেক্সট হিসেবে যাচাই করা।** `startswith` `/work/app-secrets` মেনে নেয়, আর `..` খুঁজলে link ও absolute path ধরা পড়ে
  না। আগে resolve করুন, তারপর path তুলনা করুন।
* **মডেলের টেক্সট সহ `shell=True`।** একটি `;` দিয়েই আরেকটি command শুরু হতে পারে।
* **আপনার পুরো environment পাঠিয়ে দেওয়া।** environment variable-এ থাকা API key প্রতিটি child process-এ যায়। ছোট, পরিষ্কার একটি
  `env` পাঠান।
* **"আমি ঠিক করেছি" মেনে নেওয়া।** মডেল বললে নয়, আপনার কোড টেস্ট চালালে তবেই agent-এর কাজ শেষ।
* **agent-কে টেস্ট দুর্বল করতে দেওয়া।** আগে-পরে টেস্ট ফাইল তুলনা করুন, এবং আলাদা হলে পরিবর্তনটি প্রত্যাখ্যান করুন।
* **review ছাড়া merge করা।** টেস্ট পাস করা শুধু সেটুকুই প্রমাণ করে যেটুকু টেস্ট যাচাই করে। তবুও একজন মানুষের পরিবর্তনটি পড়া উচিত।

## নিজে চেষ্টা করুন

উপরের search tool থেকে শুরু করুন।

1. `search("invoice")` কল করুন। *Expected:* একটি লাইন, `shop/invoice.py:3: def invoice(prices):`।
2. search-কে বড় ও ছোট হাতের অক্ষর উপেক্ষা করতে দিন, তারপর `search("DEF")` কল করুন। *Expected:* দুটি লাইন, `shop`-এর প্রতিটি
   ফাইল থেকে একটি করে।
3. একটি `folder` argument যোগ করুন যা শুধু সেই ফোল্ডার দিয়ে শুরু হওয়া নামগুলোতে খোঁজে। `search("total", folder="tests/")` কল
   করুন। *Expected:* দুটি লাইন, দুটিই `tests/test_cart.py` থেকে, এবং কোনো `more` লাইন নেই।

মডেলের হাতে দেওয়ার আগে প্রতিটি tool-এর আউটপুটে একটি limit দিন।

## ছোট অ্যাসাইনমেন্ট

`Workspace`-এ একটি `protected` set যোগ করুন যাতে `test_cart.py` থাকবে। `edit` tool-কে পরিষ্কার মেসেজ দিয়ে protected ফাইল বদলাতে
অস্বীকার করতে হবে। তারপর script-এ একটি ধাপ যোগ করুন যা টেস্টটি edit করতে চায়, এবং নিশ্চিত করুন যে সেটি ব্যর্থ হয়। শেষে
`while True: pass` সহ একটি ফাইল workspace-এ লিখুন, 1 সেকেন্ডের সীমা দিয়ে চালান, এবং observation টি দেখুন।

## সারসংক্ষেপ

* coding agent ভালো কাজ করে কারণ টেস্ট মডেলের বাইরে থেকে feedback দেয়।
* অল্প কয়েকটি tool-ই যথেষ্ট: search, read, exact edit, run।
* path যাচাই করার আগে resolve করুন, আর match একটিই হলে তবেই edit করুন।
* সময়সীমা ও ছোট আউটপুট সহ আলাদা process-এ কোড চালান।
* process কোনো sandbox নয়। untrusted কোডের জন্য container বা virtual machine ব্যবহার করুন, কোনো secret ছাড়া এবং সীমিত network সহ।
