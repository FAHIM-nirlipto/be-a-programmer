import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const GUESSES: { text: MessageKey; why: MessageKey; correct?: boolean }[] = [
  { text: "shell.bugLab.guess1", why: "shell.bugLab.why1" },
  { text: "shell.bugLab.guess2", why: "shell.bugLab.why2", correct: true },
  { text: "shell.bugLab.guess3", why: "shell.bugLab.why3" },
];

/** A tiny version of the Debugging Lab: read the error, choose a cause, then see the fix. */
export function BugLab() {
  const t = useT();
  const [pick, setPick] = useState<number | null>(null);
  const solved = pick !== null && !!GUESSES[pick].correct;
  return (
    <div>
      <pre className="overflow-x-auto rounded-xl bg-code-bg p-4 font-mono text-[13px] leading-6 text-slate-100">
        {"def average(scores):\n    total = 0\n    for s in scores:\n        total += s\n"}
        {solved && <span className="block bg-spark/15 text-spark">{"    if not scores:\n        return 0"}</span>}
        <span className={cn("block", !solved && "bg-red-500/20")}>{"    return total / len(scores)"}</span>
      </pre>
      <p className={cn("mt-3 font-mono text-[13px]", solved ? "text-success" : "text-danger")}>{solved ? t("shell.bugLab.fixedResult") : "ZeroDivisionError: division by zero"}</p>
      <div className="mt-4 space-y-2" role="group" aria-label={t("shell.bugLab.question")}>
        <p className="text-sm font-semibold">{t("shell.bugLab.question")}</p>
        {GUESSES.map((g, i) => (
          <button
            key={g.text}
            type="button"
            aria-pressed={pick === i}
            onClick={() => setPick(i)}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors",
              pick === i ? (g.correct ? "border-success bg-success-soft" : "border-danger/60 bg-danger-soft") : "border-border hover:bg-surface-2",
            )}
          >
            {t(g.text)}
            {pick === i && g.correct && <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />}
          </button>
        ))}
      </div>
      <div className="mt-3 flex min-h-10 items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">{pick === null ? t("shell.bugLab.prompt") : t(GUESSES[pick].why)}</p>
        {pick !== null && (
          <Button variant="ghost" size="icon-sm" onClick={() => setPick(null)} aria-label={t("shell.bugLab.restart")}>
            <RotateCcw />
          </Button>
        )}
      </div>
    </div>
  );
}
