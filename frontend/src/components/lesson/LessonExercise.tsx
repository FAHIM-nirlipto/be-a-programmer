import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, ClipboardCheck, KeyRound, Lightbulb, Play, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ApiError, errorMessage, http } from "@/lib/api";
import type { ExerciseResult, ExerciseView, Language } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { CodeEditor } from "@/components/code/CodeEditor";
import { RunOutput } from "@/components/code/RunOutput";
import { useRunCode, useRuntimes } from "@/components/code/useRun";
import { TestReport } from "@/components/challenge/TestReport";
import { Markdown } from "@/components/Markdown";
import { useMentor } from "@/stores/mentor";

/**
 * The lesson's hands-on exercise. Run executes the code for real; Check runs it against the expected output on the
 * backend. The model solution unlocks only when the backend says so (passed, or after 3 attempts).
 */
export function LessonExercise({
  lessonId,
  exercise,
  passed,
  onResult,
}: {
  lessonId: string;
  exercise: ExerciseView;
  passed: boolean;
  onResult: (r: ExerciseResult) => void;
}) {
  const [code, setCode] = useState(exercise.starter);
  const [showHint, setShowHint] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);
  const [check, setCheck] = useState<ExerciseResult | null>(null);
  const run = useRunCode();
  const runtimes = useRuntimes();
  const patch = useMentor((s) => s.patchContext);
  const lang = exercise.language as Language;
  const runtime = runtimes.data?.runtimes?.[lang];

  useEffect(() => {
    setCode(exercise.starter);
    setCheck(null);
    setSolution(null);
    setShowHint(false);
    run.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  useEffect(() => {
    patch({ language: exercise.language, code });
  }, [code, exercise.language, patch]);

  const doRun = () =>
    run.mutate(
      { language: lang, code, stdin: exercise.input ?? "" },
      {
        onSuccess: (r) =>
          patch({ lastRunOutput: r.stdout, error: r.status === "OK" ? null : [r.compileOutput, r.stderr].filter(Boolean).join("\n") }),
        onError: (e) => toast.error(errorMessage(e)),
      },
    );

  const checkMut = useMutation({
    mutationFn: () => http.post<ExerciseResult>(`/lessons/${lessonId}/exercise`, { code }),
    onSuccess: (r) => {
      setCheck(r);
      onResult(r);
      const failed = r.report.tests.find((t) => !t.passed);
      patch({ error: r.report.compileOutput || failed?.error || null, lastRunOutput: failed?.actual ?? null });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const solutionMut = useMutation({
    mutationFn: () => http.get<{ solution: string }>(`/lessons/${lessonId}/exercise/solution`),
    onSuccess: (r) => setSolution(r.solution),
    onError: (e) =>
      toast.error(e instanceof ApiError && e.status === 403 ? "The solution unlocks after you pass or make 3 attempts." : errorMessage(e)),
  });

  const solutionAvailable = check?.solutionAvailable ?? passed;
  const isPassed = passed || !!check?.report.passed;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="info">{exercise.language}</Badge>
        {isPassed && (
          <Badge tone="success">
            <CheckCircle2 /> Exercise passed
          </Badge>
        )}
      </div>
      <Markdown>{exercise.prompt}</Markdown>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <CodeEditor value={code} onChange={setCode} language={exercise.language} height={300} onRun={doRun} ariaLabel="Exercise code editor" />
        </div>
        <div className="min-w-0 space-y-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Expected output</p>
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-code-bg p-3 font-mono text-[13px] leading-6 text-lime">
              {exercise.expectedOutput}
            </pre>
          </div>
          {exercise.input && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Input given to your program</p>
              <pre className="max-h-28 overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-surface-2 p-3 font-mono text-[13px]">{exercise.input}</pre>
            </div>
          )}
          <RunOutput result={run.data} running={run.isPending} />
        </div>
      </div>
      {runtime && !runtime.available && (
        <p role="alert" className="rounded-xl bg-warning-soft p-3 text-sm text-warning">
          {exercise.language} is not installed on this server: {runtime.detail}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={doRun} loading={run.isPending}>
          <Play /> Run
        </Button>
        <Button variant="accent" onClick={() => checkMut.mutate()} loading={checkMut.isPending}>
          <ClipboardCheck /> Check my answer
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setCode(exercise.starter);
            setCheck(null);
            run.reset();
          }}
        >
          <RotateCcw /> Reset
        </Button>
        {exercise.hint && (
          <Button variant="ghost" onClick={() => setShowHint((v) => !v)} aria-expanded={showHint}>
            <Lightbulb /> {showHint ? "Hide hint" : "Hint"}
          </Button>
        )}
        {solutionAvailable && !solution && (
          <Button variant="ghost" onClick={() => solutionMut.mutate()} loading={solutionMut.isPending}>
            <KeyRound /> Show solution
          </Button>
        )}
      </div>
      {showHint && exercise.hint && (
        <div className="flex gap-2 rounded-xl border border-warning/30 bg-warning-soft p-3 text-sm">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>{exercise.hint}</span>
        </div>
      )}
      {check && <TestReport report={check.report} />}
      {check && !check.report.passed && !check.solutionAvailable && (
        <p className="text-sm text-muted">Keep going - the model solution unlocks after 3 attempts. Read the expected vs. your output carefully, character by character.</p>
      )}
      {solution && (
        <div>
          <p className="mb-1 text-sm font-semibold">Model solution</p>
          <CodeEditor value={solution} language={exercise.language} readOnly height={220} ariaLabel="Model solution" />
          <Button size="sm" variant="link" className="mt-1 px-0" onClick={() => setCode(solution)}>
            Load into my editor
          </Button>
        </div>
      )}
    </div>
  );
}
