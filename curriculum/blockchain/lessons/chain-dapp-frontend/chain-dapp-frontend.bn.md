---
title: "dApp frontend: ওয়ালেট, call আর সৎ transaction state"
objectives:
  - user interface-এ বিনা খরচের read আর sign করা, খরচওয়ালা write আলাদা করা।
  - ABI কী এবং একটি call কীভাবে byte-এ পরিণত হয় তা ব্যাখ্যা করা।
  - viem ও wagmi দিয়ে simulate, sign, wait আর check ধাপগুলো অনুসরণ করা।
  - rejected, replaced আর reverted সহ প্রতিটি transaction state সত্যভাবে দেখানো।
quiz:
  - question: আপনার অ্যাপ এইমাত্র ওয়ালেট থেকে একটি transaction hash পেল। আপনি কী জানেন?
    options:
      - "transaction সফল হয়েছে"
      - "transaction নেটওয়ার্কে জমা হয়েছে, আর তার ফলাফল এখনো জানা যায়নি"
      - "transaction final, তাই অ্যাপ নতুন balance দেখাতে পারে এবং node-কে জিজ্ঞেস করা বন্ধ করতে পারে"
      - "user রিকোয়েস্টটি reject করেছে"
    explanation: hash হলো একটি tracking number। receipt-এর জন্য অপেক্ষা করুন, তারপর তার status পড়ুন।
  - question: কোন কাজে user-এর কাছে signature চাওয়া হয় এবং gas খরচ হয়?
    options:
      - "একটি token balance পড়া"
      - "পাঠানোর আগে একটি call simulate করা"
      - "অতীতের event পড়া"
      - "একটি transaction-এ এমন ফাংশন কল করা যা contract-এর state বদলায়"
    explanation: state বদলাতে sign করা transaction লাগে। read আর simulation একটি node-এ চলে এবং কিছুই বদলায় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: BigInt ভাগ পূর্ণ অংশটি দেয়, 1। ভাগশেষকে 18 digit পর্যন্ত pad করে দুই digit-এ কাটা হয়, যা থেকে আসে 50।
  - question: write করার আগে অ্যাপের ওয়ালেটের chain id যাচাই করা উচিত কেন?
    options:
      - "একই address কয়েকটি নেটওয়ার্কে থাকতে পারে, তাই transaction ভুল chain-এ বা contract নেই এমন address-এ চলে যেতে পারে"
      - "chain id হলো user-এর password"
      - "এটা ছাড়া read অসম্ভব, কারণ প্রতিটি node কোনো contract নিয়ে প্রশ্নের উত্তর দেওয়ার আগে ওয়ালেটের chain id চায়"
    explanation: সব EVM নেটওয়ার্কে address দেখতে একই রকম। signature চাওয়ার আগে chain যাচাই করুন এবং বদলানোর প্রস্তাব দিন।
  - question: এটি কী প্রিন্ট করে?
    explanation: null মানে এখনো receipt নেই। আসল দুটি receipt-ই একটি block-এ আছে এবং gas খরচ করেছে, কিন্তু মাত্র একটির status success।
  - question: দুই মিনিট পরে receipt-এর অপেক্ষা timeout হলো। পেজে কী লেখা উচিত?
    options:
      - "transaction ব্যর্থ হয়েছে, আবার চেষ্টা করুন"
      - "payment সফল হয়েছে"
      - "ফলাফল এখনো জানা যায়নি, সাথে hash আর একটি explorer লিংক"
      - "নেটওয়ার্কে কিছুই পাঠানো হয়নি"
    explanation: timeout শুধু বলে যে অ্যাপ অপেক্ষা করা বন্ধ করেছে। transaction পরেও অন্তর্ভুক্ত হতে পারে, তাই user-কে আবার টাকা দিতে বলা বিপজ্জনক।
exercise:
  prompt: >
    receipt পাওয়া গেলেই এই ফাংশন "Success!" দেখায়, transaction revert করলেও। `label` ঠিক করুন, যাতে reverted receipt-এর
    জন্য `Failed: the contract refused this action` আসে।
  hint: 'receipt.status-কে "success"-এর সাথে তুলনা করুন, আর বাকি সবকিছুকে ব্যর্থতা ধরুন।'
---

## কেন এটা গুরুত্বপূর্ণ

বেশিরভাগ মানুষ কখনো আপনার contract দেখে না। তারা দেখে বাটনওয়ালা একটি পেজ। পেজটি যদি খুব আগে "Done!" দেখায়, payment ব্যর্থ
হওয়ার আগেই user চলে যেতে পারে। ত্রিশ সেকেন্ড কিছুই না দেখালে user আবার ক্লিক করে, আর হয়তো দুবার টাকা দেয়। একটি
transaction কয়েকটি state পার হয়, আর dApp frontend-এর প্রধান কাজ হলো সেগুলো সত্যভাবে জানানো।

**dApp** শব্দটির মানে decentralised application: একটি user interface যা smart contract-এর সাথে কথা বলে। পেজটি নিজে
সাধারণ ওয়েব কোড, তাই accessibility, error আর security নিয়ে আপনি যা জানেন সবই এখানে খাটে।

## সহজ ব্যাখ্যা

contract call দুই ধরনের:

* **read** একটি node-কে প্রশ্ন করে, যেমন "এই balance কত?"। এটি বিনা খরচে হয় এবং signature লাগে না।
* **write** নেটওয়ার্ককে কিছু বদলাতে বলে। ওয়ালেট রিকোয়েস্টটি দেখায়, user sign করে, fee দেওয়া হয়, আর ফলাফল আসে পরে।

```text
  [ idle ]
     | user ক্লিক করে
     v
  [ simulating ] ----- ব্যর্থ হতো ------> কারণ দেখান, কোনো fee দিতে হয়নি
     |
     v
  [ waiting for wallet ] -- rejected --> শান্ত একটি বার্তা দিয়ে idle-এ ফিরে যান
     | hash পাওয়া গেল
     v
  [ pending ] ---- replaced -----------> নতুন hash অনুসরণ করুন
     |
     | receipt আসে
     +---- status "reverted" ----------> ব্যর্থ (fee তবুও দিতে হয়েছে)
     +---- status "success" -----------> অন্তর্ভুক্ত -> আরও block -> confirmed
```

লক্ষ্য করুন, "rejected" আর "reverted" আলাদা। rejection-এর পরে কিছুই পাঠানো হয়নি। revert-এর পরে transaction একটি block-এ আছে,
তার প্রভাব ফিরিয়ে নেওয়া হয়েছে, আর gas তবুও খরচ হয়েছে।

### ABI

chain byte রাখে, ফাংশনের নাম নয়। **ABI** (Application Binary Interface) হলো একটি contract-এর ফাংশন, error আর event-এর
JSON বর্ণনা। আপনার library এটি ব্যবহার করে `transfer(address, uint256)`-কে byte-এ পরিণত করে। প্রথম 4 byte হলো **function
selector**, যা `transfer(address,uint256)` টেক্সটের Keccak-256 hash থেকে নেওয়া। এরপর প্রতিটি সাধারণ argument-কে 32 byte
পর্যন্ত pad করা হয়। ABI বানায় compiler; আপনি শুধু import করেন।

## বাস্তব জীবনের উপমা

transaction পাঠানো রেজিস্ট্রি পার্সেল পাঠানোর মতো। sign করা মানে কাউন্টারে পার্সেল হাতে দেওয়া। hash হলো আপনার tracking
number। এতে প্রমাণ হয় ডাকঘর পার্সেলটি নিয়েছে, পার্সেলটি পৌঁছেছে তা নয়। receipt হলো ডেলিভারি রিপোর্ট, আর তাতে লেখা থাকতে
পারে "দরজা থেকে ফেরত": ডাক খরচ কিন্তু আপনাকে দিতেই হয়েছে।

## কোড উদাহরণ

এই component-টি wagmi 3 আর viem ব্যবহার করে। এর জন্য React, একটি ওয়ালেট আর একটি নেটওয়ার্ক লাগে, তাই এখানে রান হয় না।

```tsx
import { useState } from 'react'
import { useConnection, usePublicClient, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { parseEther } from 'viem'
import { abi } from './crowdfundAbi'

export function PledgeButton({ address }: { address: `0x${string}` }) {
  const { address: account, chainId } = useConnection()
  const publicClient = usePublicClient()
  const write = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash: write.data })
  const [problem, setProblem] = useState('')

  async function pledge() {
    setProblem('')
    try {
      const { request } = await publicClient!.simulateContract({
        address, abi, account, functionName: 'pledge', value: parseEther('0.01'),
      })
      write.mutate(request)
    } catch {
      setProblem('This pledge would fail, so nothing was sent.')
    }
  }

  const failed = receipt.isError || receipt.data?.status === 'reverted'
  return (
    <section aria-live="polite">
      <button onClick={pledge} disabled={!account || write.isPending || receipt.isLoading}>Pledge 0.01 ETH</button>
      {account && chainId !== 11155111 && <p>Please switch to Sepolia.</p>}
      {problem && <p>{problem}</p>}
      {write.isPending && <p>Please check your wallet.</p>}
      {write.error && <p>The request was not sent.</p>}
      {receipt.isLoading && <p>Submitted. Waiting for a block...</p>}
      {failed && <p>The transaction failed or could not be followed. Check the hash.</p>}
      {receipt.data?.status === 'success' && <p>Pledge recorded.</p>}
    </section>
  )
}
```

পরের প্রোগ্রামটি সত্যিই রান হয়। এটি হাতে হাতে call data বানায়, যাতে "encoding" মানে কী তা আপনি দেখতে পান।

```javascript
// The selector of transfer(address,uint256) is fixed by the ERC-20 standard.
const SELECTOR = "a9059cbb";

function word(hex) {
  if (hex.length > 64) throw new Error("value does not fit in 32 bytes");
  return hex.padStart(64, "0");
}

function encodeTransfer(to, amount) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(to)) throw new Error("bad address");
  if (typeof amount !== "bigint" || amount < 0n) throw new Error("amount must be a BigInt >= 0");
  return "0x" + SELECTOR + word(to.slice(2).toLowerCase()) + word(amount.toString(16));
}

const data = encodeTransfer("0x00000000000000000000000000000000000000AA", 1000n);
console.log("selector:", data.slice(0, 10));
console.log("to      :", data.slice(10, 74));
console.log("amount  :", data.slice(74));
console.log("bytes   :", (data.length - 2) / 2);
console.log("decoded :", BigInt("0x" + data.slice(74)));
try {
  encodeTransfer("0x123", 5n);
} catch (error) {
  console.log("refused :", error.message);
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `useConnection` connected account দেয়। wagmi 2-তে এই hook-এর নাম ছিল `useAccount`, তাই পুরোনো tutorial-গুলোতে ওই নাম দেখবেন।
2. `simulateContract` না পাঠিয়েই একটি node-এ call-টি চালায়। contract revert করার কথা থাকলে user-এর কিছুই খরচ হয় না।
   simulation কোনো প্রতিশ্রুতি নয়: আসল transaction চলার আগে state বদলে যেতে পারে।
3. `write.mutate(request)` ওয়ালেট খোলে। `write.isPending` যতক্ষণ true, অ্যাপ একজন মানুষের জন্য অপেক্ষা করছে।
4. `write.data`-তে hash এলে বোঝা যায় নেটওয়ার্ক transaction-টি পেয়েছে। এখন `useWaitForTransactionReceipt` সেটি নজরে রাখে।
5. দুই অপেক্ষার সময়ই বাটনটি disabled থাকে, তাই দ্বিতীয় ক্লিকে দ্বিতীয় pledge যেতে পারে না।
6. রান করা যায় এমন প্রোগ্রামটিতে ফলাফল 68 byte: selector-এর জন্য 4 আর প্রতিটি argument-এর জন্য 32। 1000 পরিমাণটি
   hexadecimal-এ `3e8` হিসেবে দেখা যায়।

### যেসব edge case সামলাতে হবে

* **Replaced transaction।** user ওয়ালেট থেকে speed up বা cancel করতে পারে। viem-এর `waitForTransactionReceipt`
  `onReplaced`-এর মাধ্যমে `repriced`, `cancelled` বা `replaced` জানায়। cancel হওয়া pledge-কে সফল দেখানো যাবে না।
* **পেজ reload করা।** hash আর chain id স্থানীয়ভাবে সেভ করুন, যাতে পেজটি transaction অনুসরণ করা চালিয়ে যেতে পারে।
* **account বা নেটওয়ার্ক বদল।** পুরোনো ফলাফল মুছে দিন। সেগুলো অন্য কারও, বা অন্য chain-এর।
* **ধীর node।** timeout মানে "আমি জানি না", "ব্যর্থ" নয়। hash আর একটি explorer-এর লিংক দেখান।

## আরেকটি উদাহরণ

একজন user pledge করল, ওয়ালেট থেকে transaction-টি speed up করল, আর **পুরোনো** hash-এর একটি ধীর notification দেরিতে এসে
পৌঁছাল। এই মডেলটি একটি pledge অনুসরণ করে এবং ঠিক করে কোন খবরটি বিশ্বাস করা যায়।

```javascript
function next(tracked, event) {
  if (event.type === "sent") return { hash: event.hash, state: "pending" };
  if (event.hash !== tracked.hash) return tracked;          // old news about another hash
  if (event.type === "replaced") {
    if (event.reason === "repriced") return { hash: event.newHash, state: "pending" };
    return { hash: event.newHash, state: "cancelled or changed" };
  }
  if (event.type === "timeout") return { ...tracked, state: "unknown" };
  return { ...tracked, state: event.status === "success" ? "included" : "failed" };
}

const events = [
  { type: "sent", hash: "0xaaa" },
  { type: "replaced", hash: "0xaaa", reason: "repriced", newHash: "0xbbb" },
  { type: "receipt", hash: "0xaaa", status: "reverted" },
  { type: "timeout", hash: "0xbbb" },
  { type: "receipt", hash: "0xbbb", status: "success" },
];

let tracked = { hash: null, state: "idle" };
for (const event of events) {
  tracked = next(tracked, event);
  console.log(event.type.padEnd(9), tracked.hash, tracked.state);
}
```

এখানে নতুন যা আছে:

* state হলো একটি সাধারণ অবজেক্ট, আর একটি ফাংশন পরেরটি তৈরি করে। ওয়ালেট বা নেটওয়ার্ক ছাড়াই এটি টেস্ট করা যায়।
* repriced transaction-এর hash নতুন, কিন্তু উদ্দেশ্য একই, তাই অ্যাপ নতুন hash অনুসরণ করে এবং `pending`-এই থাকে।
* পুরোনো hash `0xaaa`-র খবর অগ্রাহ্য করা হয়। ওই লাইনটি না থাকলে পেজ এমন একটি ব্যর্থতা দেখাত যা ঘটেনি।
* timeout দেয় `unknown`, `failed` নয়, আর পরে আসা একটি receipt তবুও মীমাংসা করতে পারে।
* আউটপুটের পাঁচটি লাইন হলো `sent      0xaaa pending`, `replaced  0xbbb pending`, `receipt   0xbbb pending`,
  `timeout   0xbbb unknown` আর `receipt   0xbbb included`।

## সাধারণ ভুলগুলো

* **hash পেয়েই সফলতা দেখানো।** receipt-এর জন্য অপেক্ষা করুন এবং তার status যাচাই করুন।
* **পরিমাণের জন্য জাভাস্ক্রিপ্ট number ব্যবহার করা।** 2^53 - 1-এর উপরে এগুলো precision হারায়। BigInt, `parseUnits` আর
  `formatUnits` ব্যবহার করুন।
* **rejection-কে error ধরা।** user একটি সিদ্ধান্ত নিয়েছে। "cancelled" বলুন, ফর্মটি রেখে দিন, আর এগিয়ে যান।
* **নিয়মের জন্য frontend-এর উপর ভরসা করা।** যে কেউ সরাসরি contract কল করতে পারে। প্রতিটি নিয়ম contract-এ রাখুন।
* **frontend কোডে private key রাখা।** ব্রাউজারের সবকিছুই প্রকাশ্য। আর কখনো seed phrase চাইবেন না: কোনো সৎ অ্যাপের তা লাগে না।
* **অস্পষ্ট signature চাওয়া।** user কী sign করবে এবং কেন, সহজ ভাষায় বুঝিয়ে দিন।

## নিজে চেষ্টা করুন

উপরের `encodeTransfer` আর `next` ব্যবহার করুন। রান করার আগে প্রতিটি ফলাফল অনুমান করুন।

1. যেকোনো বৈধ address-এ `255n`-এর একটি transfer encode করুন এবং data-র শেষ দুটি character প্রিন্ট করুন। *Expected:* `ff`।
2. `next` মডেলে `0xaaa` পাঠান, তারপর `"cancelled"` reason আর নতুন hash `0xccc` দিয়ে সেটি replace করুন। state প্রিন্ট করুন।
   *Expected:* `cancelled or changed`, কখনোই `included` নয়।
3. `toWei(text)` লিখুন, যা শুধু স্ট্রিং মেথড আর BigInt ব্যবহার করে `"0.25"`-এর মতো স্ট্রিংকে wei-তে রূপান্তর করে।
   `toWei("0.25")` প্রিন্ট করুন। *Expected:* `console.log` ব্যবহার করলে `250000000000000000n`।

আপনার interface-এর প্রতিটি state-এর জন্য ভাবুন, এটা পড়ে user কী করবে। একটি ভুল শব্দ দ্বিতীয়বার payment-এর কারণ হতে পারে।

## ছোট অ্যাসাইনমেন্ট

ডায়াগ্রামটি নিয়ে চার কলামের একটি টেবিল লিখুন: state, user কী দেখে, কোন বাটন কাজ করে, আর পেজ reload-এর পরে কী হয়। ভুল
নেটওয়ার্ক, ওয়ালেট install করা নেই, আর timeout-ও রাখুন। তারপর `encodeTransfer`-এর সাথে একটি `decodeTransfer` ফাংশন যোগ
করুন, যা selector আর দৈর্ঘ্য যাচাই করে address ও পরিমাণ ফেরত দেয়। একে একটি ভুল selector দিন এবং নিশ্চিত হোন যে এটি
ফিরিয়ে দেয়।

## সারসংক্ষেপ

* read হলো বিনা খরচের প্রশ্ন। write sign করা, খরচওয়ালা এবং ধীর।
* ABI library-কে জানায় কীভাবে একটি function call byte-এ পরিণত করতে হয়।
* আগে simulate করুন, তারপর signature চান, receipt-এর জন্য অপেক্ষা করুন এবং তার status যাচাই করুন।
* rejected, pending, replaced, reverted আর confirmed আলাদা আলাদা state, আর এদের জন্য আলাদা শব্দ দরকার।
* frontend user-কে সাহায্য করে; নিয়ম প্রয়োগ করে কেবল contract।
