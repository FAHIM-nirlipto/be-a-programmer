import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Swords, XCircle } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { showReward } from "@/components/reward";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Segmented } from "@/components/ui/misc";
import { http } from "@/lib/api";
import type { InterviewAnswerResult, InterviewQuestionView } from "@/lib/types";
import { cn } from "@/lib/utils";

export const DIFFICULTY_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

function coverageTone(c: number) {
  return c >= 70 ? "bg-success" : c >= 40 ? "bg-warning" : "bg-danger";
}

/** Key-point coverage meter: how many of the expected key points the answer mentioned (a keyword heuristic, not a grade). */
export function CoverageMeter({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">Key-point coverage</span>
        <span className="font-display text-2xl font-bold">{v}%</span>
      </div>
      <div role="meter" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label="Key-point coverage" className="h-3 overflow-hidden rounded-full bg-surface-2">
        <div className={cn("h-full rounded-full transition-[width] duration-700", coverageTone(v))} style={{ width: `${v}%` }} />
      </div>
      <p className="mt-1 text-xs text-muted">A keyword check of the key points an interviewer listens for - compare with the model answer yourself.</p>
    </div>
  );
}

type Score = "0" | "1" | "2" | "3" | "4" | "5";

export function PracticeQuestion({ bankId, question, onAnswered }: { bankId: string; question: InterviewQuestionView; onAnswered?: () => void }) {
  const qc = useQueryClient();
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState<Score>("0");
  const submit = useMutation({
    mutationFn: () =>
      http.post<InterviewAnswerResult>(`/interview/banks/${bankId}/questions/${question.id}/answer`, {
        answer,
        selfScore: score === "0" ? undefined : Number(score),
      }),
    onSuccess: (r) => {
      if (r.xp > 0) showReward({ xp: r.xp, newAchievements: [], levelUp: false });
      void qc.invalidateQueries({ queryKey: ["interview"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      onAnswered?.();
    },
  });
  const r = submit.data;
  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const challenge = r?.challenge ?? question.challenge;

  return (
    <Card className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent">{question.type}</Badge>
        <Badge tone={DIFFICULTY_TONE[question.difficulty] ?? "neutral"}>{question.difficulty}</Badge>
        {question.answered && (
          <Badge tone="info">
            answered before{question.lastCoverage != null ? ` · ${question.lastCoverage}%` : ""}
          </Badge>
        )}
      </div>
      <div className="mt-3 text-lg font-semibold leading-snug">
        <Markdown className="[&>p]:my-0">{question.question}</Markdown>
      </div>

      {!r ? (
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (answer.trim()) submit.mutate();
          }}
        >
          <label htmlFor="iv-answer" className="text-sm font-medium">
            Your answer
          </label>
          <Textarea
            id="iv-answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={20000}
            className="min-h-40 text-[15px]"
            placeholder="Answer as you would out loud in an interview: define it, give an example, mention trade-offs..."
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted" id="self-score-label">
                How confident are you? (optional)
              </span>
              <Segmented<Score>
                label="Self-score from 1 to 5"
                size="sm"
                value={score}
                onChange={setScore}
                options={[
                  { value: "0", label: "skip" },
                  ...(["1", "2", "3", "4", "5"] as const).map((v) => ({ value: v, label: v })),
                ]}
              />
            </div>
            <span className="text-xs text-muted">{words} words{words > 0 && words < 15 ? " · 15+ words earn XP" : ""}</span>
          </div>
          <Button type="submit" variant="accent" loading={submit.isPending} disabled={!answer.trim()}>
            Submit answer
          </Button>
        </form>
      ) : (
        <div className="mt-5 space-y-5" aria-live="polite">
          <CoverageMeter value={r.coverage} />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="min-w-0">
              <p className="mb-1.5 text-sm font-semibold text-success">Covered ({r.covered.length})</p>
              {r.covered.length === 0 ? (
                <p className="text-sm text-muted">None of the key points were detected.</p>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {r.covered.map((k) => (
                    <li key={k} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {k}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="min-w-0">
              <p className="mb-1.5 text-sm font-semibold text-danger">Missed ({r.missed.length})</p>
              {r.missed.length === 0 ? (
                <p className="text-sm text-muted">Nothing missed - great.</p>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {r.missed.map((k) => (
                    <li key={k} className="flex gap-2">
                      <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden /> {k}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <details className="rounded-xl border border-border p-3" open>
            <summary className="cursor-pointer text-sm font-semibold">Your answer</summary>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{answer}</p>
          </details>
          <div className="rounded-xl border border-border bg-surface-2/50 p-4">
            <p className="mb-2 text-sm font-semibold">Model answer</p>
            <Markdown>{r.modelAnswer}</Markdown>
          </div>
          <div className="flex flex-wrap gap-2">
            {challenge && (
              <Button asChild variant="secondary">
                <Link to={`/challenges/${challenge}`}>
                  <Swords /> Practise it in code
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => {
                submit.reset();
              }}
            >
              Try again
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
