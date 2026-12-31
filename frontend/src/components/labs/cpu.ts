/** The accumulator machine of the lesson "cf-cpu": instructions and data share one memory. */
export type Op = "LOAD" | "ADD" | "SUB" | "STORE" | "JNZ" | "HALT";
export type Cell = number | readonly [Op, number];
export type Phase = "fetch" | "decode" | "execute";

export interface Cpu {
  memory: readonly Cell[];
  pc: number;
  ir: readonly [Op, number] | null;
  acc: number;
  /** What the next click will do. */
  phase: Phase;
  halted: boolean;
  /** Set when the machine fetched data instead of an instruction. */
  crashed: boolean;
  steps: number;
}

export const PROGRAMS = {
  add: [["LOAD", 4], ["ADD", 5], ["STORE", 6], ["HALT", 0], 250, 60, 0],
  // 6 + 6 + 6: adds until the counter in cell 10 reaches 0
  multiply: [["LOAD", 11], ["ADD", 9], ["STORE", 11], ["LOAD", 10], ["SUB", 12], ["STORE", 10], ["JNZ", 0], ["HALT", 0], 0, 6, 3, 0, 1],
  // the HALT is missing, so the machine runs into its own data
  noHalt: [["LOAD", 3], ["ADD", 4], ["STORE", 5], 20, 22, 0],
} as const satisfies Record<string, readonly Cell[]>;
export type ProgramId = keyof typeof PROGRAMS;

export const boot = (memory: readonly Cell[]): Cpu => ({ memory, pc: 0, ir: null, acc: 0, phase: "fetch", halted: false, crashed: false, steps: 0 });

export function step(m: Cpu): Cpu {
  if (m.halted || m.crashed) return m;
  if (m.phase === "fetch") {
    const cell = m.memory[m.pc];
    if (cell === undefined || typeof cell === "number") return { ...m, crashed: true };
    return { ...m, ir: cell, pc: m.pc + 1, phase: "decode", steps: m.steps + 1 };
  }
  if (m.phase === "decode") return { ...m, phase: "execute" };
  const [op, address] = m.ir!;
  const value = m.memory[address];
  const n = typeof value === "number" ? value : 0;
  const next: Cpu = { ...m, phase: "fetch" };
  switch (op) {
    case "LOAD":
      return { ...next, acc: n };
    case "ADD":
      return { ...next, acc: m.acc + n };
    case "SUB":
      return { ...next, acc: m.acc - n };
    case "STORE":
      return { ...next, memory: m.memory.map((c, i) => (i === address ? m.acc : c)) };
    case "JNZ":
      return m.acc !== 0 ? { ...next, pc: address } : next;
    case "HALT":
      return { ...next, halted: true };
  }
}

/** Runs to the end; the limit stops a program that never halts. */
export function runAll(m: Cpu, limit = 3000): Cpu {
  let c = m;
  for (let i = 0; i < limit && !c.halted && !c.crashed; i++) c = step(c);
  return c;
}
