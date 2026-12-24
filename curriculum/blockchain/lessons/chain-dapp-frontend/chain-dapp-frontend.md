---
id: chain-dapp-frontend
title: "dApp Frontends: Wallets, Calls and Honest Transaction States"
module: chain-dapp-frontend
order: 1
difficulty: intermediate
minutes: 55
language: javascript
prerequisites: [chain-testing]
objectives:
  - Separate free reads from signed, paid writes in a user interface.
  - Explain what an ABI is and how a call becomes bytes.
  - Follow the simulate, sign, wait and check steps with viem and wagmi.
  - Show every transaction state truthfully, including rejected, replaced and reverted.
challenges: [chain-dapp-frontend-ch-tx-states, chain-dapp-frontend-ch-lossy-units]
projects: [chain-crowdfund-dapp]
quiz:
  - type: choice
    question: Your app has just received a transaction hash from the wallet. What do you know?
    options:
      - "The transaction succeeded"
      - "The transaction was submitted to the network, and its result is not known yet"
      - "The transaction is final, so the app can show the new balance and stop asking the node"
      - "The user rejected the request"
    answer: 1
    explanation: A hash is a tracking number. Wait for the receipt, then read its status.
  - type: choice
    question: Which action asks the user for a signature and costs gas?
    options:
      - "Reading a token balance"
      - "Simulating a call before sending it"
      - "Reading past events"
      - "Calling a function that changes contract state in a transaction"
    answer: 3
    explanation: State changes need a signed transaction. Reads and simulations run on a node and change nothing.
  - type: output
    question: What does this print?
    code: |
      const wei = 1500000000000000000n;
      const unit = 10n ** 18n;
      console.log(`${wei / unit}.${(wei % unit).toString().padStart(18, "0").slice(0, 2)}`);
    answer: "1.50"
    explanation: BigInt division gives the whole part, 1. The remainder is padded to 18 digits and cut to two, which gives 50.
  - type: choice
    question: Why should the app check the wallet's chain id before a write?
    options:
      - "The same address can exist on several networks, so a transaction could go to the wrong chain or to an address with no contract"
      - "The chain id is the user's password"
      - "Reads are impossible without it, because every node asks for the chain id of the wallet before it answers a question about a contract"
    answer: 0
    explanation: Addresses look the same on every EVM network. Check the chain and offer to switch before you ask for a signature.
  - type: output
    question: What does this print?
    code: |
      const receipts = [null, { status: "reverted" }, { status: "success" }];
      const done = receipts.filter((r) => r);
      const paidGas = done.length;
      const worked = done.filter((r) => r.status === "success").length;
      console.log(paidGas, worked);
    answer: "2 1"
    explanation: null means no receipt yet. Both real receipts are in a block and spent gas, but only one has the status success.
  - type: choice
    question: The wait for a receipt times out after two minutes. What should the page say?
    options:
      - "The transaction failed, please try again"
      - "The payment succeeded"
      - "The result is not known yet, with the hash and an explorer link"
      - "Nothing was sent to the network"
    answer: 2
    explanation: A timeout only says that the app stopped waiting. The transaction can still be included later, so asking the user to pay again is dangerous.
exercise:
  prompt: >
    This function shows "Success!" as soon as a receipt exists, even if the transaction reverted. Fix `label` so a
    reverted receipt gives `Failed: the contract refused this action`.
  language: javascript
  starter: |
    function label(receipt) {
      if (!receipt) return "Waiting for confirmation...";
      return "Success!";   // TODO: read receipt.status
    }

    console.log(label(null));
    console.log(label({ status: "success" }));
    console.log(label({ status: "reverted" }));
  expectedOutput: |
    Waiting for confirmation...
    Success!
    Failed: the contract refused this action
  hint: 'Compare receipt.status with "success", and treat everything else as a failure.'
  solution: |
    function label(receipt) {
      if (!receipt) return "Waiting for confirmation...";
      if (receipt.status === "success") return "Success!";
      return "Failed: the contract refused this action";
    }

    console.log(label(null));
    console.log(label({ status: "success" }));
    console.log(label({ status: "reverted" }));
---

## Why it matters

Most people never see your contract. They see a page with a button. If that page shows "Done!" too early, a user may
leave before the payment fails. If it shows nothing for thirty seconds, the user clicks again and may pay twice. A
transaction moves through several states, and the main job of a dApp frontend is to report them truthfully.

The word **dApp** means decentralised application: a user interface that talks to a smart contract. The page itself is
ordinary web code, so everything you know about accessibility, errors and security still applies.

## The simple explanation

There are two kinds of contract call:

* A **read** asks a node a question, such as "what is this balance?". It is free and needs no signature.
* A **write** asks the network to change something. The wallet shows the request, the user signs, a fee is paid, and
  the result arrives later.

```text
  [ idle ]
     | user clicks
     v
  [ simulating ] ----- would fail -----> show the reason, no fee paid
     |
     v
  [ waiting for wallet ] -- rejected --> back to idle, with a calm message
     | hash received
     v
  [ pending ] ---- replaced -----------> follow the new hash
     |
     | receipt arrives
     +---- status "reverted" ----------> failed (the fee was still paid)
     +---- status "success" -----------> included -> more blocks -> confirmed
```

Notice that "rejected" and "reverted" are different. After a rejection nothing was sent. After a revert the
transaction is in a block, its effects were undone, and the gas was still spent.

### The ABI

The chain stores bytes, not function names. The **ABI** (Application Binary Interface) is a JSON description of a
contract's functions, errors and events. Your library uses it to turn `transfer(address, uint256)` into bytes. The
first 4 bytes are the **function selector**, taken from the Keccak-256 hash of the text `transfer(address,uint256)`.
After that, each simple argument is padded to 32 bytes. The compiler creates the ABI; you import it.

## Real-world analogy

Sending a transaction is like posting a registered parcel. Signing is handing it over at the counter. The hash is your
tracking number. It proves that the post office accepted the parcel, not that the parcel arrived. The receipt is the
delivery report, and it may say "refused at the door": you still paid for the postage.

## Code example

This component uses wagmi 3 and viem. It needs React, a wallet and a network, so it does not run here.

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

The next program does run. It builds call data by hand so you can see what "encoding" means.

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

## Step-by-step walkthrough

1. `useConnection` gives the connected account. In wagmi 2 this hook was called `useAccount`, so older tutorials use
   that name.
2. `simulateContract` runs the call on a node without sending it. If the contract would revert, the user pays nothing.
   A simulation is not a promise: the state can change before the real transaction runs.
3. `write.mutate(request)` opens the wallet. While `write.isPending` is true, the app is waiting for a person.
4. When `write.data` contains a hash, the network has the transaction. `useWaitForTransactionReceipt` now watches it.
5. The button is disabled during both waits, so a second click cannot send a second pledge.
6. In the runnable program, the result is 68 bytes: 4 for the selector and 32 for each argument. The amount 1000
   appears as `3e8` in hexadecimal.

### Edge cases to handle

* **Replaced transactions.** A user can speed up or cancel in the wallet. viem's `waitForTransactionReceipt` reports
  `repriced`, `cancelled` or `replaced` through `onReplaced`. A cancelled pledge must not be shown as a success.
* **Reloading the page.** Save the hash and chain id locally, so the page can continue following the transaction.
* **Account or network change.** Clear old results. They belong to someone else, or to another chain.
* **Slow nodes.** A timeout means "I do not know", not "failed". Show the hash and a link to an explorer.

## Another worked example

A user pledges, speeds the transaction up in the wallet, and a slow notification about the **old** hash arrives late.
This model keeps one tracked pledge and decides which news it may believe.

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

What is new here:

* The state is a plain object, and one function produces the next one. You can test it without a wallet or a network.
* A repriced transaction has a new hash but the same intent, so the app follows the new hash and stays `pending`.
* News about the old hash `0xaaa` is ignored. Without that line, the page would report a failure that did not happen.
* A timeout gives `unknown`, not `failed`, and a later receipt can still settle it.
* The five output lines are `sent      0xaaa pending`, `replaced  0xbbb pending`, `receipt   0xbbb pending`,
  `timeout   0xbbb unknown` and `receipt   0xbbb included`.

## Common mistakes

* **Showing success when you receive the hash.** Wait for the receipt and check its status.
* **Using JavaScript numbers for amounts.** They lose precision above 2^53 - 1. Use BigInt, `parseUnits` and
  `formatUnits`.
* **Treating a rejection as an error.** The user made a choice. Say "cancelled", keep the form, and move on.
* **Trusting the frontend for rules.** Anyone can call the contract directly. Put every rule in the contract.
* **Putting a private key in frontend code.** Everything in the browser is public. Also, never ask for a seed phrase:
  no honest app needs it.
* **Asking for vague signatures.** Explain in plain words what the user will sign and why.

## Try it yourself

Use `encodeTransfer` and `next` from above. Predict each result before you run it.

1. Encode a transfer of `255n` to any valid address and print the last two characters of the data. *Expected:* `ff`.
2. In the `next` model, send `0xaaa`, then replace it with reason `"cancelled"` and new hash `0xccc`. Print the state.
   *Expected:* `cancelled or changed`, never `included`.
3. Write `toWei(text)` that turns a string such as `"0.25"` into wei using only string methods and BigInt. Print
   `toWei("0.25")`. *Expected:* `250000000000000000n` when you use `console.log`.

For each state in your interface, ask what the user will do after reading it. A wrong word can cause a second payment.

## Mini assignment

Take the diagram and write a table with four columns: state, what the user sees, which buttons work, and what happens
after a page reload. Include wrong network, no wallet installed, and timeout. Then extend `encodeTransfer` with a
`decodeTransfer` function that checks the selector and length and returns the address and amount. Give it a wrong
selector and make sure it refuses.

## Summary

* Reads are free questions. Writes are signed, paid and slow.
* The ABI tells a library how to turn a function call into bytes.
* Simulate first, then ask for the signature, wait for the receipt and check its status.
* Rejected, pending, replaced, reverted and confirmed are different states and need different words.
* The frontend helps the user; only the contract enforces the rules.
