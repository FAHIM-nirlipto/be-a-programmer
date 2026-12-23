---
title: ব্লকচেইন শব্দকোষ
summary: Blockchain Developer ট্র্যাকে ব্যবহৃত ব্লকচেইন, Ethereum ও Solidity-র শব্দগুলোর সহজ ভাষায় সংজ্ঞা, account থেকে zero-knowledge proof পর্যন্ত।
---
# ব্লকচেইন শব্দকোষ

এই ট্র্যাকে, ডকুমেন্টেশনে এবং ইন্টারভিউতে যেসব শব্দ আপনার সামনে আসবে, সেগুলোর সংক্ষিপ্ত সংজ্ঞা। শব্দগুলো ইংরেজি
বর্ণক্রমে সাজানো; কোনো সংজ্ঞার ভেতরে **bold** করা শব্দের নিজস্ব আলাদা এন্ট্রি আছে। Ethereum-এর সংখ্যাগুলো
December 2026-এ, Fusaka upgrade-এর পরের mainnet-এর হিসাব। পরের upgrade-গুলোতে এগুলো বদলাতে পারে, তাই অফিসিয়াল
ডকুমেন্টেশন দেখে নিন।

## A

**ABI (Application Binary Interface)** - একটি contract-এর ফাংশন, event ও error-এর বিবরণ, এবং call ও result-কে byte-এ
রূপান্তরের নিয়ম। contract-এর সাথে কথা বলতে frontend-এর ABI লাগে।

**Account** - Ethereum-এর **state**-এ একটি এন্ট্রি, যার আছে একটি address, একটি **nonce**, ব্যালেন্স, code hash এবং
storage root। দুই ধরনের হয়: **externally owned account** এবং contract account।

**Address** - 20 byte, যা একটি account-কে চিহ্নিত করে; লেখা হয় `0x` এবং 40টি hex অক্ষরে। সাধারণ account-এর ক্ষেত্রে এটি
public key-এর **Keccak-256** hash-এর শেষ 20 byte।

**Allowance** - একজন owner অন্য কোনো address-কে যতটুকু **ERC-20** token খরচ করতে দেন, সেই পরিমাণ।

**Archive node** - এমন **node** যা state-এর পুরনো সংস্করণগুলোও রেখে দেয়, তাই অতীতের যেকোনো block সম্পর্কে প্রশ্নের উত্তর দিতে
পারে।

## B

**Base fee** - প্রতি একক **gas**-এর সর্বনিম্ন দাম, আগের block কতটা ভরা ছিল তার ভিত্তিতে protocol নিজে ঠিক করে। এটি burn হয়ে
যায়। প্রতি block-এ এটি সর্বোচ্চ 12.5 % ওঠানামা করে (EIP-1559)।

**Block** - একগুচ্ছ transaction, সাথে একটি **block header** যা একে আগের block-এর সাথে যুক্ত করে।

**Block header** - একটি block-এর সংক্ষিপ্ত সারাংশ: আগের hash, সময়, **Merkle root**-গুলো এবং অন্যান্য field।

**Bridge** - এমন একটি system যা এক chain থেকে আরেক chain-এ message বা token স্থানান্তর করে। যে মানুষ বা proof এটি নিয়ন্ত্রণ করে,
তাদের উপর আপনাকে আস্থা রাখতে হয়।

**Bytecode** - যে machine instruction-গুলো **EVM** চালায়। compiler Solidity থেকে এগুলো তৈরি করে।

## C

**Calldata** - contract-কে করা একটি call-এর read-only ইনপুট ডেটা।

**Chain id** - একটি network চিহ্নিত করার সংখ্যা। এটি signed transaction-এর অংশ, তাই এক network-এর transaction আরেক network-এ
replay করা যায় না (EIP-155)। Ethereum mainnet হলো 1।

**Checks-effects-interactions** - ফাংশনের ভেতরে কাজ করার নিরাপদ ক্রম: আগে নিয়মগুলো যাচাই করুন, তারপর নিজের state বদলান, এরপর
অন্য contract-কে call করুন। এটি **reentrancy** ঠেকায়।

**Checksum address** - এমন address যার capital অক্ষরগুলো টাইপিং ভুল ধরার একটি check বহন করে (EIP-55)।

**Cold and warm access** - একটি transaction-এ কোনো storage slot বা address প্রথমবার ব্যবহার করা হলো "cold", যার খরচ বেশি; পরের
ব্যবহারগুলো "warm" এবং সস্তা।

**Confirmation** - যে block-এ আপনার transaction আছে, অথবা তার উপরের কোনো block। confirmation যত বেশি, ঝুঁকি তত কম।

**Consensus** - যে নিয়মগুলোর মাধ্যমে স্বাধীন node-গুলো একটিই ইতিহাসে একমত হয়।

**Constructor** - contract-এর এমন কোড যা deployment-এর সময় একবারই চলে।

**Custom error** - ঐচ্ছিক মানসহ নাম দেওয়া Solidity error, যেমন `error NotOwner(address caller)`।

## D

**dApp (decentralised application)** - এমন application যার গুরুত্বপূর্ণ নিয়মগুলো **smart contract**-এ চলে, সাধারণত সাথে
একটি সাধারণ web frontend থাকে।

**Data availability** - এই নিশ্চয়তা যে একটি chain যাচাই করতে যে ডেটা দরকার তা প্রকাশিত আছে এবং download করা যায়।

**DeFi (decentralised finance)** - contract দিয়ে তৈরি আর্থিক সেবা, যেমন exchange বা lending।

**Delegatecall** - এমন call যা অন্য contract-এর কোড চালায়, কিন্তু caller-এর নিজের storage ব্যবহার করে। **proxy**-তে এটি
ব্যবহৃত হয়; target বিশ্বস্ত না হলে এটি বিপজ্জনক।

**Digital signature** - প্রমাণ যে একটি **private key**-র ধারক ঠিক এই byte-গুলোই অনুমোদন করেছেন।

## E

**ECDSA** - secp256k1 curve-এর উপর যে signature algorithm Ethereum-এর সাধারণ account-গুলো ব্যবহার করে।

**EIP (Ethereum Improvement Proposal)** - কোনো পরিবর্তন বা standard-এর জন্য প্রকাশ্য design document। **ERC** হলো application
standard বিষয়ক EIP-গুলোর দল।

**Epoch** - Ethereum-এর **proof of stake**-এ 32টি **slot**, অর্থাৎ 6.4 মিনিট।

**ERC-20, ERC-721, ERC-1155** - যথাক্রমে সমতুল্য, অনন্য এবং মিশ্র token-এর standard।

**Ether (ETH)** - Ethereum-এর নিজস্ব currency। 1 ether = 10^18 **wei**।

**Event** - contract-এর লেখা একটি log entry। chain-এর বাইরের প্রোগ্রাম এটি খুঁজতে পারে; contract নিজে পড়তে পারে না।

**EVM (Ethereum Virtual Machine)** - deterministic stack machine, যা 256-bit word নিয়ে contract-এর **bytecode** চালায়।

**Externally owned account (EOA)** - এমন account যা contract code নয়, একটি private key দিয়ে নিয়ন্ত্রিত।

## F

**Finality** - যে পর্যায়ের পর অত্যন্ত ব্যয়বহুল ও প্রমাণযোগ্য আক্রমণ ছাড়া কোনো block আর ফেরানো যায় না। Ethereum-এ সাধারণত এতে
প্রায় 13 মিনিট বা তার একটু বেশি লাগে।

**Fork** - একটি chain-এর দুটি আলাদা ধারাবাহিকতা। protocol-এর নিয়ম পরিবর্তনকেও fork বলা হয়। testing-এ "fork test" চলে আসল
network-এর state-এর একটি local copy-র উপর।

**Fork choice** - কোন branch অনুসরণ করতে হবে, node-কে তা বলে দেওয়ার নিয়ম।

**Fuzz test** - অনেকগুলো random ইনপুট দিয়ে চালানো টেস্ট, যা এমন ইনপুট খোঁজে যেটি কোনো নিয়ম ভাঙে।

## G

**Gas** - Ethereum-এ computing-এর কাজ মাপার একক। Fee = gas used x (base fee + **priority fee**)।

**Gas limit** - একটি transaction বা block সর্বোচ্চ যত gas ব্যবহার করতে পারে। কোনো transaction-এর limit-এর চেয়ে বেশি লাগলে সেটি
revert হয়, তবু gas-এর দাম দিতেই হয়।

**Genesis block** - একটি chain-এর প্রথম block।

**Gwei** - 10^9 wei; gas-এর দাম সাধারণত এই এককে বলা হয়।

## H

**Hash function** - একমুখী ফাংশন, যা যেকোনো ডেটাকে নির্দিষ্ট আকারের একটি fingerprint-এ পরিণত করে।

**Hot wallet / cold wallet** - online থাকা device-এ রাখা key / offline-এ রাখা key।

## I

**Immutable** - এমন Solidity ভেরিয়েবল যা construction-এর সময় সেট হয় এবং এরপর আর বদলায় না। সাধারণ অর্থে, যে কোড বা ডেটা বদলানো
যায় না তাকেও immutable বলা হয়।

**Indexer** - এমন প্রোগ্রাম যা block ও **event** পড়ে দ্রুত সার্চের জন্য ডেটাবেসে জমা রাখে।

**Invariant** - যে নিয়মটি সবসময় সত্য থাকতেই হবে, যেমন "contract-এর কাছে অন্তত সব ব্যালেন্সের যোগফল পরিমাণ অর্থ থাকবে"।

## K

**Keccak-256** - Ethereum যে hash function ব্যবহার করে। এটি SHA3-256-এর সমান নয়: এদের padding আলাদা।

## L

**Layer 2 (L2)** - একটি আলাদা system যা transaction execute করে এবং নিরাপত্তার জন্য একটি মূল chain (layer 1) ব্যবহার করে।
**rollup** দেখুন।

**Light client** - এমন client যা পুরো block-এর বদলে শুধু header রাখে এবং proof দিয়ে তথ্য যাচাই করে।

**Liquidity pool** - contract-এর কাছে রাখা token, যাতে অন্যরা এর বিপরীতে কেনাবেচা করতে পারে।

## M

**Mapping** - Solidity-র lookup table। অজানা key পড়লে শূন্য পাওয়া যায়, এবং key-গুলোর তালিকা বের করা যায় না।

**Memory** - একটি contract call-এর অস্থায়ী ডেটা।

**Mempool** - যেসব transaction-এর কথা node জানে, কিন্তু সেগুলো এখনো কোনো block-এ ঢোকেনি।

**Merkle proof** - অল্প কয়েকটি sibling hash, যা প্রমাণ করে কোনো item একটি **Merkle root**-এর অন্তর্ভুক্ত।

**Merkle root** - একটি পুরো লিস্ট বা ডেটার সেটের প্রতিনিধিত্বকারী একটিমাত্র hash।

**MEV (maximal extractable value)** - একটি block-এ transaction বাছাই, যোগ করা বা সাজানোর ক্রম ঠিক করে যে মূল্য আদায় করা যায়।

**Minting / burning** - নতুন token তৈরি করা / token ধ্বংস করা।

**Modifier** - একটি Solidity ফাংশনকে ঘিরে রাখা পুনঃব্যবহারযোগ্য কোড, প্রায়ই permission check।

**msg.sender** - বর্তমান ফাংশনের সরাসরি caller: কোনো মানুষ অথবা অন্য একটি contract।

**Multisig** - এমন contract account যেখানে কয়েকটি অনুমোদন লাগে, যেমন 5 জনের মধ্যে 3 জনের।

## N

**Node** - এমন কম্পিউটার যা network-এর software চালায়, ডেটা রাখে এবং নিয়ম যাচাই করে।

**Nonce** - একবার ব্যবহারযোগ্য একটি সংখ্যা। account-এর ক্ষেত্রে এটি transaction গোনে এবং **replay** ঠেকায়। **proof of work**-এ
miner-রা ভালো hash পাওয়ার জন্য যে সংখ্যাটি বদলাতে থাকে, সেটিই nonce।

## O

**Opcode** - EVM-এর একটি instruction, যেমন `ADD` বা `SSTORE`।

**Oracle** - এমন সেবা যা বাইরের ডেটা, যেমন কোনো দাম বা তাপমাত্রা, contract-এর কাছে পৌঁছে দেয়।

## P

**Priority fee (tip)** - gas-এর দামের যে অংশটি validator পায়।

**Private key** - একটি বিশাল গোপন সংখ্যা, যা দিয়ে কোনো account-এর পক্ষে sign করা যায়। যার কাছে এটি থাকে, account-টি তারই
নিয়ন্ত্রণে।

**Proof of stake (PoS)** - এমন consensus যেখানে **validator**-রা অর্থমূল্য lock করে রাখে এবং প্রতারণা করলে তা হারাতে পারে।
Ethereum September 2022 থেকে এটি ব্যবহার করছে।

**Proof of work (PoW)** - এমন consensus যেখানে block উৎপাদনকারীদের computing-এর কাজ খরচ করতে হয়। Bitcoin এটি ব্যবহার করে।

**Proxy** - এমন contract যা state নিজের কাছে রাখে এবং **delegatecall** দিয়ে call-গুলো বদলযোগ্য logic-এর কাছে পাঠিয়ে দেয়।

**Public key** - private key থেকে হিসাব করে পাওয়া মান। signature যাচাই করতে এটি ব্যবহৃত হয়।

## R

**Receipt** - block-এ অন্তর্ভুক্ত একটি transaction-এর ফলাফল: status, ব্যবহৃত gas এবং log।

**Reentrancy** - এমন বাগ যেখানে প্রথম call তার update শেষ করার আগেই একটি external call ঘুরে আবার contract-এ ঢুকে পড়ে।

**Reorganisation (reorg)** - কোনো node অন্য branch-এ চলে যায় এবং সাম্প্রতিক কিছু block প্রতিস্থাপিত হয়।

**Replay** - একটি বৈধ signed message আবার, বা অন্য কোনো chain-এ, ব্যবহার করা। **nonce** ও **chain id** দিয়ে ঠেকানো হয়।

**Revert** - একটি call থামিয়ে তার state-এর পরিবর্তনগুলো বাতিল করা। তবু ততক্ষণ পর্যন্ত খরচ হওয়া gas-এর দাম দিতে হয়।

**Rollup** - এমন **layer 2** যা তার ডেটা বা ফলাফল layer 1-এ প্রকাশ করে। optimistic rollup আপত্তি তোলার জন্য সময় দেয়;
zero-knowledge rollup একটি validity proof প্রকাশ করে।

## S

**Seed phrase** - সাধারণত 12 বা 24টি শব্দ, যা থেকে wallet তার সব private key হিসাব করে (BIP-39)। এটি কখনো কাউকে দেবেন না এবং
কোনো website-এ টাইপ করবেন না।

**Selector** - একটি ফাংশনের signature-এর Keccak-256 hash-এর প্রথম 4 byte। কোন ফাংশন চালাতে হবে, contract তা এটি দেখে বোঝে।

**Slashing** - পরস্পরবিরোধী block বা vote sign করা validator-এর শাস্তি।

**Slippage** - একটি trade-এর প্রত্যাশিত ও বাস্তব ফলাফলের পার্থক্য।

**Slot** - consensus-এ: 12 সেকেন্ড, যার মধ্যে একজন validator একটি block প্রস্তাব করতে পারে। storage-এ: contract-এর
**storage**-এর 32-byte-এর একটি জায়গা।

**Smart contract** - ব্লকচেইনে রাখা একটি প্রোগ্রাম। call করা হলে এটি চলে, ঠিক যেভাবে তার কোডে লেখা আছে সেভাবেই।

**Solidity** - EVM-এর contract লেখার সবচেয়ে বেশি ব্যবহৃত ভাষা।

**State** - একটি নির্দিষ্ট মুহূর্তের সব account-এর ব্যালেন্স, nonce, কোড এবং storage।

**Storage** - একটি contract-এর স্থায়ী ডেটা, 32-byte key থেকে 32-byte value। এতে লেখা ব্যয়বহুল।

**Sybil attack** - একজন ব্যক্তি অনেকজন অংশগ্রহণকারী সেজে থাকে।

## T

**Testnet** - testing-এর জন্য একটি public network, যার coin-এর কোনো আর্থিক মূল্য থাকার কথা নয়।

**Timelock** - এমন contract যা সংবেদনশীল কোনো কাজের আগে বাধ্যতামূলক অপেক্ষার সময় চাপিয়ে দেয়।

**Topic** - event log-এর সার্চযোগ্য একটি field। প্রথম topic সাধারণত event-এর signature-এর hash।

**Transaction** - state বদলানোর একটি signed রিকোয়েস্ট।

**Transient storage** - key-value ডেটা, যা transaction শেষে মুছে যায় (EIP-1153)।

**tx.origin** - যে account পুরো transaction-টি শুরু করেছে। permission check-এ এটি কখনো ব্যবহার করবেন না।

## U

**Upgradeable contract** - এমন contract design যার logic বদলে ফেলা যায়, সাধারণত একটি **proxy**-র মাধ্যমে। জিজ্ঞেস করুন, কে তা
করতে পারে।

## V

**Validator** - proof of stake-এর একজন অংশগ্রহণকারী, যে block প্রস্তাব করে এবং সেগুলোতে vote দেয়। Ethereum-এ validator হতে
অন্তত 32 ETH লাগে।

## W

**Wallet** - এমন app বা device যা key সংরক্ষণ করে এবং sign করে। ব্যালেন্স লেখা থাকে chain-এ, wallet-এ নয়।

**Wei** - ether-এর ক্ষুদ্রতম একক: 10^-18 ether।

## Z

**Zero-knowledge proof** - এমন প্রমাণ যা দেখায় একটি বক্তব্য সত্য, অথচ তার পেছনের গোপন তথ্যটি প্রকাশ করে না।
