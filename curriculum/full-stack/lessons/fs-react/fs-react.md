---
id: fs-react
title: "React: Components, Props, State and Effects"
module: fs-react
order: 1
difficulty: intermediate
minutes: 55
language: javascript
prerequisites: [fs-typescript]
objectives:
  - Explain the React model - UI is a function of state, and React re-renders when state changes.
  - Build function components with typed props and render lists with stable keys.
  - Manage local state with useState and update arrays and objects immutably.
  - Load data with useEffect, including loading/error states, dependencies and cleanup.
challenges: [fs-react-ch-render-task-list]
projects: [fs-task-manager, fs-blog-platform, fs-student-portal]
quiz:
  - type: choice
    question: What triggers a React component to re-render?
    options:
      - "Changing a normal local variable"
      - "Calling the state setter with a new value (or the parent re-rendering with new props)"
      - "Writing to the DOM directly"
      - "A CSS change"
    answer: 1
    explanation: React re-renders when state or props change. Mutating a local variable or the DOM bypasses React.
  - type: choice
    question: Why does `tasks.push(newTask); setTasks(tasks);` often fail to update the screen?
    options:
      - "push is not allowed in React"
      - "The array reference did not change, so React thinks the state is the same"
      - "setTasks only accepts strings"
      - "It updates twice"
    answer: 1
    explanation: "React compares state by reference. Create a new array: setTasks([...tasks, newTask])."
  - type: output
    question: React components are just functions of props. What does this plain JavaScript print?
    code: |
      const Badge = ({ count }) => (count > 9 ? "9+" : String(count));
      console.log(Badge({ count: 3 }), Badge({ count: 12 }));
    answer: "3 9+"
    explanation: The same props always produce the same output - that predictability is what makes components easy to test.
  - type: choice
    question: "What does the dependency array in `useEffect(() => {...}, [studentId])` mean?"
    options:
      - "Run the effect on every render"
      - "Run the effect after the first render and again whenever studentId changes"
      - "Run it only once, ever"
      - "Never run it"
    answer: 1
    explanation: "An empty array means 'after the first render only'; no array means 'after every render'."
  - type: choice
    question: Which value is the best `key` for items in a list of tasks loaded from the API?
    options: ["The array index", "Math.random()", "The task's id from the database", "The task title"]
    answer: 2
    explanation: Keys must be stable and unique. Indexes break when items are reordered or deleted; random keys remount everything.
  - type: output
    question: This imitates React state updates that are applied one after another. What does it print?
    code: |
      let count = 0;
      const snapshot = count;
      const direct = [snapshot + 1, snapshot + 1].at(-1);
      const functional = [c => c + 1, c => c + 1].reduce((c, update) => update(c), count);
      console.log(direct, functional);
    answer: "1 2"
    explanation: Both direct updates were calculated from the same old value, so the last one wins with 1. Functional updates each receive the previous result, giving 2.
  - type: choice
    question: You need the full name shown from the firstName and lastName state. What is the best approach?
    options:
      - "A third state variable fullName updated in a useEffect"
      - "Compute it during rendering from the two state values"
      - "Write it into the DOM with document.querySelector"
      - "Store it in a global variable"
    answer: 1
    explanation: A value that can be calculated from state is derived data. Computing it during render can never go out of sync and needs no extra render.
exercise:
  prompt: >
    React's golden rule is "never mutate state". Complete `toggleDone(tasks, id)` so it returns a NEW array where
    only the matching task has `done` flipped, using map and spread. The program proves the original is unchanged.
  language: javascript
  starter: |
    function toggleDone(tasks, id) {
      // TODO: return a new array; copy the changed task with { ...task, done: !task.done }
      const t = tasks.find(t => t.id === id);
      t.done = !t.done;
      return tasks;
    }

    const before = [{ id: 1, title: "Design", done: false }, { id: 2, title: "Build", done: false }];
    const after = toggleDone(before, 2);
    console.log(before[1].done, after[1].done, before === after, before[0] === after[0]);
  expectedOutput: "false true false true"
  hint: "return tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t));"
  solution: |
    function toggleDone(tasks, id) {
      return tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t));
    }

    const before = [{ id: 1, title: "Design", done: false }, { id: 2, title: "Build", done: false }];
    const after = toggleDone(before, 2);
    console.log(before[1].done, after[1].done, before === after, before[0] === after[0]);
---

## Why it matters

Building interfaces by hand with `document.querySelector` and manual DOM updates works for a button or two, then
collapses: you forget to update a counter in one place, a list shows stale items, two pieces of code disagree about
what the screen should be. **React** replaces that with one idea - *describe what the UI should look like for the
current data, and let React update the page*. It is the most widely used front-end library, and the model it teaches
(components, props, state, effects) carries over to React Native, Vue and others.

## The simple explanation

* A **component** is a function that returns JSX - HTML-like syntax inside JavaScript/TypeScript - describing part
  of the UI. Component names start with a capital letter.
* **Props** are the component's inputs, passed like HTML attributes. They are read-only.
* **State** is data a component owns and can change, created with `useState`. Calling the setter schedules a
  **re-render**: React calls your function again and updates only the DOM that changed.
* An **effect** (`useEffect`) runs code *after* rendering to synchronise with something outside React - fetching
  data, timers, subscriptions.

```text
   props + state  --->  Component function  --->  JSX (description)  ---> React updates the DOM
        ^                                                                         |
        +------------- setState(newValue) on click / fetch result <---------------+
```

Rules that keep this model working:

1. **Never mutate state.** Create new arrays/objects (`[...list, item]`, `{ ...obj, field: value }`) so React notices.
2. **Lists need stable `key`s** - usually the database id.
3. **Hooks are called at the top level** of the component, never inside conditions or loops.
4. **Derived values are computed, not stored.** If you can calculate it from props or state, do not put it in state.

## Real-world analogy

A React component is like a restaurant's printed menu template. The template (component) plus today's data
(props and state: prices, sold-out items) produces the menu on the table. When a dish sells out, nobody takes a pen
to every printed menu (manual DOM updates); you update the data and reprint (re-render). React is a clever printer
that only replaces the lines that changed.

## Code example

A small task list in TypeScript + React (needs a React project, e.g. `npm create vite@latest`, so it is `norun`):

```tsx norun
import { useEffect, useState } from "react";

type Task = { id: number; title: string; done: boolean };

function TaskItem({ task, onToggle }: { task: Task; onToggle: (id: number) => void }) {
  return (
    <li>
      <label>
        <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
        {task.done ? <s>{task.title}</s> : task.title}
      </label>
    </li>
  );
}

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/tasks", { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Task[]) => setTasks(data))
      .catch(err => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();          // cleanup: cancel if the component unmounts
  }, []);                                     // [] = run once after the first render

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks(prev => [...prev, { id: Date.now(), title: title.trim(), done: false }]);
    setTitle("");
  }

  function toggle(id: number) {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  const doneCount = tasks.filter(t => t.done).length;   // derived, not stored

  if (loading) return <p>Loading tasks...</p>;
  if (error) return <p role="alert">Could not load tasks: {error}</p>;

  return (
    <section>
      <h2>Tasks ({doneCount}/{tasks.length} done)</h2>
      <form onSubmit={addTask}>
        <label htmlFor="title">New task</label>
        <input id="title" value={title} onChange={e => setTitle(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul>
        {tasks.map(task => <TaskItem key={task.id} task={task} onToggle={toggle} />)}
      </ul>
    </section>
  );
}
```

## Step-by-step walkthrough

1. `TaskItem` receives `task` and `onToggle` as typed props. It does not own data; it reports clicks upwards by
   calling the function its parent gave it. Data flows down, events flow up.
2. `TaskList` holds four pieces of state. Each `useState` returns the current value and a setter.
3. `useEffect(..., [])` fetches once after the first render. It checks `res.ok`, stores data or an error, and
   always clears `loading`. The returned function aborts the request if the component disappears first.
4. The input is a **controlled component**: its value comes from state and every keystroke updates state.
5. `addTask` prevents the browser's full-page form submit, then uses the **functional update** `setTasks(prev => ...)`
   - safest when the new state depends on the old one.
6. `toggle` uses `map` + spread to produce a new array with one new object - no mutation.
7. `doneCount` is computed during render; storing it in state would risk it getting out of sync.
8. Early returns render the loading and error states; `key={task.id}` lets React track items across re-renders.

## Another worked example

The first example covered effects and forms. This one looks at the surprise almost every React beginner meets:
"I called the setter three times, why did the number go up only once?" The small plain JavaScript program below
imitates how React queues state updates between two renders.

```javascript
function createState(initial) {
  let value = initial;
  let queue = [];
  return {
    read: () => value,                       // what this render can see
    set: update => queue.push(update),       // only queued, nothing changes yet
    render() {
      for (const u of queue) value = typeof u === "function" ? u(value) : u;
      queue = [];
      return value;
    },
  };
}

const likes = createState(0);

function handleClickDirect() {
  const current = likes.read();
  likes.set(current + 1);
  likes.set(current + 1);
  likes.set(current + 1);
  console.log("inside the handler:", likes.read());
}

function handleClickFunctional() {
  likes.set(c => c + 1);
  likes.set(c => c + 1);
  likes.set(c => c + 1);
}

handleClickDirect();
console.log("after first render:", likes.render());
handleClickFunctional();
console.log("after second render:", likes.render());
```

What is new here:

* A render sees a fixed **snapshot** of state. Calling the setter does not change the variable you already hold, so
  the handler prints `inside the handler: 0`.
* Three calls with `current + 1` all mean "set it to 1": `after first render: 1`.
* A function update receives the newest queued value, so the three additions stack:
  `after second render: 4`.
* React also **batches** these calls and renders once, not three times.

## Common mistakes

* **Mutating state** (`tasks.push`, `task.done = true`) - the screen does not update or updates unpredictably.
* **Missing or wrong effect dependencies.** Reading `studentId` inside an effect but leaving it out of the array
  shows stale data. Lint rules (`react-hooks/exhaustive-deps`) catch this.
* **Fetching without handling loading and errors.** Users see a blank page or a crash on the first slow network.
* **Using array indexes as keys** for lists that can be reordered or filtered - inputs show the wrong values.
* **Storing derived data in state** - totals, filtered lists and counts should be computed.
* **Infinite loops**: an effect that sets state on every render with no dependency array re-runs forever.

## Try it yourself

Three short drills. Use your Vite project from the mini assignment, or the online React sandbox.

1. **Counter with a limit.** A button adds 1 but never goes above 5. *Expected:* after ten clicks the screen shows
   `5`.
2. **Derived filter.** Keep a list of names and a search text in state, and compute the visible names while
   rendering. *Expected:* typing `ri` with `Rina, Karim, Mitu` shows `Rina` and `Karim` (ignore letter case).
3. **Effect with cleanup.** Start a `setInterval` in `useEffect` that counts seconds, and clear it in the cleanup.
   *Expected:* the number rises by 1 each second, not by 2, even in development Strict Mode.

When the screen does not change, first ask: "did I give React a new value, or did I edit the old one?"

## Mini assignment

Create a Vite React + TypeScript project and rebuild the task list. Add a filter with three buttons (All, Active,
Done) whose selection is state, while the filtered list is *derived*. Add a "Clear done" button. Point the fetch at a
small JSON file in `public/tasks.json`. Then open React DevTools, toggle a task and watch which components
re-render.

## Summary

* React components are functions from props and state to UI; React re-renders when state changes.
* Props flow down, events flow up through callback props.
* Update state immutably with spread, `map` and `filter`; use functional updates when depending on old state.
* `useEffect` synchronises with the outside world - handle loading, errors, dependencies and cleanup.
* Next: where state should live when many components need it - **state management**.
