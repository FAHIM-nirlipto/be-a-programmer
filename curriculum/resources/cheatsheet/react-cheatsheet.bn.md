---
title: React চিট শিট
summary: এক নজরে TypeScript সহ React 18/19 - component, props, state, effect, ফর্ম, লিস্ট, context, reducer, ডেটা fetch করা এবং টেস্টিং।
---

# React চিট শিট

TypeScript সহ React 18/19 এর function component। Class component এখন legacy - শুধু পড়তে পারলেই চলে।

## প্রজেক্ট তৈরি করুন

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
npm run dev          # http://localhost:5173
npm run build        # production build in dist/
```

## Component এবং JSX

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

JSX এর নিয়ম: একটিই root element (অথবা একটি fragment `<>...</>`), প্রতিটি ট্যাগ বন্ধ করতে হবে (`<img />`), attribute
camelCase এ (`onClick`, `htmlFor`, `tabIndex`), আর `style={{ marginTop: 8 }}` একটি অবজেক্ট নেয়।

## Props এবং children

```tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card"><h2>{title}</h2>{children}</section>;
}

<Card title="Profile"><p>Any JSX goes here</p></Card>
```

Props শুধু পড়া যায়, বদলানো যায় না। ডেটা props হয়ে **নিচের** দিকে যায়; আর event গুলো callback props হয়ে **উপরের** দিকে
যায় (`onSave={handleSave}`)।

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

State কখনো সরাসরি বদলাবেন না (`tasks.push(...)`, `user.name = ...`)। হিসাব করে পাওয়া যায় এমন মান আলাদা করে জমা না রেখে
render এর সময় হিসাব করুন: `const doneCount = tasks.filter(t => t.done).length;`

## Event এবং ফর্ম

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

ফাংশনটি পাস করুন, কল করবেন না: `onClick={handleClick}` অথবা `onClick={() => remove(id)}` - `onClick={remove(id)}` নয়।

## লিস্ট এবং key

```tsx
<ul>
  {students.map(s => <li key={s.id}>{s.firstName} {s.lastName}</li>)}
</ul>
```

Key স্থির থাকতে হবে এবং sibling দের মধ্যে অনন্য হতে হবে - (যে লিস্ট বদলায় তার জন্য) অ্যারে index নয়, ডেটাবেসের id
ব্যবহার করুন, আর কখনোই `Math.random()` নয়।

## Effect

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

| Dependency array | কখন চলে |
|---|---|
| নেই | প্রতিটি render এর পরে |
| `[]` | প্রথম render এর পরে একবার |
| `[a, b]` | প্রথম render এর পরে এবং যখনই `a` বা `b` বদলায় |

Effect হলো বাইরের জগতের (network, timer, subscription, DOM API) সাথে sync রাখার জন্য। props/state থেকে কোনো মান হিসাব করতে
এটি ব্যবহার করবেন না - সরাসরি render এর সময় হিসাব করুন।

## অন্যান্য hook

```tsx
const inputRef = useRef<HTMLInputElement>(null);       // DOM access / mutable value without re-render
inputRef.current?.focus();

const sorted = useMemo(() => [...items].sort(byName), [items]);   // cache an expensive calculation
const handleSave = useCallback((t: Task) => save(t), [save]);       // stable function identity

const [state, dispatch] = useReducer(reducer, initialState);        // complex related updates
const theme = useContext(ThemeContext);                             // read context
const id = useId();                                                 // unique ids for label/input pairs
```

Hook এর নিয়ম: এগুলো শুধু component বা custom hook এর একেবারে উপরের স্তরে কল করুন - কখনো শর্ত, লুপ বা আগাম `return` এর পরে
নয়। Custom hook হলো `useSomething` নামের ফাংশন, যেগুলো অন্য hook কল করে।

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

## Reducer প্যাটার্ন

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

## TanStack Query দিয়ে ডেটা fetch করা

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

## টেস্টিং (Vitest + Testing Library)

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

role, label ও টেক্সট দিয়ে element খুঁজুন - ব্যবহারকারী যেভাবে জিনিস খোঁজেন - CSS class দিয়ে নয়।

## সাধারণ ভুলগুলো

| ভুল | লক্ষণ | সমাধান |
|---|---|---|
| State সরাসরি বদলানো | UI আপডেট হয় না | নতুন অ্যারে/অবজেক্ট |
| key না দেওয়া | warning আসে, ইনপুটে ভুল মান দেখায় | স্থির `key={item.id}` |
| dependency ছাড়া effect যেটি state সেট করে | অসীম render লুপ | সঠিক dependency array |
| dependency বাদ পড়া | পুরনো (stale) ডেটা | effect যত মান পড়ে সবগুলো দিন |
| `onClick={fn()}` | প্রতিটি render এ চলে | `onClick={fn}` অথবা `() => fn(x)` |
| হিসাব করা যায় এমন ডেটা জমা রাখা | মানগুলো আর মেলে না | render এর সময় হিসাব করুন |
| ব্যবহারকারীর ইনপুটসহ `dangerouslySetInnerHTML` | XSS | টেক্সট হিসেবে render করুন, অথবা sanitise করুন |
| loading/error state ছাড়া fetch | ফাঁকা পেজ | তিনটি state-ই সামলান |
