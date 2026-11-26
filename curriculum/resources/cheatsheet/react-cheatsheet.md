---
id: react-cheatsheet
title: React Cheat Sheet
category: cheatsheet
tracks: [full-stack]
languages: [javascript, typescript]
summary: React 18/19 with TypeScript at a glance - components, props, state, effects, forms, lists, context, reducers, data fetching and testing.
---

# React Cheat Sheet

React 18/19 function components with TypeScript. Class components are legacy - you only need to read them.

## Create a project

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
npm run dev          # http://localhost:5173
npm run build        # production build in dist/
```

## Components and JSX

```tsx
type GreetingProps = { name: string; unread?: number };      // ? = optional prop

export function Greeting({ name, unread = 0 }: GreetingProps) {
  return (
    <header className="greeting">                               {/* className, not class */}
      <h1>Hello, {name}</h1>                                     {/* {} embeds any expression */}
      {unread > 0 && <span aria-label="unread">{unread}</span>}  {/* conditional rendering */}
    </header>
  );
}
```

JSX rules: one root element (or a fragment `<>...</>`), close every tag (`<img />`), camelCase attributes
(`onClick`, `htmlFor`, `tabIndex`), `style={{ marginTop: 8 }}` takes an object.

## Props and children

```tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card"><h2>{title}</h2>{children}</section>;
}

<Card title="Profile"><p>Any JSX goes here</p></Card>
```

Props are read-only. Data flows **down** through props; events flow **up** through callback props
(`onSave={handleSave}`).

## State

```tsx
const [count, setCount] = useState(0);
const [user, setUser] = useState<User | null>(null);

setCount(count + 1);                 // based on the value in this render
setCount(c => c + 1);                // functional update - safe for repeated/async updates

// Immutable updates
setTasks(prev => [...prev, newTask]);                                  // add
setTasks(prev => prev.filter(t => t.id !== id));                       // remove
setTasks(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));  // update one
setForm(prev => ({ ...prev, email: value }));                          // update object field
```

Never mutate state (`tasks.push(...)`, `user.name = ...`). Compute derived values during render instead of storing
them: `const doneCount = tasks.filter(t => t.done).length;`

## Events and forms

```tsx
function LoginForm({ onLogin }: { onLogin: (u: string, p: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();                      // stop the full page reload
    onLogin(username, password);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="u">Username</label>
      <input id="u" value={username} onChange={e => setUsername(e.target.value)} required />
      <label htmlFor="p">Password</label>
      <input id="p" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit" disabled={!username || !password}>Log in</button>
    </form>
  );
}
```

Pass a function, do not call it: `onClick={handleClick}` or `onClick={() => remove(id)}` - not `onClick={remove(id)}`.

## Lists and keys

```tsx
<ul>
  {students.map(s => <li key={s.id}>{s.firstName} {s.lastName}</li>)}
</ul>
```

Keys must be stable and unique among siblings - use database ids, not array indexes (for lists that change) and
never `Math.random()`.

## Effects

```tsx
useEffect(() => {
  const controller = new AbortController();
  setLoading(true);
  fetch(`/api/students/${id}`, { signal: controller.signal })
    .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
    .then(setStudent)
    .catch(err => { if (err.name !== "AbortError") setError(err.message); })
    .finally(() => setLoading(false));
  return () => controller.abort();          // cleanup: before re-run and on unmount
}, [id]);                                   // re-run when id changes
```

| Dependency array | Runs |
|---|---|
| none | after every render |
| `[]` | once after the first render |
| `[a, b]` | after the first render and whenever `a` or `b` changes |

Effects are for synchronising with the outside world (network, timers, subscriptions, DOM APIs). Do not use them to
compute values from props/state - just compute during render.

## Other hooks

```tsx
const inputRef = useRef<HTMLInputElement>(null);       // DOM access / mutable value without re-render
inputRef.current?.focus();

const sorted = useMemo(() => [...items].sort(byName), [items]);   // cache an expensive calculation
const handleSave = useCallback((t: Task) => save(t), [save]);       // stable function identity

const [state, dispatch] = useReducer(reducer, initialState);        // complex related updates
const theme = useContext(ThemeContext);                             // read context
const id = useId();                                                 // unique ids for label/input pairs
```

Rules of hooks: call them only at the top level of components or custom hooks - never in conditions, loops or after
an early return. Custom hooks are functions named `useSomething` that call other hooks.

## Context

```tsx
const AuthContext = createContext<{ user: User | null; logout: () => void } | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  return <AuthContext.Provider value={{ user, logout: () => setUser(null) }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
```

## Reducer pattern

```tsx
type Action = { type: "added"; task: Task } | { type: "toggled"; id: number } | { type: "removed"; id: number };

function tasksReducer(state: Task[], action: Action): Task[] {
  switch (action.type) {
    case "added": return [...state, action.task];
    case "toggled": return state.map(t => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "removed": return state.filter(t => t.id !== action.id);
  }
}
```

## Routing (react-router)

```tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<StudentsPage />} />
    <Route path="/students/:id" element={<StudentDetail />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>

const { id } = useParams();
const navigate = useNavigate();
const [params, setParams] = useSearchParams();      // keep filters/page in the URL
```

## Data fetching with TanStack Query

```tsx
const { data, isPending, error } = useQuery({
  queryKey: ["students", page, search],
  queryFn: () => api.listStudents(page, search),
});

const queryClient = useQueryClient();
const mutation = useMutation({
  mutationFn: api.updateStudent,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["students"] }),
});
```

## Testing (Vitest + Testing Library)

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("adds a task", async () => {
  render(<TaskList />);
  await userEvent.type(screen.getByLabelText(/new task/i), "Write README");
  await userEvent.click(screen.getByRole("button", { name: /add/i }));
  expect(screen.getByText("Write README")).toBeInTheDocument();
});
```

Query by role, label and text - the way users find things - not by CSS classes.

## Common mistakes

| Mistake | Symptom | Fix |
|---|---|---|
| Mutating state | UI does not update | new arrays/objects |
| Missing key | warning, inputs show wrong values | stable `key={item.id}` |
| Effect without deps that sets state | infinite render loop | correct dependency array |
| Missing dependency | stale data | include every value the effect reads |
| `onClick={fn()}` | runs on every render | `onClick={fn}` or `() => fn(x)` |
| Storing derived data | values out of sync | compute during render |
| `dangerouslySetInnerHTML` with user input | XSS | render text, or sanitise |
| Fetch without loading/error states | blank page | handle all three states |
