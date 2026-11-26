import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, CheckCircle2, FileWarning, Lightbulb, XCircle } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { ChallengeView, HypothesisResult } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/Markdown";
import { cn } from "@/lib/utils";

export const MISSION_STEPS = ["Read the scenario", "Form a hypothesis", "Inspect & fix", "Run the tests", "Explain the root cause"];

/** Progress indicator for a debugging mission. `done[i]` marks finished steps; `current` is highlighted. */
export function MissionStepper({ current, done, onSelect }: { current: number; done: boolean[]; onSelect?: (i: number) => void }) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="Investigation steps">
      {MISSION_STEPS.map((s, i) => (
        <li key={s}>
          <button
            type="button"
            onClick={() => onSelect?.(i)}
            aria-current={current === i ? "step" : undefined}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              current === i ? "border-accent bg-accent-soft text-accent-strong" : done[i] ? "border-success/40 text-success" : "border-border text-muted hover:text-fg",
            )}
          >
            <span className={cn("grid size-5 place-items-center rounded-full text-[10px] font-bold", done[i] ? "bg-success text-white" : "bg-surface-2")}>
              {done[i] ? <Check className="size-3" /> : i + 1}
            </span>
            {s}
          </button>
        </li>
      ))}
    </ol>
  );
}

export function ScenarioStep({ challenge }: { challenge: ChallengeView }) {
  return (
    <div className="space-y-4">
      {challenge.scenario && <Markdown>{challenge.scenario}</Markdown>}
      {challenge.errorOutput && (
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-danger">
            <FileWarning className="size-4" /> What the users see (read it bottom-up)
          </p>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-danger/30 bg-code-bg p-3.5 font-mono text-[12.5px] leading-5 text-red-300" data-testid="error-output">
            {challenge.errorOutput}
          </pre>
        </div>
      )}
    </div>
  );
}

/** Pick the most likely cause; the backend says whether it is right and why. */
export function HypothesisStep({ challenge, onCorrect, alreadyCorrect }: { challenge: ChallengeView; onCorrect: () => void; alreadyCorrect: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<(HypothesisResult & { index: number }) | null>(null);
  const check = useMutation({
    mutationFn: (index: number) => http.post<HypothesisResult>(`/challenges/${challenge.id}/hypothesis`, { index }),
    onSuccess: (r, index) => {
      setResult({ ...r, index });
      if (r.correct) onCorrect();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        Before touching the code, decide what you think is wrong. A good hypothesis is specific and testable.
        {alreadyCorrect && " (You already found the right hypothesis - feel free to move on.)"}
      </p>
      <div role="radiogroup" aria-label="Hypotheses" className="grid gap-2">
        {(challenge.hypotheses ?? []).map((h) => {
          const r = result?.index === h.index ? result : null;
          return (
            <label
              key={h.index}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors",
                picked === h.index ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2",
                r && (r.correct ? "border-success bg-success-soft" : "border-danger bg-danger-soft"),
              )}
            >
              <input type="radio" name="hypothesis" className="mt-0.5" checked={picked === h.index} onChange={() => setPicked(h.index)} />
              <span className="min-w-0 flex-1">{h.text}</span>
              {r && (r.correct ? <CheckCircle2 className="size-4 shrink-0 text-success" /> : <XCircle className="size-4 shrink-0 text-danger" />)}
            </label>
          );
        })}
      </div>
      <Button variant="accent" size="sm" disabled={picked === null} loading={check.isPending} onClick={() => picked !== null && check.mutate(picked)}>
        <Lightbulb /> Test this hypothesis
      </Button>
      {result && (
        <div role="status" className={cn("rounded-xl p-3 text-sm", result.correct ? "bg-success-soft" : "bg-warning-soft")}>
          <p className={cn("font-semibold", result.correct ? "text-success" : "text-warning")}>
            {result.correct ? (result.firstTry ? "Spot on, first try!" : "That's it!") : "Not quite - look again."}
          </p>
          <Markdown className="mt-1 text-sm">{result.why}</Markdown>
        </div>
      )}
    </div>
  );
}
