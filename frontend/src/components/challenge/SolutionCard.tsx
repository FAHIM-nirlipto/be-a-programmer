import { KeyRound } from "lucide-react";
import type { SolutionView } from "@/lib/types";
import { Markdown } from "@/components/Markdown";
import { Button } from "@/components/ui/button";

export function SolutionCard({
  solution,
  options,
  onLoad,
}: {
  solution: SolutionView;
  options?: string[] | null;
  onLoad?: () => void;
}) {
  return (
    <section aria-label="Solution" className="space-y-3 rounded-2xl border border-accent/40 bg-accent-soft/40 p-4" data-testid="solution">
      <p className="flex items-center gap-2 font-semibold">
        <KeyRound className="size-4 text-accent" /> Model solution
      </p>
      {solution.files.map((f) => (
        <div key={f.name} className="min-w-0">
          <p className="mb-1 font-mono text-xs text-muted">{f.name}</p>
          <pre className="max-h-96 overflow-auto rounded-xl bg-code-bg p-3 font-mono text-[13px] leading-6 text-slate-100">{f.content}</pre>
        </div>
      ))}
      {solution.answerText != null && (
        <p>
          Answer: <code className="rounded bg-surface px-1.5 font-mono whitespace-pre-wrap">{solution.answerText}</code>
        </p>
      )}
      {solution.answerIndex != null && (
        <p>
          Answer: <b>{options?.[solution.answerIndex] ?? `option ${solution.answerIndex + 1}`}</b>
        </p>
      )}
      {solution.explanation && <Markdown className="text-sm">{solution.explanation}</Markdown>}
      {solution.rootCause && (
        <div className="rounded-xl bg-surface p-3 text-sm">
          <p className="mb-1 font-semibold">Root cause</p>
          <Markdown className="text-sm">{solution.rootCause}</Markdown>
        </div>
      )}
      {onLoad && solution.files.length > 0 && (
        <Button size="sm" variant="outline" onClick={onLoad}>
          Load the solution into the editor
        </Button>
      )}
    </section>
  );
}
