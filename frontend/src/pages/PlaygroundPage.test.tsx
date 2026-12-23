import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi, renderRoute, RUNTIMES_OK } from "@/components/challenge/test-utils";
import PlaygroundPage from "./PlaygroundPage";

vi.mock("@/components/code/CodeEditor", () => ({
  CodeEditor: ({ value, onChange, ariaLabel }: { value: string; onChange?: (v: string) => void; ariaLabel?: string }) => (
    <textarea aria-label={ariaLabel ?? "code"} value={value} onChange={(e) => onChange?.(e.target.value)} />
  ),
}));

describe("PlaygroundPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("runs code prefilled from the URL and shows the real output", async () => {
    const { calls } = mockApi({
      "GET /run/runtimes": RUNTIMES_OK,
      "GET /run/snippets": [],
      "POST /run": { status: "OK", stdout: "hi from python\n", stderr: "", exitCode: 0, durationMs: 42, truncated: false, engine: "local", verified: true },
    });
    const user = userEvent.setup();
    renderRoute(<PlaygroundPage />, { path: "/playground", url: "/playground?lang=python&code=print(%22hi%22)" });

    expect(screen.getByLabelText("python playground editor")).toHaveValue('print("hi")');
    await user.type(screen.getByLabelText("Input (stdin)"), "Mina");
    await user.click(screen.getByRole("button", { name: /^Run$/ }));

    const out = await screen.findByTestId("run-output");
    expect(out).toHaveTextContent("hi from python");
    expect(out).toHaveTextContent("42 ms");
    const run = calls.find((c) => c.method === "POST" && c.path === "/run");
    expect(run?.body).toMatchObject({ language: "python", code: 'print("hi")', stdin: "Mina" });
  });

  it("shows the unavailable-runtime message with an install hint and disables Run", async () => {
    mockApi({
      "GET /run/runtimes": {
        ...RUNTIMES_OK,
        runtimes: { ...RUNTIMES_OK.runtimes, java: { language: "java", available: false, version: null, detail: "No JDK found (javac missing)" } },
      },
      "GET /run/snippets": [],
    });
    renderRoute(<PlaygroundPage />, { path: "/playground", url: "/playground?lang=java" });

    const alert = await screen.findByTestId("runtime-unavailable");
    expect(alert).toHaveTextContent("Java is not available on this server");
    expect(alert).toHaveTextContent("No JDK found (javac missing)");
    expect(alert).toHaveTextContent(/Install a JDK/);
    expect(screen.getByRole("button", { name: /^Run$/ })).toBeDisabled();
    for (const label of ["C", "C++", "Go", "PHP"]) expect(screen.getByRole("radio", { name: new RegExp(`^${label.replace(/\+/g, "\\+")}(\\s|$)`) })).toBeInTheDocument();
  });
});
