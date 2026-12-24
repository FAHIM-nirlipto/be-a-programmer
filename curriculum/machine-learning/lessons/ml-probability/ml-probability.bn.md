---
title: "Probability: সম্ভাবনা, Simulation ও Bayes' Rule"
objectives:
  - ফলাফল গুনে সহজ probability হিসাব করা।
  - seed দেওয়া random simulation দিয়ে probability অনুমান করা এবং আসল উত্তরের সাথে তুলনা করা।
  - দৈনন্দিন উদাহরণ দিয়ে conditional probability ও independence ব্যাখ্যা করা।
  - প্রমাণ দেখার পর বিশ্বাস হালনাগাদ করতে Bayes' rule প্রয়োগ করা।
quiz:
  - question: একটি নিরপেক্ষ ছয়-তলা ছক্কা একবার গড়ানো হলো। P(জোড় সংখ্যা) কত?
    options: ["1/6", "1/3", "1/2", "2/3"]
    explanation: ছয়টি সমসম্ভাব্য ফলাফলের তিনটি (2, 4, 6) জোড়, তাই 3/6 = 1/2।
  - question: এটি কী প্রিন্ট করে?
    explanation: দুটি ছক্কায় 6 x 6 = 36টি সমসম্ভাব্য জোড়া হয়; এর 6টি double, তাই P = 6/36।
  - question: কোনো লেসন বা পরীক্ষায় simulation-এর আগে আমরা random.seed(42) কল করি কেন?
    options:
      - "এতে সংখ্যাগুলো আরও বেশি random হয়"
      - "এতে random সংখ্যার ক্রমটি হুবহু পুনরাবৃত্ত হয়, তাই ফলাফল পুনরুৎপাদনযোগ্য"
      - "এতে random generator দ্রুত হয়"
      - "42-ই একমাত্র বৈধ seed"
    explanation: seed pseudo-random generator-এর শুরুর বিন্দু ঠিক করে দেয়। একই seed, একই সংখ্যা, প্রতিবার একই ফলাফল।
  - question: "1% ইমেইল spam। একটি filter 90% spam এবং 5% সাধারণ মেইলকে flag করে। একটি ইমেইল flag হলো। এটি কি সম্ভবত spam?"
    options:
      - "হ্যাঁ, প্রায় 90% সম্ভাবনা"
      - "হ্যাঁ, প্রায় 95% সম্ভাবনা"
      - "না - মাত্র প্রায় 15% সম্ভাবনা, কারণ সাধারণ মেইল অনেক বেশি"
      - "ঠিক 50%"
    explanation: "প্রতি 10,000 ইমেইলে: 90টি flag হওয়া spam, বিপরীতে 0.05 * 9,900 = 495টি flag হওয়া সাধারণ মেইল। 90 / 585 প্রায় 0.15। base rate গুরুত্বপূর্ণ।"
  - question: এটি কী প্রিন্ট করে?
    explanation: বৃষ্টির complement হলো 1 - 0.3 = 0.7। দুই দিন independent ধরলে দুই দিনই বৃষ্টির probability 0.3 * 0.3 = 0.09।
  - question: একটি নিরপেক্ষ কয়েন পরপর পাঁচবার head পড়ল। পরের টসে head পড়ার probability কত?
    options:
      - "0.5-এর কম, কারণ এবার tail-এর পালা"
      - "ঠিক 0.5, কারণ টসগুলো independent"
      - "0.5-এর বেশি, কারণ head-এর ধারা চলছে"
      - "1/64"
    explanation: কয়েনের কোনো স্মৃতি নেই। 1/64 হলো প্রথম টসের আগে বিচার করা পরপর ছয়টি head-এর সম্ভাবনা, পাঁচটি পড়ে যাওয়ার পর ষষ্ঠটির নয়।
exercise:
  prompt: >
    simulation দিয়ে **দুটি ছক্কার যোগফল 7** হওয়ার probability অনুমান করুন। `random.seed(42)` কল করুন, `random.randint(1, 6)`
    দিয়ে দুটি ছক্কা 10,000 বার গড়ান (প্রতি trial-এ আগে প্রথম ছক্কা, তারপর দ্বিতীয়), এবং frequency 3 দশমিক ঘরে রাউন্ড করে
    `simulated X`, তারপর 6/36 3 দশমিক ঘরে রাউন্ড করে `exact Y` প্রিন্ট করুন। starter কোডটি একটি ছক্কা গড়িয়ে দ্বিগুণ করে, যা
    থেকে কখনো 7 আসতে পারে না।
  hint: লুপের ভেতরে random.randint(1, 6) দুবার কল করে ফলাফল দুটি যোগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

মেশিন লার্নিং মডেল প্রায় কখনোই বলে না "এই ইমেইলটি spam"। তারা বলে "এই ইমেইলটি 0.93 probability-তে spam"। Classifier
probability দেয়, Naive Bayes সরাসরি Bayes' rule-এর উপর দাঁড়িয়ে, train/test split ও random forest random sampling-এর উপর
নির্ভর করে, আর আপনি যত evaluation সংখ্যা রিপোর্ট করেন সবই কিছুটা অনিশ্চয়তাসহ অনুমান। Probability বুঝলে মডেলের আউটপুট সঠিকভাবে
পড়তে পারবেন এবং ঘটনা কতটা বিরল তা উপেক্ষা করার চিরাচরিত ফাঁদ এড়াতে পারবেন।

## সহজ ব্যাখ্যা

**Probability** হলো 0 (অসম্ভব) থেকে 1 (নিশ্চিত)-এর মধ্যে একটি সংখ্যা, যা বলে কোনো ঘটনা কতটা সম্ভাব্য। সব ফলাফল সমসম্ভাব্য হলে
গুনেই বের করা যায়:

`P(event) = ঘটনার অন্তর্গত ফলাফলের সংখ্যা / মোট ফলাফলের সংখ্যা`

একটি ছক্কায়: P(6) = 1/6। দুটি ছক্কায় 36টি সমসম্ভাব্য জোড়া হয়; এর ছয়টির যোগফল 7, তাই P(sum = 7) = 6/36 ≈ 0.167।

কয়েকটি নিয়মেই বেশিরভাগ প্রয়োজন মিটে যায়:

* **Complement:** `P(not A) = 1 - P(A)`।
* **Independent ঘটনার জন্য "এবং":** `P(A and B) = P(A) * P(B)`। দুটি কয়েন টস একে অন্যকে প্রভাবিত করে না, তাই
  P(দুটি head) = 0.5 * 0.5 = 0.25।
* **Conditional probability** `P(A | B)` - "B ঘটেছে *জানা থাকলে* A-র probability" - হলো `P(A and B) / P(B)`। আপনি কেবল সেই
  ক্ষেত্রগুলোতে মনোযোগ সীমিত করেন যেখানে B সত্য।
* **Bayes' rule** conditional-কে উল্টে দেয়:
  `P(A | B) = P(B | A) * P(A) / P(B)`।
  কথায়: প্রমাণ ("free" শব্দটি) দেখে কারণটি (spam) কতটা সম্ভাব্য, তা বের হয় ওই কারণে প্রমাণটি কতটা ঘটে এবং কারণটি গোড়াতেই কতটা
  সাধারণ (**prior** বা **base rate**) তা থেকে।

গোনা কঠিন হলে **simulate** করতে পারেন: কম্পিউটারকে খেলাটি হাজার হাজার বার খেলতে দিন এবং frequency মাপুন। trial যত বাড়ে,
frequency তত আসল probability-র কাছে যায় (*law of large numbers*)। `random.seed(...)` ব্যবহার করুন যাতে প্রতিবার চালালে
simulation একই ফলাফল দেয়।

## বাস্তব জীবনের উপমা

একটি smoke alarm বাজছে। রান্নাঘরে কি আগুন লেগেছে? আসল আগুনে alarm প্রায় সবসময়ই বাজে (উচ্চ `P(beep | fire)`), কিন্তু টোস্ট
পুড়লেও বাজে, আর টোস্ট পোড়া আগুনের চেয়ে অনেক বেশি ঘটে। তাই `P(fire | beep)` কম - আপনি আগে টোস্টারটা দেখেন। Bayes' rule সেই
সাধারণ বুদ্ধিরই আনুষ্ঠানিক রূপ: জোরালো প্রমাণকেও লড়তে হয় ঘটনাটি কতটা বিরল তার সাথে।

## ছবিতে ব্যাখ্যা

```text
 10,000 emails, 2% spam.  "free" appears in 60% of spam and 4% of normal mail.

          spam: 200                         normal: 9,800
   +----------------------+      +-----------------------------------+
   | has "free":   120    |      | has "free":   392                 |
   | no  "free":    80    |      | no  "free": 9,408                 |
   +----------------------+      +-----------------------------------+

   emails with "free" = 120 + 392 = 512
   P(spam | "free")   = 120 / 512 = 0.234     (not 0.60!)
```

## কোড উদাহরণ

```python
import random

# 1) Exact probability by counting all outcomes
outcomes = [(a, b) for a in range(1, 7) for b in range(1, 7)]
at_least_one_six = [o for o in outcomes if 6 in o]
print("P(at least one six) exact:", round(len(at_least_one_six) / len(outcomes), 4))

# 2) The same probability by simulation
random.seed(7)
trials = 20000
hits = sum(1 for _ in range(trials) if 6 in (random.randint(1, 6), random.randint(1, 6)))
print("P(at least one six) simulated:", round(hits / trials, 4))

# 3) Bayes' rule for a word-based spam filter
p_spam = 0.02                 # prior: 2% of mail is spam
p_free_given_spam = 0.60      # "free" appears in 60% of spam
p_free_given_ham = 0.04       # ... and in 4% of normal mail

p_free = p_free_given_spam * p_spam + p_free_given_ham * (1 - p_spam)
p_spam_given_free = p_free_given_spam * p_spam / p_free
print("P(free) =", round(p_free, 4))
print("P(spam | free) =", round(p_spam_given_free, 3))
```

## ধাপে ধাপে বিশ্লেষণ

1. list comprehension-টি 36টি ordered pair-ই তৈরি করে। এর 11টিতে একটি ছয় আছে, তাই আসল উত্তর 11/36 ≈ 0.3056। ফলাফলগুলো
   সমসম্ভাব্য এবং তালিকা করার মতো অল্প হলে গুনে বের করাই যথেষ্ট।
2. simulation-টি দুটি ছক্কা 20,000 বার গড়ায়। `random.seed(7)`-এর কারণে প্রতিবার একই অনুমান পাবেন, আর তা 0.3056-এর কাছাকাছি
   পড়ে। seed বদলালে অনুমান সামান্য দোলে - ওই দোলনই sampling noise।
3. spam filter-এর জন্য আমরা তিনটি সংখ্যা জানি: prior `P(spam)` এবং প্রতিটি শ্রেণিতে "free" কতটা আসে।
4. `P(free)` আসে **law of total probability** থেকে: "free" spam-এও আসতে পারে, সাধারণ মেইলেও, তাই দুটি পথই যোগ করি, প্রতিটিকে
   শ্রেণিটি কতটা সাধারণ তা দিয়ে ওজন দিয়ে।
5. এরপর Bayes' rule দেয় `P(spam | free) ≈ 0.234`। 60% spam "free" বললেও "free"-যুক্ত বেশিরভাগ ইমেইল সাধারণই, কারণ সাধারণ
   মেইল 49 গুণ বেশি। Naive Bayes classifier এমন অনেকগুলো শব্দের ইঙ্গিত মিলিয়ে probability-কে উপরে বা নিচে ঠেলে।

## আরেকটি উদাহরণ

প্রথম উদাহরণ **একটি** সূত্র দিয়ে বিশ্বাস হালনাগাদ করেছিল। বাস্তব filter অনেক শব্দ পড়ে। আমরা Bayes' rule বারবার প্রয়োগ করতে
পারি: একটি সূত্রের পরে পাওয়া উত্তর হয়ে যায় পরেরটির prior। এটাই **Naive Bayes** classifier-এর মূল কথা। একে "naive" বলা হয়
কারণ সে ধরে নেয় শব্দগুলো একে অন্যের থেকে independent-ভাবে আসে।

```python
# word: (P(word | spam), P(word | normal))
word_odds = {
    "free":    (0.60, 0.04),
    "winner":  (0.30, 0.01),
    "meeting": (0.02, 0.20),
}

def update(prior, word):
    in_spam, in_ham = word_odds[word]
    evidence = in_spam * prior + in_ham * (1 - prior)
    return in_spam * prior / evidence

def classify(words, prior=0.02):
    belief = prior
    for word in words:
        if word not in word_odds:
            continue                          # an unknown word tells us nothing
        belief = update(belief, word)
        print(f"  after '{word}': {belief:.3f}")
    return "spam" if belief > 0.5 else "normal"

print(classify(["free", "winner"]))
print(classify(["free", "meeting", "tomorrow"]))
```

এখানে নতুন যা আছে:

* এক ধাপের posterior পরের ধাপে prior হিসেবে ঢোকানো হয়।
* প্রথম বার্তায় বিশ্বাস 2% থেকে "free"-এর পর `0.234` এবং "winner"-এর পর `0.902`-এ ওঠে, তাই প্রিন্ট হয় `spam`। দুটি মাঝারি
  সূত্র মিলে একটি জোরালো প্রমাণ।
* দ্বিতীয় বার্তায় "free" আবার দেয় `0.234`, কিন্তু "meeting" সাধারণ মেইলে অনেক বেশি আসে, তাই বিশ্বাস নেমে যায় `0.030`-এ এবং
  প্রিন্ট হয় `normal`। প্রমাণ দুই দিকেই ঠেলতে পারে।
* "tomorrow" টেবিলে নেই, তাই বাদ যায় এবং নিজের কোনো লাইন প্রিন্ট করে না।

## সাধারণ ভুলগুলো

* **`P(A | B)` আর `P(B | A)` গুলিয়ে ফেলা।** "বেশিরভাগ spam-এ *free* থাকে" মানে "*free*-যুক্ত বেশিরভাগ মেইল spam" নয়। এই
  গোলমালের নাম *base-rate fallacy*।
* **independent নয় এমন ঘটনার probability গুণ করা।** P(আজ বৃষ্টি এবং কাল বৃষ্টি) P(বৃষ্টি)² নয়; বৃষ্টির দিনগুলো দল বেঁধে আসে।
* **ক্ষুদ্র simulation-এ ভরসা করা।** 20টি trial অনেক দূরে হতে পারে। হাজার হাজার trial নিন এবং অনুমানটি কতটা ওঠানামা করে তা জানান।
* **seed ভুলে যাওয়া।** `random.seed` ছাড়া আপনার notebook প্রতিবার ভিন্ন উত্তর দেয় এবং কেউ ফলাফল পুনরুৎপাদন করতে পারে না।
* **1-এর বেশি probability।** overlapping ঘটনার জন্য `P(A) + P(B)` যোগ করলে overlap দুবার গোনা হয়। ব্যবহার করুন
  `P(A or B) = P(A) + P(B) - P(A and B)`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **গুনে দেখুন।** দুটি ছক্কার 36টি ফলাফলই তালিকা করুন এবং কয়টির যোগফল 10 বা তার বেশি তা প্রিন্ট করুন।
   *প্রত্যাশিত:* `6`।
2. **অন্তত একটি head।** complement নিয়ম ব্যবহার করে 3টি কয়েন টসে অন্তত একটি head-এর probability প্রিন্ট করুন।
   *প্রত্যাশিত:* `0.875`।
3. **একটি মেডিকেল টেস্ট।** 1% মানুষের একটি রোগ আছে, টেস্টটি 99% অসুস্থকে ধরে এবং 5% সুস্থকে ভুল করে flag করে।
   `P(sick | positive)` 3 দশমিক ঘরে রাউন্ড করে প্রিন্ট করুন। *প্রত্যাশিত:* `0.167`।

3 নম্বর অনুশীলন চালানোর আগে নিজের অনুমান লিখে রাখুন। অনুমান ও উত্তরের ফারাকটাই base-rate effect।

## ছোট অ্যাসাইনমেন্ট

`datasets/ml/sms_spam.csv` ব্যবহার করে label গুনে prior `P(spam)` অনুমান করুন। তারপর "WINNER" বা "free"-এর মতো একটি শব্দ বাছুন
(আগে বার্তাগুলো lower-case করুন) এবং গুনে `P(word | spam)` ও `P(word | ham)` বের করুন। এগুলো Bayes' rule-এ বসিয়ে
`P(spam | word)` প্রিন্ট করুন। তিনটি শব্দের জন্য পুনরাবৃত্তি করে ঠিক করুন কোন শব্দটি spam-এর সবচেয়ে জোরালো ইঙ্গিত।

## সারসংক্ষেপ

* ফলাফল সমসম্ভাব্য হলে probability = অনুকূল ফলাফল / সব ফলাফল।
* যে probability সহজে গোনা যায় না simulation তা অনুমান করে; পুনরুৎপাদনের জন্য seed দিন।
* `P(A | B)` কেবল সেই ক্ষেত্রগুলো দেখে যেখানে B ঘটেছে।
* Bayes' rule প্রমাণ দিয়ে আগের বিশ্বাস হালনাগাদ করে - আর বিরল ঘটনা জোরালো প্রমাণের পরেও বেশ অসম্ভাব্য থেকে যায়।
