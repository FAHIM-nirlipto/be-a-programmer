import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Swords, XCircle } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { ListenButton } from "@/components/reader/ListenButton";
import { MicButton } from "@/components/reader/MicButton";
import { showReward } from "@/components/reward";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Segmented } from "@/components/ui/misc";
import { http } from "@/lib/api";
import { useT, type MessageKey, type Translator } from "@/lib/i18n";
import type { InterviewAnswerResult, InterviewQuestionView } from "@/lib/types";
import { cn } from "@/lib/utils";

export const DIFFICULTY_TONE: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

const TYPE_KEY: Record<string, MessageKey> = {
  concept: "grow.interview.type.concept",
  technical: "grow.interview.type.technical",
  coding: "grow.interview.type.coding",
  sql: "grow.interview.type.sql",
  debugging: "grow.interview.type.debugging",
  "system-design": "grow.interview.type.system-design",
  behavioral: "grow.interview.type.behavioral",
};

const DIFFICULTY_KEY: Record<string, MessageKey> = {
  easy: "grow.interview.diff.easy",
  medium: "grow.interview.diff.medium",
  hard: "grow.interview.diff.hard",
};

/** Question type as shown to the learner (the server sends the id, e.g. "system-design"). */
export function questionTypeLabel(t: Translator, type: string): string {
  const key = TYPE_KEY[type];
  return key ? t(key) : type;
}

/** Difficulty as shown to the learner (the server sends "easy" | "medium" | "hard"). */
export function difficultyLabel(t: Translator, difficulty: string): string {
  const key = DIFFICULTY_KEY[difficulty];
  return key ? t(key) : difficulty;
}

function coverageTone(c: number) {
  return c >= 70 ? "bg-success" : c >= 40 ? "bg-warning" : "bg-danger";
}

/** Key-point coverage meter: how many of the expected key points the answer mentioned (a keyword heuristic, not a grade). */
export function CoverageMeter({ value }: { value: number }) {
  const t = useT();
  const v = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">{t("grow.practice.coverage")}</span>
        <span className="font-display text-2xl font-bold">{v}%</span>
      </div>
      <div role="meter" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={t("grow.practice.coverage")} className="h-3 overflow-hidden rounded-full bg-surface-2">
        <div className={cn("h-full rounded-full transition-[width] duration-700", coverageTone(v))} style={{ width: `${v}%` }} />
      </div>
      <p className="mt-1 text-xs text-muted">{t("grow.practice.coverageHint")}</p>
    </div>
  );
}

type Score = "0" | "1" | "2" | "3" | "4" | "5";

export function PracticeQuestion({ bankId, question, onAnswered }: { bankId: string; question: InterviewQuestionView; onAnswered?: () => void }) {
  const t = useT();
  const qc = useQueryClient();
  const questionRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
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
        <Badge tone="accent">{questionTypeLabel(t, question.type)}</Badge>
        <Badge tone={DIFFICULTY_TONE[question.difficulty] ?? "neutral"}>{difficultyLabel(t, question.difficulty)}</Badge>
        {question.answered && (
          <Badge tone="info">
            {question.lastCoverage != null ? t("grow.practice.answeredBeforePct", { pct: question.lastCoverage }) : t("grow.practice.answeredBefore")}
          </Badge>
        )}
      </div>
      <div className="mt-3 flex items-start gap-2 text-lg font-semibold leading-snug">
        <div ref={questionRef} data-read className="min-w-0 flex-1">
          <Markdown className="[&>p]:my-0">{question.question}</Markdown>
        </div>
        <ListenButton compact source={`question:${question.id}`} title={t("reader.question")} elements={() => (questionRef.current ? [questionRef.current] : [])} />
      </div>

      {!r ? (
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (answer.trim()) submit.mutate();
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="iv-answer" className="text-sm font-medium">
              {t("grow.practice.yourAnswer")}
            </label>
            <MicButton value={answer} onChange={setAnswer} maxLength={20000} />
          </div>
          <Textarea
            id="iv-answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={20000}
            className="min-h-40 text-[15px]"
            placeholder={t("grow.practice.placeholder")}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted" id="self-score-label">
                {t("grow.practice.confident")}
              </span>
              <Segmented<Score>
                label={t("grow.practice.selfScore")}
                size="sm"
                value={score}
                onChange={setScore}
                options={[
                  { value: "0", label: t("grow.practice.skip") },
                  ...(["1", "2", "3", "4", "5"] as const).map((v) => ({ value: v, label: v })),
                ]}
              />
            </div>
            <span className="text-xs text-muted">{words > 0 && words < 15 ? t("grow.practice.wordsXp", { n: words }) : t("grow.practice.words", { n: words })}</span>
          </div>
          <Button type="submit" variant="accent" loading={submit.isPending} disabled={!answer.trim()}>
            {t("grow.practice.submit")}
          </Button>
        </form>
      ) : (
        <div className="mt-5 space-y-5" aria-live="polite">
          <CoverageMeter value={r.coverage} />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="min-w-0">
              <p className="mb-1.5 text-sm font-semibold text-success">{t("grow.practice.covered", { n: r.covered.length })}</p>
              {r.covered.length === 0 ? (
                <p className="text-sm text-muted">{t("grow.practice.noneCovered")}</p>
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
              <p className="mb-1.5 text-sm font-semibold text-danger">{t("grow.practice.missed", { n: r.missed.length })}</p>
              {r.missed.length === 0 ? (
                <p className="text-sm text-muted">{t("grow.practice.nothingMissed")}</p>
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
            <summary className="cursor-pointer text-sm font-semibold">{t("grow.practice.yourAnswer")}</summary>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{answer}</p>
          </details>
          <div className="rounded-xl border border-border bg-surface-2/50 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{t("grow.practice.modelAnswer")}</p>
              <ListenButton compact source={`answer:${question.id}`} title={t("grow.practice.modelAnswer")} elements={() => (modelRef.current ? [modelRef.current] : [])} />
            </div>
            <div ref={modelRef} data-read>
              <Markdown>{r.modelAnswer}</Markdown>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {challenge && (
              <Button asChild variant="secondary">
                <Link to={`/challenges/${challenge}`}>
                  <Swords /> {t("grow.practice.practiseInCode")}
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => {
                submit.reset();
              }}
            >
              {t("grow.practice.tryAgain")}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
