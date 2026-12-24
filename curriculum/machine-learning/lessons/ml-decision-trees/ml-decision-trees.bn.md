---
title: "Decision Trees: ডেটা থেকে If-Else নিয়ম শেখা"
objectives:
  - একটি decision tree কীভাবে পরপর হ্যাঁ/না প্রশ্ন করে predict করে তা ব্যাখ্যা করা।
  - হাতে কোড লিখে Gini impurity এবং একটি split-এর weighted impurity হিসাব করা।
  - tree বানানোর algorithm যেভাবে করে সেভাবে একটি feature-এর সেরা threshold খুঁজে বের করা।
  - overfitting এড়াতে max_depth ও min_samples_leaf দিয়ে tree-র আকার নিয়ন্ত্রণ করা।
quiz:
  - question: label [1, 1, 1, 1] ওয়ালা একটি node-এর Gini impurity কত?
    explanation: pure node (সব একই class) এর Gini 0 - আলাদা করার আর কিছু বাকি নেই।
  - question: দুটি class 50/50 ভাগ হওয়া node-এর Gini impurity কত?
    options: ["0.0", "0.25", "0.5", "1.0"]
    explanation: 1 - 0.5² - 0.5² = 0.5, দুই class-এর জন্য সর্বোচ্চ - একটি node সবচেয়ে বেশি যতটা মিশ্রিত হতে পারে।
  - question: সীমাহীন একটি decision tree পেল 100% training accuracy আর 71% test accuracy। প্রথমে কোন সমাধানটি করা সবচেয়ে ভালো?
    options:
      - "আরও depth যোগ করা"
      - "max_depth বা min_samples_leaf দিয়ে tree সীমিত করা (বা prune করা) এবং validation score তুলনা করা"
      - "feature scale করা"
      - "training set-এর accuracy ব্যবহার করা"
    explanation: পুরো বেড়ে ওঠা tree noise মুখস্থ করে। depth বা leaf-এর আকার সীমিত করলে সে সাধারণ নিয়ম শেখে। tree-র scaling লাগে না।
  - question: decision tree-র feature scaling লাগে না কেন?
    options:
      - "সে প্রতিটি feature-কে টেক্সটে রূপান্তর করে"
      - "প্রতিটি split একটি feature-কে একটি threshold-এর সাথে তুলনা করে, তাই feature-এর একক বদলালে শুধু threshold সরে যায়"
      - "scikit-learn স্বয়ংক্রিয়ভাবে scale করে"
      - "সে শুধু 0/1 feature নিয়ে কাজ করে"
    explanation: area sqft-এ থাকুক বা m²-এ, মিলে যাওয়া threshold-এর দুই পাশে একই রো-গুলোই পড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম রো age-এ ডানে যায়, income-এ আবার ডানে। দ্বিতীয়টি root-এর বাম leaf-এই থামে, তাই income কখনো জিজ্ঞেস করা হয় না।
  - question: একটি regression tree ট্রেইন করা হয়েছে 500 থেকে 2000 sqft area-র উপর। 5000 sqft-এর জন্য সে কী predict করবে?
    options:
      - "2000 sqft-এর দামের প্রায় 2.5 গুণ"
      - "সবচেয়ে বড় area-গুলো যে leaf-এ আছে তার মান"
      - "একটি error"
      - "0"
    explanation: tree শুধু training রো থেকে শেখা leaf-এর মানই ফেরত দেয়। শেষ threshold-এর উপরের সব area একই leaf-এ গিয়ে পড়ে।
exercise:
  prompt: >
    tree যেভাবে করে সেভাবে একটি feature-এর সেরা split খুঁজুন। সব label-এর জন্য `root gini G` প্রিন্ট করুন, তারপর পাশাপাশি
    sorted মানগুলোর ঠিক মাঝখানের প্রতিটি threshold চেষ্টা করুন; split-এ `x <= threshold` যায় বামে আর বাকিরা ডানে। প্রতিটি
    split-এর score হবে **weighted** Gini `(n_left/n) * gini_left + (n_right/n) * gini_right`, এবং প্রিন্ট করুন
    `best threshold T` ও `weighted gini W` (3 দশমিক ঘরে round করা; সমান হলে প্রথম threshold-টি রাখুন)। starter কোড weight
    ছাড়াই দুই পাশের গড় নেয়।
  hint: প্রতিটি পাশের Gini-কে রো-তে তার অংশ দিয়ে গুণ করুন - len(left) / len(label) এবং len(right) / len(label)।
---

## কেন এটা গুরুত্বপূর্ণ

decision tree হলো সেই মডেল যা আপনি whiteboard-এ এঁকে যে কাউকে বোঝাতে পারেন: "উপস্থিতি 70%-এর নিচে আর পড়ার ঘণ্টা 2-এর
নিচে হলে ছাত্রটির ফেল করার সম্ভাবনা বেশি"। এটি সংখ্যা ও category দুটোই সামলায়, scaling লাগে না, non-linear প্যাটার্ন ও
interaction ধরে, এবং random forest ও gradient boosting-এর building block - যে মডেলগুলো tabular ডেটার বেশিরভাগ প্রতিযোগিতা
জেতে। একটি tree কীভাবে তার প্রশ্ন বেছে নেয় তা বুঝলে ওগুলোর সবার আচরণ (আর দুর্বলতা) বোঝা যায়।

## সহজ ব্যাখ্যা

decision tree হলো হ্যাঁ/না প্রশ্নের একটি flowchart। প্রতিটি **internal node** একটি feature নিয়ে প্রশ্ন করে
(`attendance_pct <= 72.5?`), প্রতিটি **branch** একটি উত্তর, আর প্রতিটি **leaf** একটি prediction দেয়: classification-এ
সংখ্যাগরিষ্ঠ class, regression-এ গড় মান।

tree কীভাবে বানানো হয়? উপর থেকে, greedy ভাবে:

1. সব training রো দিয়ে **root** থেকে শুরু।
2. প্রতিটি feature ও প্রতিটি সম্ভাব্য threshold-এর জন্য রো-গুলোকে বাম ও ডানে ভাগ করা।
3. প্রতিটি পাশ কতটা **pure** তা মাপা এবং যে split সন্তান-node গুলোকে সবচেয়ে pure করে সেটি রাখা।
4. প্রতিটি সন্তানের ভেতরে একই কাজ পুনরাবৃত্তি, যতক্ষণ না কোনো থামার নিয়ম থামতে বলে (max depth পৌঁছেছে, রো খুব কম, আগেই
   pure)।

**Gini impurity** মাপে একটি node কতটা মিশ্রিত: `1 - Σ pᵢ²`, যেখানে `pᵢ` হলো class i-এর অংশ। 0 মানে pure; দুই class-এর জন্য
0.5 সবচেয়ে খারাপ অবস্থা। একটি split-এর score হয় সন্তানদের impurity-র **weighted** গড় - কোন পাশে কত রো গেল সেই অনুযায়ী
weight, যাতে ক্ষুদ্র একটি pure সন্তান আসলের চেয়ে ভালো না দেখায়। parent-এর impurity থেকে weighted child impurity-তে যে পতন,
সেটিই split-এর **gain**। (Entropy / information gain একটি বিকল্প মানদণ্ড, যা সাধারণত প্রায় একই রকম tree দেয়।)

থামার নিয়মগুলোই overfitting-এর বিরুদ্ধে আপনার প্রতিরক্ষা: `max_depth`, `min_samples_split`, `min_samples_leaf`,
`max_leaf_nodes`, অথবা cost-complexity pruning (`ccp_alpha`)। সীমাহীন tree প্রতিটি leaf pure না হওয়া পর্যন্ত ভাগ করতেই
থাকে - সে training ডেটা মুখস্থ করে, noise সহ।

## বাস্তব জীবনের উপমা

"বিশ প্রশ্ন" খেলা: হ্যাঁ/না প্রশ্ন করে একটি প্রাণীর নাম আন্দাজ করতে হয়। ভালো খেলোয়াড় আগে সেই প্রশ্নটি করেন যা বাকি
সম্ভাবনাগুলোকে সবচেয়ে সমান ও কাজের ভাবে ভাগ করে ("এটি কি পানিতে থাকে?"), সংকীর্ণ প্রশ্ন নয় ("এটি কি flamingo?")। decision
tree আপনার ডেটা নিয়ে একই খেলা খেলে, প্রতিটি ধাপে সেই প্রশ্নটি বেছে নেয় যা class-গুলোকে সবচেয়ে ভালো আলাদা করে।

## ছবিতে ব্যাখ্যা

```text
                  [ 8 জন ছাত্র | gini 0.50 ]
                     study_hours <= 3.5 ?
                    /                    \
                 yes                      no
     [ 3 রো: 0 0 0 ]              [ 5 রো: 1 1 0 1 1 ]
       gini 0.00                     gini 0.32
       predict FAIL                 attendance <= 70 ?
                                    /             \
                          [ 1 রো: 0 ]       [ 4 রো: 1 1 1 1 ]
                           predict FAIL       predict PASS

 প্রথম split-এর weighted gini = 3/8 * 0.00 + 5/8 * 0.32 = 0.20   (gain 0.30)
```

## কোড উদাহরণ

numeric feature-এর জন্য সাধারণ পাইথনে পূর্ণাঙ্গ, depth-সীমিত একটি tree builder:

```python
def gini(labels):
    n = len(labels)
    return 1 - sum((labels.count(c) / n) ** 2 for c in set(labels)) if n else 0.0

def best_split(rows, labels):
    best = None                                   # (weighted_gini, feature, threshold)
    n = len(rows)
    for f in range(len(rows[0])):
        values = sorted(set(r[f] for r in rows))
        for a, b in zip(values, values[1:]):
            t = (a + b) / 2
            left = [l for r, l in zip(rows, labels) if r[f] <= t]
            right = [l for r, l in zip(rows, labels) if r[f] > t]
            g = len(left) / n * gini(left) + len(right) / n * gini(right)
            if best is None or g < best[0]:
                best = (g, f, t)
    return best

def build(rows, labels, depth=0, max_depth=2):
    majority = max(set(labels), key=labels.count)
    split = best_split(rows, labels)
    if depth == max_depth or gini(labels) == 0 or split is None:
        return majority                           # leaf
    _, f, t = split
    L = [(r, l) for r, l in zip(rows, labels) if r[f] <= t]
    R = [(r, l) for r, l in zip(rows, labels) if r[f] > t]
    return (f, t,
            build([r for r, _ in L], [l for _, l in L], depth + 1, max_depth),
            build([r for r, _ in R], [l for _, l in R], depth + 1, max_depth))

def predict(tree, row):
    while isinstance(tree, tuple):
        f, t, left, right = tree
        tree = left if row[f] <= t else right
    return tree

def show(tree, names, indent=""):
    if not isinstance(tree, tuple):
        print(indent + "predict", tree)
        return
    f, t, left, right = tree
    print(f"{indent}if {names[f]} <= {t}:")
    show(left, names, indent + "    ")
    print(f"{indent}else:")
    show(right, names, indent + "    ")

# features: study hours, attendance %
X = [[1, 80], [2, 65], [3, 90], [4, 60], [5, 85], [6, 75], [7, 95], [8, 70], [2.5, 92], [6.5, 58]]
y = ["fail", "fail", "fail", "fail", "pass", "pass", "pass", "pass", "pass", "fail"]

tree = build(X, y, max_depth=2)
show(tree, ["hours", "attendance"])
correct = sum(predict(tree, r) == l for r, l in zip(X, y))
print(f"training accuracy: {correct}/{len(y)}")
```

scikit-learn দিয়ে (নিজের কম্পিউটারে রান করুন, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
features = ["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]
X_train, X_test, y_train, y_test = train_test_split(df[features], df["passed"], test_size=0.25,
                                                    stratify=df["passed"], random_state=42)
for depth in (2, 4, None):
    tree = DecisionTreeClassifier(max_depth=depth, min_samples_leaf=5, random_state=42).fit(X_train, y_train)
    print(depth, round(tree.score(X_train, y_train), 3), round(tree.score(X_test, y_test), 3))

tree = DecisionTreeClassifier(max_depth=3, random_state=42).fit(X_train, y_train)
print(export_text(tree, feature_names=features))
print(dict(zip(features, tree.feature_importances_.round(3))))
```

## ধাপে ধাপে বিশ্লেষণ

1. `gini` যেকোনো সংখ্যক class-এ কাজ করে: এক বিয়োগ class-অংশগুলোর বর্গের যোগফল।
2. `best_split` প্রতিটি feature এবং পাশাপাশি আলাদা মানগুলোর প্রতিটি মধ্যবিন্দু চেষ্টা করে - numeric feature-এর জন্য
   scikit-learn যে সম্ভাব্য মানগুলো ব্যবহার করে ঠিক সেগুলো।
3. প্রতিটি সম্ভাবনার score weighted Gini দিয়ে; সবচেয়ে কমটি জেতে।
4. node pure হলে, depth সীমায় পৌঁছালে বা কোনো split না থাকলে `build` থামে এবং সংখ্যাগরিষ্ঠ class-কে leaf হিসেবে ফেরত দেয়।
   নইলে `(feature, threshold, left_subtree, right_subtree)` রেখে recurse করে।
5. `predict` root থেকে হাঁটে, প্রতিটি প্রশ্নে বামে বা ডানে যায়, leaf পর্যন্ত।
6. `show` tree-টিকে nested if/else নিয়ম হিসেবে প্রিন্ট করে - মডেলটি নিজেই পড়ার উপযোগী কোড।
7. scikit-learn-এ কয়েকটি depth-এর train ও test score তুলনা করুন। scikit-learn 1.x দিয়ে চালালে depth 2 দেয় 0.932 / 0.9, আর
   depth 4 ও সীমাহীন tree দুটিই 0.932 / 0.84: বাড়তি প্রশ্নগুলো শুধু test-এর ফল খারাপ করে। `min_samples_leaf=5` tree-কে আগেই থামায়;
   এটি সরিয়ে দিলে সীমাহীন tree training ডেটা মুখস্থ করে ফেলে (train 1.0)। Test set ছোট, তাই এক-দুটি নম্বরের পার্থক্যে ভরসা না করে
   cross-validation ব্যবহার করুন। `export_text` নিয়মগুলো প্রিন্ট করে, আর `feature_importances_` দেখায় প্রতিটি feature মোট কতটা
   impurity কমিয়েছে।

## আরেকটি উদাহরণ

tree সংখ্যাও predict করতে পারে। এখানে একটি **regression tree**-র একটিমাত্র split দূরত্ব থেকে ডেলিভারির সময় অনুমান করে। leaf
তার রো-গুলোর mean predict করে, আর split-এর score হয় Gini-র বদলে squared error দিয়ে।

```python
km = [1, 2, 3, 4, 8, 9, 10]
minutes = [12, 14, 13, 17, 40, 44, 42]


def sse(values):
    mean = sum(values) / len(values)
    return sum((v - mean) ** 2 for v in values)


best = None
for a, b in zip(km, km[1:]):
    t = (a + b) / 2
    left = [m for d, m in zip(km, minutes) if d <= t]
    right = [m for d, m in zip(km, minutes) if d > t]
    score = sse(left) + sse(right)
    if best is None or score < best[0]:
        best = (score, t, sum(left) / len(left), sum(right) / len(right))

score, t, low, high = best
print(f"root error: {sse(minutes):.1f}")
print(f"split at km <= {t}: error {score:.1f}")
print(f"leaves: {low} and {high}")
for d in (2.5, 7, 50):
    print(d, "km ->", low if d <= t else high)
```

এখানে নতুন যা আছে:

* **squared error** এখানে Gini-র ভূমিকা নেয়: একটি node-এর রো-গুলো সেই node-এর নিজের prediction থেকে কতটা দূরে তা মাপে।
* আউটপুট শুরু হয় `root error: 1366.0` দিয়ে, তারপর `split at km <= 6.0: error 22.0`: একটি প্রশ্নই প্রায় সব error দূর করে।
* leaf-গুলো হলো mean: `leaves: 14.0 and 42.0`।
* `2.5 km -> 14.0`, `7 km -> 42.0`, এবং `50 km -> 42.0`-ও: tree extrapolate করতে পারে না।

## সাধারণ ভুলগুলো

* **সীমা ছাড়া tree বাড়ানো** এবং 100% training score-কে বিশ্বাস করা।
* **feature importance-কে কারণ-ফল ভাবা** - এবং ভুলে যাওয়া যে এটি অনেক আলাদা মানওয়ালা feature-এর পক্ষ নেয়।
* **মসৃণ prediction আশা করা।** regression tree ধাপে ধাপে ধ্রুবক মান predict করে এবং training range-এর বাইরে extrapolate করতে
  পারে না।
* **অস্থিতিশীলতা:** কয়েকটি রো বদলালে সম্পূর্ণ ভিন্ন tree হতে পারে। forest অনেক tree-র গড় নিয়ে এটি ঠিক করে।
* **tree-র জন্য feature scale করা** - ক্ষতি নেই, তবে পণ্ডশ্রম।

## নিজে চেষ্টা করুন

1. `[0, 0, 1]`-এর Gini impurity হিসাব করুন। *Expected:* `0.444`।
2. তিন class-এর node `["a", "a", "b", "c"]`-এর Gini impurity হিসাব করুন। *Expected:* `0.625`।
3. parent `[1, 1, 1, 0, 0, 0]` ভাগ হলো `[1, 1, 1, 0]` ও `[0, 0]`-এ। weighted Gini ও gain হিসাব করুন।
   *Expected:* `0.25` এবং `0.25`।

সবসময় প্রতিটি সন্তানকে তার রো-সংখ্যা দিয়ে weight দিন।

## ছোট অ্যাসাইনমেন্ট

শূন্য থেকে লেখা builder-টি `datasets/ml/student_performance.csv`-এর 60টি রো-তে ব্যবহার করুন (feature: `study_hours`,
`attendance_pct`, `previous_score`; label: `passed`)। প্রথম 45টি রো-তে `max_depth` 1, 2, 3 ও 5 দিয়ে ট্রেইন করুন, তারপর
শেষ 15টিতে accuracy মাপুন। depth-2 tree-র নিয়মগুলো প্রিন্ট করুন এবং সহজ ভাষায় বর্ণনা করুন সেটি কী শিখল।

## সারসংক্ষেপ

* decision tree পরপর threshold প্রশ্ন করে predict করে, একবারে একটি feature নিয়ে।
* weighted impurity (Gini বা entropy) minimise করতে split গুলো greedy ভাবে বাছা হয়।
* tree-র scaling লাগে না, এটি non-linear প্যাটার্ন সামলায় এবং সহজে ব্যাখ্যা করা যায়।
* depth ও leaf-এর আকার সীমিত করুন, বা prune করুন, নইলে tree training set মুখস্থ করে ফেলে।
