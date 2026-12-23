---
title: জাভা Collections চিট শিট
summary: সঠিক List, Set, Map বা Queue বেছে নিন, Big-O জানুন, এবং দৈনন্দিন মেথড ও stream collector সঠিকভাবে ব্যবহার করুন।
---
# জাভা Collections চিট শিট

Java 21। আলাদা করে উল্লেখ না থাকলে সব type `java.util`-এ থাকে। interface (`List`, `Set`, `Map`) দিয়ে declare করুন এবং
ডান পাশে implementation বেছে নিন।

## কোন collection?

```text
Key দিয়ে কিছু খুঁজতে হবে?        ── হ্যাঁ ──> Map
        │ না
Element-গুলো unique হতেই হবে?     ── হ্যাঁ ──> Set
        │ না
FIFO/LIFO (queue, stack) দরকার?   ── হ্যাঁ ──> Deque (ArrayDeque) / PriorityQueue
        │ না
                                             List (ArrayList)

এরপর ক্রম বেছে নিন:  ক্রম নেই -> Hash*   যোগ করার ক্রম -> LinkedHash*   sorted -> Tree*
```

| প্রয়োজন | ব্যবহার করুন | মন্তব্য |
|---|---|---|
| ক্রমানুসারী লিস্ট, index দিয়ে access | `ArrayList` | default লিস্ট |
| unique, দ্রুত `contains` | `HashSet` | ক্রমের কোনো নিশ্চয়তা নেই |
| unique, যোগ করার ক্রম বজায় | `LinkedHashSet` | |
| unique, sorted | `TreeSet` | natural order বা একটি `Comparator` |
| key -> value, দ্রুত lookup | `HashMap` | একটি `null` key চলে |
| key -> value, যোগ/access-এর ক্রম | `LinkedHashMap` | `accessOrder=true` দিয়ে LRU cache |
| key -> value, sorted key | `TreeMap` | `firstKey`, `headMap`, `ceilingKey`... |
| queue বা stack | `ArrayDeque` | `Stack` ও `LinkedList`-এর চেয়ে দ্রুত |
| সবসময় সবচেয়ে ছোট/বড়টি নেওয়া | `PriorityQueue` | একটি binary heap |
| একাধিক thread-এর মধ্যে শেয়ার করা | `ConcurrentHashMap`, `CopyOnWriteArrayList`, `BlockingQueue` | `java.util.concurrent` থেকে |
| স্থির, read-only ডেটা | `List.of`, `Set.of`, `Map.of`, `List.copyOf` | immutable, কোনো `null` চলে না |

## এক নজরে Big-O

| Operation | ArrayList | LinkedList | HashSet/HashMap | TreeSet/TreeMap | ArrayDeque |
|---|---|---|---|---|---|
| শেষে add / put | O(1)* | O(1) | O(1) avg | O(log n) | O(1)* |
| get(index) | O(1) | O(n) | - | - | - |
| contains / get(key) | O(n) | O(n) | O(1) avg | O(log n) | O(n) |
| remove(value/key) | O(n) | O(n) | O(1) avg | O(log n) | O(n) |
| সামনে add/remove | O(n) | O(1) | - | - | O(1) |

\* amortised - মাঝেমধ্যে resize হলে অ্যারেটি copy হয়।

## দৈনন্দিন মেথড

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

## Comparator

```java norun
Comparator.comparing(Student::name)                         // by a key
Comparator.comparingInt(Student::score).reversed()          // highest first
Comparator.comparing(Student::city).thenComparing(Student::name)
Comparator.comparing(Student::name, String.CASE_INSENSITIVE_ORDER)
Comparator.nullsLast(Comparator.naturalOrder())
```

`reversed()` তার *আগে* গঠিত সবকিছু উল্টে দেয় - যে key-টি উল্টাতে চান, ঠিক তার পরেই এটি বসান।

## Collection-এর জন্য stream collector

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

## equals ও hashCode-এর নিয়ম

* Hash-ভিত্তিক collection bucket খুঁজতে `hashCode()` এবং মিল নিশ্চিত করতে `equals()` ব্যবহার করে।
* `a.equals(b)` হলে `a.hashCode() == b.hashCode()` হতেই হবে - সবসময় দুটোই একই field থেকে override করুন।
* `@Override` এবং `equals(Object o)` signature ব্যবহার করুন।
* `HashSet`/`HashMap`-এর ভেতরে থাকা অবস্থায় key বদলানো যাবে না। immutable key এবং record পছন্দ করুন।
* `TreeSet`/`TreeMap` duplicate ধরতে `equals` নয়, `compareTo`/`compare` ব্যবহার করে।

## ফাঁদগুলো

| ফাঁদ | কী ঘটে | এর বদলে যা করবেন |
|---|---|---|
| for-each-এর ভেতরে `list.remove(x)` | `ConcurrentModificationException` | `removeIf` বা `Iterator.remove()` |
| `List<Integer>`-এ `list.remove(1)` | index 1 মুছে দেয় | `list.remove(Integer.valueOf(1))` |
| `List.of(...).add(...)` | `UnsupportedOperationException` | `new ArrayList<>(List.of(...))` |
| নেই এমন key-র জন্য `int n = map.get(key)` | `NullPointerException` (unboxing) | `getOrDefault(key, 0)` |
| `HashMap`-এর প্রিন্টের ক্রমের উপর ভরসা | run/ভার্সনভেদে ক্রম বদলায় | `LinkedHashMap` / `TreeMap` |
| `Arrays.asList(arr).add(x)` | `UnsupportedOperationException` (নির্দিষ্ট আকার) | `new ArrayList<>(Arrays.asList(arr))` |
| একাধিক thread-এর শেয়ার করা `HashMap` | update হারিয়ে যায়, map নষ্ট হয় | `ConcurrentHashMap` + `merge`/`compute` |
| লুপের ভেতরে বড় `List`-এ `contains` | O(n x m) | একবার `HashSet`-এ রূপান্তর করে নিন |
