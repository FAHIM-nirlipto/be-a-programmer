import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { MentorDrawer } from "./MentorDrawer";
import { usePrefs } from "@/stores/prefs";
import { useMentor } from "@/stores/mentor";
import { suggestedPrompts, useMentorSession } from "./modes";

const status = {
  activeProvider: "rule-based",
  activeLabel: "Offline mentor (rule-based)",
  aiAvailable: false,
  providers: [],
  modes: [],
};

function json(body: unknown, init: ResponseInit = { status: 200 }) {
  return new Response(JSON.stringify(body), { ...init, headers: { "Content-Type": "application/json" } });
}

function setup() {
  const calls: { url: string; method: string; body: unknown }[] = [];
  let n = 0;
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, method, body });
    if (url.endsWith("/api/mentor/status")) return json(status);
    if (url.endsWith("/api/mentor/chat")) {
      n++;
      return json({
        conversationId: 42,
        reply: n === 1 ? "Start by **reading the error** line by line." : "Second answer",
        provider: "Offline mentor (rule-based)",
        aiGenerated: false,
        notice: n === 2 ? "The AI model is not reachable right now (timeout), so the offline mentor answered." : null,
      });
    }
    return json({ error: { code: "NOT_FOUND", message: "nope" } }, { status: 404 });
  });
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <MentorDrawer />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return calls;
}

describe("suggested prompts", () => {
  it("are Bangla in the Bangla interface", () => {
    expect(suggestedPrompts({ challengeId: "x" }, "bn")[0]).toBe("আমাকে একটি হিন্ট দিন");
    expect(suggestedPrompts({ challengeId: "x", code: "1" })).toHaveLength(suggestedPrompts({ challengeId: "x", code: "1" }, "bn").length);
  });
});

describe("MentorDrawer", () => {
  beforeEach(() => {
    useMentor.setState({ context: {}, pendingQuestion: null });
    useMentorSession.setState({ mode: null, resetToken: 0 });
    usePrefs.setState({ mentorOpen: true });
  });
  afterEach(() => vi.restoreAllMocks());

  it("shows the provider label, sends a message with Enter and renders the reply", async () => {
    const calls = setup();
    expect(await screen.findByText("Offline mentor (rule-based)")).toBeInTheDocument();

    const box = screen.getByLabelText("Message the mentor");
    await userEvent.type(box, "Why does my loop never end?{Enter}");

    expect(await screen.findByText("reading the error")).toBeInTheDocument();
    expect(screen.getByText("Why does my loop never end?")).toBeInTheDocument();
    expect(screen.getByText("Answered by: Offline mentor (rule-based)")).toBeInTheDocument();
    const chat = calls.find((c) => c.url.endsWith("/api/mentor/chat"));
    expect(chat?.method).toBe("POST");
    expect(chat?.body).toMatchObject({ message: "Why does my loop never end?", mode: "BEGINNER_TEACHER" });

    // Second message keeps the conversation and shows the offline-fallback notice.
    await userEvent.type(box, "And now?{Enter}");
    expect(await screen.findByText("Second answer")).toBeInTheDocument();
    const second = calls.filter((c) => c.url.endsWith("/api/mentor/chat"))[1];
    expect(second?.body).toMatchObject({ conversationId: 42, message: "And now?" });
    expect(screen.getByText(/offline mentor answered/)).toBeInTheDocument();
  });

  it("Shift+Enter adds a newline instead of sending", async () => {
    const calls = setup();
    const box = screen.getByLabelText("Message the mentor");
    await userEvent.type(box, "line one{Shift>}{Enter}{/Shift}line two");
    expect((box as HTMLTextAreaElement).value).toBe("line one\nline two");
    expect(calls.some((c) => c.url.endsWith("/api/mentor/chat"))).toBe(false);
  });

  it("sends the pending question automatically and includes page context", async () => {
    useMentor.setState({
      context: { challengeId: "py-loops-ch-sum", language: "python", code: "print(1)" },
      pendingQuestion: "Give me a hint",
    });
    const calls = setup();
    expect(await screen.findByText("reading the error")).toBeInTheDocument();
    expect(screen.getByText("Challenge: Py Loops Ch Sum")).toBeInTheDocument();
    const chat = calls.find((c) => c.url.endsWith("/api/mentor/chat"));
    expect(chat?.body).toMatchObject({ message: "Give me a hint", context: { challengeId: "py-loops-ch-sum", code: "print(1)" } });
    expect(useMentor.getState().pendingQuestion).toBeNull();
  });

  it("closes on Escape", async () => {
    setup();
    await userEvent.keyboard("{Escape}");
    expect(usePrefs.getState().mentorOpen).toBe(false);
  });
});
