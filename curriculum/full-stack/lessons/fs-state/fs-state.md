---
id: fs-state
title: "State Management: Where Data Lives in a Frontend"
module: fs-state
order: 1
difficulty: intermediate
minutes: 45
language: javascript
prerequisites: [fs-react]
objectives:
  - Classify state - local UI state, shared app state, server state and URL state.
  - Lift state up and avoid prop drilling with React Context.
  - Write a reducer - a pure function (state, action) => newState - and use it with useReducer.
  - Know when a library (Redux Toolkit, Zustand, TanStack Query) is worth adding.
challenges: [fs-state-ch-cart-reducer, fs-state-ch-mutation-bug]
projects: [fs-task-manager, fs-ecommerce, fs-social-platform]
quiz:
  - type: choice
    question: Two sibling components need the same piece of state. What is the first thing to try?
    options:
      - "Install Redux"
      - "Lift the state up to their closest common parent and pass it down as props"
      - "Store it in a global variable"
      - "Duplicate it in both components"
    answer: 1
    explanation: Lifting state up is the simplest fix. Reach for context or a library only when passing props becomes painful.
  - type: choice
    question: Which property must a reducer have?
    options:
      - "It must fetch data"
      - "It must be pure - return a new state from (state, action) without mutating the input or causing side effects"
      - "It must be async"
      - "It must use classes"
    answer: 1
    explanation: Purity makes reducers predictable and testable, and lets React detect changes by reference.
  - type: output
    question: What does this print?
    code: |
      function reducer(state, action) {
        switch (action.type) {
          case "inc": return { count: state.count + action.by };
          case "reset": return { count: 0 };
          default: return state;
        }
      }
      let s = { count: 0 };
      for (const a of [{ type: "inc", by: 2 }, { type: "inc", by: 5 }, { type: "oops" }]) s = reducer(s, a);
      console.log(s.count);
    answer: "7"
    explanation: Two increments add 2 and 5; the unknown action returns the state unchanged.
  - type: choice
    question: Your app shows a list of products from the API in four different pages. What category of state is that?
    options: ["Local UI state", "Server state (a cache of data owned by the backend)", "URL state", "Form state"]
    answer: 1
    explanation: Server state has its own concerns - caching, refetching, staleness - which tools like TanStack Query handle well.
exercise:
  prompt: >
    Complete the `counterReducer` so it supports "increment", "decrement" (never below 0) and "reset" actions and
    returns the same state object for unknown actions. The program replays a list of actions.
  language: javascript
  starter: |
    function counterReducer(state, action) {
      // TODO
      return state;
    }

    const actions = ["increment", "increment", "decrement", "decrement", "decrement", "increment", "unknown"];
    let state = { count: 0 };
    for (const type of actions) {
      state = counterReducer(state, { type });
    }
    console.log(state.count);
    console.log(counterReducer(state, { type: "reset" }).count);
  expectedOutput: |
    1
    0
  hint: "Use a switch on action.type and return a new object, e.g. { ...state, count: Math.max(0, state.count - 1) }."
  solution: |
    function counterReducer(state, action) {
      switch (action.type) {
        case "increment":
          return { ...state, count: state.count + 1 };
        case "decrement":
          return { ...state, count: Math.max(0, state.count - 1) };
        case "reset":
          return { ...state, count: 0 };
        default:
          return state;
      }
    }

    const actions = ["increment", "increment", "decrement", "decrement", "decrement", "increment", "unknown"];
    let state = { count: 0 };
    for (const type of actions) {
      state = counterReducer(state, { type });
    }
    console.log(state.count);
    console.log(counterReducer(state, { type: "reset" }).count);
---

## Why it matters

As soon as an app has more than a few screens, the hard question is not "how do I store this value?" but "**where**
should it live?". Put state too low and two components disagree about the cart total. Put everything in one global
store and every keystroke re-renders the whole app while simple features need five files. Good state management is
mostly good *placement*, and it is one of the topics interviewers use to separate juniors who have built a real app
from those who have only followed tutorials.

## The simple explanation

Sort state into four kinds before choosing a tool:

| Kind | Example | Usual home |
|---|---|---|
| Local UI state | is this dropdown open, input text | `useState` in the component |
| Shared app state | logged-in user, theme, cart | lifted state, Context, or a small store |
| Server state | products, students, posts from the API | a fetching/caching layer (TanStack Query, SWR) |
| URL state | current page, search term, filters | the URL (router search params) |

Then apply the simplest technique that works:

1. **Keep it local.** Most state belongs to one component.
2. **Lift state up** to the closest common parent when siblings need it, and pass it down with props.
3. **Context** when many deeply nested components need the same value (theme, current user) - it avoids passing
   props through layers that do not use them ("prop drilling").
4. **A reducer** when updates are many and related. A reducer is a pure function
   `(state, action) => newState`. Components *dispatch* actions describing what happened (`{ type: "added", item }`)
   and the reducer decides how state changes. Logic lives in one testable place.
5. **A library** when the app is large: Redux Toolkit (structured, great DevTools), Zustand (small and simple), and
   TanStack Query for server state.

```text
   component --dispatch({type:"added", item})--> reducer(state, action) --> new state
        ^                                                                       |
        +----------------------------- re-render <------------------------------+
```

## Real-world analogy

Think of a family's information. Your toothbrush is local state - nobody else needs it. The Wi-Fi password is shared
state - it is written on the fridge (context) where everyone can see it. The electricity bill is server state - the
real number lives with the power company, and the copy on your table can be out of date. A reducer is the family
rule book: "when someone buys groceries, add the amount to the monthly budget sheet". Everyone reports *what
happened*; one rule decides *how the sheet changes*.

## Code example

A shopping cart reducer in plain JavaScript (runnable), followed by how it plugs into React.

```javascript
const initialCart = { items: [], coupon: null };

function cartReducer(state, action) {
  switch (action.type) {
    case "added": {
      const existing = state.items.find(i => i.id === action.item.id);
      const items = existing
        ? state.items.map(i => (i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...state.items, { ...action.item, qty: 1 }];
      return { ...state, items };
    }
    case "removed":
      return { ...state, items: state.items.filter(i => i.id !== action.id) };
    case "couponApplied":
      return { ...state, coupon: action.code };
    default:
      return state;
  }
}

function total(state) {                       // derived value, never stored
  const sum = state.items.reduce((s, i) => s + i.price * i.qty, 0);
  return state.coupon === "SAVE10" ? Math.round(sum * 0.9) : sum;
}

let cart = initialCart;
const actions = [
  { type: "added", item: { id: "p1", name: "Notebook", price: 120 } },
  { type: "added", item: { id: "p2", name: "Pen", price: 60 } },
  { type: "added", item: { id: "p1", name: "Notebook", price: 120 } },
  { type: "couponApplied", code: "SAVE10" },
  { type: "removed", id: "p2" },
];
for (const a of actions) {
  const before = cart;
  cart = cartReducer(cart, a);
  console.log(a.type.padEnd(14), "items:", cart.items.map(i => `${i.name}x${i.qty}`).join(", "),
              "| total:", total(cart), "| new object:", before !== cart);
}
console.log("initial state untouched:", initialCart.items.length === 0);
```

```tsx norun
// In React: the same reducer, shared through context
const CartContext = createContext<{ state: Cart; dispatch: Dispatch<CartAction> } | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCart);
  return <CartContext.Provider value={{ state, dispatch }}>{children}</CartContext.Provider>;
}

function AddToCartButton({ product }: { product: Product }) {
  const cart = useContext(CartContext)!;
  return <button onClick={() => cart.dispatch({ type: "added", item: product })}>Add</button>;
}
```

## Step-by-step walkthrough

1. `cartReducer` handles three actions. Each branch returns a **new** state object built with spread, `map` and
   `filter`; the old state is never touched.
2. Adding an existing product increases its quantity; adding a new one appends it with `qty: 1`.
3. Unknown actions return the same state object - React then knows nothing changed and can skip re-rendering.
4. `total` is a derived value computed from state, so it can never disagree with the items.
5. The loop replays actions like React would. `before !== cart` prints `true` each time, proving every update made
   a new object, and the final line proves `initialCart` was not mutated.
6. In React, `useReducer` holds the state and gives you `dispatch`; context makes both available to any component
   inside `CartProvider` without prop drilling.

## Common mistakes

* **Global store by default.** Putting input text and modal flags in Redux adds ceremony and re-renders. Keep local
  state local.
* **Copying server data into many local states.** Each copy goes stale differently. Use one cache layer.
* **Mutating inside a reducer** (`state.items.push(...)`) - React may not re-render and time-travel debugging breaks.
* **Side effects in reducers** (fetch, `Date.now()`, random ids). Do them in event handlers or effects and put the
  result in the action.
* **One giant context for everything.** Every consumer re-renders when any value changes. Split contexts by concern.
* **Forgetting the URL.** Filters and page numbers in state are lost on refresh and cannot be shared as links.

## Mini assignment

Extend `cartReducer` with `quantityChanged` (set a quantity; 0 removes the item) and `cleared`. Write five
`console.assert` checks that run actions and verify both the result *and* that the previous state object is
unchanged. Then sketch, in comments, which parts of an e-commerce app's state you would keep local, put in context,
treat as server state and put in the URL.

## Summary

* Classify state first: local, shared, server or URL.
* Prefer local state, lift it up when needed, use context to avoid prop drilling.
* Reducers are pure functions that turn actions into new state - easy to test and reason about.
* Compute derived values instead of storing them; use a caching layer for server data.
* Next: making these interfaces work on every screen size with **responsive design**.
