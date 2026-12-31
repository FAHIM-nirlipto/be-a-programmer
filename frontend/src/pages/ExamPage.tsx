import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Clock, Play, Send, XCircle } from "lucide-react";
import { InlineCode } from "@/components/challenge/ArrangeSteps";
import { SqlSchema } from "@/components/challenge/SqlParts";
import { CodeEditor } from "@/components/code/CodeEditor";
import { RunOutput } from "@/components/code/RunOutput";
import { useRunCode } from "@/components/code/useRun";
import { Markdown } from "@/components/Markdown";
import { showReward, useProgressInvalidation } from "@/components/reward";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { ErrorState, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import type { ExamQuestion, ExamQuestionResult, ExamResult, ExamTask, ExamTaskResult, ExamView, Language } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Draft {
  answers: Record<string, number | string>;
  code: Record<string, string>;
}

const draftKey = (id: string) => `bap.exam.${id}`;

/** Answers survive a reload of the tab; they are removed when the exam is handed in. */
function loadDraft(id: string): Draft {
  try {
    const d = JSON.parse(sessionStorage.getItem(draftKey(id)) ?? "null") as Draft | null;
    if (d?.answers && d.code) return d;
  } catch {
    /* start with an empty sheet */
  }
  return { answers: {}, code: {} };
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function ExamPage() {
  const { examId = "" } = useParams();
  const t = useT();
  const q = useQuery({ queryKey: ["exams", examId], queryFn: () => http.get<ExamView>(`/exams/${examId}`), staleTime: Infinity, refetchOnWindowFocus: false });
  if (q.isLoading) return <Skeleton className="h-96" />;
  if (q.isError || !q.data) return <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />;
  if (q.data.summary.submitted)
    return (
      <div className="space-y-4">
        <PageHeader title={q.data.summary.trackTitle} description={q.data.summary.stageTitle ?? t("exams.final")} />
        <p>
          {t("exams.closed")} {t(q.data.summary.passed ? "exams.statusPassed" : "exams.statusFailed")}, {q.data.summary.score}%
        </p>
        <Button asChild variant="outline">
          <Link to="/exams">{t("exams.back")}</Link>
        </Button>
      </div>
    );
  return <Sheet key={examId} id={examId} exam={q.data} deadline={q.dataUpdatedAt + q.data.secondsLeft * 1000} />;
}

function Sheet({ id, exam, deadline }: { id: string; exam: ExamView; deadline: number }) {
  const t = useT();
  const qc = useQueryClient();
  const invalidate = useProgressInvalidation();
  const [draft, setDraft] = useState(() => loadDraft(id));
  const [left, setLeft] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState<ExamResult | null>(null);
  const auto = useRef(false);

  useEffect(() => {
    try {
      if (!result) sessionStorage.setItem(draftKey(id), JSON.stringify(draft));
    } catch {
      /* private mode: the answers live only in this page */
    }
  }, [id, draft, result]);

  const submit = useMutation({
    mutationFn: () => http.post<ExamResult>(`/exams/${id}/submit`, draft),
    onSuccess: (r) => {
      setResult(r);
      setAsking(false);
      sessionStorage.removeItem(draftKey(id));
      showReward(r.reward);
      invalidate();
      void qc.invalidateQueries({ queryKey: ["exams"], exact: true });
      window.scrollTo?.({ top: 0 });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  // a later visit must not show this sheet again
  useEffect(() => {
    if (result) return () => qc.removeQueries({ queryKey: ["exams", id] });
  }, [result, qc, id]);

  const { mutate } = submit;
  useEffect(() => {
    if (result) return;
    const tick = () => {
      const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(s);
      if (s === 0 && !auto.current) {
        auto.current = true;
        toast.info(t("exams.autoSubmitted"));
        mutate();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadline, result, mutate, t]);

  const answered = exam.questions.filter((x) => String(draft.answers[x.key] ?? "").trim() !== "").length;
  const byKey = new Map(result?.questions.map((r) => [r.key, r]));
  const byTask = new Map(result?.tasks.map((r) => [r.id, r]));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={exam.summary.stageTitle ? exam.summary.trackTitle : undefined} title={exam.summary.stageTitle ?? `${exam.summary.trackTitle}: ${t("exams.final")}`} />
      {result ? (
        <ResultCard result={result} />
      ) : (
        <div className="sticky top-16 z-10 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-border bg-surface p-3 shadow-sm">
          <p className={cn("flex items-center gap-2 font-semibold", left < 60 && "text-danger")}>
            <Clock className="size-4" aria-hidden />
            {left > 0 ? t("exams.timeLeft") : t("exams.timeUp")}
            <span role="timer" className="font-mono tabular-nums" data-testid="exam-timer">
              {clock(left)}
            </span>
          </p>
          <p className="text-sm text-muted">{t("exams.answered", { answered, total: exam.questions.length })}</p>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {asking ? (
              <>
                <span className="text-sm">{t("exams.confirm")}</span>
                <Button size="sm" variant="accent" onClick={() => submit.mutate()} loading={submit.isPending}>
                  {t("exams.confirmYes")}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setAsking(false)} disabled={submit.isPending}>
                  {t("common.cancel")}
                </Button>
              </>
            ) : (
              <Button size="sm" variant="accent" onClick={() => setAsking(true)} loading={submit.isPending}>
                <Send /> {t("exams.submit")}
              </Button>
            )}
          </div>
        </div>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold">{t("exams.questions")}</h2>
        <ol className="space-y-4">
          {exam.questions.map((x, i) => (
            <Question key={x.key} n={i + 1} q={x} value={draft.answers[x.key]} result={byKey.get(x.key)} locked={!!result} onChange={(v) => setDraft((d) => ({ ...d, answers: { ...d.answers, [x.key]: v } }))} />
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">{t("exams.tasks")}</h2>
        {exam.tasks.length === 0 && <p className="text-sm text-muted">{t("exams.noTasks")}</p>}
        <div className="space-y-6">
          {exam.tasks.map((task, i) => (
            <Task key={task.id} n={i + 1} task={task} value={draft.code[task.id] ?? task.starter} result={byTask.get(task.id)} locked={!!result} onChange={(v) => setDraft((d) => ({ ...d, code: { ...d.code, [task.id]: v } }))} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ResultCard({ result }: { result: ExamResult }) {
  const t = useT();
  const s = result.summary;
  const Icon = s.passed ? CheckCircle2 : XCircle;
  const mark = (label: string, value: number) => (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-display text-2xl font-bold tabular-nums">{value}%</dd>
    </div>
  );
  return (
    <Card className="min-w-0 space-y-4" data-testid="exam-result">
      <h2 role="status" className={cn("flex items-center gap-2 text-xl font-bold", s.passed ? "text-success" : "text-warning")}>
        <Icon className="size-6" aria-hidden /> {t(s.passed ? "exams.passedTitle" : "exams.failedTitle")}
      </h2>
      {result.late && <p className="text-sm">{t("exams.late")}</p>}
      <dl className="flex flex-wrap gap-x-10 gap-y-3">
        {mark(t("exams.total"), s.score)}
        {mark(t("exams.theory"), s.theoryScore)}
        {s.practicalScore != null && mark(t("exams.practical"), s.practicalScore)}
      </dl>
      {result.revise.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold">{t("exams.revise")}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {result.revise.map((l) => (
              <li key={l.lessonId}>
                <Link to={`/learn/${l.lessonId}`} className="text-accent-strong hover:underline">
                  {l.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button asChild variant="outline">
        <Link to="/exams">
          <ArrowLeft /> {t("exams.back")}
        </Link>
      </Button>
    </Card>
  );
}

function Question({ n, q, value, result, locked, onChange }: { n: number; q: ExamQuestion; value?: number | string; result?: ExamQuestionResult; locked: boolean; onChange: (v: number | string) => void }) {
  const t = useT();
  const name = `exam-q-${n}`;
  return (
    <li className={cn("rounded-2xl border bg-surface p-4 sm:p-5", result ? (result.correct ? "border-success/50" : "border-danger/50") : "border-border")}>
      <fieldset disabled={locked}>
        <legend className="flex w-full items-start gap-2 font-medium">
          <span className="font-mono text-sm text-muted">{n}.</span>
          <span className="min-w-0 flex-1"><InlineCode text={q.question} /></span>
          {result && (result.correct ? <CheckCircle2 className="size-5 shrink-0 text-success" aria-label={t("learn.quiz.correct")} /> : <XCircle className="size-5 shrink-0 text-danger" aria-label={t("learn.quiz.incorrect")} />)}
        </legend>
        {q.code && <pre className="mt-3 overflow-x-auto rounded-xl bg-code-bg p-3 font-mono text-[13px] leading-6 text-slate-100">{q.code}</pre>}
        {q.type === "choice" ? (
          <div className="mt-3 grid gap-2">
            {(q.options ?? []).map((o, i) => (
              <label key={i} className={cn("flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-[14.5px]", value === i ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2", result?.correctIndex === i && "border-success bg-success-soft")}>
                <input type="radio" name={name} className="mt-1 accent-[var(--accent)]" checked={value === i} onChange={() => onChange(i)} />
                <span className="min-w-0"><InlineCode text={o} /></span>
              </label>
            ))}
          </div>
        ) : (
          <div className="mt-3">
            <label htmlFor={name} className="mb-1.5 block text-sm text-muted">
              {t("learn.quiz.typeOutput")}
            </label>
            <Textarea id={name} rows={2} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className="min-h-0 font-mono text-sm" />
          </div>
        )}
      </fieldset>
      {result && (
        <div className="mt-3 rounded-xl bg-surface-2 p-3 text-sm">
          {!result.correct && result.correctAnswer != null && (
            <p className="mb-1">
              {t("learn.quiz.correctAnswer")} <code className="whitespace-pre-wrap font-mono">{result.correctAnswer}</code>
            </p>
          )}
          {result.explanation && <Markdown className="text-sm">{result.explanation}</Markdown>}
        </div>
      )}
    </li>
  );
}

function Task({ n, task, value, result, locked, onChange }: { n: number; task: ExamTask; value: string; result?: ExamTaskResult; locked: boolean; onChange: (v: string) => void }) {
  const t = useT();
  const run = useRunCode();
  const [stdin, setStdin] = useState(task.publicTests[0]?.input ?? "");
  const title = t("exams.taskN", { n, title: task.title });
  const execute = () =>
    run.mutate(task.dataset ? { language: "sql", code: value, dataset: task.dataset } : { language: task.language as Language, code: value, stdin }, { onError: (e) => toast.error(errorMessage(e)) });
  return (
    <article className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <Markdown>{task.instructions}</Markdown>
      {task.dataset && <SqlSchema dataset={task.dataset} className="mt-4" />}
      {task.publicTests.map((p) => (
        <div key={p.name} className="mt-3 grid gap-2 sm:grid-cols-2">
          <pre className="overflow-auto whitespace-pre-wrap rounded-lg bg-surface-2 p-2 font-mono text-[12px]">
            <span className="mb-0.5 block font-sans text-xs text-muted">{t("exams.input")}</span>
            {p.input || "-"}
          </pre>
          <pre className="overflow-auto whitespace-pre-wrap rounded-lg bg-surface-2 p-2 font-mono text-[12px]">
            <span className="mb-0.5 block font-sans text-xs text-muted">{t("exams.expected")}</span>
            {p.expected}
          </pre>
        </div>
      ))}
      {task.hiddenTestCount > 0 && <p className="mt-2 text-xs text-muted">{t("exams.hidden", { n: task.hiddenTestCount })}</p>}
      <div className="mt-4">
        <CodeEditor value={value} onChange={onChange} readOnly={locked} language={task.dataset ? "sql" : task.language} height={320} onRun={locked ? undefined : execute} ariaLabel={title} />
      </div>
      {!locked && (
        <div className="mt-3 flex flex-wrap items-end gap-3">
          {!task.dataset && (
            <label className="min-w-0 flex-1 basis-60 text-xs font-medium text-muted">
              {t("exams.input")}
              <Textarea rows={2} value={stdin} onChange={(e) => setStdin(e.target.value)} className="mt-1 min-h-0 font-mono text-[13px]" />
            </label>
          )}
          <Button variant="secondary" onClick={execute} loading={run.isPending}>
            <Play /> {t("common.run")}
          </Button>
        </div>
      )}
      {!locked && (run.isPending || run.data) && (
        <div className="mt-3">
          <RunOutput result={run.data} running={run.isPending} />
        </div>
      )}
      {result && (
        <p className={cn("mt-3 flex items-center gap-2 rounded-xl p-3 text-sm font-medium", result.passed ? "bg-success-soft text-success" : "bg-danger-soft text-danger")}>
          {result.passed ? <CheckCircle2 className="size-4 shrink-0" aria-hidden /> : <XCircle className="size-4 shrink-0" aria-hidden />}
          {result.message} ({result.score}%)
        </p>
      )}
    </article>
  );
}
