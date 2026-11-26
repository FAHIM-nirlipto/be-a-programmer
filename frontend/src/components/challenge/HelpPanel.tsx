import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Bot, KeyRound, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { ChallengeView, HintResponse, SolutionView } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Markdown } from "@/components/Markdown";

/**
 * Progressive hints (one at a time, with a gentle "try first" nudge), the mentor shortcut and the solution, which is
 * only offered when the backend says it is available.
 */
export function HelpPanel({
  challenge,
  hints,
  onHint,
  onSolution,
  onAskMentor,
  attempts,
}: {
  challenge: ChallengeView;
  hints: string[];
  onHint: (h: HintResponse) => void;
  onSolution: (s: SolutionView) => void;
  onAskMentor: () => void;
  attempts: number;
}) {
  const [confirm, setConfirm] = useState(false);
  const hint = useMutation({
    mutationFn: () => http.post<HintResponse>(`/challenges/${challenge.id}/hint`),
    onSuccess: onHint,
    onError: (e) => toast.error(errorMessage(e)),
  });
  const solution = useMutation({
    mutationFn: () => http.post<SolutionView>(`/challenges/${challenge.id}/solution`),
    onSuccess: (s) => {
      setConfirm(false);
      onSolution(s);
    },
    onError: (e) => {
      setConfirm(false);
      toast.error(errorMessage(e));
    },
  });
  const remaining = challenge.hintCount - hints.length;
  const solved = challenge.progress.solved;

  return (
    <section aria-label="Hints and help" className="space-y-3">
      {hints.length > 0 && (
        <ol className="space-y-2">
          {hints.map((h, i) => (
            <li key={i} className="flex gap-2.5 rounded-xl border border-warning/30 bg-warning-soft p-3 text-sm">
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-warning">Hint {i + 1}</p>
                <Markdown className="text-sm [&_p]:text-[14px]">{h}</Markdown>
              </div>
            </li>
          ))}
        </ol>
      )}
      {remaining > 0 && attempts === 0 && hints.length === 0 && !solved && (
        <p className="text-[13px] text-muted">Give it a real try first - struggling a little is how the idea sticks. Hints are here when you need them.</p>
      )}
      <div className="flex flex-wrap gap-2">
        {remaining > 0 && (
          <Button variant="outline" size="sm" onClick={() => hint.mutate()} loading={hint.isPending}>
            <Lightbulb /> Reveal hint {hints.length + 1} of {challenge.hintCount}
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={onAskMentor}>
          <Bot /> Ask the mentor for a hint
        </Button>
        {challenge.progress.solutionAvailable && (
          <Button variant="ghost" size="sm" onClick={() => (solved ? solution.mutate() : setConfirm(true))} loading={solution.isPending && solved}>
            <KeyRound /> {solved ? "Compare with the model solution" : "Show solution"}
          </Button>
        )}
      </div>
      {!challenge.progress.solutionAvailable && !solved && (
        <p className="text-xs text-muted">The solution unlocks after you have used every hint and made 2 attempts.</p>
      )}
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Reveal the solution?"
        description="Seeing the solution before you solve it reduces the XP you can earn for this challenge. Reading it is still useful - afterwards, close it and write the solution yourself from memory."
        confirmLabel="Reveal solution"
        destructive={false}
        loading={solution.isPending}
        onConfirm={() => solution.mutate()}
      />
    </section>
  );
}
