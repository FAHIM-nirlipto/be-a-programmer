import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const GUESSES = [
  { text: "Python cannot add up a list", why: "Adding works. Read the error again: which operation failed?" },
  { text: "The list of scores is empty", why: "Right. len([]) is 0, and nothing can be divided by 0.", correct: true },
  { text: "total should start at 1", why: "That would make every average wrong, and an empty list would still crash." },
];

/** A tiny version of the Debugging Lab: read the error, choose a cause, then see the fix. */
export function BugLab() {
  const [pick, setPick] = useState<number | null>(null);
  const solved = pick !== null && !!GUESSES[pick].correct;
  return (
    <div>
      <pre className="overflow-x-auto rounded-xl bg-code-bg p-4 font-mono text-[13px] leading-6 text-slate-100">
        {"def average(scores):\n    total = 0\n    for s in scores:\n        total += s\n"}
        {solved && <span className="block bg-spark/15 text-spark">{"    if not scores:\n        return 0"}</span>}
        <span className={cn("block", !solved && "bg-red-500/20")}>{"    return total / len(scores)"}</span>
      </pre>
      <p className={cn("mt-3 font-mono text-[13px]", solved ? "text-success" : "text-danger")}>{solved ? "average([]) returns 0" : "ZeroDivisionError: division by zero"}</p>
      <div className="mt-4 space-y-2" role="group" aria-label="What is the cause?">
        <p className="text-sm font-semibold">What is the cause?</p>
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
            {g.text}
            {pick === i && g.correct && <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />}
          </button>
        ))}
      </div>
      <div className="mt-3 flex min-h-10 items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">{pick === null ? "Form a hypothesis before you touch the code." : GUESSES[pick].why}</p>
        {pick !== null && (
          <Button variant="ghost" size="icon-sm" onClick={() => setPick(null)} aria-label="Start again">
            <RotateCcw />
          </Button>
        )}
      </div>
    </div>
  );
}
