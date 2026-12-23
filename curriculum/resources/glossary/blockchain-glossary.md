---
id: blockchain-glossary
title: Blockchain Glossary
category: glossary
tracks: [blockchain]
languages: [text]
summary: Plain-language definitions of blockchain, Ethereum and Solidity terms used in the Blockchain Developer track, from account to zero-knowledge proof.
---
# Blockchain Glossary

Short definitions of the words you will meet in this track, in documentation and in interviews. Terms are in
alphabetical order; a word in **bold** inside a definition has its own entry. Numbers for Ethereum describe mainnet in
December 2026, after the Fusaka upgrade. They can change in later upgrades, so check the official documentation.

## A

**ABI (Application Binary Interface)** - The description of a contract's functions, events and errors, and the rules for
turning calls and results into bytes. A frontend needs the ABI to talk to a contract.

**Account** - An entry in Ethereum's **state** with an address, a **nonce**, a balance, a code hash and a storage root.
There are two kinds: **externally owned accounts** and contract accounts.

**Address** - 20 bytes that name an account, written as `0x` and 40 hex characters. For a normal account it is the last
20 bytes of the **Keccak-256** hash of the public key.

**Allowance** - The amount of an **ERC-20** token that an owner lets another address spend.

**Archive node** - A **node** that keeps old versions of the state, so it can answer questions about any past block.

## B

**Base fee** - The minimum price per unit of **gas**, set by the protocol from the fullness of the previous block. It is
burned. It moves by at most 12.5 % per block (EIP-1559).

**Block** - A group of transactions with a **block header** that links it to the previous block.

**Block header** - The short summary of a block: previous hash, time, **Merkle roots** and other fields.

**Bridge** - A system that moves messages or tokens between chains. You must trust the people or proofs that control it.

**Bytecode** - The machine instructions that the **EVM** runs. Compilers create it from Solidity.

## C

**Calldata** - The read-only input data of a call to a contract.

**Chain id** - A number that identifies a network. It is part of the signed transaction, so a transaction for one network
cannot be replayed on another (EIP-155). Ethereum mainnet is 1.

**Checks-effects-interactions** - The safe order inside a function: check the rules, change your own state, then call other
contracts. It prevents **reentrancy**.

**Checksum address** - An address whose capital letters carry a check for typing mistakes (EIP-55).

**Cold and warm access** - The first use of a storage slot or address in a transaction is "cold" and costs more; later uses
are "warm" and cheap.

**Confirmation** - A block that contains your transaction, or a block on top of it. More confirmations mean less risk.

**Consensus** - The rules that let independent nodes agree on one history.

**Constructor** - Contract code that runs once, at deployment.

**Custom error** - A named Solidity error with optional values, such as `error NotOwner(address caller)`.

## D

**dApp (decentralised application)** - An application whose important rules run in **smart contracts**, usually with a normal
web frontend.

**Data availability** - The guarantee that the data needed to check a chain is published and can be downloaded.

**DeFi (decentralised finance)** - Financial services such as exchange or lending that are built with contracts.

**Delegatecall** - A call that runs another contract's code with the caller's own storage. Used by **proxies**; dangerous
when the target is not trusted.

**Digital signature** - Proof that the holder of a **private key** approved exactly these bytes.

## E

**ECDSA** - The signature algorithm that Ethereum's normal accounts use, on the curve secp256k1.

**EIP (Ethereum Improvement Proposal)** - A public design document for a change or standard. **ERC** is the group of EIPs about
application standards.

**Epoch** - 32 **slots**, 6.4 minutes, in Ethereum's **proof of stake**.

**ERC-20, ERC-721, ERC-1155** - Standards for equal, unique, and mixed tokens.

**Ether (ETH)** - The native currency of Ethereum. 1 ether = 10^18 **wei**.

**Event** - A log entry written by a contract. Programs outside the chain can search it; contracts cannot read it.

**EVM (Ethereum Virtual Machine)** - The deterministic stack machine that runs contract **bytecode**, with 256-bit words.

**Externally owned account (EOA)** - An account controlled by a private key, not by contract code.

## F

**Finality** - The point after which a block cannot be reverted without an extremely expensive, provable attack. On Ethereum it
normally takes about 13 minutes or a little more.

**Fork** - Two different continuations of a chain. It also means a change of the protocol rules. In testing, a "fork test"
runs against a local copy of a real network's state.

**Fork choice** - The rule that tells a node which branch to follow.

**Fuzz test** - A test that runs with many random inputs and looks for one that breaks a rule.

## G

**Gas** - The unit that measures computing work on Ethereum. Fee = gas used x (base fee + **priority fee**).

**Gas limit** - The maximum gas a transaction or a block may use. A transaction that needs more than its limit is reverted,
and the gas is still paid.

**Genesis block** - The first block of a chain.

**Gwei** - 10^9 wei; the usual unit for gas prices.

## H

**Hash function** - A one-way function that turns any data into a fixed-size fingerprint.

**Hot wallet / cold wallet** - Keys on a device that is online / keys that are kept offline.

## I

**Immutable** - A Solidity variable that is set during construction and then never changes. Also a general word for code or data
that cannot be changed.

**Indexer** - A program that reads blocks and **events** and stores them in a database for fast searching.

**Invariant** - A rule that must always be true, for example "the contract holds at least the sum of all balances".

## K

**Keccak-256** - The hash function used by Ethereum. It is not the same as SHA3-256: the padding is different.

## L

**Layer 2 (L2)** - A separate system that executes transactions and uses a main chain (layer 1) for security. See **rollup**.

**Light client** - A client that stores headers instead of full blocks and checks facts with proofs.

**Liquidity pool** - Tokens held by a contract so that others can trade against them.

## M

**Mapping** - Solidity's lookup table. Unknown keys read as zero, and the keys cannot be listed.

**Memory** - Temporary data of one contract call.

**Mempool** - The transactions that a node knows but that are not in a block yet.

**Merkle proof** - The few sibling hashes that prove an item is under a **Merkle root**.

**Merkle root** - One hash that stands for a whole list or set of data.

**MEV (maximal extractable value)** - Value that can be gained by choosing, adding or ordering transactions in a block.

**Minting / burning** - Creating new tokens / destroying tokens.

**Modifier** - Reusable code that wraps a Solidity function, often a permission check.

**msg.sender** - The direct caller of the current function: a person or another contract.

**Multisig** - A contract account that needs several approvals, for example 3 of 5.

## N

**Node** - A computer that runs the network's software, stores data and checks the rules.

**Nonce** - A number used once. For an account, it counts transactions and stops **replays**. In **proof of work**, it is the
number that miners change to find a good hash.

## O

**Opcode** - One instruction of the EVM, such as `ADD` or `SSTORE`.

**Oracle** - A service that brings outside data, such as a price or a temperature, to a contract.

## P

**Priority fee (tip)** - The part of the gas price that goes to the validator.

**Private key** - A large secret number that can sign for an account. Whoever has it controls the account.

**Proof of stake (PoS)** - Consensus in which **validators** lock value and can lose it when they cheat. Ethereum uses it since
September 2022.

**Proof of work (PoW)** - Consensus in which block producers must spend computing work. Bitcoin uses it.

**Proxy** - A contract that keeps the state and forwards calls to replaceable logic with **delegatecall**.

**Public key** - The value calculated from a private key. It is used to verify signatures.

## R

**Receipt** - The result of an included transaction: status, gas used and logs.

**Reentrancy** - A bug in which an external call comes back into a contract before the first call has finished its updates.

**Reorganisation (reorg)** - A node changes to another branch, and some recent blocks are replaced.

**Replay** - Using a valid signed message again, or on another chain. Prevented with a **nonce** and a **chain id**.

**Revert** - Stop a call and undo its state changes. The gas used so far is still paid.

**Rollup** - A **layer 2** that publishes its data or results on layer 1. Optimistic rollups allow time for a dispute;
zero-knowledge rollups publish a validity proof.

## S

**Seed phrase** - Usually 12 or 24 words from which a wallet calculates all its private keys (BIP-39). Never share it and
never type it into a website.

**Selector** - The first 4 bytes of the Keccak-256 hash of a function's signature. It tells a contract which function to run.

**Slashing** - The penalty for a validator that signs contradictory blocks or votes.

**Slippage** - The difference between the expected and the real result of a trade.

**Slot** - In consensus: 12 seconds in which one validator may propose a block. In storage: one 32-byte place in a contract's
**storage**.

**Smart contract** - A program stored on a blockchain. It runs when it is called, exactly as its code says.

**Solidity** - The most used language for contracts on the EVM.

**State** - All account balances, nonces, code and storage at one moment.

**Storage** - A contract's permanent data, 32-byte keys to 32-byte values. Writing to it is expensive.

**Sybil attack** - One person pretends to be many participants.

## T

**Testnet** - A public network for testing whose coins are not meant to have value.

**Timelock** - A contract that forces a waiting time before a sensitive action.

**Topic** - A searchable field of an event log. The first topic is normally the hash of the event's signature.

**Transaction** - A signed request that changes the state.

**Transient storage** - Key-value data that is cleared at the end of the transaction (EIP-1153).

**tx.origin** - The account that started the whole transaction. Never use it for permission checks.

## U

**Upgradeable contract** - A contract design whose logic can be replaced, usually with a **proxy**. Ask who may do it.

## V

**Validator** - A participant in proof of stake that proposes blocks and votes on them. On Ethereum, starting one needs at least
32 ETH.

## W

**Wallet** - An app or device that manages keys and signs. The balances are recorded on the chain, not in the wallet.

**Wei** - The smallest unit of ether: 10^-18 ether.

## Z

**Zero-knowledge proof** - A proof that a statement is true which does not reveal the secret behind it.
