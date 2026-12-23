---
id: solidity-cheatsheet
title: Solidity Cheat Sheet
category: cheatsheet
tracks: [blockchain]
languages: [solidity, bash]
summary: Solidity on one page - types, visibility, data locations, errors, events, safe ETH transfers, token calls, tests, tool commands and a pre-deployment checklist.
---
# Solidity Cheat Sheet

Checked in December 2026. Solidity **0.9.0** was released that month as a small breaking release. OpenZeppelin
Contracts 5.x files use `^0.8.20`, which means 0.8.20 or later but **below 0.9.0**, so the examples here use 0.8.
Practise on a local chain or a testnet only.

## Contract skeleton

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

## Types

| Type | Notes |
|---|---|
| `uint256`, `int256` | also smaller sizes in steps of 8 bits; overflow reverts since 0.8 |
| `bool` | default `false` |
| `address`, `address payable` | 20 bytes; `payable` allows sending ETH |
| `bytes32`, `bytes`, `string` | fixed size, dynamic bytes, dynamic UTF-8 text |
| `mapping(K => V)` | every key exists with the default value; no length, no loop |
| `T[]`, `T[4]` | dynamic and fixed arrays; avoid loops without a limit |
| `struct`, `enum` | grouped fields, named states |

There are no usable decimal types. Store base units: `1 ether == 1e18`, `1 gwei == 1e9`.

## Visibility and state access

| Keyword | Meaning |
|---|---|
| `external` | callable from outside the contract |
| `public` | callable from outside and inside |
| `internal` | this contract and contracts that inherit from it |
| `private` | this contract only - **the data is still readable by everyone** |
| `view` | reads state, does not change it |
| `pure` | does not read or change state |
| `payable` | may receive ETH |

## Data locations

| Location | Life | Cost |
|---|---|---|
| `storage` | permanent | expensive to write |
| `memory` | during the call | cheap for small data |
| `calldata` | during the call, read-only input | cheapest for external array and string parameters |

```solidity
User storage user = users[id];      // a reference: changes are saved
User memory copy = users[id];       // a copy: changes are lost
```

## Global values

| Value | Meaning | Care |
|---|---|---|
| `msg.sender` | direct caller | use this for permissions |
| `msg.value` | wei sent with the call | do not reuse it inside a loop |
| `tx.origin` | account that started the transaction | never use it for permissions |
| `block.timestamp` | block time in seconds | fine for deadlines, not for randomness |
| `address(this).balance` | ETH held | others can force ETH in |

## Errors

| Tool | Use for |
|---|---|
| `revert CustomError(args)` | normal refusals: cheap and clear |
| `require(condition, "text")` | the same, with a text |
| `assert(condition)` | things that must never happen |

A revert undoes all state changes of the call. The gas used so far is still paid.

## Sending ETH safely

```solidity
function withdraw() external {
    uint256 amount = credit[msg.sender];                 // 1. checks
    if (amount == 0) revert NothingToWithdraw();
    credit[msg.sender] = 0;                              // 2. effects
    (bool ok, ) = msg.sender.call{value: amount}("");    // 3. interactions
    if (!ok) revert SendFailed();
}
```

* Always check the result of `call`.
* Prefer "each person withdraws" to "pay everybody in a loop".
* Add OpenZeppelin's `ReentrancyGuard` as a second layer.

## Tokens

| Task | Use |
|---|---|
| Create a token | inherit OpenZeppelin `ERC20`, `ERC721` or `ERC1155` |
| Change transfer rules | override `_update` |
| Move tokens you do not control | `SafeERC20`: `safeTransfer`, `safeTransferFrom`, `forceApprove` |
| Mint an NFT to an unknown address | `_safeMint`, after your own state changes |
| Owner | `Ownable(initialOwner)`; for several roles, `AccessControl` |

## Tests and tools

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

| Foundry cheatcode | Effect |
|---|---|
| `vm.prank(who)` | the next call comes from `who` |
| `vm.deal(who, amount)` | sets an ETH balance |
| `vm.warp(time)` | sets the block time |
| `vm.expectRevert(...)` | the next call must revert |
| `vm.expectEmit(...)` | the next call must emit this event |
| `bound(x, min, max)` | moves a fuzz value into a range |

## Common bugs

| Bug | Fix |
|---|---|
| Missing access control | a check on every state-changing function, and a test with a stranger |
| Reentrancy | checks, effects, interactions |
| `a / b * c` | multiply first: `a * c / b` |
| Mixed decimals | read `decimals()` and scale |
| Old or false price | check sign and `updatedAt`; never use a spot pool price |
| Ignored `call` result | `if (!ok) revert ...` |
| Loop over all users | let each user withdraw |
| Constructor behind a proxy | `initialize` with `initializer`, and `_disableInitializers()` |
| Changed storage order | add new variables at the end only |

## Before you deploy

1. Compiler and library versions are pinned, and there are no unexplained warnings.
2. Unit, fuzz and invariant tests pass, including tests of who is refused.
3. A static analyser ran, and every result has an answer.
4. Another person reviewed the code.
5. The deployment script was simulated, then run on a testnet.
6. The source is verified, and all settings were read back from the chain.
7. Admin powers are in a multisig and described for users.
8. The README says what was not tested. No real funds without an independent review.
