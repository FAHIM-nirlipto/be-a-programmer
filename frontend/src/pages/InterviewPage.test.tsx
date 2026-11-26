import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import InterviewPage from "./InterviewPage";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("InterviewPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("submits a practice answer and shows key-point feedback with the model answer", async () => {
    let posted: unknown = null;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith("/api/interview/banks")) return json([]);
      if (url.endsWith("/api/interview/banks/python")) {
        return json({
          id: "python",
          title: "Python Developer Interview",
          trackId: "python",
          questions: [
            { id: "q1", type: "concept", difficulty: "easy", question: "What is the difference between `is` and `==`?", challenge: null, answered: false },
            { id: "q2", type: "coding", difficulty: "hard", question: "Write a retry decorator.", challenge: "py-retry", answered: false },
          ],
        });
      }
      if (url.endsWith("/api/interview/banks/python/questions/q1/answer")) {
        posted = JSON.parse(String(init?.body));
        return json({
          coverage: 67,
          covered: ["is compares identity", "== compares equality"],
          missed: ["use is for None"],
          modelAnswer: "`is` checks **identity**; `==` checks equality.",
          challenge: "py-identity",
          xp: 0,
        });
      }
      return json({ error: { code: "NOT_FOUND", message: "nope" } }, 404);
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={["/interview?bank=python"]}>
          <InterviewPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Python Developer Interview")).toBeInTheDocument();
    expect(screen.getByText(/does not guarantee a job/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Your answer"), "is compares identity while == compares equality");
    await userEvent.click(screen.getByRole("radio", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Submit answer" }));

    expect(await screen.findByText("67%")).toBeInTheDocument();
    expect(posted).toEqual({ answer: "is compares identity while == compares equality", selfScore: 4 });
    expect(screen.getByRole("meter", { name: "Key-point coverage" })).toHaveAttribute("aria-valuenow", "67");
    expect(screen.getByText("is compares identity")).toBeInTheDocument();
    expect(screen.getByText("use is for None")).toBeInTheDocument();
    expect(screen.getByText("identity")).toBeInTheDocument(); // model answer Markdown (bold)
    expect(screen.getByRole("link", { name: /Practise it in code/ })).toHaveAttribute("href", "/challenges/py-identity");
  });

  it("filters questions by type", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/api/interview/banks/python")) {
        return json({
          id: "python",
          title: "Python Developer Interview",
          trackId: "python",
          questions: [
            { id: "q1", type: "concept", difficulty: "easy", question: "Concept question", answered: false },
            { id: "q2", type: "coding", difficulty: "hard", question: "Coding question", answered: false },
          ],
        });
      }
      return json([]);
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={["/interview?bank=python"]}>
          <InterviewPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(await screen.findByText("Concept question")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "coding" }));
    await waitFor(() => expect(screen.getByText("Coding question")).toBeInTheDocument());
    expect(screen.queryByText("Concept question")).not.toBeInTheDocument();
  });
});
