# Frontend Brief (for contributors building pages)

The app is **Be A Programmer** - an offline-first developer academy. Product spec highlights for the UI:
modern, premium, friendly, energetic, developer-oriented; dark + light mode; subtle motion; **every page offers a
meaningful next action**; beginners must never be overwhelmed; never fake results (code output, AI answers, grades
come from the backend only).

## Stack and foundation (already built - reuse it, do not rebuild it)

`frontend/` - Vite 5 + React 18 + TypeScript (strict) + Tailwind v4 + TanStack Query + Zustand + React Router 6 +
framer-motion + lucide-react + sonner. Dev server port 5178, proxy `/api` → backend `http://localhost:8095`.

| Use | From |
|---|---|
| API calls | `http.get/post/put/patch/del` and `download()` in `src/lib/api.ts`; `errorMessage(err)` for messages |
| Types (mirror backend DTOs) | `src/lib/types.ts` - extend here if you need a missing field, never `any` |
| API reference | `docs/API_DOCUMENTATION.md` (and Swagger at http://localhost:8095/swagger-ui.html) |
| Current learner | `useMe()` / `useTracks()` in `src/lib/queries.ts`; `useAuth` store (`token`, `user`, `setSession`, `clear`) |
| Preferences | `usePrefs` (`theme`, `lang` en/bn, `mentorOpen`), `applyTheme` |
| Mentor context | `useMentor` store - pages call `setContext({lessonId|challengeId, language, code, error, lastRunOutput})` so the floating mentor knows what the learner sees; `ask(question)` + `usePrefs.setMentorOpen(true)` opens the drawer with a question |
| i18n | `useT()` from `src/lib/i18n.ts` - add keys to `en` (and `bn` when you can) |
| UI kit | `src/components/ui/`: `Button` (variants default/accent/secondary/outline/ghost/danger/link), `Input`, `Dialog`, `DropdownMenu`, `misc.tsx` (Tabs, Segmented, Select, Switch, ProgressBar, Skeleton, EmptyState, ErrorState, Spinner), `card.tsx` (Card, CardTitle, Badge with tones, PageHeader) |
| Code | `CodeEditor` (Monaco, local), `RunOutput`, `useRunCode`, `useRuntimes` in `src/components/code/` |
| Markdown | `Markdown` from `src/components/Markdown.tsx` - renders lessons/AI answers, runnable code blocks, safe (no raw HTML) |
| Rewards | `showReward(reward)` + `useProgressInvalidation()` in `src/components/reward.tsx` after every graded action |
| Read aloud | `useReader` store (one utterance per sentence), `lib/reader/segments.ts` (DOM to sentences). Mark readable content with `data-read` and add `<ListenButton source title />`; code blocks are announced, not read. Wrap long texts in `className="reading" style={useReadingStyle()}` for the text size setting |
| Layout | `AppShell` (sidebar, search, theme/lang toggles, XP chip, floating mentor button) wraps all signed-in routes - pages render only their content |

Design tokens (Tailwind classes): `bg-bg`, `bg-surface`, `bg-surface-2`, `border-border`, `text-fg`, `text-muted`,
`accent`/`accent-soft`/`accent-strong`, `cyan`, `lime`/`lime-soft`, `success`, `warning`, `danger`, `info` (each with
`-soft`), `bg-code-bg`, utilities `text-gradient`, `bg-gradient-brand`, `bg-grid`, `glow`, `card`, font classes
`font-display` / `font-mono`. Track colours come from the API (`track.color`).

## Rules

* Each page file is `src/pages/<Name>.tsx` with a **default export** (routes are lazy-loaded in `App.tsx`). Replace
  the `// STUB` content. Put page-specific components in `src/components/<feature>/`.
* TanStack Query keys: start with the names invalidated by `useProgressInvalidation` where relevant
  (`dashboard`, `tracks`, `track`, `skills`, `challenges`, `gamification`, `portfolio`, `planner`).
* Loading → `Skeleton`/`Spinner`; errors → `ErrorState` with retry; empty → `EmptyState` with a next action.
* Responsive down to 360 px wide: no horizontal page scroll (CSS grid children need `min-w-0`). Accessible:
  labels, focus states, keyboard use, `aria-*` where needed.
* Honest UI: show `available=false` / runtime-unavailable messages as they are; label self-assessed milestones as
  self-assessed; label the mentor's provider (offline rule-based vs AI model); certificates/achievements are
  platform learning records, not accredited qualifications; interview practice does not guarantee a job.
* Do not edit files owned by other page writers. Shared files you may extend carefully: `src/lib/types.ts`,
  `src/lib/i18n.ts` (append keys only).
* Tests: Vitest + Testing Library in `src/**/*.test.tsx`. Mock the network with `vi.spyOn(globalThis, "fetch")` or by
  mocking `@/lib/api`. Monaco does not run in jsdom - in tests `vi.mock("@/components/code/CodeEditor", ...)` with a
  `<textarea>`.

## Verify

```powershell
cd F:\be-a-programmer\frontend
npx tsc -b            # must be clean
npm test              # all tests green
npx vite --port <your port>   # then try your pages against the running backend (learner / learner12345, admin / admin12345)
```

The backend normally runs at http://localhost:8095. Do not stop it. If it is down, start it with:
`cd F:\be-a-programmer\backend; & "$env:USERPROFILE\tools\jdk-21.0.13+9\bin\java.exe" -jar target\be-a-programmer-backend-1.0.0-SNAPSHOT.jar`
(the first start takes 1-2 minutes on this machine).
