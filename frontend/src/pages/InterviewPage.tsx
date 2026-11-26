import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Bot, Briefcase, Info, MessagesSquare, Mic } from "lucide-react";
import { DIFFICULTY_TONE, PracticeQuestion } from "@/components/interview/PracticeQuestion";
import { openMentor } from "@/components/mentor/modes";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardTitle, PageHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, ProgressBar, Segmented, Select, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import type { InterviewBankSummary, InterviewQuestionView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useMentor } from "@/stores/mentor";

interface BankDetail {
  id: string;
  title: string;
  trackId: string;
  questions: InterviewQuestionView[];
}

const TYPES = ["concept", "technical", "coding", "sql", "debugging", "system-design", "behavioral"];

function Disclaimer() {
  return (
    <p className="flex gap-2 rounded-xl border border-border bg-surface-2/60 p-3 text-[13px] text-muted">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      Interview practice builds confidence and fills gaps, but it does not guarantee a job offer or employment. Real interviews also
      weigh projects, communication and team fit.
    </p>
  );
}

function BankPicker({ banks, onPick }: { banks: InterviewBankSummary[]; onPick: (id: string) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {banks.map((b) => (
        <button
          key={b.id}
          type="button"
          onClick={() => onPick(b.id)}
          className="flex min-w-0 cursor-pointer flex-col rounded-2xl border border-border bg-surface p-5 text-left transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className="flex items-center gap-2">
            <Briefcase className="size-5 text-accent" aria-hidden />
            <span className="font-semibold">{b.title}</span>
          </span>
          <span className="mt-2 text-sm text-muted">
            {b.questions} questions · {b.answered} practised
          </span>
          <span className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(b.byType)
              .sort((a, c) => TYPES.indexOf(a[0]) - TYPES.indexOf(c[0]))
              .map(([t, n]) => (
                <Badge key={t} tone="neutral">
                  {t} {n}
                </Badge>
              ))}
          </span>
          <ProgressBar className="mt-4" value={b.questions ? (b.answered / b.questions) * 100 : 0} label={`${b.title} progress`} />
        </button>
      ))}
    </div>
  );
}

function BankView({ bankId, onBack }: { bankId: string; onBack: () => void }) {
  const bank = useQuery({ queryKey: ["interview", "bank", bankId], queryFn: () => http.get<BankDetail>(`/interview/banks/${bankId}`) });
  const [mode, setMode] = useState<"practice" | "mock">("practice");
  const [type, setType] = useState("all");
  const [difficulty, setDifficulty] = useState("");
  const [index, setIndex] = useState(0);

  const questions = useMemo(
    () => (bank.data?.questions ?? []).filter((q) => (type === "all" || q.type === type) && (!difficulty || q.difficulty === difficulty)),
    [bank.data, type, difficulty],
  );
  useEffect(() => setIndex(0), [type, difficulty]);
  const types = useMemo(() => TYPES.filter((t) => bank.data?.questions.some((q) => q.type === t)), [bank.data]);
  const current = questions[Math.min(index, Math.max(0, questions.length - 1))];

  if (bank.isLoading) return <Skeleton className="h-96" />;
  if (bank.isError || !bank.data) return <ErrorState message={errorMessage(bank.error)} onRetry={() => void bank.refetch()} />;
  const answered = bank.data.questions.filter((q) => q.answered).length;

  const startMock = () =>
    openMentor({
      mode: "INTERVIEWER",
      fresh: true,
      context: { interviewBank: bankId, lessonId: null, challengeId: null, code: null },
      question: `Start a mock interview for "${bank.data.title}". Ask me one question at a time and evaluate each answer before the next.`,
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <button type="button" onClick={onBack} className="mb-1 inline-flex cursor-pointer items-center gap-1 text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" /> All interview banks
          </button>
          <h2 className="text-xl font-bold">{bank.data.title}</h2>
          <p className="text-sm text-muted">
            {bank.data.questions.length} questions · {answered} practised
          </p>
        </div>
        <Segmented<"practice" | "mock">
          label="Interview mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "practice", label: "Practice" },
            { value: "mock", label: "Mock interview" },
          ]}
        />
      </div>

      {mode === "mock" ? (
        <Card className="text-center">
          <div className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent-strong">
            <Mic className="size-7" aria-hidden />
          </div>
          <CardTitle className="text-lg">Mock interview with the AI interviewer</CardTitle>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
            The mentor switches to Interviewer mode, asks one question from this bank at a time, waits for your answer and then
            evaluates it honestly - strengths, gaps and a model answer - before moving on. Answer in your own words, as you would out
            loud.
          </p>
          <Button variant="accent" size="lg" className="mt-5" onClick={startMock}>
            <Bot /> Start mock interview
          </Button>
        </Card>
      ) : (
        <>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="min-w-0 overflow-x-auto">
              <Segmented
                label="Question type"
                size="sm"
                value={type}
                onChange={setType}
                options={[{ value: "all", label: "All types" }, ...types.map((t) => ({ value: t, label: t }))]}
              />
            </div>
            <label htmlFor="iv-difficulty" className="sr-only">
              Difficulty
            </label>
            <Select id="iv-difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="h-9 text-sm md:w-44">
              <option value="">Any difficulty</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
          </div>

          {questions.length === 0 || !current ? (
            <EmptyState
              icon={<MessagesSquare />}
              title="No questions match"
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setType("all");
                    setDifficulty("");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <nav aria-label="Questions" className="flex flex-wrap gap-1.5">
                {questions.map((q, i) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={q.id === current.id ? "step" : undefined}
                    aria-label={`Question ${i + 1}${q.answered ? " (practised)" : ""}`}
                    className={cn(
                      "grid size-8 cursor-pointer place-items-center rounded-lg border text-xs font-semibold focus-visible:outline-2 focus-visible:outline-ring",
                      q.id === current.id
                        ? "border-accent bg-accent text-accent-fg"
                        : q.answered
                          ? "border-success/40 bg-success-soft text-success"
                          : "border-border bg-surface text-muted hover:text-fg",
                    )}
                  >
                    {i + 1}
                  </button>
                ))}
              </nav>
              <PracticeQuestion key={current.id} bankId={bankId} question={current} />
              <div className="flex items-center justify-between gap-2">
                <Button variant="ghost" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
                  <ArrowLeft /> Previous
                </Button>
                <span className="text-sm text-muted">
                  {Math.min(index, questions.length - 1) + 1} / {questions.length}
                  {current && (
                    <Badge tone={DIFFICULTY_TONE[current.difficulty] ?? "neutral"} className="ml-2">
                      {current.difficulty}
                    </Badge>
                  )}
                </span>
                <Button variant="ghost" disabled={index >= questions.length - 1} onClick={() => setIndex((i) => i + 1)}>
                  Next <ArrowRight />
                </Button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function InterviewPage() {
  const [params, setParams] = useSearchParams();
  const bankId = params.get("bank");
  const banks = useQuery({ queryKey: ["interview", "banks"], queryFn: () => http.get<InterviewBankSummary[]>("/interview/banks") });
  const patchContext = useMentor((s) => s.patchContext);
  // Leaving the page: the mentor should no longer think we are in an interview.
  useEffect(() => () => patchContext({ interviewBank: null }), [patchContext]);

  return (
    <div>
      <PageHeader
        eyebrow="Grow"
        title="Interview preparation"
        description="Practise real interview questions by track - concepts, coding, SQL, debugging, system design and behavioural - and get instant key-point feedback."
      />
      <div className="mb-5">
        <Disclaimer />
      </div>
      {bankId ? (
        <BankView bankId={bankId} onBack={() => setParams({})} />
      ) : banks.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : banks.isError ? (
        <ErrorState message={errorMessage(banks.error)} onRetry={() => void banks.refetch()} />
      ) : banks.data?.length === 0 ? (
        <EmptyState icon={<Briefcase />} title="No interview banks yet" description="Interview banks are added as curriculum files." />
      ) : (
        <BankPicker banks={banks.data ?? []} onPick={(id) => setParams({ bank: id })} />
      )}
    </div>
  );
}
