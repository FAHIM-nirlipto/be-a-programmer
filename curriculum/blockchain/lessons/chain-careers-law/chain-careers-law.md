---
id: chain-careers-law
title: "Careers, Law and Ethics in Blockchain Work"
module: chain-careers-law
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [chain-layer2]
objectives:
  - Match blockchain roles to skills and choose one to aim for.
  - Build a portfolio that proves careful work instead of making big claims.
  - Recognise common job and investment scams aimed at developers.
  - State Bangladesh Bank's published position on virtual currency, with its date, and know how to check for changes.
  - Decide when to ask a lawyer and when to refuse a job.
challenges: [chain-careers-law-ch-offer-screener, chain-careers-law-ch-safe-first-job]
projects: [chain-crowdfund-dapp, chain-security-review]
quiz:
  - type: choice
    question: Which portfolio item tells an employer the most?
    options:
      - "A screenshot of a wallet"
      - "A list of twenty tokens you launched on mainnet, with the number of holders and the trading volume of each"
      - "A tested contract on a testnet with a README, invariants, a gas report and known limitations"
      - "A certificate that says expert"
    answer: 2
    explanation: It can be checked, and it shows how you think about failure.
  - type: choice
    question: A "recruiter" sends a repository and asks you to run it on your computer before the interview. What is the best first step?
    options:
      - "Do not run it on your main machine. Verify the company through its official site, read the code, and use an isolated machine without keys if you continue"
      - "Run it quickly, because a slow answer looks unprofessional"
      - "Run it on the laptop that holds your wallet, because a blockchain task needs a wallet, but disconnect from the internet as soon as the program has started"
    answer: 0
    explanation: Fake interview tasks are used to steal keys and passwords. Installing packages can already execute code.
  - type: output
    question: What does this print?
    code: |
      promised_monthly = 0.20
      value = 1000.0
      for _ in range(12):
          value *= 1 + promised_monthly
      print(round(value / 1000, 1))
    answer: "8.9"
    explanation: A "guaranteed 20% per month" would multiply money by almost nine in a year. A guaranteed return like this is a strong sign of fraud.
  - type: choice
    question: According to its circulars, what is Bangladesh Bank's position on virtual assets as of the October 2026 circular described in this lesson?
    options:
      - "They are legal tender"
      - "They may be traded by anyone who is a software developer"
      - "They are allowed if the amount is small"
      - "Transactions to obtain them, and services that help exchange, transfer or trade them, are not permitted, and the restriction remains in force"
    answer: 3
    explanation: The 2022 circular set the restriction and the October 2026 circular says it remains in force. Always read the current text.
  - type: output
    question: What does this print?
    code: |
      facts = ["run our repository", "asks for seed phrase"]
      stops = [f for f in facts if "seed" in f]
      print("STOP" if stops else "CHECK FIRST", len(facts) - len(stops))
    answer: "STOP 1"
    explanation: One stop fact is enough to end the conversation, however harmless the other facts look.
  - type: choice
    question: A client says, "The law does not mention test networks, so a real trading service with real money is fine too." What is the sound reply?
    options:
      - "Agree, because whatever is not mentioned is allowed"
      - "Silence about one thing is not a permission for another; the circulars restrict transactions and help with exchange or trading, so legal advice is needed first"
      - "Agree, if the service is described as decentralised"
    answer: 1
    explanation: The published texts cover obtaining virtual assets and helping to exchange, transfer or trade them. A real-money service is exactly what they address.
exercise:
  prompt: >
    This checklist marks a repository as ready as soon as one item is present. Change it so that every required item
    must be there, and print the missing ones in the order of `REQUIRED`.
  language: python
  starter: |
    REQUIRED = ["README", "tests", "threat notes", "testnet address", "limitations"]
    repo = {"README", "tests", "testnet address"}

    ready = any(item in repo for item in REQUIRED)     # TODO
    print("ready" if ready else "not ready")
  expectedOutput: |
    not ready
    missing: threat notes, limitations
  hint: "Build a list of the items that are not in repo. The repository is ready when that list is empty."
  solution: |
    REQUIRED = ["README", "tests", "threat notes", "testnet address", "limitations"]
    repo = {"README", "tests", "testnet address"}

    missing = [item for item in REQUIRED if item not in repo]
    print("ready" if not missing else "not ready")
    if missing:
        print("missing:", ", ".join(missing))
---

## Why it matters

You can now build and test contracts. What comes next is less technical: which work to do, for whom, and under which
rules. This field has serious engineering teams, and it also has an unusual number of scams, some of which hire honest
developers. The law differs from country to country, and it changes. A good developer can say "I will not build this"
and explain why.

This lesson gives general information. It is not legal, tax or investment advice.

## The simple explanation

Four questions will keep you out of most trouble:

```text
   an offer or an idea arrives
            |
   1. Is it honest?     Who can lose money? Are they told the truth?   -- no --> refuse
            |
   2. Is it real?       Can I verify the people, the contract, the pay? -- no --> stop, verify
            |
   3. Is it lawful      What do the current rules say about me, the
      where I live?     users and the payment?                          -- unsure --> ask a lawyer
            |
   4. Can I do it       Tests, review, limits, no real funds too early? -- no --> say so in writing
      safely?
            |
        go ahead
```

### Roles

| Role | Daily work | Good proof of skill |
|---|---|---|
| Smart contract developer | Solidity, tests, deployments | a tested contract with invariants |
| dApp / full-stack developer | frontend, wallets, indexers, APIs | an app that handles every transaction state |
| Security reviewer | reading code, writing findings | clear reports on practice contracts |
| Protocol or node engineer | clients, networking, consensus | contributions to open-source clients, often in Go or Rust |
| Infrastructure / data engineer | nodes, indexers, monitoring | a reorg-safe indexer |

These skills are not locked to one industry. Careful testing, API design, security review and distributed systems are
wanted in ordinary software teams too. Learn them well, and you do not depend on the fashion of the year.

### The rules in Bangladesh

The following comes from Bangladesh Bank's own documents. It was checked on **23 December 2026**.

* **FE Circular No. 24, dated 15 September 2022,** says that transactions made in, from or to Bangladesh to obtain
  virtual assets or virtual currencies are **not permitted** by Bangladesh Bank. It also does not permit any kind of
  help for business or activities connected with exchanging, transferring or trading them. It tells all individuals
  and institutions in Bangladesh to refrain, and describes a violation as a contravention of the Foreign Exchange
  Regulation Act, 1947.
* **FEPD-2 Circular No. 09, dated 29 October 2026,** a consolidated circular on foreign exchange, repeats this in its
  Part H and says that the restrictions **remain in force**. The circular says it is valid for one year from its date.
* On 30 January 2026 the Dhaka Tribune reported the bank's spokesperson saying that the bank was not thinking
  positively about cryptocurrency "at this moment", and that this may change in the future.

**These rules can change. Read the current text on the Bangladesh Bank website (bb.org.bd) before you act.**

What does this mean for a developer? These points are careful habits, not a legal opinion:

* The 2022 text covers *help* with exchange, transfer or trading, not only buying. If a client wants an exchange,
  a wallet service or a trading tool, get legal advice **before** you accept.
* The two texts do not discuss learning Solidity or using test networks. That silence is not a permission. Keep your
  practice to local chains and free testnet tokens, which have no intended value, and never buy or sell anything.
* Some testnet faucets ask you to hold real cryptocurrency first. Do not use them. A local chain needs no faucet.
* Being paid in cryptocurrency means obtaining a virtual asset. Ask for payment in normal currency through a bank or
  another legal channel, and ask an accountant about tax.
* If you live elsewhere, find the same facts for your country: the regulator, the document, its date.

## Real-world analogy

Think of an electrician. Knowing how to connect wires is the start. A professional also follows the local safety code,
keeps up with new editions, refuses to connect a house to a neighbour's meter, and signs the work. If a customer says
"everyone does it, nobody checks", that is not a reason to do it. It is information about the customer.

## Code example

A simple habit is to screen every offer with the same list, so that excitement or pressure cannot change your
judgement.

```python
STOP = {
    "asks for seed phrase": "nobody honest needs it",
    "pay before you start": "employers pay you, not the reverse",
    "guaranteed returns": "no honest investment can promise this",
    "hidden owner powers": "users would be misled",
}
CHECK = {
    "run our repository": "use an isolated machine without keys",
    "paid only in crypto": "check the law and ask for a bank payment",
    "no written contract": "ask for scope, price and ownership in writing",
    "exchange or trading feature": "ask a lawyer first",
}

def screen(name, facts):
    stops = [f for f in facts if f in STOP]
    checks = [f for f in facts if f in CHECK]
    unknown = [f for f in facts if f not in STOP and f not in CHECK]
    verdict = "STOP" if stops else "CHECK FIRST" if checks else "NO FLAG FOUND"
    print(f"{name}: {verdict}")
    for fact in stops + checks:
        print(f"  - {fact}: {STOP.get(fact) or CHECK.get(fact)}")
    for fact in unknown:
        print(f"  - {fact}: not on the list, think about it yourself")

screen("Token launch", ["guaranteed returns", "hidden owner powers", "paid only in crypto"])
screen("Interview task", ["run our repository"])
screen("University certificate registry", ["public tender"])
```

## Step-by-step walkthrough

1. `STOP` holds facts that end the conversation. One is enough, so the good points of the offer do not matter.
2. `CHECK` holds facts that can be honest but need work from you first.
3. The token launch is stopped even though the client may pay well. "Hidden owner powers" means that the contract can
   freeze or take users' tokens, and nobody told them.
4. The interview task gets a safe procedure instead of a refusal.
5. "NO FLAG FOUND" is not the same as "safe". The list knows only what you put in it, so unknown facts are printed too.

### Scams aimed at developers

* **Fake interviews.** A project to clone or a "video tool" to install contains code that steals keys, cookies and
  passwords.
* **"Support" staff** who contact you first and ask for a seed phrase or a "wallet validation".
* **Tutorials with a "trading bot" contract** that sends your deposit to the author. Read every line before you deploy.
* **Paid tasks that need a deposit** before you can withdraw your earnings.
* **Unknown tokens in your wallet** with a link. The website asks for a dangerous approval.

### Ethics in the code

Write down what the owner can do, what can go wrong and what was never tested. Do not write "audited" when a friend
looked at it. Do not put personal data on a public chain, because you cannot delete it. And ask the first question of
this track again: does this need a blockchain? Telling a client that a normal database is enough is one of the most
valuable things you can do.

### A plan for the next three months

1. Finish the crowdfunding project and deploy it to a testnet.
2. Write a security review of your own flawed contract.
3. Make one small, useful contribution to an open-source tool, such as a documentation fix or a test.
4. Explain one bug publicly, in simple words, without attacking anyone's live contract.
5. Apply for normal software roles too, and show the same projects.

## Another worked example

A client writes: "Build a certificate registry for our training centre. We pay by bank." Instead of a list of red
flags, this model walks through the four questions **in order** and stops at the first answer that is not a clear yes.

```python
QUESTIONS = [
    ("honest", "refuse"),
    ("real", "stop and verify"),
    ("lawful", "ask a lawyer"),
    ("safe", "say so in writing"),
]


def decide(answers):
    for key, action in QUESTIONS:
        answer = answers.get(key, "unsure")
        if answer != "yes":
            return f"{action} (question '{key}' is {answer})"
    return "go ahead"


offer = {"honest": "yes", "real": "unsure", "lawful": "yes", "safe": "no"}
print(decide(offer))

offer["real"] = "yes"                      # company and contact verified
print(decide(offer))

offer["safe"] = "yes"                      # tests, review and no personal data on chain
print(decide(offer))

print(decide({"honest": "no", "real": "yes", "lawful": "yes", "safe": "yes"}))
print(decide({"honest": "yes", "real": "yes"}))
```

What is new here:

* The order matters. A dishonest offer is refused even when everything else looks fine.
* A missing answer counts as `unsure`, not as yes. Silence about the law is not a permission.
* The result names the question that blocked the offer, so you know what to do next.
* The same offer changes from blocked to accepted only when you have done real work, such as verifying the company.
* The output is `stop and verify (question 'real' is unsure)`, `say so in writing (question 'safe' is no)`,
  `go ahead`, `refuse (question 'honest' is no)` and `ask a lawyer (question 'lawful' is unsure)`, one per line.

## Common mistakes

* **Asking social media for legal advice.** Read the regulator's document, note its date, then ask a professional.
* **Keeping real funds and development on one machine.**
* **Accepting a share of a token in place of a salary** without written terms and legal advice.
* **Working anonymously for anonymous people** and thinking that this protects you. You may still be responsible.
* **Claiming skills you do not have.** In security work, a false "looks fine" can hurt many people.

## Try it yourself

Use `screen` and `decide` from above. Predict each result before you run it.

1. Call `screen("Audit helper", ["no written contract"])`. *Expected:* `Audit helper: CHECK FIRST`, then one line
   that asks for scope, price and ownership in writing.
2. Call `decide({})`. *Expected:* `refuse (question 'honest' is unsure)`, because nothing has been checked yet.
3. A client asks you to build a token exchange for users in Bangladesh and offers payment in crypto. Write three
   sentences of reply. *Expected:* a reply that does not start the work, refers to the current Bangladesh Bank
   circular and asks for legal advice before any further step.

Keep your refusals short and polite. You do not have to win an argument to say no.

## Mini assignment

Visit the Bangladesh Bank website, or your own regulator's website, and find the newest document on virtual assets.
Write down the title, number, date and one sentence in your own words. Check whether this lesson is still correct.
Then write a half-page "work policy" for yourself: three kinds of work you accept, three you refuse, and the facts you
always check.

## Summary

* Choose a role, and prove it with small, tested and honestly described work.
* Never share a seed phrase, never pay to get a job, and never run unknown code near your keys.
* In Bangladesh, the central bank's circulars of September 2022 and October 2026 do not permit obtaining virtual
  assets or helping to exchange, transfer or trade them. Check the current text.
* Practise on local chains and testnets, and get legal advice before any real-money work.
* Tell users the truth about owner powers, risks and tests. Refusing bad work is a professional skill.
