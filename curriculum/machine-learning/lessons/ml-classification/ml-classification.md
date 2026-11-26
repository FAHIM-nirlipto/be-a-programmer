---
id: ml-classification
title: "Classification: Logistic Regression, Probabilities and Thresholds"
module: ml-classification
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ml-regression]
objectives:
  - Tell classification from regression and binary from multi-class problems.
  - Explain how logistic regression turns a weighted sum into a probability with the sigmoid.
  - Convert probabilities into labels with a threshold and understand the trade-off it controls.
  - Count a confusion matrix and see why accuracy alone can mislead.
challenges: [ml-classification-ch-confusion-matrix]
projects: [ml-spam-detection]
quiz:
  - type: choice
    question: Which task is a classification problem?
    options:
      - "Predicting tomorrow's temperature in degrees"
      - "Predicting whether an SMS is spam or ham"
      - "Predicting a flat's price"
      - "Predicting the number of visitors next week"
    answer: 1
    explanation: Classification predicts a category (spam / ham). The other three predict numbers - regression.
  - type: output
    question: What does this print?
    code: |
      import math
      def sigmoid(z):
          return 1 / (1 + math.exp(-z))
      print(sigmoid(0), round(sigmoid(4), 3), round(sigmoid(-4), 3))
    answer: "0.5 0.982 0.018"
    explanation: The sigmoid maps 0 to exactly 0.5, large positive scores towards 1 and large negative scores towards 0.
  - type: choice
    question: You lower the decision threshold from 0.5 to 0.2 in a disease-screening model. What usually happens?
    options:
      - "More positives are predicted - recall goes up, precision usually goes down"
      - "Fewer positives are predicted"
      - "Nothing changes; the threshold is cosmetic"
      - "Accuracy always improves"
    answer: 0
    explanation: A lower threshold flags more cases. You catch more real positives (recall up) at the cost of more false alarms (precision down).
  - type: choice
    question: 95% of transactions are legitimate. A model that predicts "legitimate" for everything has what accuracy?
    options: ["5%", "50%", "95%", "100%"]
    answer: 2
    explanation: It is right on every legitimate transaction (95%) and catches zero fraud. That is why imbalanced problems need precision, recall and F1.
exercise:
  prompt: >
    A logistic regression model for "will the student pass?" has weight `1.2` per study hour and bias `-4`. For each
    student print `hours=H p=P pred=L` where `P = sigmoid(1.2 * hours - 4)` rounded to 3 decimals and `L` is 1 when
    `P >= 0.5`, else 0. Finish with `accuracy A` (rounded to 3) against the true labels. The starter forgets the
    sigmoid and prints raw scores as if they were probabilities.
  language: python
  starter: |
    import math

    hours = [1, 2, 3, 4, 5, 6]
    passed = [0, 0, 1, 0, 1, 1]
    w, b = 1.2, -4

    correct = 0
    for h, y in zip(hours, passed):
        p = w * h + b
        pred = 1 if p >= 0.5 else 0
        correct += pred == y
        print(f"hours={h} p={round(p, 3)} pred={pred}")
    print("accuracy", round(correct / len(hours), 3))
  expectedOutput: |
    hours=1 p=0.057 pred=0
    hours=2 p=0.168 pred=0
    hours=3 p=0.401 pred=0
    hours=4 p=0.69 pred=1
    hours=5 p=0.881 pred=1
    hours=6 p=0.961 pred=1
    accuracy 0.667
  hint: sigmoid(z) = 1 / (1 + math.exp(-z)). Apply it to the raw score before comparing with 0.5.
  solution: |
    import math

    hours = [1, 2, 3, 4, 5, 6]
    passed = [0, 0, 1, 0, 1, 1]
    w, b = 1.2, -4

    def sigmoid(z):
        return 1 / (1 + math.exp(-z))

    correct = 0
    for h, y in zip(hours, passed):
        p = sigmoid(w * h + b)
        pred = 1 if p >= 0.5 else 0
        correct += pred == y
        print(f"hours={h} p={round(p, 3)} pred={pred}")
    print("accuracy", round(correct / len(hours), 3))
---

## Why it matters

Most business questions answered by ML are yes/no or pick-one questions: Is this message spam? Will this customer
leave? Is this transaction fraud? Which of five product categories does this ticket belong to? These are
**classification** problems. Logistic regression - despite its name - is the classic classification model: fast,
well-calibrated, explainable and a strong baseline. The ideas you meet here (probabilities, thresholds, the
confusion matrix) apply to every classifier, from decision trees to deep neural networks.

## The simple explanation

* **Binary classification:** two classes, usually coded 0 (negative) and 1 (positive) - ham/spam, fail/pass.
* **Multi-class:** more than two classes (city, product category). Most scikit-learn classifiers handle this
  automatically.

**Logistic regression** works in two steps:

1. Compute a weighted sum like linear regression: `z = b + w1*x1 + w2*x2 + ...`. This score can be any number.
2. Squash it into a probability between 0 and 1 with the **sigmoid**: `p = 1 / (1 + e^(-z))`.
   `z = 0` gives 0.5; large positive z gives almost 1; large negative z almost 0.

Training finds the weights that make the predicted probabilities match the true labels as closely as possible
(it minimises **log loss**, which heavily punishes confident wrong answers).

To turn a probability into a label you pick a **threshold**, 0.5 by default: `p >= 0.5 -> 1`. Moving the threshold
is a business decision. A cancer screen should flag even moderately suspicious cases (low threshold, catch more);
an automatic account ban should only fire when very sure (high threshold, fewer false alarms).

Checking the results starts with the **confusion matrix**, which counts four outcomes:

* **TP** (true positive): predicted 1, actually 1.
* **FP** (false positive): predicted 1, actually 0 - a false alarm.
* **FN** (false negative): predicted 0, actually 1 - a miss.
* **TN** (true negative): predicted 0, actually 0.

**Accuracy** = (TP + TN) / all. It is misleading when one class is rare; the evaluation lesson covers precision,
recall and F1 in depth.

## Real-world analogy

A spam filter is like an airport security officer. Each bag gets a suspicion score (z), which the officer turns
into a gut feeling of "how likely is something dangerous" (the probability). The airport's policy decides above
which level a bag is opened (the threshold). A strict policy opens many bags - more delays (false positives) but
fewer misses (false negatives). Changing the policy does not change the officer's judgement, only what is done
with it.

## Visual explanation

```text
 probability p = sigmoid(z)
 1.0 |                          ___________
     |                      .--'
 0.5 |- - - - - - - - - - -/- - - - - - -  threshold 0.5
     |                 .--'
 0.0 |________________'
     +--------------------+-------------------  z = b + w * x
                          0

                     predicted
                    0        1
 actual  0   |  TN = 50 | FP = 5  |
         1   |  FN = 3  | TP = 12 |
```

## Code example

A complete tiny classifier trained by gradient descent, then evaluated with a confusion matrix:

```python
import math

hours = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0]
passed = [0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1]

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

w, b, lr = 0.0, 0.0, 0.1
for epoch in range(2000):                  # gradient descent on log loss
    gw = gb = 0.0
    for x, y in zip(hours, passed):
        error = sigmoid(w * x + b) - y
        gw += error * x
        gb += error
    w -= lr * gw / len(hours)
    b -= lr * gb / len(hours)
print(f"w={w:.3f} b={b:.3f}  50% point at {-b / w:.2f} hours")

for threshold in (0.5, 0.3):
    tp = fp = fn = tn = 0
    for x, y in zip(hours, passed):
        pred = 1 if sigmoid(w * x + b) >= threshold else 0
        if pred == 1 and y == 1: tp += 1
        elif pred == 1 and y == 0: fp += 1
        elif pred == 0 and y == 1: fn += 1
        else: tn += 1
    acc = (tp + tn) / len(hours)
    print(f"threshold={threshold}: TP={tp} FP={fp} FN={fn} TN={tn} accuracy={acc:.2f}")
```

With scikit-learn (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split

df = pd.read_csv("datasets/ml/student_performance.csv").dropna()
X = df[["study_hours", "attendance_pct", "previous_score", "sleep_hours", "has_tutor"]]
y = df["passed"]                                       # NOT final_score - that would leak the answer
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)

clf = LogisticRegression(max_iter=1000).fit(X_train, y_train)
proba = clf.predict_proba(X_test)[:, 1]               # probability of class 1
pred = (proba >= 0.5).astype(int)
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred, digits=3))
```

## Step-by-step walkthrough

1. The data is 12 students: hours studied and whether they passed. More hours -> more passes, but not perfectly.
2. Each epoch computes, for every student, `sigmoid(w*x + b) - y` - the gap between predicted probability and the
   truth. That gap times `x` is the gradient for `w`; the gap alone is the gradient for `b`.
3. After training, `-b / w` is the number of hours where the probability crosses 50% - an interpretable decision
   boundary.
4. The confusion matrix is computed for two thresholds. Lowering a threshold can only add positive predictions:
   FNs may become TPs and TNs may become FPs. Here, at 0.3, one more legitimate fail becomes a false alarm (FP 1 -> 2)
   while the one missed pass is still missed. Which threshold is better depends on the cost of each mistake, not on
   accuracy alone.
5. In the scikit-learn version, `stratify=y` keeps the pass/fail ratio the same in train and test - important for
   imbalanced data such as this student file (about 90% pass).
6. `predict_proba(X)[:, 1]` gives the probability of class 1; applying your own threshold makes the business rule
   explicit. `classification_report` prints precision, recall and F1 per class.

## Common mistakes

* **Using regression for a category** (predicting 0.63 "spam") without a threshold, or classification for a real
  number.
* **Trusting accuracy on imbalanced data.** Always look at the confusion matrix.
* **Never questioning the 0.5 threshold.** Choose it from the costs of FP vs FN, using validation data.
* **Leaking the answer** - e.g. using `final_score` to predict `passed`.
* **Forgetting `stratify=y`** when one class is rare; the test set might get almost no positives.
* **Ignoring the convergence warning**; scale the features or raise `max_iter`.

## Mini assignment

Using only the standard library, build a simple spam score for `datasets/ml/sms_spam.csv`: for each message count
how many of these clue words it contains: `win`, `free`, `claim`, `urgent`, `offer`, `cash`, `prize`, `reply`
(lower-case first). Predict spam when the count is at least `t`. For `t = 1, 2, 3` print the confusion matrix and
the accuracy, and decide which threshold you would ship and why.

## Summary

* Classification predicts categories; binary problems use labels 0 and 1.
* Logistic regression = weighted sum + sigmoid -> probability; training minimises log loss.
* A threshold converts probabilities to labels and trades false positives against false negatives.
* The confusion matrix (TP, FP, FN, TN) is the starting point of every classification evaluation.
