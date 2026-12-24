---
id: fund-data-structures
title: "Data Structures: Stack, Queue, Linked List and Hash Map"
module: fund-data-structures
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [fund-recursion]
objectives:
  - Explain LIFO and FIFO and use a list as a stack and collections.deque as a queue.
  - Build a singly linked list from node objects and walk through it.
  - Describe how a hash map stores and finds keys, and what a collision is.
  - Pick the right data structure for a problem based on the operations it needs.
challenges: [fund-data-structures-ch-balanced-brackets]
quiz:
  - type: output
    question: What does this print?
    code: |
      stack = []
      stack.append("a")
      stack.append("b")
      stack.append("c")
      stack.pop()
      print(stack.pop())
    answer: "b"
    explanation: A stack is last in, first out. The first pop removes c, the second removes and returns b.
  - type: output
    question: What does this print?
    code: |
      from collections import deque
      queue = deque()
      queue.append("Ana")
      queue.append("Ben")
      queue.append("Cy")
      print(queue.popleft(), len(queue))
    answer: "Ana 2"
    explanation: A queue is first in, first out. popleft removes Ana, who arrived first, leaving two people.
  - type: choice
    question: Which structure fits the browser's Back button best?
    options: ["Queue", "Stack", "Set", "Linked list sorted by URL"]
    answer: 1
    explanation: The page you visited most recently is the first one you go back to - last in, first out.
  - type: choice
    question: Why is list.pop(0) a poor choice for a busy queue with a million items?
    options:
      - "It raises an error"
      - "It removes from the wrong end"
      - "Every remaining item must shift one place left, so each pop costs O(n)"
      - "Lists cannot hold a million items"
    answer: 2
    explanation: deque.popleft() removes from the front in O(1) time without shifting anything.
  - type: choice
    question: In a singly linked list, what does each node store?
    options:
      - "Only its value"
      - "Its value and a reference to the next node"
      - "Its index number"
      - "A copy of the whole list"
    answer: 1
    explanation: The next reference is what links the nodes together; the last node's next is None.
  - type: output
    question: What does this print?
    code: |
      stack = []
      for ch in "abc":
          stack.append(ch)
      out = ""
      while stack:
          out += stack.pop()
      print(out)
    answer: "cba"
    explanation: A stack returns items in the opposite order of insertion, which is why it can reverse a sequence.
  - type: choice
    question: Two different keys of a hash map land in the same bucket. What happens?
    options:
      - "The second key overwrites the first"
      - "The program raises an error"
      - "Both are stored and the keys are compared to tell them apart"
      - "The second key is ignored"
    answer: 2
    explanation: This is a collision. The map keeps both entries and uses key equality to find the right one. Many collisions make lookups slower, not wrong.
exercise:
  prompt: >
    Complete the `push` and `pop` methods of the Stack class (use the Python list stored in self._items). The
    program then prints `3`, `2` and `True`.
  language: python
  starter: |
    class Stack:
        def __init__(self):
            self._items = []

        def push(self, item):
            pass  # TODO

        def pop(self):
            return None  # TODO: remove and return the top item

        def is_empty(self):
            return len(self._items) == 0


    s = Stack()
    for n in [1, 2, 3]:
        s.push(n)
    print(s.pop())
    print(s.pop())
    s.pop()
    print(s.is_empty())
  expectedOutput: |
    3
    2
    True
  hint: The top of the stack is the end of the list - append to push, and list.pop() to pop.
  solution: |
    class Stack:
        def __init__(self):
            self._items = []

        def push(self, item):
            self._items.append(item)

        def pop(self):
            return self._items.pop()

        def is_empty(self):
            return len(self._items) == 0


    s = Stack()
    for n in [1, 2, 3]:
        s.push(n)
    print(s.pop())
    print(s.pop())
    s.pop()
    print(s.is_empty())
---

## Why it matters

A **data structure** is a way of organising data so that the operations you need are fast and simple. You have
already used lists, dictionaries and sets. Behind them - and behind every database, operating system and web
framework - sit a handful of classic structures. An undo button is a **stack**. A print queue, a customer-support
ticket line and a web server's request backlog are **queues**. A music playlist with "next" links is a **linked
list**. A cache, a database index and every Python `dict` are **hash maps**. Knowing them lets you pick the right
tool instead of forcing everything into a list - and they are among the most common technical interview topics.

## The simple explanation

**Stack - Last In, First Out (LIFO).** You only touch the *top*: `push` puts an item on top, `pop` takes the top
item off, `peek` looks at it. In Python a list is a perfect stack: `append` and `pop()` both work at the end in
O(1) time.

**Queue - First In, First Out (FIFO).** Items join at the *back* and leave from the *front*. Use
`collections.deque`: `append` at the back, `popleft` from the front, both O(1). (A list's `pop(0)` has to shift
every other item, which is O(n).)

**Linked list.** A chain of **nodes**; each node stores a value and a reference to the next node. Inserting at the
front is O(1) - no shifting - but reaching the 500th item means following 500 links, O(n). Python has no built-in
linked list class (deque is implemented with linked blocks internally); you build one with a small `Node` class,
which is a great exercise in references.

**Hash map.** Stores key → value pairs. A *hash function* turns the key into a number that picks a **bucket**, so
lookup, insert and delete are O(1) on average. When two keys land in the same bucket - a **collision** - the
structure stores both there and compares keys to tell them apart. Python's `dict` and Java's `HashMap` are hash
maps.

## Real-world analogy

* A **stack** is a pile of plates in a canteen: you put clean plates on top and take from the top. The plate at the
  bottom waits the longest.
* A **queue** is the line at a bank counter: whoever came first is served first. Cutting in line is a bug.
* A **linked list** is a treasure hunt: each clue tells you where the next clue is. You cannot jump to clue 7
  without following clues 1 to 6, but adding a new clue at the start is easy.
* A **hash map** is a cloakroom: you hand in your coat and get ticket 42. To get it back, the attendant goes
  straight to hook 42 instead of searching every hook.

## Visual explanation

```text
 STACK (LIFO)                     QUEUE (FIFO)
   push 3 ->  +---+                 back                       front
              | 3 |  <- top         append ->  [ D | C | B | A ]  -> popleft() returns A
              | 2 |
              | 1 |                 first in, first out
              +---+
   pop() returns 3

 LINKED LIST
   head
    |
    v
  +-----+------+     +-----+------+     +-----+------+
  |  7  | next-+---->| 12  | next-+---->|  5  | None |
  +-----+------+     +-----+------+     +-----+------+

  insert 3 at the front:  new Node(3) -> next = old head;  head = new node   (O(1), nothing shifts)

 HASH MAP
   key "mango" --hash--> 9124...  % 8 = bucket 4
   bucket: 0    1    2    3    4                 5   6   7
         [  ] [  ] [  ] [  ] [mango:90, kiwi:40] [ ] [ ] [ ]
                               \__ collision: both keys in bucket 4, compared one by one
```

## Code example

```python
from collections import deque

# Stack: undo history
history = []
for action in ["type A", "type B", "bold"]:
    history.append(action)
print("undo:", history.pop(), "| next undo:", history[-1])

# Queue: support tickets served in arrival order
tickets = deque(["#101", "#102"])
tickets.append("#103")
while tickets:
    print("serving", tickets.popleft())

# Linked list built from nodes
class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

class LinkedList:
    def __init__(self):
        self.head = None

    def push_front(self, value):
        self.head = Node(value, self.head)

    def find(self, value):
        current = self.head
        while current is not None:
            if current.value == value:
                return True
            current = current.next
        return False

    def to_list(self):
        values, current = [], self.head
        while current:
            values.append(current.value)
            current = current.next
        return values

songs = LinkedList()
for title in ["C", "B", "A"]:
    songs.push_front(title)
print(songs.to_list(), songs.find("B"), songs.find("Z"))

# Hash map: Python's dict, plus a peek at hashing
stock = {"mango": 90, "kiwi": 40}
stock["lychee"] = 120
print(stock["kiwi"], "lychee" in stock)
print(hash("kiwi") == hash("kiwi"))   # same key -> same hash -> same bucket
```

## Step-by-step walkthrough

1. The undo history is a plain list used as a stack: the latest action is at the end, so `pop()` undoes `bold`
   and `history[-1]` peeks at the next action to undo.
2. The ticket queue uses `deque`. `while tickets:` keeps going while the deque is non-empty; `popleft` serves
   tickets in arrival order: #101, #102, #103.
3. `Node(value, self.head)` creates a node whose `next` points at the old head, then the list's `head` moves to the
   new node. Pushing C, then B, then A to the front gives `A -> B -> C`.
4. `find` walks the chain with `current = current.next` until it finds the value or reaches `None` - O(n), there
   is no shortcut to the middle.
5. The dictionary lookup does not walk anything: the key's hash leads straight to its bucket. Equal keys always
   produce equal hashes within one run of the program (string hashes are randomised between runs for security,
   which is why we compare two hashes instead of printing one).

Java offers ready-made classes for all four:

```java norun
Deque<String> stack = new ArrayDeque<>();   stack.push("a");   stack.pop();        // stack
Queue<String> queue = new ArrayDeque<>();   queue.offer("a");  queue.poll();       // queue
LinkedList<Integer> list = new LinkedList<>();  list.addFirst(7);                  // doubly linked list
Map<String, Integer> stock = new HashMap<>();   stock.put("kiwi", 40);  stock.get("kiwi");
```

## Another worked example

Computers share one processor among many programs by giving each a short turn. This is called **round robin**
scheduling, and a queue does it naturally: take the job at the front, work on it for a while, and if it is not
finished, put it at the back. Here a printer prints at most 3 pages per turn.

```python
from collections import deque

PAGES_PER_TURN = 3
jobs = deque([("report", 5), ("ticket", 1), ("thesis", 8)])
turns = {}
finished = []

while jobs:
    name, pages = jobs.popleft()
    printed = min(pages, PAGES_PER_TURN)
    remaining = pages - printed
    turns[name] = turns.get(name, 0) + 1
    print(f"{name}: printed {printed}, left {remaining}")
    if remaining > 0:
        jobs.append((name, remaining))      # back of the line
    else:
        finished.append(name)

print("finished order:", finished)
print("turns:", turns)
```

What is new here:

* The same job can leave the queue and join it again. The queue is never searched; we only use both ends.
* The one-page `ticket` does not wait for the whole report: it finishes in its first turn, so short jobs are not
  stuck behind long ones.
* A dictionary (hash map) counts the turns, showing two structures working together, each for what it does best.
* The output lists six turns, then `finished order: ['ticket', 'report', 'thesis']` and
  `turns: {'report': 2, 'ticket': 1, 'thesis': 3}`.

## Common mistakes

* **Using `list.pop(0)` as a queue.** It works but is O(n) per call; use `deque.popleft()`.
* **Popping an empty stack.** `[].pop()` raises `IndexError: pop from empty list`. Check `if stack:` first.
* **Losing the rest of a linked list.** When inserting, set the new node's `next` **before** moving the pointer that
  referenced the old node, or the chain is cut.
* **Forgetting to advance in a traversal.** A `while current:` loop without `current = current.next` never ends.
* **Mutable hash-map keys.** Lists cannot be dict keys because their hash would change when they change. Use tuples.
* **Choosing by habit.** Ask which operations dominate: lookup by key → hash map; most recent first → stack;
  arrival order → queue; frequent inserts at the front → linked list or deque.

## Try it yourself

Three short drills.

1. **Reverse with a stack.** Push every character of `"stack"` onto a list and pop until it is empty, joining the
   results. *Expected:* `kcats`.
2. **Queue order.** Add `1, 2, 3` to a `deque`, remove one from the front, add `4`, then print the rest as a list.
   *Expected:* `[2, 3, 4]`.
3. **Count the nodes.** Add a `size()` method to the `LinkedList` class that walks the chain, and call it on the
   list of songs. *Expected:* `3`.

Draw the boxes and arrows on paper before you write linked list code - it prevents most mistakes.

## Mini assignment

Implement a tiny "browser" with two stacks: `back` and `forward`. Support the commands `visit URL` (push the
current page on `back`, clear `forward`), `back` and `forward` (move the current page between the stacks). Feed it a
list of commands such as visit a, visit b, visit c, back, back, forward, visit d, forward - and print the current
page after each step. Then add a `history` queue (a `deque` with `maxlen=5`) that keeps only the last five visited
pages, and print it at the end.

## Summary

* **Stack** (LIFO): list `append` / `pop()`. Undo, back button, matching brackets, the call stack itself.
* **Queue** (FIFO): `deque.append` / `popleft()`. Tickets, tasks, breadth-first search.
* **Linked list**: nodes with `next` references; O(1) insert at the front, O(n) to reach an item.
* **Hash map**: hashing sends a key straight to a bucket; O(1) average lookup. Python's `dict`, Java's `HashMap`.
* Next you will use these ideas in classic **searching and sorting algorithms**.
