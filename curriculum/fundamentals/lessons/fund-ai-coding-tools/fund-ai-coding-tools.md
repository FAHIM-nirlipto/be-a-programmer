---
id: fund-ai-coding-tools
title: Working with AI Coding Tools
module: fund-ai-coding-tools
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [fund-debugging-mindset]
objectives:
  - Explain in plain words how an AI coding tool produces an answer and why a confident answer can still be wrong.
  - Write a request with a goal, context, rules, examples and limits instead of "it does not work".
  - Check a suggestion by reading it, running it on your own cases and looking up names you do not know.
  - Decide what must never be pasted into a tool, and use the tool so that your own skill keeps growing.
challenges: [fund-ai-coding-tools-ch-split-the-bill, fund-ai-coding-tools-ch-what-to-paste]
quiz:
  - type: choice
    question: Why can an AI coding tool give a wrong answer in a very confident tone?
    options:
      - "It is programmed to hide its mistakes"
      - "It produces text that is likely to fit your request; how sure the text sounds is not a check that it is true"
      - "It only makes mistakes when the internet connection is slow"
      - "It always runs the code first, but shows you the wrong result"
    answer: 1
    explanation: The model builds a likely continuation of your request. A fluent, certain sentence is just as easy to produce for a false statement as for a true one, so the proof has to come from you.
  - type: output
    question: A tool suggested this check for an 11-digit mobile number. What does it print?
    code: |
      def is_mobile(text):
          return len(text) == 11 and text.startswith("01")

      print(is_mobile("01abcdefghi"))
    answer: "True"
    explanation: The text has 11 characters and starts with 01, and nothing in the code asks whether the characters are digits. One strange input shows a missing rule faster than reading the code five times.
  - type: choice
    question: Which request is most likely to give you a useful first answer?
    options:
      - "My code is broken, please fix it"
      - "Write the best possible Python function for delivery fees"
      - "Python 3. delivery_fee(kg): up to 1 kg costs 60, every extra started kg adds 20. Examples: 1 -> 60, 1.2 -> 80, 3 -> 100. No libraries."
      - "You are a genius programmer who never makes mistakes. Delivery fee function, please"
    answer: 2
    explanation: It names the language, the input, the rule, a boundary example and a limit. Praise and "best possible" add no information the tool could use.
  - type: choice
    question: The tool suggests installing a package you have never heard of. What do you do first?
    options:
      - "Install it, because the tool would not mention a package that does not exist"
      - "Look it up in the official package index and its documentation, and check with your team whether it may be used"
      - "Ask the tool whether it is sure, and install it if the answer is yes"
      - "Install it on the production server, where problems are noticed quickly"
    answer: 1
    explanation: Tools can invent names, and attackers can publish harmful packages under names that people are likely to try. Asking the same tool "are you sure?" is not an independent source.
  - type: output
    question: A tool wrote this to get the marks from high to low. What does it print?
    code: |
      marks = [55, 91, 78]
      ranked = marks.sort(reverse=True)
      print(ranked)
      print(marks)
    answer: |
      None
      [91, 78, 55]
    explanation: list.sort changes the list itself and returns None. The name is real and the line looks right, but the variable ranked holds nothing useful. sorted(marks, reverse=True) would return a new list.
  - type: choice
    question: You are learning loops and get an exercise from this academy. Which use of the tool helps you most in the long run?
    options:
      - "Let it write the solution, submit it and go on, so that you finish more lessons"
      - "Try it yourself first, then ask for a hint or for an explanation of your own error, and rewrite the solution without looking"
      - "Never open such a tool until you are a senior developer"
      - "Ask for five solutions and submit the longest one"
    answer: 1
    explanation: Skill comes from the effort of finding the step yourself. A hint keeps that effort with you; a finished solution removes it. Avoiding the tools completely is not needed either.
  - type: choice
    question: Who is responsible when code suggested by a tool is merged and charges customers twice?
    options:
      - "The company that makes the tool"
      - "Nobody, because no person wrote the line"
      - "The people who put it in the product - the author who submitted it and the team that reviewed it"
      - "The customers, because they accepted the terms"
    answer: 2
    explanation: Your name is on the commit. "The tool wrote it" does not explain a bug to a customer, so submit only code that you can explain and have tested.
exercise:
  prompt: >
    A colleague asked a tool to "count the names in a comma-separated line" and got the program below. For the
    guest list `Rina, Arif,, Tom , ` it answers 5, but only three people were invited: empty places between commas
    are not guests. Correct the program so that it counts only parts that contain a name. The expected output is `3`.
  language: python
  input: "Rina, Arif,, Tom , \n"
  starter: |
    line = input()
    parts = line.split(",")
    print(len(parts))
  expectedOutput: "3"
  hint: "part.strip() removes the spaces at both ends of a text. What is left of a part that holds only spaces? Count in a loop."
  solution: |
    line = input()
    parts = line.split(",")
    guests = 0
    for part in parts:
        if part.strip() != "":
            guests += 1
    print(guests)
---

## Why it matters

Many developers now have an AI tool open next to their editor. It can explain an error message, write a first draft
of a function or suggest test cases in seconds. The same tool can also give you a function that is wrong for one
customer in a hundred, a library that does not exist, or an answer to a question you did not ask - in the same
friendly tone. The tool does not know which of these it has just done. **You** must notice it. This lesson gives you
three habits that stay useful whatever product you use: ask well, check everything, and keep learning yourself.

## The simple explanation

An AI coding tool is built on a **language model**: a program that has been trained on a very large amount of text
and code and that produces a likely continuation of what you give it. You meet it in three common forms:

| Form | What it does | Your main risk |
|---|---|---|
| **Completion** in the editor | suggests the next lines while you type | accepting a line without reading it |
| **Chat** | answers questions, explains, drafts code | giving too little context, believing too much |
| **Agent** | reads files, edits them and runs commands to finish a task | large changes that nobody has reviewed |

Three facts explain most surprises:

* **Likely is not the same as true.** When a model states something false but believable, people call it a
  **hallucination**: an invented function, option or package name, for example.
* **It knows only what it can see.** Your business rule, your Python version and yesterday's change in another file
  are unknown to it unless you, or the tool around the model, supply them. It fills a gap with a guess.
* **The same request can bring different answers.** Yesterday's good answer proves nothing about today's.

So treat every suggestion as a **draft from a fast stranger**. The work has three steps:

1. **Ask well.** Goal, context, rules, examples, limits.
2. **Check.** Read it, run it on your own cases, look up unknown names.
3. **Own it.** Explain it in your own words before it goes into your project.

**What must stay out of the request:** passwords, keys and tokens, personal data of customers, and code or documents
your employer has not allowed for that tool. What happens to your text depends on the product and the contract, so
ask for your company's rule before you paste. A small invented example is nearly always enough.

## Real-world analogy

Imagine a new assistant in a pharmacy who has read thousands of medical books, works at lightning speed and never
says "I am not sure". Ask "something for a headache" and you get a box at once. But the assistant did not ask about
your age or your other medicine, and sometimes reads out the name of a tablet that was never produced. A good
pharmacist uses this assistant gladly - to fetch, to sort, to draft the label - and still reads every box before it
crosses the counter. The signature on the prescription is the pharmacist's.

## Visual explanation

```text
  YOU                                TOOL                        YOU AGAIN
  ------------------------           -----------------           ---------------------------
  1. think: what do I want?
  2. write the rule + examples  -->  3. draft of an answer  -->  4. READ   do I understand it?
                                                                 5. RUN    my own cases
        ^                                                        6. LOOK UP names I do not know
        |                                                               |
        |            something is wrong or unclear                      |
        +---------------------------------------------------------------+
                     add the missing rule or example                    |
                                                                        | all fine
                                                                        v
                                                        7. explain it, test it, commit it
```

And this is how one request grows from weak to strong:

```text
 weak      write a function that checks a phone number

 strong    GOAL      Python 3 function is_mobile(text) that returns True or False
           CONTEXT   customers type their number into our order form
           RULES     exactly 11 digits, starts with 01; spaces and hyphens are allowed and ignored
           EXAMPLES  "017-1234-5678" -> True    "0171234567" -> False    "" -> False
           LIMITS    standard library only; do not use a regular expression, I have not learned them
           ASK BACK  if a rule is unclear, ask me before you write code
```

## Code example

A shop sent the weak request and received `is_mobile_draft`. It looks fine. Before using it, we write down what the
**shop's rule** says for a few inputs and let the program compare.

```python
def is_mobile_draft(text):                      # answer to the weak request
    return len(text) == 11 and text.startswith("01")

def is_mobile(text):                            # answer after we wrote down the rules
    cleaned = text.replace(" ", "").replace("-", "")
    return len(cleaned) == 11 and cleaned.startswith("01") and cleaned.isdigit()

cases = [
    ("01712345678", True),       # normal
    ("017-1234-5678", True),     # typed with hyphens
    ("0171234567", False),       # one digit missing
    ("0171234567x", False),      # a letter at the end
    ("", False),                 # nothing typed
]

def check(func):
    wrong = 0
    for text, expected in cases:
        actual = func(text)
        if actual != expected:
            wrong += 1
            print(f"  WRONG {text!r}: expected {expected}, got {actual}")
    print(f"{func.__name__}: {wrong} wrong of {len(cases)}")

check(is_mobile_draft)
check(is_mobile)
```

## Step-by-step walkthrough

1. `is_mobile_draft` is not nonsense. It checks a length and a beginning, which is what most people think of first.
   The request never mentioned hyphens or letters, so the tool could not know that they matter.
2. `cases` holds pairs: an input and the answer that follows **from the rule**. Write these pairs before you look at
   the suggestion for long, and never let the suggested code decide what "expected" is.
3. The cases are chosen on purpose: one normal, one typed differently, one slightly too short, one with a wrong
   character, one empty. Five small cases find more than fifty normal numbers.
4. `check` calls the function it receives and prints only the differences. `{text!r}` shows the quotes, so an empty
   text is visible as `''`.
5. The draft prints two `WRONG` lines, for `'017-1234-5678'` and `'0171234567x'`, and then
   `is_mobile_draft: 2 wrong of 5`. The second function prints `is_mobile: 0 wrong of 5`.
6. Look at what caused the better answer: not a cleverer tool, but a **clearer rule**. The two failing cases go
   straight into the next request as examples.
7. "0 wrong" means the function agrees with these five cases. A number that starts with `+880` still returns
   `False`. Is that right? Neither the tool nor the code can say - ask the shop.

## Another worked example

The first example checked behaviour. This one checks **names**. A chat answer about a list of marks mentioned five
functions, and we ask Python itself which of them exist.

```python
import statistics

suggested = [
    (statistics, "median"),
    (statistics, "average"),
    (str, "title"),
    (str, "reverse"),
    (list, "reverse"),
]

for owner, name in suggested:
    if hasattr(owner, name):
        print(f"{owner.__name__}.{name}: exists")
    else:
        print(f"{owner.__name__}.{name}: NOT FOUND")

marks = [55, 91, 78]
print("mean:", round(statistics.mean(marks), 2))
print("list.reverse returns:", marks.reverse())
print("marks now:", marks)
```

What is new here:

* `hasattr(owner, name)` answers whether a module or type really has something with that name. Two of the five are
  inventions: `statistics.average` and `str.reverse` print `NOT FOUND`. The real name for the first is
  `statistics.mean`.
* Both invented names are **believable**. Other languages have an `average` or a `reverse` in that place, which is
  exactly why a likely-text machine produces them.
* A name that exists can still behave differently from what the answer claimed. The last lines print
  `list.reverse returns: None` and `marks now: [78, 91, 55]`: the list itself was turned round and nothing was
  returned.
* For more than "does it exist", read `help(statistics.mean)` or the official documentation of **your** version. That
  is an independent source; asking the same tool again is not.

## Common mistakes

* **Pasting only the error, or only "it does not work".** Give the smallest code that fails, the full message, the
  input, and what you expected. You learned to collect these in the debugging lesson, and often you find the bug
  while collecting.
* **Accepting code you cannot explain.** If you cannot say what a line does, you cannot repair it at midnight. Ask for
  an explanation, then test the explanation as well.
* **Letting the tool write both the code and the expected answers.** If it misunderstood the rule, both will be wrong
  in the same way and every check will pass.
* **Asking for everything at once.** A 300-line answer will not be read properly. Ask for one small step, check it,
  save it in Git, continue.
* **Going round in circles.** After two or three failed corrections, stop. Shrink the problem or start a new
  conversation with a better description instead of adding "still wrong".
* **Pasting secrets or customer data "just this once".** You cannot take the text back. If it happened with a password
  or key, tell your team and replace the key.
* **Outsourcing the thinking while you learn.** You feel fast for a month and helpless in the first interview.

## Try it yourself

Three drills. The first two need no AI tool at all.

1. **Break the draft.** Find an input of exactly 11 characters for which `is_mobile_draft` says `True` although it is
   clearly not a phone number. *Expected:* any text such as `01-hello-ab`, because only the length and the first two
   characters are checked.
2. **Check three names.** Use `hasattr` for `str` with `"upper"`, `"trim"` and `"strip"`. *Expected:* `True`, `False`,
   `True` - Python's name for trimming is `strip`.
3. **Repair a request.** Rewrite "make a function for exam grades" with goal, context, rules, examples and limits.
   *Expected:* about six lines that contain at least one **boundary** example, such as the exact pass mark, and say
   what happens with a mark above 100.

A good test of a request: could a new colleague, who cannot ask you anything, do the task from this text alone?

## Mini assignment

Take a small program that you wrote earlier in this track, for example from the lesson about your first program.

1. Write down three input cases with the expected results, including one unusual case. Do this **first**.
2. If you have an AI tool that you may use, ask it to improve the program with a strong request. If not, exchange
   programs with a friend and treat the friend's version as the suggestion.
3. Run your three cases, look up every name you do not know, and write one sentence for each changed line: what does
   it do, and is it needed?
4. Keep, change or reject the suggestion, and note the reason. "I rejected it because..." is a perfectly good result.

Finally write your own three-line rule for learning, for example: "I try alone for twenty minutes, then I ask for a
hint, and afterwards I write the solution again without looking."

## Summary

* A language model produces likely text. A confident tone is not evidence.
* A strong request has a goal, context, rules, examples and limits, and invites questions back.
* Check by reading, by running cases that come from the rule, and by looking up names in an independent source.
* Never paste passwords, keys, personal data or code you are not allowed to share.
* Use the tool for hints and explanations while you learn; the code you submit is yours, whoever typed it.
* This completes Stage 1. Next, Stage 2 teaches the building blocks you need to judge any suggestion - starting with
  variables and data types.
