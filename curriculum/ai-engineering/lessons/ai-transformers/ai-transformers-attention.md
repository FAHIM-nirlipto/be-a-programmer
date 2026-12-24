---
id: ai-transformers-attention
title: "Inside a Transformer: Self-Attention Step by Step"
module: ai-transformers
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [ai-neural-networks]
objectives:
  - Trace a sentence through a transformer - token ids, embeddings, positional information, stacked blocks, output.
  - Compute scaled dot-product attention from queries, keys and values, and explain the sqrt(d_k) scaling.
  - Apply a causal mask correctly and explain why decoder models need it.
  - Explain multi-head attention and the difference between encoder-only, decoder-only and encoder-decoder models.
challenges: [ai-transformers-ch-causal-attention, ai-transformers-ch-attention-bug]
projects: []
quiz:
  - type: choice
    question: Why are attention scores divided by sqrt(d_k) before the softmax?
    options:
      - "To make the computation faster on GPUs"
      - "Dot products of long vectors grow large, which pushes softmax towards one-hot weights with tiny gradients; scaling keeps them in a healthy range"
      - "To turn the scores into probabilities"
      - "Because the keys are normalised to length sqrt(d_k)"
    answer: 1
    explanation: The variance of a dot product grows with the dimension. Without scaling, softmax saturates and training slows or stalls.
  - type: output
    question: What does this print?
    code: |
      import math
      q = [1, 2, 2, 0]
      k = [2, 1, 0, 4]
      print(sum(a * b for a, b in zip(q, k)) / math.sqrt(len(q)))
    answer: "2.0"
    explanation: "The dot product is 1*2 + 2*1 + 2*0 + 0*4 = 4. d_k is 4, so the scaled score is 4 / 2 = 2.0."
  - type: choice
    question: What does the causal mask do in a decoder such as GPT or Llama?
    options:
      - "Hides padding tokens from the loss"
      - "Stops each position from attending to positions AFTER it, so the model cannot peek at the token it must predict"
      - "Removes rare words from the vocabulary"
      - "Randomly drops attention heads during training"
    answer: 1
    explanation: Scores for future positions are set to minus infinity before softmax, so their weights become exactly 0.
  - type: output
    question: "This prints a causal mask ('x' = may attend). What does it print?"
    code: |
      n = 3
      for i in range(n):
          print("".join("x" if j <= i else "." for j in range(n)))
    answer: |
      x..
      xx.
      xxx
    explanation: Row i is the query position. It may look at itself and every earlier position, never later ones - a lower-triangular pattern.
  - type: choice
    question: "A model has d_model = 768 and 12 attention heads. How many dimensions does each head's query vector usually have?"
    options: ["768", "12", "64", "9216"]
    answer: 2
    explanation: The model dimension is split across heads - 768 / 12 = 64 - and the head outputs are concatenated back to 768.
  - type: choice
    question: "You need to classify support tickets into 8 categories, fast and cheaply. Which family is the natural fit?"
    options:
      - "An encoder-only model such as BERT with a classification head"
      - "A decoder-only chat model generating long answers"
      - "An encoder-decoder translation model"
      - "A text-to-image model"
    answer: 0
    explanation: Encoders read the whole input in both directions and produce one representation to classify. Decoders shine at generating text.
  - type: output
    question: What does this print?
    code: |
      import math
      scores = [0.0, 0.0, float("-inf")]
      exps = [math.exp(s) for s in scores]
      print([e / sum(exps) for e in exps])
    answer: "[0.5, 0.5, 0.0]"
    explanation: "exp(-inf) is 0.0, so the masked position gets no weight and the two equal scores share the rest."
  - type: choice
    question: A prompt grows from 1,000 to 4,000 tokens. Roughly how does the number of attention scores per head and layer change?
    options:
      - "It stays the same"
      - "It becomes 4 times larger"
      - "It becomes 16 times larger"
      - "It becomes half"
    answer: 2
    explanation: "Every token is compared with every token, so the count grows with the square of the length: 4 squared is 16. A causal mask removes about half of the pairs but not the quadratic growth."
exercise:
  prompt: >
    Complete `attention_weights(q, keys)` so it returns the attention weights of ONE query against a list of keys:
    dot product with each key, divide by sqrt(d_k) where d_k is the length of the query, then softmax. The program
    prints the weights rounded to 3 decimals.
  language: python
  starter: |
    import math

    def attention_weights(q, keys):
        # TODO: scaled dot products, then softmax
        return [1 / len(keys)] * len(keys)

    q = [1, 0, 1, 0]
    keys = [[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 1, 1]]
    print([round(w, 3) for w in attention_weights(q, keys)])
  expectedOutput: "[0.422, 0.155, 0.422]"
  hint: "scores = [sum(a*b for a, b in zip(q, k)) / math.sqrt(len(q)) for k in keys]; then exponentiate each and divide by the total."
  solution: |
    import math

    def attention_weights(q, keys):
        d_k = len(q)
        scores = [sum(a * b for a, b in zip(q, k)) / math.sqrt(d_k) for k in keys]
        top = max(scores)
        exps = [math.exp(s - top) for s in scores]
        total = sum(exps)
        return [e / total for e in exps]

    q = [1, 0, 1, 0]
    keys = [[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 1, 1]]
    print([round(w, 3) for w in attention_weights(q, keys)])
---

## Why it matters

Almost every model you will use as an AI engineer - GPT-style chat models, Llama, Qwen, BERT-style classifiers,
embedding models, Whisper for speech - is a **transformer**. The architecture was introduced in 2017 for
translation and has since replaced older recurrent networks almost everywhere. Its central trick, **attention**,
explains many things you will run into in practice: why context windows have limits, why long prompts are slow
and expensive, why a model can "look back" at a fact mentioned 2,000 tokens earlier, and why some models can
classify but not chat. You do not need to train one from scratch, but you should be able to compute attention on
paper.

## The simple explanation

A transformer turns a sequence of tokens into a sequence of vectors, refines those vectors through a stack of
identical **blocks**, and finally uses them to make a prediction.

1. **Token ids.** The tokenizer splits text into tokens and maps each to an integer id (the next lesson covers how).
2. **Token embeddings.** Each id selects a row in a learned table, giving a vector of size `d_model` (768 in
   BERT-base, 4096 in Llama-3-8B).
3. **Positional information.** Attention by itself ignores order - "dog bites man" and "man bites dog" would look
   the same. The original paper *added* fixed sine and cosine waves of different frequencies to each position's
   vector; BERT and GPT-2 learn a position table instead; most modern LLMs use **RoPE** (rotary position
   embeddings), which rotate the query and key vectors by an angle that depends on the position.
4. **Blocks.** Each block has two parts: **self-attention**, where every token gathers information from the
   other tokens, and a small **feed-forward network** applied to each token separately. Both parts are wrapped in
   a residual connection (`x + sublayer(x)`) and layer normalisation, which keep deep stacks trainable.
5. **Output head.** For a language model, the last vector at each position is projected to one logit per
   vocabulary token - the next-token scores you met in the LLM lesson.

**Self-attention** works like a soft lookup. From every token vector `x` the layer computes three new vectors with
learned weight matrices:

* a **query** `q = x Wq` - "what am I looking for?"
* a **key** `k = x Wk` - "what do I contain?"
* a **value** `v = x Wv` - "what do I hand over if you pick me?"

The match between token *i* and token *j* is the dot product `q_i . k_j`. Divide by `sqrt(d_k)` (the key
length), turn each row of scores into weights with softmax, and output a weighted average of the value vectors:

```text
 Attention(Q, K, V) = softmax( Q K^T / sqrt(d_k) ) V
```

The scaling matters: dot products of long vectors have large magnitudes, softmax of large numbers is almost
one-hot, and almost one-hot softmax has nearly zero gradient, so learning stalls.

A **causal mask** is used in models that generate text. When predicting token 5, the model must not see tokens 6
and beyond. Before the softmax, the scores for future positions are set to minus infinity, so `exp(-inf) = 0`
gives them exactly zero weight and the remaining weights still sum to 1.

**Multi-head attention** runs several attention operations in parallel, each with its own `Wq`, `Wk`, `Wv` and a
smaller dimension (`d_model / heads`). One head may track which noun a pronoun refers to, another the previous
word, another punctuation. Their outputs are concatenated and mixed by one more matrix.

## Real-world analogy

Picture a meeting where each person holds a question (query), wears a badge describing their expertise (key),
and has a folder of notes to share (value). Everybody compares their question with every badge and leaves with a
blend of the folders, weighted by how well each badge matched. Multi-head attention is holding several such rounds at once with different questions - one about
budget, one about deadlines. A causal mask is a rule that you may only listen to people who spoke before you.

## Visual explanation

```text
 tokens:      "the"      "cat"      "sat"
                |          |          |
 embedding  +  position (added or rotary)
                |          |          |
          +-----v----------v----------v-----+
          |  multi-head self-attention       |  each token mixes in information
          |  (+ residual, layer norm)        |  from the tokens it may see
          +-----+----------+----------+-----+
          |  feed-forward per token          |
          |  (+ residual, layer norm)        |
          +-----+----------+----------+-----+
                :   repeat N blocks (12, 32, 80 ...)
                v          v          v
 output head: next-token logits at every position

 causal attention weights for "cat" (row 2, from the code below): the=0.52  cat=0.48  sat=0 (future)
```

## Code example

Scaled dot-product attention with optional causal mask, on a three-token sentence with 2-dimensional vectors.
Real models do the same with matrices of thousands of numbers on a GPU.

```python
import math

def matmul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))]
            for i in range(len(a))]

def softmax(row):
    top = max(row)
    exps = [math.exp(v - top) for v in row]
    total = sum(exps)
    return [e / total for e in exps]

def attention(Q, K, V, causal=False):
    d_k = len(K[0])
    weights = []
    for i, q in enumerate(Q):
        scores = [sum(a * b for a, b in zip(q, k)) / math.sqrt(d_k) for k in K]
        if causal:
            scores = [s if j <= i else float("-inf") for j, s in enumerate(scores)]
        weights.append(softmax(scores))
    return weights, matmul(weights, V)

tokens = ["the", "cat", "sat"]
X = [[1.0, 0.0], [0.5, 1.5], [1.0, 1.0]]          # embedding + position, already added
Wq = [[1.0, 0.0], [0.0, 1.0]]
Wk = [[0.5, 1.0], [1.0, 0.0]]
Wv = [[1.0, 0.0], [0.0, 2.0]]
Q, K, V = matmul(X, Wq), matmul(X, Wk), matmul(X, Wv)

for causal in (False, True):
    weights, out = attention(Q, K, V, causal)
    print("causal" if causal else "full")
    for tok, w, o in zip(tokens, weights, out):
        print(f"  {tok:>3}: weights={[round(x, 2) for x in w]} output={[round(x, 2) for x in o]}")
```

## Step-by-step walkthrough

1. `X` holds one vector per token. In a real model it is the token embedding plus positional information.
2. `Q`, `K` and `V` are three different projections of the same `X`. This is what makes it **self**-attention:
   queries, keys and values all come from the same sequence. (In encoder-decoder *cross-attention*, queries come
   from the decoder and keys/values from the encoder.)
3. For each query row, the score against every key is a dot product divided by `sqrt(2)`.
4. With `causal=True`, scores for `j > i` become `-inf`. "the" can only attend to itself, so its weight row is
   `[1.0, 0.0, 0.0]`; "cat" splits its attention 0.52 / 0.48 between "the" and itself; "sat" can see all three
   tokens.
5. `softmax` turns each score row into weights that sum to 1. Subtracting the row maximum first prevents overflow;
   `math.exp(-inf)` is simply `0.0`.
6. `matmul(weights, V)` produces each output as a weighted average of value vectors. Compare the "full" and
   "causal" outputs: only the first two tokens change, because the last token could already see everything.
7. A real block would now concatenate several heads, apply an output projection, add the residual and normalise,
   then run the feed-forward network.

## Another worked example

The first example was self-attention. Here is **cross-attention with a padding mask**: one decoder query looks at the
encoder's vectors, and one of the encoder positions is only padding that must get no weight.

```python
import math

def softmax(row):
    top = max(row)
    exps = [math.exp(v - top) for v in row]
    total = sum(exps)
    return [e / total for e in exps]

def cross_attention(q, keys, values, keep):
    d_k = len(q)
    scores = []
    for key, is_real in zip(keys, keep):
        score = sum(a * b for a, b in zip(q, key)) / math.sqrt(d_k)
        scores.append(score if is_real else float("-inf"))
    weights = softmax(scores)
    output = [sum(w * v[j] for w, v in zip(weights, values)) for j in range(len(values[0]))]
    return weights, output

source = ["ami", "bhat", "<pad>"]                 # encoder side
keys = [[1.0, 0.0], [0.0, 2.0], [3.0, 3.0]]
values = [[1.0, 0.0], [0.0, 1.0], [9.0, 9.0]]
query = [0.0, 2.0]                                # decoder side: "which word is the food?"

for keep in ([True, True, True], [True, True, False]):
    weights, output = cross_attention(query, keys, values, keep)
    print([round(w, 2) for w in weights], [round(o, 2) for o in output])
    print("most attended:", source[weights.index(max(weights))])
```

What is new here:

* The query comes from **one sequence** and the keys and values from **another**. Nothing forces the two to be the same
  length.
* The **padding mask** depends on the data (which positions are real), not on the position order like the causal mask.
  Both use `-inf` before the softmax.
* Without the mask, the padding wins because its key is large: `[0.01, 0.19, 0.8] [7.17, 7.35]` and
  `most attended: <pad>`.
* With the mask its weight is exactly zero: `[0.06, 0.94, 0.0] [0.06, 0.94]` and `most attended: bhat`.
* Decoders in real models often apply both masks at once, when batched sentences have different lengths.

## Encoder, decoder, or both?

* **Encoder-only** (BERT, RoBERTa, most embedding models): no causal mask, every token sees the whole input.
  Great for classification, named-entity recognition and embeddings. Not used to write long text.
* **Decoder-only** (GPT family, Llama, Qwen, Mistral, Gemma): causal mask, trained to predict the next token.
  Today's chat models and code assistants are almost all of this kind.
* **Encoder-decoder** (T5, BART, Whisper, many translation models): an encoder reads the input fully, a causal
  decoder writes the output and uses cross-attention to consult the encoder. Natural for "input text in,
  different text out" tasks such as translation and summarisation.

Attention compares every token with every other token, so its cost grows with the **square** of the sequence
length. That is the main reason context windows are finite and long prompts are slow.

## Common mistakes

* **Forgetting the scaling.** Without `/ sqrt(d_k)` the code still runs, but weights become nearly one-hot and
  training struggles. Bugs like this do not crash - they quietly make the model worse.
* **Masking after the softmax.** Zeroing future weights after softmax leaves rows that no longer sum to 1. Mask
  with `-inf` **before** softmax.
* **Masking with 0 instead of -inf.** A score of 0 is a perfectly normal score; `exp(0) = 1` still gives the
  future token weight.
* **Mixing up the axes.** Softmax goes across the keys (each row, for one query), not down the columns.

## Try it yourself

Three short drills.

1. **Scale a score.** `q = [2, 0, 2, 0]` and `k = [1, 1, 3, 1]`. What is the scaled dot-product score? *Expected:*
   `4.0`.
2. **Split the heads.** A model has `d_model = 4096` and 32 heads. How wide is each head? *Expected:* `128`.
3. **Masked weights.** Three tokens all have the same score. What are the causal weight rows? *Expected:*
   `[1, 0, 0]`, `[0.5, 0.5, 0]` and `[0.33, 0.33, 0.33]`.

Drill 3 works for any equal scores, so try to explain why the value of the score does not matter.

## Mini assignment

Extend the code example into **two-head attention**: split each 2-dimensional `Q`, `K` and `V` vector into two
1-dimensional halves, run `attention` on each half separately (so `d_k` becomes 1), and concatenate the two output
vectors per token. Print the weight rows of each head and note where the heads disagree. Then remove the
`/ math.sqrt(d_k)` and multiply `X` by 10: describe what happens to the weight rows and why that would hurt
training.

## Summary

* A transformer embeds tokens, adds positional information, refines the vectors through stacked blocks of
  self-attention plus feed-forward layers, and predicts from the final vectors.
* Attention is `softmax(Q K^T / sqrt(d_k)) V`: compare queries with keys, normalise, average the values.
* Decoders apply a causal mask with `-inf` before softmax so no position sees the future.
* Multi-head attention runs several smaller attentions in parallel; encoder-only, decoder-only and
  encoder-decoder models suit different tasks.
* Next you will see how text becomes tokens and how to use real pretrained transformers with Hugging Face.
