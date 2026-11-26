# Student Portal (React + TypeScript)

A browser client for the **Student Management API** described in
[`../../API_CONTRACT.md`](../../API_CONTRACT.md). It works unchanged against **either** the
Spring Boot or the Django starter backend - that is the point of having a contract.

Stack (kept small on purpose): Vite, React 19, TypeScript, React Router, TanStack Query, one
hand-written CSS file. Tests: Vitest + Testing Library with a mocked `fetch`.

## Run it

You need Node.js 20+ (tested with Node 24 / npm 11).

```bash
cd starter-projects/full-stack/student-portal-react
npm install
npm run dev          # http://localhost:5173
```

Then start **one** backend on port 8000 (both use the same port, so run only one at a time):

| Backend | Folder | Typical start command |
|---|---|---|
| Java + Spring Boot | `starter-projects/` Spring Boot student API | `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`) |
| Python + Django | `starter-projects/` Django student API | `python manage.py runserver 8000` |

See each backend's own README for the exact folder and setup steps. Sign in with
**admin / admin12345** (can create, edit, delete, enrol) or **student / student12345** (read-only).

Keep the frontend on port **5173**: both backends allow CORS requests from
`http://localhost:5173`. If the browser console shows a CORS error, check the port first.

### Pointing at a different API

The API address comes from `VITE_API_URL` (default `http://localhost:8000`):

```bash
cp .env.example .env.local      # then edit VITE_API_URL
```

Vite reads `.env.local` at start-up, so restart `npm run dev` after changing it.

### Other scripts

| Command | What it does |
|---|---|
| `npm test` | run all tests once (`npm run test:watch` re-runs on save) |
| `npm run typecheck` | TypeScript type check only |
| `npm run build` | type check + production build into `dist/` |
| `npm run preview` | serve the production build locally |

There is no ESLint setup to keep the dependency list short; `npm run typecheck` with `strict`
TypeScript catches most mistakes. Adding ESLint is a good exercise.

## How the app maps to the contract

| Contract | Where in the code | UI |
|---|---|---|
| `POST /api/auth/login` | `authApi.login` in `src/api/endpoints.ts`, `AuthContext.login` | Login page |
| `POST /api/auth/register` (password >= 8) | `authApi.register` | Register page (same rule checked client-side) |
| `Authorization: Bearer <token>` | `request()` in `src/api/http.ts` | added to every protected call |
| `401` on a protected call | `onUnauthorized` -> `AuthContext.logout()` | back to login with "session expired" |
| `403` for non-admin writes | `markWriteForbidden()` | message shown, write buttons hidden |
| `GET /api/students?page&size&sort&search` | `listStudents` + `StudentsPage` | table with server-side paging, sortable headers, debounced search; state lives in the URL |
| `GET /api/students/{id}` | `StudentDetailPage` | details page |
| `POST` / `PUT /api/students` | `StudentFormPage` | one form for create and edit |
| Validation rules | `src/students/validation.ts` | mirrored client-side; server `fieldErrors` shown under the matching input |
| `409` email exists | `StudentFormPage` | shown as an error on the email field |
| `DELETE /api/students/{id}` -> 204 | `StudentsPage`, `StudentDetailPage` | in-page `ConfirmDialog` (no `window.confirm`) |
| `GET/POST /api/courses` | `CoursesPage` | course list; "Add course" for admins |
| `GET/POST /api/students/{id}/enrollments` | `Enrollments` in `StudentDetailPage` | enrolment list; admins pick a course to enrol (409 -> "already enrolled") |
| Error body `{status, message, fieldErrors}` | `ApiError` | one error type everywhere |
| Paged response | `Page<T>` in `src/api/types.ts` | "Page 1 of 3 (57 students)" |

### How the UI knows if you are an admin

The contract's login response has no role field, so the client **reads the JWT payload**
(`src/auth/jwt.ts`). It understands the claim names Spring Security and Django libraries usually
emit: `roles`, `role`, `authorities`, `scope`/`scp`, `groups` and `is_staff`, with or without a
`ROLE_` prefix. If no role claim is present the role is `UNKNOWN` and the write buttons are
shown; the first `403` from the server hides them. Reading a JWT in the browser does **not**
verify it - the UI only decides what to *show*; the server decides what is *allowed*.

### Where the token is kept

In React state (memory) plus `sessionStorage`, so a refresh keeps you signed in but closing the
tab signs you out. The session is dropped when `expiresIn` (seconds) runs out. See the comments
in `src/auth/tokenStorage.ts` for the trade-offs versus `localStorage` and httpOnly cookies.

## Folder structure

```
src/
  main.tsx                 entry point: <BrowserRouter><App/></BrowserRouter>
  App.tsx                  QueryClient, AuthProvider and all routes
  config.ts                API_URL from VITE_API_URL, page size
  styles.css               the only stylesheet (light + dark via CSS variables)
  api/
    types.ts               TypeScript types for every contract JSON shape
    http.ts                fetch wrapper, ApiError, 401 hook, friendly error text
    endpoints.ts           one function per endpoint; createApi(session) adds the token
  auth/
    AuthContext.tsx        token/role state, login, logout, useAuth(), useApi()
    jwt.ts                 read role + username claims from the token
    tokenStorage.ts        sessionStorage helpers with expiry
    RequireAuth.tsx        route guard -> /login
  components/
    Layout.tsx             top bar, navigation, logout
    ConfirmDialog.tsx      accessible confirm dialog
    Status.tsx             Loading / ErrorMessage / EmptyState
  pages/                   LoginPage, RegisterPage
  students/                list, detail + enrolments, form, validation rules
  courses/                 CoursesPage
  test/                    setup.ts and utils.tsx (mockFetch, renderApp, fake tokens)
  **/*.test.ts(x)          tests live next to the code they test
```

## Tests

`npm test` runs 35 tests in 7 files. Nothing talks to a real server: `mockFetch()` in
`src/test/utils.tsx` replaces `fetch` with a tiny in-memory router and records every request,
so tests can check both what the user sees and what was sent (URL, query string, headers, body).
They cover validation, JWT role reading, the HTTP wrapper, login/logout/401, server-side
paging/sorting/search, empty and error states, role-aware UI, delete confirmation, 403 handling,
create/edit with server `fieldErrors` and 409, and enrolments.

## What to learn here

1. **Contract-first development** - `src/api/types.ts` is a direct translation of the contract;
   swapping Spring Boot for Django needs zero frontend changes.
2. **Server state vs UI state** - TanStack Query owns data from the server (caching, loading,
   refetching, invalidation after a mutation); `useState` owns only form inputs and dialogs.
3. **URL as state** - page, sort and search live in the query string, so refresh, back button
   and shared links work.
4. **Validate twice** - fast, friendly checks in the browser; authoritative checks on the server,
   with the server's `fieldErrors` mapped onto the same inputs.
5. **Every screen has three extra states** - loading, empty and error (with retry).
6. **Auth in a SPA** - bearer tokens, logout on 401, hiding vs enforcing permissions (403).
7. **Testing behaviour, not implementation** - tests click and type like a user and assert on
   what is visible, with the network mocked at the `fetch` boundary.

### Exercises

- Add a page-size selector (the URL and API already support `size`).
- Show each student's enrolment count in the table.
- Add "unenrol" - first design the endpoint and add it to the contract and both backends.
- Add ESLint, or Playwright end-to-end tests against a real backend.
