---
title: Solidity চিট শিট
summary: এক পাতায় Solidity - টাইপ, visibility, data location, error, event, নিরাপদে ETH পাঠানো, token কল, টেস্ট, টুল কমান্ড এবং deploy করার আগের চেকলিস্ট।
---
# Solidity চিট শিট

ডিসেম্বর 2026 এ যাচাই করা। ওই মাসে Solidity **0.9.0** একটি ছোট breaking release হিসেবে প্রকাশিত হয়েছে। OpenZeppelin
Contracts 5.x এর ফাইলগুলো `^0.8.20` ব্যবহার করে, যার অর্থ 0.8.20 বা তার পরের, তবে **0.9.0 এর নিচে**; তাই এখানকার উদাহরণগুলো
0.8 ব্যবহার করে। শুধু local chain বা testnet এ অনুশীলন করুন।

## Contract এর কাঠামো

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Counter {
    address public immutable owner;            // set once, in the constructor
    uint256 public constant MAX = 100;         // fixed at compile time
    uint256 public count;                      // storage

    event Increased(address indexed by, uint256 newCount);
    error NotOwner(address caller);
    error LimitReached(uint256 limit);

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner(msg.sender);
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function increase() external onlyOwner {
        if (count >= MAX) revert LimitReached(MAX);
        count += 1;
        emit Increased(msg.sender, count);
    }
}
```

## টাইপ

| টাইপ | নোট |
|---|---|
| `uint256`, `int256` | 8 bit ধাপে ছোট আকারও আছে; 0.8 থেকে overflow হলে revert হয় |
| `bool` | ডিফল্ট `false` |
| `address`, `address payable` | 20 bytes; `payable` হলে ETH পাঠানো যায় |
| `bytes32`, `bytes`, `string` | নির্দিষ্ট আকার, dynamic bytes, dynamic UTF-8 টেক্সট |
| `mapping(K => V)` | প্রতিটি key ডিফল্ট মানসহ বিদ্যমান; length নেই, লুপ চালানো যায় না |
| `T[]`, `T[4]` | dynamic ও fixed অ্যারে; সীমাহীন লুপ এড়িয়ে চলুন |
| `struct`, `enum` | একসাথে রাখা ফিল্ড, নাম দেওয়া state |

ব্যবহারযোগ্য কোনো decimal টাইপ নেই। base unit এ জমা রাখুন: `1 ether == 1e18`, `1 gwei == 1e9`।

## Visibility এবং state access

| কীওয়ার্ড | অর্থ |
|---|---|
| `external` | contract এর বাইরে থেকে কল করা যায় |
| `public` | বাইরে ও ভেতর দুই জায়গা থেকেই কল করা যায় |
| `internal` | এই contract এবং যেসব contract এটি থেকে inherit করে |
| `private` | শুধু এই contract - **তবুও ডেটা সবাই পড়তে পারে** |
| `view` | state পড়ে, বদলায় না |
| `pure` | state পড়েও না, বদলায়ও না |
| `payable` | ETH গ্রহণ করতে পারে |

## Data location

| Location | আয়ু | খরচ |
|---|---|---|
| `storage` | স্থায়ী | লেখা ব্যয়বহুল |
| `memory` | কল চলাকালীন | ছোট ডেটার জন্য সস্তা |
| `calldata` | কল চলাকালীন, read-only ইনপুট | external অ্যারে ও স্ট্রিং প্যারামিটারের জন্য সবচেয়ে সস্তা |

```solidity
User storage user = users[id];      // a reference: changes are saved
User memory copy = users[id];       // a copy: changes are lost
```

## Global মান

| মান | অর্থ | সতর্কতা |
|---|---|---|
| `msg.sender` | সরাসরি যে কল করেছে | permission এর জন্য এটিই ব্যবহার করুন |
| `msg.value` | কলের সাথে পাঠানো wei | লুপের ভেতরে বারবার ব্যবহার করবেন না |
| `tx.origin` | যে account থেকে transaction শুরু হয়েছে | permission এর জন্য কখনো ব্যবহার করবেন না |
| `block.timestamp` | সেকেন্ডে block এর সময় | deadline এর জন্য ঠিক আছে, randomness এর জন্য নয় |
| `address(this).balance` | contract এ থাকা ETH | অন্যরা জোর করে ETH ঢুকিয়ে দিতে পারে |

## Error

| টুল | কখন ব্যবহার করবেন |
|---|---|
| `revert CustomError(args)` | স্বাভাবিক প্রত্যাখ্যান: সস্তা ও স্পষ্ট |
| `require(condition, "text")` | একই কাজ, টেক্সট সহ |
| `assert(condition)` | যা কখনোই ঘটার কথা নয় |

revert হলে ওই কলের সব state পরিবর্তন বাতিল হয়ে যায়। ততক্ষণ পর্যন্ত খরচ হওয়া gas তবুও দিতে হয়।

## নিরাপদে ETH পাঠানো

```solidity
function withdraw() external {
    uint256 amount = credit[msg.sender];                 // 1. checks
    if (amount == 0) revert NothingToWithdraw();
    credit[msg.sender] = 0;                              // 2. effects
    (bool ok, ) = msg.sender.call{value: amount}("");    // 3. interactions
    if (!ok) revert SendFailed();
}
```

* সবসময় `call` এর ফলাফল যাচাই করুন।
* "লুপ চালিয়ে সবাইকে টাকা দেওয়া"র বদলে "প্রত্যেকে নিজে withdraw করবে" পদ্ধতি বেছে নিন।
* দ্বিতীয় সুরক্ষা স্তর হিসেবে OpenZeppelin এর `ReentrancyGuard` যোগ করুন।

## Token

| কাজ | কী ব্যবহার করবেন |
|---|---|
| token তৈরি করা | OpenZeppelin এর `ERC20`, `ERC721` বা `ERC1155` inherit করুন |
| transfer এর নিয়ম বদলানো | `_update` override করুন |
| আপনার নিয়ন্ত্রণে নেই এমন token সরানো | `SafeERC20`: `safeTransfer`, `safeTransferFrom`, `forceApprove` |
| অজানা address এ NFT mint করা | `_safeMint`, নিজের state পরিবর্তনগুলোর পরে |
| Owner | `Ownable(initialOwner)`; একাধিক role এর জন্য `AccessControl` |

## টেস্ট এবং টুল

```bash
# Foundry
forge init my_project
forge build
forge test -vvv
forge test --match-test testFuzz_Deposit
forge test --gas-report
forge snapshot --check
forge test --fork-url $RPC_URL --fork-block-number 18000000
anvil                                             # local chain
forge script script/Deploy.s.sol                  # simulation only
forge script script/Deploy.s.sol --rpc-url $RPC_URL --broadcast --account deployer

# Hardhat 3 (Node.js 22.13 or later)
npx hardhat --init
npx hardhat test
npx hardhat keystore set SEPOLIA_RPC_URL
npx hardhat ignition deploy ignition/modules/Counter.ts --network sepolia
```

| Foundry cheatcode | প্রভাব |
|---|---|
| `vm.prank(who)` | পরের কলটি `who` থেকে আসে |
| `vm.deal(who, amount)` | ETH balance সেট করে |
| `vm.warp(time)` | block এর সময় সেট করে |
| `vm.expectRevert(...)` | পরের কলটি অবশ্যই revert হতে হবে |
| `vm.expectEmit(...)` | পরের কলটি অবশ্যই এই event emit করবে |
| `bound(x, min, max)` | fuzz মানকে একটি range এর ভেতরে আনে |

## প্রচলিত বাগ

| বাগ | সমাধান |
|---|---|
| access control না থাকা | state বদলায় এমন প্রতিটি ফাংশনে check, এবং অচেনা কাউকে দিয়ে একটি টেস্ট |
| Reentrancy | checks, effects, interactions |
| `a / b * c` | আগে গুণ করুন: `a * c / b` |
| ভিন্ন ভিন্ন decimals | `decimals()` পড়ে scale করুন |
| পুরনো বা ভুল price | চিহ্ন ও `updatedAt` যাচাই করুন; কখনো spot pool price ব্যবহার করবেন না |
| `call` এর ফলাফল উপেক্ষা করা | `if (!ok) revert ...` |
| সব ব্যবহারকারীর উপর লুপ | প্রত্যেক ব্যবহারকারীকে নিজে withdraw করতে দিন |
| proxy র পেছনে constructor | `initializer` সহ `initialize`, এবং `_disableInitializers()` |
| storage এর ক্রম বদলানো | নতুন ভেরিয়েবল শুধু শেষে যোগ করুন |

## Deploy করার আগে

1. compiler ও library র ভার্সন pin করা আছে, এবং কোনো ব্যাখ্যাহীন warning নেই।
2. unit, fuzz ও invariant টেস্ট পাস করছে, কাকে প্রত্যাখ্যান করা হয় সেই টেস্টসহ।
3. একটি static analyser চালানো হয়েছে, এবং প্রতিটি ফলাফলের জবাব আছে।
4. আরেকজন মানুষ কোডটি রিভিউ করেছেন।
5. deployment script আগে simulate করা হয়েছে, তারপর testnet এ চালানো হয়েছে।
6. source verify করা হয়েছে, এবং সব setting chain থেকে আবার পড়ে মিলিয়ে দেখা হয়েছে।
7. admin ক্ষমতাগুলো multisig এ আছে এবং ব্যবহারকারীদের জন্য বর্ণনা করা আছে।
8. README তে কী টেস্ট করা হয়নি তা লেখা আছে। স্বাধীন review ছাড়া কোনো আসল টাকা নয়।
