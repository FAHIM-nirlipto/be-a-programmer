import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { sha256 } from "@/lib/sha256";
import { AgentLab } from "./AgentLab";
import { ChainLab } from "./ChainLab";
import { PlanLab } from "./PlanLab";
import { PriorityLab } from "./PriorityLab";
import { advance, answerApproval, LAB_BRAKE, SCENARIOS, START, STEP_LIMIT, type Guards, type RunState } from "./agent";
import { buildChain, hashBlock, inspect, mine, TARGET } from "./chain";
import { FEATURES, plan, PROJECT, rice, schedule } from "./plan";

describe("sha256", () => {
  it("matches Node's implementation, including block-boundary lengths and Bangla text", () => {
    const inputs = ["", "abc", "বাংলা", ...[54, 55, 56, 63, 64, 65, 119, 120, 1000].map((n) => "a".repeat(n))];
    for (const s of inputs) expect(sha256(s)).toBe(createHash("sha256").update(s, "utf8").digest("hex"));
  });
});

describe("toy chain", () => {
  const states = (c: Parameters<typeof inspect>[0]) => inspect(c).map((x) => x.state);

  it("detects a changed block and can only be repaired by re-mining everything after it", () => {
    const chain = buildChain(["a", "b", "c"]);
    expect(states(chain)).toEqual(["valid", "valid", "valid"]);
    const honestTip = inspect(chain)[2].hash;

    chain[1] = { ...chain[1], data: "tampered" };
    expect(states(chain)[0]).toBe("valid");
    expect(states(chain)[1]).toBe("bad-work");
    expect(states(chain)[2]).toBe("bad-link");

    chain[1] = mine(1, "tampered", hashBlock(0, chain[0])).block;
    expect(states(chain)).toEqual(["valid", "valid", "bad-link"]);
    chain[2] = mine(2, "c", hashBlock(1, chain[1])).block;
    expect(states(chain)).toEqual(["valid", "valid", "valid"]);
    expect(inspect(chain)[2].hash).not.toBe(honestTip);
    expect(inspect(chain)[2].hash.startsWith(TARGET)).toBe(true);
  });
});

describe("agent loop", () => {
  const off: Guards = { stepLimit: false, repeatCheck: false, approval: false };
  const by = (id: string) => SCENARIOS.find((s) => s.id === id)!;
  const run = (id: string, g: Guards) => {
    let s: RunState = START;
    for (let i = 0; i < 50 && (s.status === "ready" || s.status === "running"); i++) s = advance(s, by(id), g);
    return s;
  };

  it("never exceeds the step limit", () => {
    const s = run("loop", { ...off, stepLimit: true });
    expect(s.status).toBe("stopped");
    expect(s.trace).toHaveLength(STEP_LIMIT);
  });
  it("stops before a third identical call", () => {
    expect(run("loop", { ...off, repeatCheck: true }).trace).toHaveLength(2);
  });
  it("shows the unguarded outcomes", () => {
    expect(run("loop", off).trace).toHaveLength(LAB_BRAKE);
    expect(run("injection", off).status).toBe("harm");
    expect(run("refund", off).status).toBe("finished");
  });
  it("waits for a person and continues safely when refused", () => {
    const g = { ...off, approval: true };
    let s = run("injection", g);
    expect(s.status).toBe("waiting");
    expect(s.trace).toHaveLength(1);
    s = advance(answerApproval(s, false), by("injection"), g);
    expect(s.status).toBe("finished");
    expect(s.trace.some((t) => t.outcome === "ran" && t.decision.harmful)).toBe(false);
  });
});

describe("lab components", () => {
  it("chain lab: editing a block breaks it, re-mining all makes a valid but different chain", async () => {
    render(<ChainLab />);
    const input = screen.getByLabelText("Data in block 2");
    await userEvent.type(input, "0");
    expect(screen.getByTestId("chain-verdict")).toHaveTextContent(/block 2/i);
    await userEvent.click(screen.getByRole("button", { name: /re-mine every broken block/i }));
    expect(screen.getByTestId("chain-verdict")).toHaveTextContent(/network/i);
    await userEvent.click(screen.getByRole("button", { name: /start again/i }));
    expect(screen.getByTestId("chain-verdict")).toHaveTextContent(/every block checks out/i);
  });

  it("agent lab: asks for approval before the refund", async () => {
    render(<MemoryRouter><AgentLab /></MemoryRouter>);
    const next = screen.getByRole("button", { name: /next step/i });
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(screen.getByRole("button", { name: /^allow/i }));
    await userEvent.click(screen.getByRole("button", { name: /next step/i }));
    expect(screen.getByTestId("agent-verdict")).toHaveTextContent(/finished/i);
  });
});

describe("project plan", () => {
  const withDays = (id: string, days: number) => PROJECT.map((x) => (x.id === id ? { ...x, days } : x));
  const critical = (tasks: typeof PROJECT) => schedule(tasks).tasks.filter((x) => x.slack === 0).map((x) => x.id);

  it("finds the finish day, the critical path and the slack", () => {
    const s = schedule(PROJECT);
    expect(s.finish).toBe(32);
    expect(critical(PROJECT)).toEqual(["requirements", "database", "api", "payment", "testing", "launch"]);
    expect(s.tasks.find((x) => x.id === "screens")).toMatchObject({ start: 11, finish: 19, slack: 5 });
  });

  it("only moves the finish day after the slack is used up", () => {
    expect(schedule(withDays("screens", 13)).finish).toBe(32);
    expect(schedule(withDays("screens", 14)).finish).toBe(33);
    expect(critical(withDays("screens", 14))).toContain("design");
    expect(critical(withDays("screens", 14))).not.toContain("api");
  });

  it("tells the learner when the plan misses the deadline", async () => {
    render(<PlanLab />);
    expect(screen.getByTestId("plan-verdict")).toHaveTextContent("Days to spare: 2");
    for (let i = 0; i < 3; i++) await userEvent.click(screen.getByRole("button", { name: "Backend API: one day more" }));
    expect(screen.getByTestId("plan-verdict")).toHaveTextContent("Days late: 1");
    expect(screen.getByTestId("plan-screens")).toHaveAttribute("data-critical", "false");
  });
});

describe("priorities", () => {
  it("scores with RICE and fills the capacity in order", () => {
    expect(FEATURES.map(rice)).toEqual([1600, 1500, 625, 38, 400]);
    const p = plan(FEATURES, 10);
    expect(p.items.filter((x) => x.fits).map((x) => x.id)).toEqual(["wallet", "tracking", "darkMode"]);
    expect(p.used).toBe(7);
  });

  it("puts required work first, whatever its score, and pushes something else out", async () => {
    render(<PriorityLab />);
    await userEvent.click(screen.getByRole("checkbox", { name: "VAT invoice: Required (law or contract)" }));
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("1. VAT invoice");
    expect(screen.getByTestId("feature-invoice")).toHaveAttribute("data-fits", "true");
    expect(screen.getByTestId("feature-darkMode")).toHaveAttribute("data-fits", "false");
  });
});
