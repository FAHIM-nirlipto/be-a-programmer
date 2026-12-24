---
title: "Neural Network: perceptron এবং backpropagation"
objectives:
  - একটি neuron-কে activation function-এর ভেতর দিয়ে পাঠানো weighted sum ও bias হিসেবে বর্ণনা করা।
  - perceptron learning rule দিয়ে হাতে-কলমে একটি perceptron train করা।
  - ভারী গণিত ছাড়া সহজ কথায় gradient descent ও backpropagation ব্যাখ্যা করা।
  - একটি neuron কেন XOR শিখতে পারে না এবং hidden layer কীভাবে তা সমাধান করে সেটি বোঝা।
quiz:
  - question: activation function-এর আগে একটি artificial neuron কী হিসাব করে?
    options:
      - "সব ইনপুটের গুণফল"
      - "ইনপুটগুলোর weighted sum যোগ একটি bias"
      - "weight-গুলোর গড়"
      - "সবচেয়ে বড় ইনপুট"
    explanation: "z = w1*x1 + w2*x2 + ... + b। এরপর z-এর উপর activation function প্রয়োগ হয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "(1,0)-এর জন্য z = 0.5 - 0.7 = -0.2, তাই 0। (1,1)-এর জন্য z = 1.0 - 0.7 = 0.3, তাই 1। এই weight-গুলো AND বাস্তবায়ন করে।"
  - question: gradient descent-এ আমরা একটি weight-কে gradient-এর NEGATIVE দিকে সরাই কেন?
    options:
      - "কারণ ঋণাত্মক সংখ্যা দ্রুত train হয়"
      - "কারণ gradient loss-এর চড়াইয়ের দিকে নির্দেশ করে, তাই উল্টো দিকে গেলে loss কমে"
      - "weight ছোট রাখার জন্য"
      - "এটি একটি রীতি মাত্র, এর কোনো প্রভাব নেই"
    explanation: gradient বলে দেয় কোন দিকে গেলে loss সবচেয়ে দ্রুত বাড়ে। উল্টো দিকে পা ফেললে ভুল কমে।
  - question: একটি মাত্র perceptron XOR শিখতে পারে না কেন?
    options:
      - "XOR-এর জন্য বেশি training epoch লাগে"
      - "XOR linearly separable নয় - কোনো একটি সরলরেখা দিয়ে এর 1 আর 0 আলাদা করা যায় না"
      - "learning rate সবসময় বেশি থাকে"
      - "XOR-এর তিনটি ইনপুট"
    explanation: একটি perceptron একটি সরলরেখা (hyperplane) টানে। XOR-এর জন্য অন্তত দুটি লাগে, যা hidden layer দেয়।
  - question: backpropagation কী হিসাব করে?
    options:
      - "নেটওয়ার্কের চূড়ান্ত prediction"
      - "আউটপুট থেকে ইনপুটের দিকে layer ধরে ধরে, প্রতিটি weight ভুলে কতটা অবদান রেখেছে"
      - "এলোমেলো এক সেট নতুন weight"
      - "কয়টি layer লাগবে"
    explanation: backprop chain rule প্রয়োগ করে প্রতিটি weight-এর জন্য loss-এর gradient বের করে; এরপর একটি optimiser সেগুলো হালনাগাদ করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "ReLU ধনাত্মক মান রেখে দেয় এবং ঋণাত্মক মানকে 0 বানায়। 2 - 1 হলো int 1, max(0, -3) হলো 0, আর 0.5 + 0.5 হলো float 1.0।"
  - question: আপনি পাঁচটি layer সাজালেন, কিন্তু মাঝে কোনো activation function দিলেন না। নেটওয়ার্কটি কী শিখতে পারবে?
    options:
      - "যেকোনো বাঁকা boundary, কারণ এতে পাঁচটি layer আছে"
      - "শুধু তাই, যা একটি linear layer শিখতে পারে, কারণ linear ধাপের শিকলও linear"
      - "XOR, কিন্তু তার চেয়ে কঠিন কিছু নয়"
      - "কিছুই না, AND-ও নয়"
    explanation: "weighted sum-এর পর weighted sum জুড়লে আরেকটি weighted sum-ই পাওয়া যায়। layer-গুলোর মাঝের non-linear activation-ই গভীরতাকে বাড়তি প্রকাশক্ষমতা দেয়।"
exercise:
  prompt: >
    `neuron(x1, x2)` সম্পূর্ণ করুন যাতে এটি weighted sum `0.8*x1 - 0.4*x2 + 0.1`-এর sigmoid ফেরত দেয়। প্রোগ্রামটি
    (1, 0) এবং (1, 1) ইনপুটের আউটপুট 3 দশমিক ঘরে round করে প্রিন্ট করে।
  hint: "z = 0.8 * x1 + (-0.4) * x2 + 0.1 হিসাব করে sigmoid(z) return করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

AI ইঞ্জিনিয়ার হিসেবে আপনি যত large language model, image classifier আর speech recogniser ব্যবহার করবেন, সবই তৈরি একটি
ছোট্ট ধারণাকে কোটি কোটি বার পুনরাবৃত্তি করে: **artificial neuron**। AI প্রোডাক্ট বানাতে গণিত derive করতে হয় না, কিন্তু
মাথায় একটি কার্যকর ছবি থাকা দরকার। তা না থাকলে *weight*, *training*, *loss*, *fine-tuning* আর *gradient* শব্দগুলো জাদু হয়েই
থাকে, এবং মডেল কেন fail করে, কেন এত ডেটা লাগে, বা "আবার train করে নিলেই হয়" কেন ব্যয়বহুল - সে বিষয়ে যুক্তি দিতে পারবেন
না। এই লেসনে আপনি সাধারণ পাইথনে একটি neuron বানিয়ে train করবেন, যাতে পরের লেসনগুলোর শব্দগুলো নিজের চোখে কাজ করতে দেখা
কিছুর সাথে জুড়ে যায়।

## সহজ ব্যাখ্যা

একটি **neuron** কিছু সংখ্যা নেয়, প্রতিটিকে একটি **weight** দিয়ে গুণ করে, যোগ করে, একটি **bias** যোগ করে এবং ফলটি একটি
**activation function**-এর ভেতর দিয়ে পাঠায়, যা আউটপুট ঠিক করে।

```text
 x1 --(w1)--\
             +--> z = w1*x1 + w2*x2 + b --> activation(z) --> output
 x2 --(w2)--/          ^
                       b (bias)
```

* **weight** বলে দেয় প্রতিটি ইনপুট কতটা গুরুত্বপূর্ণ। বড় ধনাত্মক weight মানে "এই ইনপুট উত্তরকে উপরের দিকে ঠেলে"।
* **bias** threshold-কে সরায় - neuron কত সহজে fire করবে।
* **activation** `z`-কে একটি কাজের সীমার মধ্যে আনে। *step* function দেয় 0 বা 1; *sigmoid* দেয় 0 ও 1-এর মাঝের মসৃণ মান;
  আধুনিক hidden layer-এর ডিফল্ট হলো *ReLU* (`max(0, z)`)।

**Training** মানে এমন weight খুঁজে বের করা যাতে আউটপুট জানা উত্তরের সাথে মেলে। সবচেয়ে পুরনো নিয়মটি হলো **perceptron
learning rule**: prediction ভুল হলে প্রতিটি weight-কে সেদিকে একটু ঠেলুন যেদিকে গেলে উত্তরটি ঠিক হতো:
`w = w + learning_rate * (target - prediction) * x`।

আধুনিক নেটওয়ার্ক ব্যবহার করে **gradient descent**। আপনি একটি **loss** সংজ্ঞায়িত করেন - একটি সংখ্যা যা বলে নেটওয়ার্ক কতটা
ভুল - এবং প্রশ্ন করেন: "এই weight-টি একটু নাড়ালে loss বাড়ে, না কমে?" সেই ঢালই হলো **gradient**। প্রতিটি weight-কে তার
gradient-এর *বিপরীতে* অল্প করে সরান, এবং হাজার হাজার বার পুনরাবৃত্তি করুন।

**Backpropagation** হলো অনেক layer-এর নেটওয়ার্কে সেই gradient-গুলোর দক্ষ হিসাব রাখার পদ্ধতি মাত্র। এটি আউটপুটের ভুল থেকে
শুরু করে পেছন দিকে layer ধরে ধরে হাঁটে, আর chain rule দিয়ে বলে প্রতিটি weight-এর কতটা দোষ।

## বাস্তব জীবনের উপমা

ধরুন চায়ের দোকানের এক নতুন মালিক শিখছেন চা কতটা মিষ্টি বানাতে হবে। তিনটি ইনপুট গুরুত্বপূর্ণ: ক্রেতার বয়স, দিনের সময় এবং
বৃষ্টি হচ্ছে কি না। প্রতি সকালে তিনি আন্দাজ করেন, ক্রেতারা অভিযোগ করেন "বেশি মিষ্টি" বা "মিষ্টি কম", আর তিনি ঠিক করেন
প্রতিটি ইনপুট তাঁর চিনির চামচে কতটা প্রভাব ফেলবে। অভিযোগ হলো *loss*; অভ্যাস কতটা বদলান সেটি *learning rate*; কোন অভ্যাসের
কারণে অভিযোগ এল তা নির্ণয় করা হলো *backpropagation*। কয়েক সপ্তাহ পর তাঁর ভেতরের "weight" ঠিকঠাক হয়ে যায় এবং অভিযোগ
প্রায় আসেই না - তিনি *train* হয়ে গেছেন।

## কোড উদাহরণ

এটি একটি perceptron-কে logical AND gate-এর মতো আচরণ করতে train করে, তারপর একটি sigmoid neuron-কে gradient descent দিয়ে
train করে।

```python
def step(z):
    return 1 if z >= 0 else 0

data = [((0, 0), 0), ((0, 1), 0), ((1, 0), 0), ((1, 1), 1)]
w = [0.0, 0.0]
b = 0.0
lr = 0.1

for epoch in range(20):
    mistakes = 0
    for (x1, x2), target in data:
        pred = step(w[0] * x1 + w[1] * x2 + b)
        error = target - pred
        if error != 0:
            mistakes += 1
            w[0] += lr * error * x1
            w[1] += lr * error * x2
            b += lr * error
    print(f"epoch {epoch}: mistakes={mistakes}")
    if mistakes == 0:
        break

print("weights:", [round(v, 2) for v in w], "bias:", round(b, 2))

# --- gradient descent on one sigmoid neuron ---
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

weight, bias, x, y = 0.0, 0.0, 1.0, 1.0   # we want output 1 for input 1
for i in range(3):
    out = sigmoid(weight * x + bias)
    loss = (out - y) ** 2
    grad = 2 * (out - y) * out * (1 - out)  # chain rule: dloss/dout * dout/dz
    weight -= 1.0 * grad * x
    bias -= 1.0 * grad
    print(f"step {i}: output={out:.3f} loss={loss:.3f}")
```

## ধাপে ধাপে বিশ্লেষণ

1. `step(z)` হলো activation: weighted sum অন্তত 0 হলে এটি fire করে (1 ফেরত দেয়)।
2. `data` হলো training set: AND-এর চারটি ইনপুট জোড়া এবং প্রতিটির সঠিক উত্তর।
3. সব weight ও bias শুরু হয় শূন্য থেকে, তাই প্রথমে neuron সবকিছুতেই fire করে (`step(0)` হলো 1)।
4. প্রতিটি উদাহরণের জন্য আমরা prediction এবং `error` (`target - pred`, যা -1, 0 বা +1) হিসাব করি।
5. ভুল হলে প্রতিটি weight `lr * error * input` পরিমাণ সরে। যে ইনপুট 0 ছিল সেটি কোনো অবদান রাখেনি, তাই তার weight বদলায়
   না - "দোষ" ভাগ করার পেছনের সহজ ধারণা এটাই।
6. একটি **epoch** হলো পুরো ডেটার উপর একবার ঘোরা। কোনো epoch-এ ভুল না থাকলেই আমরা থামি। perceptron convergence theorem
   নিশ্চয়তা দেয় যে AND-এর মতো যেকোনো *linearly separable* সমস্যায় এটি ঘটবেই।
7. দ্বিতীয় অংশে loss হলো আউটপুট ও target-এর পার্থক্যের বর্গ।
8. `grad` হলো `z`-এর সাপেক্ষে loss-এর derivative, যা দুটি সরল derivative গুণ করে পাওয়া যায় (chain rule)। অনেক layer জুড়ে
   পুনরাবৃত্ত সেই গুণই *হলো* backpropagation।
9. প্রতিটি ধাপে gradient বিয়োগ হয়। রান করে দেখুন আউটপুট 1-এর দিকে উঠছে আর loss কমছে।

## আরেকটি উদাহরণ

প্রথম উদাহরণ দেখাল যে একটি neuron AND শিখতে পারে। এবার সেই সমস্যা যা একটি neuron সমাধান করতে পারে না: **XOR**। দুটি hidden
neuron-এর একটি ছোট্ট নেটওয়ার্ক এটি সমাধান করে। এখানে weight-গুলো হাতে বেছে দেওয়া, যাতে কোনো training ছাড়াই আপনি দেখতে
পান প্রতিটি neuron *কী* করছে।

```python
def relu(z):
    return max(0.0, z)

def neuron(inputs, weights, bias, activation):
    return activation(sum(w * x for w, x in zip(weights, inputs)) + bias)

def step(z):
    return 1 if z > 0 else 0

def xor_net(x1, x2):
    # hidden layer: two neurons look at the same inputs
    h1 = neuron([x1, x2], [1.0, 1.0], 0.0, relu)     # how many inputs are on
    h2 = neuron([x1, x2], [1.0, 1.0], -1.0, relu)    # fires only when both are on
    # output neuron combines the two hidden values
    out = neuron([h1, h2], [1.0, -2.0], -0.5, step)
    return h1, h2, out

for x1 in (0, 1):
    for x2 in (0, 1):
        h1, h2, out = xor_net(x1, x2)
        print((x1, x2), "hidden:", (h1, h2), "output:", out)
```

এখানে নতুন যা আছে:

* **layer** হলো একই ইনপুট পড়া কয়েকটি neuron; পরের layer এদের আউটপুট পড়ে। বাম থেকে ডানের এই হিসাবটিই **forward pass**।
* `h1` গোনে কয়টি ইনপুট চালু, আর `h2` ধরে "দুটোই চালু"। আউটপুট বলে "অন্তত একটি, তবে দুটোই নয়"।
* প্রিন্ট হওয়া লাইনগুলো হলো `(0, 0) hidden: (0.0, 0.0) output: 0`, `(0, 1) hidden: (1.0, 0.0) output: 1`,
  `(1, 0) hidden: (1.0, 0.0) output: 1` এবং `(1, 1) hidden: (2.0, 1.0) output: 0`।
* আসল নেটওয়ার্কে কেউ এই সংখ্যাগুলো বেছে দেয় না: backpropagation ও gradient descent এমন weight খুঁজে বের করে যা একই ভূমিকা
  পালন করে। `step` আউটপুট দিয়ে এভাবে train করা যায় না (প্রায় সব জায়গায় এর ঢাল শূন্য), তাই training-এ sigmoid ব্যবহার হয়।

## সাধারণ ভুলগুলো

* **ভাবা যে একটি neuron সবকিছু শিখতে পারে।** একটি neuron ইনপুট স্পেসে একটি সরলরেখা টানে। XOR (ঠিক একটি ইনপুট 1 হলে আউটপুট
  1) এক রেখায় আলাদা করা যায় না। neuron-এর একটি **hidden layer** যোগ করুন, তাহলে নেটওয়ার্ক কয়েকটি রেখা একত্র করতে পারবে।
  এ কারণেই নেটওয়ার্ক *deep* হয়।
* **learning rate খুব বেশি বা খুব কম।** খুব বেশি হলে weight লক্ষ্য ছাড়িয়ে এদিক-ওদিক লাফায়; খুব কম হলে training শেষই হয়
  না। loss কমতে না চাইলে প্রথমে এটিই দেখুন।
* **bias ভুলে যাওয়া।** bias না থাকলে সিদ্ধান্ত-রেখাকে origin দিয়ে যেতেই হয়, ফলে AND-এর মতো সরল সমস্যাও অসম্ভব হয়ে যায়।
* **training আর inference গুলিয়ে ফেলা।** training weight বদলায় এবং ব্যয়বহুল। inference (মডেল ব্যবহার করা) স্থির weight দিয়ে
  শুধু forward pass চালায়। LLM API কল করা মানে inference।
* **ধরে নেওয়া যে "বেশি layer" সবসময় ভালো।** গভীর নেটওয়ার্কে বেশি ডেটা, যত্নশীল initialisation এবং normalisation-এর মতো
  কৌশল লাগে; নাহলে পেছন দিকে বইতে বইতে gradient মিলিয়ে যায় বা বিস্ফোরিত হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কিছু রান করার আগে হিসাবটি হাতে করুন।

1. **একটি forward pass।** একটি neuron-এর weight `[2.0, -1.0]`, bias `0.5` এবং activation ReLU। ইনপুট `[1.0, 3.0]`।
   আউটপুট কত? *প্রত্যাশিত:* `0.0`, কারণ `z = -0.5`।
2. **একটি perceptron update।** `w = [0.2, 0.2]`, `b = -0.1`, `lr = 0.1`। `(1, 0)` ইনপুটের target `0`, কিন্তু step neuron
   দিচ্ছে `1`। learning rule প্রয়োগ করুন। *প্রত্যাশিত:* `w = [0.1, 0.2]`, `b = -0.2`।
3. **gate বদলান।** `xor_net`-এর output neuron-এর শুধু দ্বিতীয় weight-টি (`-2.0`) বদলান যাতে নেটওয়ার্কটি OR হিসাব করে।
   *প্রত্যাশিত:* সেখানে `0.0` বসালে চারটি ইনপুটের আউটপুট হয় `0, 1, 1, 1`।

কোনো সংখ্যা অবাক করলে activation-এর আগের `z` প্রিন্ট করুন এবং পদ ধরে ধরে যাচাই করুন।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণের `data` বদলে **OR** gate করুন (`(0,0)->0`, বাকি সব `->1`) এবং রান করুন: কয়টি epoch লাগে? তারপর `range(50)`
দিয়ে **XOR** চেষ্টা করুন (`(0,0)->0, (0,1)->1, (1,0)->1, (1,1)->0`)। কী দেখলেন এবং কেন, দুটি বাক্যে লিখুন। শেষে gradient
descent অংশে learning rate `1.0` থেকে `5.0` এবং `0.1` করুন, আর লক্ষ্য করুন তিন ধাপে loss কত দ্রুত কমে।

## সারসংক্ষেপ

* একটি neuron হিসাব করে `activation(w . x + b)`। weight গুরুত্ব প্রকাশ করে, bias threshold সরায়।
* Training loss কমানোর জন্য weight সমন্বয় করে। perceptron rule প্রতিটি ভুলের পর weight-কে ঠেলে দেয়।
* Gradient descent প্রতিটি weight-কে তার gradient-এর বিপরীতে সরায়; backpropagation chain rule দিয়ে আউটপুট থেকে পেছন দিকে
  সেই সব gradient দক্ষভাবে হিসাব করে।
* একটি neuron = একটি সরলরেখা। hidden layer নেটওয়ার্ককে বাঁকা, জটিল boundary শিখতে দেয়।
* এরপর দেখবেন নেটওয়ার্ক কীভাবে শব্দকে ভেক্টরে রূপান্তর করে - **embedding**।
