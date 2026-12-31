import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { solve } from "./circuit";
import { CircuitLab } from "./CircuitLab";
import { boot, PROGRAMS, runAll, step } from "./cpu";
import { CpuLab } from "./CpuLab";
import { EMPTY_REPO, MISSIONS, run, type Repo } from "./git";
import { GitLab } from "./GitLab";
import { formatIp, parseIp, sameSubnet, subnet } from "./subnet";
import { SubnetLab } from "./SubnetLab";

function play(lines: string[], from: Repo = EMPTY_REPO) {
  return lines.reduce((r, l) => run(r.repo, l), { repo: from, output: "", ok: true });
}
const START = ["git init", "echo one > a.txt", "git add .", 'git commit -m "first"'];

describe("git lab", () => {
  it("needs a repository and something staged", () => {
    expect(run(EMPTY_REPO, "git status").output).toContain("not a git repository");
    const r = play(["git init", "echo hi > a.txt", 'git commit -m "x"']);
    expect(r.ok).toBe(false);
    expect(r.output).toContain("untracked files present");
    expect(play(START).repo.commits).toHaveLength(1);
    expect(play([...START, "git status"]).output).toContain("working tree clean");
  });

  it("commits what was staged, not what is on disk now", () => {
    const { repo } = play(["git init", "echo one > a.txt", "git add a.txt", "echo two > a.txt", 'git commit -m "first"']);
    expect(repo.commits[0]!.tree["a.txt"]).toBe("one");
    expect(run(repo, "git status").output).toContain("Changes not staged for commit");
  });

  it("fast-forwards when main did not move, and makes a merge commit when it did", () => {
    const ff = play([...START, "git switch -c x", "echo two > b.txt", "git add .", 'git commit -m "b"', "git switch main", "git merge x"]);
    expect(ff.output).toContain("Fast-forward");
    expect(ff.repo.commits).toHaveLength(2);
    expect(ff.repo.work["b.txt"]).toBe("two");

    const real = play([...START, "git switch -c x", "echo two > b.txt", "git add .", 'git commit -m "b"', "git switch main", "echo c > c.txt", "git add .", 'git commit -m "c"', "git merge x"]);
    expect(real.ok).toBe(true);
    expect(real.repo.commits.at(-1)!.parents).toHaveLength(2);
    expect(Object.keys(real.repo.work).sort()).toEqual(["a.txt", "b.txt", "c.txt"]);
    expect(real.repo.done).not.toContain("resolve");
  });

  const CONFLICT = [...START, "git switch -c x", "echo x > a.txt", "git add .", 'git commit -m "x"', "git switch main", "echo m > a.txt", "git add .", 'git commit -m "m"', "git merge x"];

  it("stops at a conflict until it is resolved", () => {
    const c = play(CONFLICT);
    expect(c.output).toContain("CONFLICT (content): Merge conflict in a.txt");
    expect(c.repo.work["a.txt"]).toContain("<<<<<<< HEAD\nm\n=======\nx\n>>>>>>> x");
    expect(run(c.repo, 'git commit -m "early"').ok).toBe(false);
    expect(run(c.repo, "git switch x").ok).toBe(false);
    const done = play(["echo both > a.txt", "git add a.txt", 'git commit -m "merge"'], c.repo);
    expect(done.repo.merging).toBeNull();
    expect(done.repo.commits.at(-1)!.parents).toHaveLength(2);
    expect([...done.repo.done].sort()).toEqual([...MISSIONS].sort());
  });

  it("aborts a merge back to the state before it", () => {
    const { repo } = play([...CONFLICT, "git merge --abort"]);
    expect(repo.work["a.txt"]).toBe("m");
    expect(run(repo, "git status").output).toContain("working tree clean");
  });

  it("refuses to switch when uncommitted work would be lost", () => {
    const r = play([...START, "git switch -c x", "echo x > a.txt", "git add .", 'git commit -m "x"', "echo unsaved > a.txt", "git switch main"]);
    expect(r.ok).toBe(false);
    expect(r.repo.head).toBe("x");
    expect(r.repo.work["a.txt"]).toBe("unsaved");
  });

  it("ticks off missions in the page", async () => {
    const user = userEvent.setup();
    render(<GitLab />);
    const box = screen.getByLabelText("Command");
    for (const line of START) await user.type(box, `${line}{Enter}`);
    expect(screen.getByTestId("mission-commit")).toHaveAttribute("data-done", "true");
    expect(screen.getByTestId("mission-branch")).toHaveAttribute("data-done", "false");
    expect(screen.getByTestId("git-graph")).toHaveTextContent("HEAD → main");
    await user.type(box, "{ArrowUp}");
    expect(box).toHaveValue(START.at(-1));
  });
});

describe("subnet lab", () => {
  const ip = (s: string) => parseIp(s)!;
  it("computes masks and ranges, also above 127.x where 32-bit numbers turn negative", () => {
    const s = subnet(ip("192.168.10.77"), 26);
    expect([s.mask, s.network, s.broadcast, s.first, s.last].map(formatIp)).toEqual(["255.255.255.192", "192.168.10.64", "192.168.10.127", "192.168.10.65", "192.168.10.126"]);
    expect(s.hosts).toBe(62);
    expect(subnet(ip("10.0.0.1"), 8).hosts).toBe(16777214);
    expect(subnet(ip("10.0.0.1"), 31).hosts).toBe(2);
    expect(sameSubnet(ip("192.168.10.77"), ip("192.168.10.130"), 24)).toBe(true);
    expect(sameSubnet(ip("192.168.10.77"), ip("192.168.10.130"), 25)).toBe(false);
  });
  it("rejects text that is not an address", () => {
    for (const bad of ["", "1.2.3", "1.2.3.256", "1.2.3.4.5", "01.2.3.4", "a.b.c.d"]) expect(parseIp(bad)).toBeNull();
  });
  it("shows an error instead of a result for a wrong address", async () => {
    render(<SubnetLab />);
    expect(screen.getByTestId("subnet-verdict")).toHaveTextContent("Same network");
    await userEvent.type(screen.getByLabelText("IP address"), "9");
    expect(screen.getByText(/four numbers/)).toBeInTheDocument();
    expect(screen.queryByTestId("subnet-verdict")).toBeNull();
  });
});

describe("circuit lab", () => {
  it("uses the voltage that is left for the resistor", () => {
    expect(solve(5, 330, "red").currentMa).toBeCloseTo(9.09, 2);
    expect(solve(5, 330, "red").verdict).toBe("good");
    expect(solve(2, 47, "red").verdict).toBe("off");
    expect(solve(9, 100, "red")).toMatchObject({ verdict: "tooMuch", smallestSafe: 470 });
    expect(solve(12, 10000, "blue").verdict).toBe("dim");
  });
  it("warns in the page", async () => {
    render(<CircuitLab />);
    await userEvent.selectOptions(screen.getByLabelText("Resistor"), "47");
    expect(screen.getByTestId("circuit-current")).toHaveTextContent("63.8 mA");
    expect(screen.getByTestId("circuit-verdict")).toHaveTextContent("Use at least 150 Ω");
  });
});

describe("cpu lab", () => {
  it("adds and multiplies", () => {
    expect(runAll(boot(PROGRAMS.add)).memory[6]).toBe(310);
    const m = runAll(boot(PROGRAMS.multiply));
    expect(m.halted).toBe(true);
    expect(m.memory[11]).toBe(18);
  });
  it("moves the PC while fetching and crashes on data", () => {
    const s = step(boot(PROGRAMS.add));
    expect([s.pc, s.phase]).toEqual([1, "decode"]);
    expect(runAll(boot(PROGRAMS.noHalt))).toMatchObject({ crashed: true, pc: 3 });
  });
  it("stops a program that never halts", () => {
    const endless = PROGRAMS.multiply.map((c, i) => (i === 10 ? 0 : c));
    expect(runAll(boot(endless)).halted).toBe(false);
  });
  it("runs with changed data in the page", async () => {
    render(<CpuLab />);
    const cell = screen.getByLabelText("Value in cell 4");
    await userEvent.clear(cell);
    await userEvent.type(cell, "7");
    await userEvent.click(screen.getByRole("button", { name: /Run to the end/ }));
    expect(screen.getByTestId("reg-ACC")).toHaveTextContent("67");
    expect(screen.getByTestId("cell-6")).toHaveTextContent("67");
  });
});
