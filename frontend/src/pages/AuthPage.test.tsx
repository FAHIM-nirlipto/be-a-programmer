import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import AuthPage from "./AuthPage";
import { useAuth } from "@/stores/auth";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const authRes = {
  accessToken: "tok",
  tokenType: "Bearer",
  expiresIn: 3600,
  user: { id: 1, username: "learner", email: "l@example.org", displayName: "Demo Learner", role: "LEARNER" },
};

function renderAuth(mode: "login" | "register", initial = mode === "login" ? "/login" : "/register", state?: unknown) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[{ pathname: initial, state }]}>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/dashboard" element={<p>DASHBOARD</p>} />
          <Route path="/onboarding" element={<p>ONBOARDING</p>} />
          <Route path="/planner" element={<p>PLANNER</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("AuthPage", () => {
  beforeEach(() => useAuth.getState().clear());
  afterEach(() => vi.restoreAllMocks());

  it("shows validation errors and does not call the API when the login form is empty", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    renderAuth("login");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByText("Enter your username or email")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("validates register fields (username pattern, email, password length)", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    renderAuth("register");
    await userEvent.type(screen.getByLabelText("Username"), "a b");
    await userEvent.type(screen.getByLabelText("Email"), "nope");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await userEvent.click(screen.getByRole("button", { name: /create my free account/i }));
    expect(await screen.findByText("Use letters, digits, dot, dash or underscore")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByText("At least 8 characters")).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("shows API field errors next to the matching field", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      json({ error: { code: "VALIDATION_FAILED", message: "Some fields are invalid.", fields: { email: "is already registered" } } }, 400),
    );
    renderAuth("register");
    await userEvent.type(screen.getByLabelText("Username"), "newbie");
    await userEvent.type(screen.getByLabelText("Email"), "taken@example.org");
    await userEvent.type(screen.getByLabelText("Password"), "longenough1");
    await userEvent.click(screen.getByRole("button", { name: /create my free account/i }));
    expect(await screen.findByText("Is already registered")).toBeInTheDocument();
  });

  it("signs in with the demo account and goes to the dashboard", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(json(authRes));
    renderAuth("login");
    await userEvent.click(screen.getByRole("button", { name: "learner / learner12345" }));
    await userEvent.click(screen.getByRole("button", { name: /^sign in/i }));
    expect(await screen.findByText("DASHBOARD")).toBeInTheDocument();
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(String(url)).toMatch(/\/api\/auth\/login$/);
    expect(JSON.parse(String(init?.body))).toEqual({ username: "learner", password: "learner12345" });
    expect(useAuth.getState().token).toBe("tok");
  });

  it("returns to the page the learner came from", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(json(authRes));
    renderAuth("login", "/login", { from: "/planner" });
    await userEvent.type(screen.getByLabelText("Username or email"), "learner");
    await userEvent.type(screen.getByLabelText("Password"), "learner12345");
    await userEvent.click(screen.getByRole("button", { name: /^sign in/i }));
    expect(await screen.findByText("PLANNER")).toBeInTheDocument();
  });

  it("shows a clear message on wrong credentials", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(json({ error: { code: "UNAUTHORIZED", message: "Bad credentials" } }, 401));
    renderAuth("login");
    await userEvent.type(screen.getByLabelText("Username or email"), "learner");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: /^sign in/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Wrong username/email or password."));
  });

  it("registers and continues to onboarding", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(json(authRes, 201));
    renderAuth("register");
    await userEvent.type(screen.getByLabelText("Username"), "newbie");
    await userEvent.type(screen.getByLabelText("Email"), "new@example.org");
    await userEvent.type(screen.getByLabelText("Password"), "longenough1");
    await userEvent.click(screen.getByRole("button", { name: /create my free account/i }));
    expect(await screen.findByText("ONBOARDING")).toBeInTheDocument();
  });
});
