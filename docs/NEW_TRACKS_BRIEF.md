# AI Agent Developer and Blockchain Developer tracks - writer brief

Read first and follow exactly:
1. `docs/CONTENT_AUTHORING_BRIEF.md` (rules) and `docs/CURRICULUM_ARCHITECTURE.md` (file formats = the contract).
2. Quality bar: `curriculum/ai-engineering/lessons/ai-agents/ai-agents.md`,
   `curriculum/ai-engineering/challenges/ai-tool-calling-ch-dispatch-json.yaml`, and for projects
   `curriculum/ai-engineering/projects/ai-tool-agent.yaml`.
3. Your `track.yaml`. Module ids are FIXED; never edit it.

## Per module
* ONE lesson `curriculum/<track>/lessons/<module-id>/<module-id>.md` (lesson id == module id, order 1), 800-1500 words
  of body, all eight required sections in order, an ASCII diagram in a ```text block, at least one runnable
  ```python (or ```javascript) example using only the standard library, a 4-5 question quiz mixing `choice` and
  `output`, an `exercise`, and `challenges: [...]`. Prerequisite = previous module in track order (first: `[]`).
* TWO challenges `curriculum/<track>/challenges/<module-id>-ch-<slug>.yaml`. At least one is runnable Python or
  JavaScript (stdin to stdout, 4+ tests, 1+ hidden edge case). Vary the types across your modules: write-code,
  find-bug, debugging-mission, complete-code, code-reading, predict-output, multiple-choice.
* Vary where the correct quiz option sits, and do not make it the longest option every time.
* Avoid YAML traps: quote any plain string containing `: ` or ` #`, or starting with a quote, backtick, `[`, `{`, `*`, `&`, `@`, `%`.
* Write clearly and plainly, for a learner reading English as a second language. No hype, no filler.

## Facts
Look up anything that changes over time in the official docs before writing it, and say which version you describe.
Do not write version numbers, API fields, prices or protocol details from memory. Leave out what you cannot confirm.

AI agents: labs use a scripted fake model so they are deterministic and offline. Stay provider-neutral in prose; when
showing a real API call, mark it `norun`, use the Anthropic Python SDK checked against the official docs, model id
`claude-opus-5-6`, and mention that other providers and Ollama follow the same shape. Never quote prices. Do not
repeat the existing ai-tool-calling, ai-agents and ai-rag lessons of the AI Engineer track: link the idea and go deeper.

Blockchain: Solidity cannot run in the sandbox. Show real Solidity in ```solidity blocks (never runnable), and
model the same behaviour in runnable Python or JavaScript. `hashlib.sha3_256` is NOT Ethereum's Keccak-256: use
sha256 in labs and say so. Toy cryptography must be labelled as toy. Attack lessons are defensive: show the bug in
the learner's own sandboxed model, always next to the fix; never target a real contract. No investment advice, no
price talk, no real private keys or seed phrases, testnet or local chain only.

## Verify
    python scripts/validate_curriculum.py --run --only <module-id>
Files you own must give 0 errors and no failing-example warnings. The report also prints structure problems for the
whole curriculum: ignore those about files other writers have not written yet. Write UTF-8 without BOM. Touch only
your own files. Do not commit.
