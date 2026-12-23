import { useEffect, useRef, useState } from "react";
import { Ban, CircleStop, Flag, Pause, Play, RotateCcw, ShieldAlert, SkipForward, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented, Switch } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { useT, type MessageKey } from "@/lib/i18n";
import { advance, agentText, answerApproval, SCENARIOS, START, STEP_LIMIT, type Guards, type RunState } from "./agent";

const GUARDS: { key: keyof Guards; labelKey: MessageKey; hintKey: MessageKey }[] = [
  { key: "stepLimit", labelKey: "practice.agentLab.guard.stepLimit", hintKey: "practice.agentLab.guard.stepLimitHint" },
  { key: "repeatCheck", labelKey: "practice.agentLab.guard.repeatCheck", hintKey: "practice.agentLab.guard.repeatCheckHint" },
  { key: "approval", labelKey: "practice.agentLab.guard.approval", hintKey: "practice.agentLab.guard.approvalHint" },
];

/** Step through an agent loop and switch its guards on and off. The model is a script, so results repeat. */
export function AgentLab({ compact }: { compact?: boolean }) {
  const t = useT();
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [guards, setGuards] = useState<Guards>({ stepLimit: true, repeatCheck: true, approval: true });
  const [run, setRun] = useState<RunState>(START);
  const [playing, setPlaying] = useState(false);
  const traceBox = useRef<HTMLOListElement>(null);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const active = run.status === "ready" || run.status === "running";

  useEffect(() => {
    if (!playing || !active) return;
    const id = setTimeout(() => setRun((r) => advance(r, scenario, guards)), 900);
    return () => clearTimeout(id);
  }, [playing, active, run, scenario, guards]);

  useEffect(() => {
    const el = traceBox.current;
    if (el) el.scrollTop = el.scrollHeight; // scrolls the trace only, never the page
  }, [run]);

  const restart = () => {
    setRun(START);
    setPlaying(false);
  };

  const controls = (
    <div className="flex flex-wrap gap-2">
      <Button variant="accent" size="sm" disabled={!active} onClick={() => setRun((r) => advance(r, scenario, guards))}>
        <SkipForward /> {t("practice.agentLab.nextStep")}
      </Button>
      <Button variant="outline" size="sm" disabled={!active} onClick={() => setPlaying((p) => !p)}>
        {playing && active ? <Pause /> : <Play />} {playing && active ? t("practice.agentLab.pause") : t("practice.agentLab.runIt")}
      </Button>
      <Button variant="ghost" size="sm" onClick={restart}>
        <RotateCcw /> {t("practice.startAgain")}
      </Button>
    </div>
  );

  return (
    <div className="min-w-0">
      <Segmented
        label={t("practice.agentLab.scenario")}
        size="sm"
        value={scenarioId}
        onChange={(id) => {
          setScenarioId(id);
          restart();
        }}
        options={SCENARIOS.map((s) => ({ value: s.id, label: agentText(s.label, t) }))}
      />
      <div className={cn("mt-4 grid gap-4", !compact && "lg:grid-cols-[17rem_1fr]")}>
        <fieldset className={cn("min-w-0", compact ? "flex flex-wrap gap-x-5 gap-y-2" : "space-y-3 rounded-xl border border-border p-4")}>
          <legend className={cn("text-sm font-semibold", compact ? "sr-only" : "px-1")}>{t("practice.agentLab.guards")}</legend>
          {GUARDS.map((g) => (
            <label key={g.key} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Switch
                checked={guards[g.key]}
                aria-label={t(g.labelKey, { n: STEP_LIMIT })}
                onCheckedChange={(on) => {
                  setGuards((v) => ({ ...v, [g.key]: on }));
                  restart();
                }}
              />
              <span>
                <span className="font-medium">{t(g.labelKey, { n: STEP_LIMIT })}</span>
                {!compact && <span className="block text-xs text-muted">{t(g.hintKey)}</span>}
              </span>
            </label>
          ))}
          {!compact && <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">{agentText(scenario.lesson, t)}</p>}
        </fieldset>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface">
          <p className="border-b border-border px-4 py-3 text-sm">
            <span className="font-semibold">{t("practice.agentLab.goal")} </span>
            {agentText(scenario.goal, t)}
          </p>
          <ol ref={traceBox} aria-label={t("practice.agentLab.traceAria")} tabIndex={0} className={cn("overflow-y-auto px-4 py-1", compact ? "h-52" : "h-80")}>
            {run.trace.length === 0 && <li className="py-6 text-sm text-muted">{t("practice.agentLab.traceEmpty")}</li>}
            {run.trace.map((e) => (
              <li key={e.step} className="flex gap-3 border-b border-border/60 py-3 text-sm last:border-0">
                <span className="w-4 shrink-0 pt-0.5 text-right font-mono text-xs text-muted">{e.step}</span>
                <div className="min-w-0 space-y-1">
                  <p className="text-muted">{agentText(e.decision.thought, t)}</p>
                  {e.outcome === "final" ? (
                    <p className="flex gap-2 font-medium"><Flag className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {agentText(e.decision.final ?? "", t)}</p>
                  ) : (
                    <>
                      <p className="flex gap-2 font-mono text-[13px]">
                        {e.outcome === "denied" ? <Ban className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden /> : <Wrench className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />}
                        <span className="min-w-0 break-words">{e.decision.tool}({e.decision.args})</span>
                      </p>
                      <p className={cn("pl-6 text-[13px]", e.outcome === "denied" && "text-danger")}>{e.outcome === "denied" ? t("practice.agentLab.refused") : agentText(e.decision.result ?? "", t)}</p>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div className="border-t border-border bg-surface-2/50 px-4 py-3">
            {run.status === "waiting" && run.pending ? (
              <div className="flex flex-wrap items-center gap-3" role="alert">
                <p className="flex min-w-0 flex-1 basis-52 gap-2 text-sm">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                  <span>{t("practice.agentLab.wants")} <code className="font-mono">{run.pending.tool}({run.pending.args})</code></span>
                </p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setRun((r) => answerApproval(r, true))}>{t("practice.agentLab.allow")}</Button>
                  <Button size="sm" variant="outline" onClick={() => setRun((r) => answerApproval(r, false))}>{t("practice.agentLab.refuse")}</Button>
                </div>
              </div>
            ) : (
              controls
            )}
            {run.reason && (
              <p data-testid="agent-verdict" role="status" className={cn("mt-3 flex gap-2 text-sm font-medium", run.status === "harm" ? "text-danger" : run.status === "stopped" ? "text-warning" : "text-success")}>
                {run.status === "finished" ? <Flag className="mt-0.5 size-4 shrink-0" aria-hidden /> : <CircleStop className="mt-0.5 size-4 shrink-0" aria-hidden />}
                {agentText(run.reason, t)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
