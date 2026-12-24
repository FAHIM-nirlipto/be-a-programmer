---
id: ai-transformers-hugging-face
title: "Tokenizers and Pretrained Transformers with Hugging Face"
module: ai-transformers
order: 2
difficulty: advanced
minutes: 50
language: python
prerequisites: [ai-transformers-attention]
objectives:
  - Explain why transformers use subword tokens and how BPE and WordPiece split words.
  - Relate the context window to attention cost and the KV cache.
  - Load and run pretrained models with the Hugging Face pipeline, AutoTokenizer and AutoModel classes.
  - Decide between prompting, retrieval and fine-tuning (including LoRA) for a real task.
challenges: [ai-transformers-ch-bpe-merges, ai-transformers-ch-causal-attention]
projects: []
quiz:
  - type: choice
    question: Why do modern transformers use subword tokens instead of whole words?
    options:
      - "Subwords make the model run without a GPU"
      - "A fixed, moderate vocabulary can still spell any word - rare and new words are built from known pieces instead of becoming 'unknown'"
      - "Whole words cannot be turned into numbers"
      - "Subwords remove the need for embeddings"
    answer: 1
    explanation: A word-level vocabulary is either huge or full of unknown words. Subwords keep common words whole and split rare ones into reusable parts.
  - type: output
    question: "BPE training starts by counting adjacent pairs. What does this print?"
    code: |
      from collections import Counter
      word = list("banana")
      pairs = Counter(zip(word, word[1:]))
      print(pairs.most_common(1))
    answer: "[(('a', 'n'), 2)]"
    explanation: "The pairs are (b,a), (a,n), (n,a), (a,n), (n,a). (a,n) and (n,a) both occur twice; most_common keeps first-seen order for ties, so (a,n) wins."
  - type: choice
    question: You load the model "google-bert/bert-base-uncased". Which tokenizer must you use?
    options:
      - "Any English tokenizer"
      - "The GPT-2 tokenizer because it is the most popular"
      - "The tokenizer saved with that same checkpoint, e.g. AutoTokenizer.from_pretrained(\"google-bert/bert-base-uncased\")"
      - "A whitespace split"
    answer: 2
    explanation: Token ids are positions in one specific vocabulary. A different tokenizer produces ids that mean different tokens to the model.
  - type: output
    question: "Attention compares every token with every other token. What does this print (scores in millions)?"
    code: |
      for n in (1000, 2000, 4000):
          print(n, n * n // 1_000_000)
    answer: |
      1000 1
      2000 4
      4000 16
    explanation: Doubling the sequence length quadruples the number of attention scores per head per layer - the quadratic cost behind context limits.
  - type: choice
    question: "A company's leave policy changes every month and the assistant must quote the current version. What is the best first approach?"
    options:
      - "Fine-tune a model on the policy every month"
      - "Retrieve the current policy text and put it in the prompt (RAG), with clear instructions"
      - "Train a new transformer from scratch"
      - "Raise the temperature"
    answer: 1
    explanation: Fine-tuning teaches style and format well but is a poor way to inject frequently changing facts. Retrieval keeps answers current and citable.
  - type: choice
    question: "What does transformers.pipeline(\"sentiment-analysis\", model=...) bundle for you?"
    options:
      - "Only the model weights"
      - "Tokenization, the model's forward pass and post-processing of the outputs into readable labels and scores"
      - "A web server"
      - "Fine-tuning on your data"
    answer: 1
    explanation: A pipeline is a convenience wrapper - pre-process, run, post-process. Use the Auto classes when you need control over each step.
  - type: output
    question: What does this print?
    code: |
      tokens = ["un", "##believ", "##able"]
      print("".join(t.replace("##", "") for t in tokens), len(tokens))
    answer: "unbelievable 3"
    explanation: "Removing the ## continuation marks and joining restores the word. It counts as one word but three tokens."
  - type: choice
    question: You send a long contract to an encoder with a 512-token limit using truncation=True, and the answer ignores the last pages. Why?
    options:
      - "The model reads only the pages it finds important"
      - "Everything after the limit was cut off before the model saw it"
      - "The tokenizer removed the numbers"
      - "The temperature was too low"
    answer: 1
    explanation: "Truncation drops the tokens beyond the limit. Split long documents into chunks, or use a model with a larger context window."
exercise:
  prompt: >
    BERT uses WordPiece tokenization: repeatedly take the LONGEST piece from the current position that is in the
    vocabulary, where pieces that do not start the word are written with a `##` prefix. If no piece matches at some
    position, the whole word becomes `[UNK]`. Complete `wordpiece(word, vocab)` and print each word's tokens.
  language: python
  starter: |
    def wordpiece(word, vocab):
        # TODO: greedy longest-match from the left; "##" for pieces after the first
        return [word]

    vocab = {"un", "##believ", "##able", "play", "##ing", "##s", "token", "##ize", "##r", "believ", "##e"}
    for w in ["unbelievable", "playing", "tokenizers", "xyz"]:
        print(" ".join(wordpiece(w, vocab)))
  expectedOutput: |
    un ##believ ##able
    play ##ing
    token ##ize ##r ##s
    [UNK]
  hint: "Use two indexes: start, and end shrinking from len(word) down to start + 1. The candidate is word[start:end], with '##' in front when start > 0."
  solution: |
    def wordpiece(word, vocab):
        tokens = []
        start = 0
        while start < len(word):
            end = len(word)
            piece = None
            while end > start:
                candidate = word[start:end]
                if start > 0:
                    candidate = "##" + candidate
                if candidate in vocab:
                    piece = candidate
                    break
                end -= 1
            if piece is None:
                return ["[UNK]"]
            tokens.append(piece)
            start = end
        return tokens

    vocab = {"un", "##believ", "##able", "play", "##ing", "##s", "token", "##ize", "##r", "believ", "##e"}
    for w in ["unbelievable", "playing", "tokenizers", "xyz"]:
        print(" ".join(wordpiece(w, vocab)))
---

## Why it matters

Knowing how attention works is half the story. In real projects you load somebody else's pretrained transformer,
feed it text, and read its outputs - and most bugs happen at the edges: the wrong tokenizer, text longer than the
context window, special tokens forgotten, a model chosen for the wrong task, or weeks spent fine-tuning when a
better prompt would have worked. This lesson covers those edges: how text becomes tokens, what limits the
context window, how to use the Hugging Face `transformers` library, and when (rarely) to fine-tune.

## The simple explanation

**Tokenization** converts text into the integer ids a model reads. Three designs exist:

* **Word-level** - one id per word. Simple, but the vocabulary explodes and every unseen word becomes `[UNK]`.
* **Character-level** - tiny vocabulary, but sequences become very long, which is expensive for attention.
* **Subword** - the compromise every modern model uses. Frequent words stay whole (`the`), rare ones are built
  from parts (`token` + `izer` + `s`).

The main subword algorithms:

* **BPE (byte-pair encoding)** - GPT-2, GPT-4-class models, Llama 3, Qwen. Training starts from single characters
  (modern versions use raw *bytes*, so any text, emoji or language can be encoded) and repeatedly **merges the
  most frequent adjacent pair** into a new token until the vocabulary reaches its target size (roughly 32k to
  200k). Encoding new text replays the learned merges in the same order.
* **WordPiece** - BERT. Similar idea, chooses merges by a likelihood score, and marks word-continuation pieces
  with `##`.
* **Unigram / SentencePiece** - T5, Gemma and others. Treats spaces as an ordinary symbol `▁`, so it works for
  languages without spaces between words.

Tokenizers also add **special tokens**: `[CLS]` and `[SEP]` in BERT, a beginning-of-text token in Llama, and
**chat template** markers that separate system, user and assistant turns. Each checkpoint has its own.

The **context window** is the longest sequence the model can process. Two costs limit it: attention scores grow
with the square of the length, and during generation the model keeps a **KV cache** - the keys and values of
every earlier token in every layer - so it does not recompute them for each new token. That cache grows linearly
with the context and often uses more GPU memory than people expect.

**Hugging Face `transformers`** (the code below works with the 4.4x releases and the newer v5 line, which keeps
the same Auto classes but is PyTorch-only) gives one interface to hundreds of thousands of checkpoints on the Hub:

* `pipeline(task, model=...)` - tokenize, run and post-process in one call.
* `AutoTokenizer.from_pretrained(name)` - the matching tokenizer for a checkpoint.
* `AutoModel...` classes - `AutoModel` returns hidden states, `AutoModelForSequenceClassification` adds a
  classification head, `AutoModelForCausalLM` adds a next-token head and `generate()`.

**Adapting a model** to your task, from cheapest to most expensive: write a better **prompt** (with examples);
add **retrieval** so the model reads your documents; **fine-tune** the weights on labelled examples. Full
fine-tuning updates every weight; **LoRA** (via the `peft` library) freezes the model and trains small low-rank
adapter matrices, cutting memory needs dramatically. Fine-tuning is best for a consistent format, tone or a
narrow classification task - not for keeping facts up to date.

## Real-world analogy

Tokenization is like a typesetter with a box of stamps. A stamp for every word would need a warehouse; a stamp per
letter would make printing painfully slow. So the typesetter keeps stamps for common words and common chunks
(`ing`, `tion`, `pre`) and spells anything unusual from smaller stamps. BPE is how that stamp box was chosen:
whichever two stamps were used side by side most often got welded into one new stamp. Using a model with another
model's tokenizer is like handing a printer stamps from a different box - the shapes do not match the slots.

## Code example

BPE encoding with a list of already-learned merges (runnable, plain Python). The merges are applied in the order
they were learned, exactly like a real BPE tokenizer.

```python
def bpe_encode(word, merges):
    tokens = list(word)
    for a, b in merges:                     # earliest-learned merges first
        i = 0
        while i < len(tokens) - 1:
            if tokens[i] == a and tokens[i + 1] == b:
                tokens[i:i + 2] = [a + b]   # weld the pair into one token
            else:
                i += 1
    return tokens

merges = [("e", "r"), ("l", "o"), ("lo", "w"), ("n", "e"), ("ne", "w"),
          ("low", "er"), ("e", "s"), ("es", "t")]
vocab = sorted({ch for word in ["lower", "lowest", "newer", "slow", "flowers"] for ch in word}
               | {a + b for a, b in merges})
ids = {tok: i for i, tok in enumerate(vocab)}

for word in ["lower", "lowest", "newer", "slow", "flowers"]:
    tokens = bpe_encode(word, merges)
    print(f"{word:8} -> {tokens} ids={[ids[t] for t in tokens]}")
```

Using real pretrained models (downloads weights, so `norun` here; install with
`pip install transformers torch`):

```python norun
from transformers import pipeline, AutoTokenizer, AutoModel, AutoModelForCausalLM

# 1) one-line pipeline - always pin the model name instead of relying on the default
classifier = pipeline("sentiment-analysis",
                      model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
print(classifier("The delivery was late, but the food was excellent."))
# [{'label': 'POSITIVE', 'score': 0.99...}]

# 2) tokenizer + bare model: inspect tokens and hidden states
name = "google-bert/bert-base-uncased"
tok = AutoTokenizer.from_pretrained(name)
enc = tok("Tokenizers split unbelievable words.", return_tensors="pt")
print(tok.convert_ids_to_tokens(enc["input_ids"][0]))   # ['[CLS]', 'token', '##izer', '##s', ...]
model = AutoModel.from_pretrained(name)
out = model(**enc)
print(out.last_hidden_state.shape)                       # torch.Size([1, n_tokens, 768])

# 3) a small chat model: the chat template inserts the special tokens for you
chat_name = "Qwen/Qwen2.5-0.5B-Instruct"
chat_tok = AutoTokenizer.from_pretrained(chat_name)
lm = AutoModelForCausalLM.from_pretrained(chat_name)
messages = [{"role": "user", "content": "Explain self-attention in one sentence."}]
inputs = chat_tok.apply_chat_template(messages, add_generation_prompt=True,
                                      return_tensors="pt", return_dict=True)
generated = lm.generate(**inputs, max_new_tokens=60)
new_tokens = generated[0][inputs["input_ids"].shape[1]:]
print(chat_tok.decode(new_tokens, skip_special_tokens=True))
```

## Step-by-step walkthrough

1. `bpe_encode` starts from single characters: `lower` is `l o w e r`.
2. Merge 1 `(e, r)` gives `l o w er`; merge 2 `(l, o)` gives `lo w er`; merge 3 `(lo, w)` gives `low er`; merge 6
   `(low, er)` welds the whole word into the single token `lower`.
3. `lowest` becomes `low` + `est`, `newer` becomes `new` + `er`, `slow` becomes `s` + `low`, and the unseen word
   `flowers` still encodes cleanly as `f` + `lower` + `s` - no unknown token needed.
4. `ids` maps each token to a number. A real vocabulary works the same way, just with tens of thousands of entries;
   these ids index the embedding table from the previous lesson.
5. In the Hugging Face code, `pipeline` hides three steps. Pinning the model name keeps results reproducible
   because the default model for a task can change between library versions.
6. `AutoTokenizer` and `AutoModel` read the checkpoint's config and pick the right classes. The BERT tokenizer
   adds `[CLS]` and `[SEP]` automatically, and `last_hidden_state` has one 768-dimensional vector per token -
   pool these and you have a sentence embedding.
7. `apply_chat_template` formats the conversation with the model's own role markers; `generate` loops
   next-token prediction (using the KV cache internally); slicing off the prompt tokens leaves only the reply.

## Another worked example

The first example was about splitting words. A second daily problem is **fitting a long document into the context
window**. Instead of letting the text be cut off silently, split the token list into overlapping chunks.

```python
def chunk_tokens(tokens, max_len, overlap, specials=("[CLS]", "[SEP]")):
    room = max_len - len(specials)                 # special tokens use space too
    if not 0 <= overlap < room:
        raise ValueError("overlap must be smaller than the room left for text")
    start_token, end_token = specials
    chunks, start = [], 0
    while True:
        piece = tokens[start:start + room]
        chunks.append([start_token] + piece + [end_token])
        if start + room >= len(tokens):
            return chunks
        start += room - overlap                    # step back a little each time

tokens = "our refund policy allows returns within seven days of delivery only".split()
print("tokens:", len(tokens))
print("truncated:", " ".join(tokens[:6]))

for i, chunk in enumerate(chunk_tokens(tokens, max_len=8, overlap=2), start=1):
    print(i, len(chunk), " ".join(chunk))

try:
    chunk_tokens(tokens, max_len=8, overlap=6)
except ValueError as e:
    print("error:", e)
```

What is new here:

* Plain truncation prints `truncated: our refund policy allows returns within`: the time limit, the important part, is
  gone and nothing warns you.
* The limit counts the **special tokens**, so only 6 of the 8 places hold text.
* The **overlap** repeats 2 tokens, so a fact that crosses a boundary is not cut in half:
  `1 8 [CLS] our refund policy allows returns within [SEP]`, `2 8 [CLS] returns within seven days of delivery [SEP]`
  and `3 5 [CLS] of delivery only [SEP]`.
* An overlap as large as the room would never move forward, so the function refuses it with
  `error: overlap must be smaller than the room left for text`.
* Real code counts tokens with the model's own tokenizer; words are used here only to keep the output readable.

## Common mistakes

* **Mismatched tokenizer and model.** Always load both from the same checkpoint name.
* **Assuming 1 word = 1 token.** Code, numbers, rare names and non-English text (including Bangla) often need
  several tokens per word. Count with the real tokenizer before budgeting a context window.
* **Silently truncated input.** Encoders such as BERT accept 512 tokens. Pass `truncation=True` deliberately and
  chunk long documents, or the end of your text is simply ignored.
* **Hand-building chat prompts.** Concatenating `"User: ...\nAssistant:"` skips the special tokens the model was
  trained with and degrades answers. Use `apply_chat_template`.
* **Fine-tuning to add knowledge.** It is slow, needs good data, and facts go stale. Try prompting and retrieval
  first; fine-tune for format, style or narrow classification, ideally with LoRA.
* **Trusting `trust_remote_code=True` blindly.** It runs Python from the model repository on your machine. Read
  the code or use models that do not need it.

## Try it yourself

Three short drills.

1. **Apply merges.** With the `bpe_encode` function and merge list above, what tokens does `"slower"` give?
   *Expected:* `['s', 'lower']`.
2. **Greedy matching.** With the exercise's WordPiece vocabulary, what does `"played"` produce, given that no `##ed`
   piece exists? *Expected:* `[UNK]`.
3. **Plan the chunks.** A document has 1,000 tokens. Each chunk holds 200 tokens of text and overlaps the previous
   one by 50. How many chunks are needed? *Expected:* `7`.

For drill 1, write the token list after every merge that changes it.

## Mini assignment

Collect ten short sentences, five in English and five in another language you know (Bangla works well). If you can
install `transformers`, count tokens for each with two tokenizers, for example GPT-2's and Qwen2.5's, and compute
the average tokens per word for each language. Without the library, use the `bpe_encode` function with your own
merge list and compare how many tokens common and rare words need. Write three sentences on what your numbers mean
for cost and context-window planning.

## Summary

* Transformers read subword tokens; BPE merges frequent pairs, WordPiece marks continuations with `##`, and
  every checkpoint has its own tokenizer and special tokens.
* Context length is limited by quadratic attention cost and the growing KV cache.
* Hugging Face `pipeline` is the quick path; `AutoTokenizer` plus `AutoModel...` classes give full control.
* Prefer prompting and retrieval for knowledge; fine-tune (often with LoRA) for format, style and narrow tasks.
* Next you will use transformer outputs as **embeddings** - vectors that capture meaning.
