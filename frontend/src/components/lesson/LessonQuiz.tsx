import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, RotateCcw, Send, XCircle } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { QuizQuestionView, QuizResult } from "@/lib/types";
import { InlineCode } from "@/components/challenge/ArrangeSteps";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Markdown } from "@/components/Markdown";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

type Answer = number | string;

/** Knowledge check: choice + "what does this print" questions, graded by the backend with explanations. */
export function LessonQuiz({
  lessonId,
  questions,
  passMark,
  bestScore,
  attempts,
  onResult,
}: {
  lessonId: string;
  questions: QuizQuestionView[];
  passMark: number;
  bestScore: number;
  attempts: number;
  onResult: (r: QuizResult) => void;
}) {
  const t = useT();
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const submit = useMutation({
    mutationFn: () => {
      const body: Record<string, Answer> = {};
      for (const q of questions) {
        const a = answers[q.index];
        if (a !== undefined) body[String(q.index)] = a;
      }
      return http.post<QuizResult>(`/lessons/${lessonId}/quiz`, { answers: body });
    },
    onSuccess: (r) => {
      setResult(r);
      onResult(r);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const answered = questions.filter((q) => answers[q.index] !== undefined && answers[q.index] !== "").length;
  const byIndex = new Map(result?.results.map((r) => [r.index, r]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>
          {t("learn.quiz.meta", { count: questions.length })} <b className="text-fg">{passMark}%</b>
        </span>
        {attempts > 0 && <Badge tone={bestScore >= passMark ? "success" : "neutral"}>{t("learn.quiz.bestSoFar", { score: Math.round(bestScore) })}</Badge>}
      </div>
      <ol className="space-y-4">
        {questions.map((q, n) => {
          const r = byIndex.get(q.index);
          const name = `q-${lessonId}-${q.index}`;
          return (
            <li
              key={q.index}
              className={cn(
                "rounded-2xl border bg-surface p-4 sm:p-5",
                r ? (r.correct ? "border-success/50" : "border-danger/50") : "border-border",
              )}
              data-testid={`quiz-q-${q.index}`}
            >
              <fieldset disabled={!!result}>
                <legend className="flex w-full items-start gap-2 font-medium">
                  <span className="font-mono text-sm text-muted">{n + 1}.</span>
                  <span className="min-w-0 flex-1"><InlineCode text={q.question} /></span>
                  {r && (r.correct ? <CheckCircle2 className="size-5 shrink-0 text-success" aria-label={t("learn.quiz.correct")} /> : <XCircle className="size-5 shrink-0 text-danger" aria-label={t("learn.quiz.incorrect")} />)}
                </legend>
                {q.code && (
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-code-bg p-3 font-mono text-[13px] leading-6 text-slate-100">{q.code}</pre>
                )}
                {q.type === "choice" ? (
                  <div className="mt-3 grid gap-2">
                    {(q.options ?? []).map((opt, i) => {
                      const chosen = answers[q.index] === i;
                      const isCorrect = r && r.correctIndex === i;
                      return (
                        <label
                          key={i}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-[14.5px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                            chosen ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2",
                            isCorrect && "border-success bg-success-soft",
                            r && chosen && !r.correct && "border-danger bg-danger-soft",
                          )}
                        >
                          <input
                            type="radio"
                            name={name}
                            className="mt-1 accent-[var(--accent)]"
                            checked={chosen}
                            onChange={() => setAnswers((a) => ({ ...a, [q.index]: i }))}
                          />
                          <span className="min-w-0"><InlineCode text={opt} /></span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-3">
                    <label htmlFor={name} className="mb-1.5 block text-sm text-muted">
                      {t("learn.quiz.typeOutput")}
                    </label>
                    <textarea
                      id={name}
                      rows={2}
                      value={(answers[q.index] as string | undefined) ?? ""}
                      onChange={(e) => setAnswers((a) => ({ ...a, [q.index]: e.target.value }))}
                      className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 font-mono text-sm focus-visible:outline-2 focus-visible:outline-ring"
                    />
                  </div>
                )}
              </fieldset>
              {r && (
                <div className="mt-3 rounded-xl bg-surface-2 p-3 text-sm">
                  {!r.correct && r.correctAnswer && (
                    <p className="mb-1">
                      {t("learn.quiz.correctAnswer")} <code className="rounded bg-surface px-1.5 font-mono">{r.correctAnswer}</code>
                    </p>
                  )}
                  {!r.correct && r.correctIndex != null && q.options?.[r.correctIndex] && (
                    <p className="mb-1">
                      {t("learn.quiz.correctAnswer")} <b>{q.options[r.correctIndex]}</b>
                    </p>
                  )}
                  {r.explanation && <Markdown className="text-sm [&_p]:text-[14px]">{r.explanation}</Markdown>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {result ? (
        <div
          role="status"
          className={cn("flex flex-wrap items-center gap-4 rounded-2xl border p-4", result.passed ? "border-success/50 bg-success-soft" : "border-warning/50 bg-warning-soft")}
          data-testid="quiz-summary"
        >
          <span className="font-display text-3xl font-bold">{Math.round(result.score)}%</span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {result.passed
                ? t("learn.quiz.summaryPassed", { correct: result.correct, total: result.total })
                : t("learn.quiz.summaryFailed", { correct: result.correct, total: result.total, pass: passMark })}
            </p>
            {result.nextStep && <p className="text-sm text-fg/80">{result.nextStep}</p>}
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setResult(null);
              setAnswers({});
            }}
          >
            <RotateCcw /> {result.passed ? t("learn.quiz.tryAgain") : t("learn.quiz.retry")}
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="accent" onClick={() => submit.mutate()} loading={submit.isPending} disabled={answered === 0}>
            <Send /> {t("learn.quiz.submit")}
          </Button>
          <span className="text-sm text-muted">
            {t("learn.quiz.answered", { answered, total: questions.length })}
          </span>
        </div>
      )}
    </div>
  );
}
