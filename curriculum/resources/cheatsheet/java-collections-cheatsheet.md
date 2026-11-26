---
id: java-collections-cheatsheet
title: Java Collections Cheat Sheet
category: cheatsheet
tracks: [java]
languages: [java]
summary: Pick the right List, Set, Map or Queue, know the Big-O, and use the everyday methods and stream collectors correctly.
---
# Java Collections Cheat Sheet

Java 21. All types live in `java.util` unless noted. Declare with the interface (`List`, `Set`, `Map`) and choose the
implementation on the right-hand side.

## Which collection?

```text
Need to look things up by a key?  ── yes ──> Map
        │ no
Must elements be unique?          ── yes ──> Set
        │ no
Need FIFO/LIFO (queue, stack)?    ── yes ──> Deque (ArrayDeque) / PriorityQueue
        │ no
                                            List (ArrayList)

Then choose the order:  no order -> Hash*   insertion order -> LinkedHash*   sorted -> Tree*
```

| Need | Use | Notes |
|---|---|---|
| ordered list, index access | `ArrayList` | the default list |
| unique, fast `contains` | `HashSet` | no order guarantee |
| unique, keep insertion order | `LinkedHashSet` | |
| unique, sorted | `TreeSet` | natural order or a `Comparator` |
| key -> value, fast lookup | `HashMap` | allows one `null` key |
| key -> value, insertion/access order | `LinkedHashMap` | LRU cache with `accessOrder=true` |
| key -> value, sorted keys | `TreeMap` | `firstKey`, `headMap`, `ceilingKey`... |
| queue or stack | `ArrayDeque` | faster than `Stack` and `LinkedList` |
| always take the smallest/largest | `PriorityQueue` | a binary heap |
| shared between threads | `ConcurrentHashMap`, `CopyOnWriteArrayList`, `BlockingQueue` | from `java.util.concurrent` |
| fixed, read-only data | `List.of`, `Set.of`, `Map.of`, `List.copyOf` | immutable, no `null`s |

## Big-O at a glance

| Operation | ArrayList | LinkedList | HashSet/HashMap | TreeSet/TreeMap | ArrayDeque |
|---|---|---|---|---|---|
| add at end / put | O(1)* | O(1) | O(1) avg | O(log n) | O(1)* |
| get(index) | O(1) | O(n) | - | - | - |
| contains / get(key) | O(n) | O(n) | O(1) avg | O(log n) | O(n) |
| remove(value/key) | O(n) | O(n) | O(1) avg | O(log n) | O(n) |
| add/remove at front | O(n) | O(1) | - | - | O(1) |

\* amortised - an occasional resize copies the array.

## Everyday methods

```java norun
List<String> names = new ArrayList<>(List.of("Rina", "Omar"));
names.add("Mim");                 names.add(0, "Arif");        // append / insert
names.get(1);                     names.set(1, "Karim");       // read / replace
names.remove("Omar");             names.remove(0);             // by value / by INDEX
names.contains("Mim");            names.indexOf("Mim");
names.removeIf(n -> n.length() < 4);                           // safe bulk removal
names.sort(Comparator.naturalOrder());
Collections.unmodifiableList(names);                           // read-only VIEW
List.copyOf(names);                                            // immutable COPY

Map<String, Integer> stock = new HashMap<>();
stock.put("pen", 10);
stock.getOrDefault("ink", 0);                                  // no null surprises
stock.merge("pen", 5, Integer::sum);                           // counting / summing
stock.computeIfAbsent("pencil", k -> 0);
stock.putIfAbsent("eraser", 3);
for (Map.Entry<String, Integer> e : stock.entrySet()) { e.getKey(); e.getValue(); }
stock.forEach((k, v) -> System.out.println(k + "=" + v));

Map<String, List<String>> groups = new HashMap<>();
groups.computeIfAbsent("Dhaka", k -> new ArrayList<>()).add("Rina");   // multimap idiom

Deque<Integer> stack = new ArrayDeque<>();  stack.push(1); stack.pop();    // LIFO
Deque<Integer> queue = new ArrayDeque<>();  queue.offer(1); queue.poll();  // FIFO
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
```

## Comparators

```java norun
Comparator.comparing(Student::name)                         // by a key
Comparator.comparingInt(Student::score).reversed()          // highest first
Comparator.comparing(Student::city).thenComparing(Student::name)
Comparator.comparing(Student::name, String.CASE_INSENSITIVE_ORDER)
Comparator.nullsLast(Comparator.naturalOrder())
```

`reversed()` reverses everything built *before* it - place it right after the key you want reversed.

## Stream collectors for collections

```java norun
list.stream().filter(...).map(...).toList();                         // unmodifiable List (Java 16+)
stream.collect(Collectors.toSet());
stream.collect(Collectors.toMap(Student::id, s -> s));               // throws on duplicate keys!
stream.collect(Collectors.toMap(Student::city, s -> 1, Integer::sum)); // merge duplicates
stream.collect(Collectors.groupingBy(Student::city));                // Map<String, List<Student>>
stream.collect(Collectors.groupingBy(Student::city, TreeMap::new, Collectors.counting()));
stream.collect(Collectors.groupingBy(Student::city, Collectors.averagingInt(Student::score)));
stream.collect(Collectors.partitioningBy(s -> s.score() >= 40));     // Map<Boolean, List<...>>
stream.map(Student::name).collect(Collectors.joining(", ", "[", "]"));
```

## equals and hashCode rules

* Hash-based collections use `hashCode()` to find the bucket and `equals()` to confirm the match.
* If `a.equals(b)` then `a.hashCode() == b.hashCode()` - always override both, from the same fields.
* Use `@Override` and the signature `equals(Object o)`.
* Keys must not change while they are inside a `HashSet`/`HashMap`. Prefer immutable keys and records.
* `TreeSet`/`TreeMap` use `compareTo`/`compare`, not `equals`, to detect duplicates.

## Traps

| Trap | What happens | Do this instead |
|---|---|---|
| `list.remove(x)` inside for-each | `ConcurrentModificationException` | `removeIf` or `Iterator.remove()` |
| `list.remove(1)` on `List<Integer>` | removes index 1 | `list.remove(Integer.valueOf(1))` |
| `List.of(...).add(...)` | `UnsupportedOperationException` | `new ArrayList<>(List.of(...))` |
| `int n = map.get(key)` for a missing key | `NullPointerException` (unboxing) | `getOrDefault(key, 0)` |
| relying on `HashMap` print order | order changes between runs/versions | `LinkedHashMap` / `TreeMap` |
| `Arrays.asList(arr).add(x)` | `UnsupportedOperationException` (fixed size) | `new ArrayList<>(Arrays.asList(arr))` |
| `HashMap` shared by threads | lost updates, corrupted map | `ConcurrentHashMap` + `merge`/`compute` |
| `contains` on a big `List` in a loop | O(n x m) | convert to a `HashSet` once |
