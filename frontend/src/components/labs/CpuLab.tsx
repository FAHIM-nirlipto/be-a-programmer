import { useState } from "react";
import { FastForward, RotateCcw, StepForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/misc";
import { useT, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { boot, PROGRAMS, runAll, step, type Cell, type Cpu, type Phase, type ProgramId } from "./cpu";

const PHASES: Phase[] = ["fetch", "decode", "execute"];
const text = (c: Cell) => (typeof c === "number" ? String(c) : c[0] === "HALT" ? "HALT" : `${c[0]} ${c[1]}`);

/** What happened in the step that led to this state. */
function explain(m: Cpu): { key: MessageKey; vars?: Record<string, string | number> } {
  if (m.crashed) return { key: "labs.cpu.say.crashed", vars: { pc: m.pc } };
  if (m.halted) return { key: "labs.cpu.say.halted", vars: { steps: m.steps } };
  if (!m.ir) return { key: "labs.cpu.say.ready" };
  const vars = { op: text(m.ir), address: m.ir[1], pc: m.pc, acc: m.acc };
  if (m.phase === "decode") return { key: "labs.cpu.say.fetched", vars };
  if (m.phase === "execute") return { key: `labs.cpu.say.decoded.${m.ir[0]}` as MessageKey, vars };
  return { key: `labs.cpu.say.done.${m.ir[0]}` as MessageKey, vars };
}

/** Step through fetch, decode and execute, with the machine of the CPU lesson. */
export function CpuLab() {
  const t = useT();
  const [program, setProgram] = useState<ProgramId>("add");
  const [cpu, setCpu] = useState(() => boot(PROGRAMS.add));
  const load = (p: ProgramId) => {
    setProgram(p);
    setCpu(boot(PROGRAMS[p]));
  };
  const over = cpu.halted || cpu.crashed;
  const fresh = cpu.steps === 0 && !cpu.crashed;
  const say = explain(cpu);
  const running = cpu.phase === "fetch" ? cpu.pc : cpu.pc - 1;

  const register = (name: string, value: string, hint: string) => (
    <div className="rounded-xl border border-border bg-surface p-3">
      <p className="text-xs text-muted">{hint}</p>
      <p className="mt-0.5 flex items-baseline justify-between gap-2 font-mono">
        <span className="text-sm font-semibold">{name}</span>
        <span data-testid={`reg-${name}`} className="text-lg font-bold tabular-nums">
          {value}
        </span>
      </p>
    </div>
  );

  return (
    <div className="min-w-0 space-y-5">
      <Segmented<ProgramId>
        label={t("labs.cpu.program")}
        value={program}
        onChange={load}
        options={(Object.keys(PROGRAMS) as ProgramId[]).map((p) => ({ value: p, label: t(`labs.cpu.program.${p}` as MessageKey) }))}
        className="max-w-full flex-wrap"
      />
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <ol className="flex gap-2">
            {PHASES.map((p) => (
              <li key={p} aria-current={!over && cpu.phase === p ? "step" : undefined} className={cn("flex-1 rounded-xl px-2 py-2 text-center text-sm font-medium", !over && cpu.phase === p ? "bg-accent text-accent-fg" : "bg-surface-2 text-muted")}>
                {t(`labs.cpu.phase.${p}` as MessageKey)}
              </li>
            ))}
          </ol>
          <div className="grid gap-3 sm:grid-cols-3">
            {register("PC", String(cpu.pc), t("labs.cpu.pc"))}
            {register("IR", cpu.ir ? text(cpu.ir) : "-", t("labs.cpu.ir"))}
            {register("ACC", String(cpu.acc), t("labs.cpu.acc"))}
          </div>
          <p data-testid="cpu-say" aria-live="polite" className={cn("min-h-20 rounded-xl p-4 text-sm", cpu.crashed ? "bg-danger-soft text-danger" : cpu.halted ? "bg-success-soft text-success" : "bg-surface-2")}>
            {t(say.key, say.vars)}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="accent" onClick={() => setCpu(step)} disabled={over}>
              <StepForward /> {t("labs.cpu.step")}
            </Button>
            <Button variant="outline" onClick={() => setCpu((c) => runAll(c))} disabled={over}>
              <FastForward /> {t("labs.cpu.runAll")}
            </Button>
            <Button variant="ghost" onClick={() => load(program)}>
              <RotateCcw /> {t("practice.startAgain")}
            </Button>
          </div>
        </div>
        <section className="min-w-0">
          <h3 className="mb-2 text-sm font-semibold">{t("labs.cpu.memory")}</h3>
          <ol className="divide-y divide-border rounded-xl border border-border bg-surface font-mono text-sm">
            {cpu.memory.map((c, i) => {
              const active = !cpu.halted && i === running;
              const used = cpu.phase === "execute" && cpu.ir![0] !== "HALT" && cpu.ir![1] === i;
              return (
                <li key={i} className={cn("flex items-center gap-3 px-4 py-1.5", active && "bg-accent-soft", used && "bg-info-soft")}>
                  <span className="w-6 text-right text-muted">{i}</span>
                  {typeof c === "number" && fresh ? (
                    <input
                      type="number"
                      value={c}
                      aria-label={t("labs.cpu.cell", { address: i })}
                      onChange={(e) => {
                        const n = Math.max(-999, Math.min(999, Math.trunc(Number(e.target.value)) || 0));
                        setCpu((m) => ({ ...m, memory: m.memory.map((v, k) => (k === i ? n : v)) }));
                      }}
                      className="w-20 rounded-md border border-border bg-surface px-2 py-0.5"
                    />
                  ) : (
                    <span data-testid={`cell-${i}`} className={typeof c === "number" ? "" : "font-semibold"}>
                      {text(c)}
                    </span>
                  )}
                  <span className="ml-auto font-sans text-xs text-muted">{t(typeof c === "number" ? "labs.cpu.data" : "labs.cpu.instruction")}</span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
