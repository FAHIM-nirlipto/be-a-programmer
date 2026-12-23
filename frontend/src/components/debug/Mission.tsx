import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, CheckCircle2, FileWarning, Lightbulb, XCircle } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { ChallengeView, HypothesisResult } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/Markdown";
import { cn } from "@/lib/utils";
import { useT, type MessageKey } from "@/lib/i18n";

export const MISSION_STEPS = ["Read the scenario", "Form a hypothesis", "Inspect & fix", "Run the tests", "Explain the root cause"];
/** Translation keys of MISSION_STEPS, in the same order; render with `t()`. */
export const MISSION_STEP_KEYS: MessageKey[] = [
  "practice.mission.step1",
  "practice.mission.step2",
  "practice.mission.step3",
  "practice.mission.step4",
  "practice.mission.step5",
];

/** Progress indicator for a debugging mission. `done[i]` marks finished steps; `current` is highlighted. */
export function MissionStepper({ current, done, onSelect }: { current: number; done: boolean[]; onSelect?: (i: number) => void }) {
  const t = useT();
  return (
    <ol className="flex flex-wrap gap-2" aria-label={t("practice.mission.stepsAria")}>
      {MISSION_STEP_KEYS.map((s, i) => (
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
            {t(s)}
          </button>
        </li>
      ))}
    </ol>
  );
}

export function ScenarioStep({ challenge }: { challenge: ChallengeView }) {
  const t = useT();
  return (
    <div className="space-y-4">
      {challenge.scenario && <Markdown>{challenge.scenario}</Markdown>}
      {challenge.errorOutput && (
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-danger">
            <FileWarning className="size-4" /> {t("practice.mission.usersSee")}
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
  const t = useT();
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
        {t("practice.mission.hypoIntro")}
        {alreadyCorrect && ` ${t("practice.mission.hypoAlready")}`}
      </p>
      <div role="radiogroup" aria-label={t("practice.mission.hypothesesAria")} className="grid gap-2">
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
        <Lightbulb /> {t("practice.mission.testHypothesis")}
      </Button>
      {result && (
        <div role="status" className={cn("rounded-xl p-3 text-sm", result.correct ? "bg-success-soft" : "bg-warning-soft")}>
          <p className={cn("font-semibold", result.correct ? "text-success" : "text-warning")}>
            {result.correct ? (result.firstTry ? t("practice.mission.firstTry") : t("practice.mission.correct")) : t("practice.mission.wrong")}
          </p>
          <Markdown className="mt-1 text-sm">{result.why}</Markdown>
        </div>
      )}
    </div>
  );
}
