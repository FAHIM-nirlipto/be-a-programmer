import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  EyeOff,
  FileCode2,
  ListChecks,
  MessageSquareText,
  PartyPopper,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { ChallengeSummary, ChallengeView, HintResponse, Language, SolutionView, SourceFile, SubmitResult } from "@/lib/types";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { ErrorState, Skeleton } from "@/components/ui/misc";
import { Markdown } from "@/components/Markdown";
import { CodeEditor } from "@/components/code/CodeEditor";
import { RunOutput } from "@/components/code/RunOutput";
import { useRunCode, useRuntimes } from "@/components/code/useRun";
import { showReward, useProgressInvalidation } from "@/components/reward";
import { DIFFICULTY_KEY, DIFFICULTY_TONE, LANGUAGE_LABEL, humanizeId, typeMeta } from "@/components/challenge/meta";
import { ArrangeSteps } from "@/components/challenge/ArrangeSteps";
import { TestReport } from "@/components/challenge/TestReport";
import { SqlReportView, SqlSchema } from "@/components/challenge/SqlParts";
import { HelpPanel } from "@/components/challenge/HelpPanel";
import { SolutionCard } from "@/components/challenge/SolutionCard";
import { HypothesisStep, MissionStepper, ScenarioStep } from "@/components/debug/Mission";
import { ListenButton } from "@/components/reader/ListenButton";
import { useMentor } from "@/stores/mentor";
import { usePrefs } from "@/stores/prefs";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

const ANSWER_TYPES = new Set(["predict-output", "multiple-choice", "code-reading", "arrange-steps"]);

function Panel({ title, icon, children, className, id }: { title: string; icon?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-24 rounded-2xl border border-border bg-surface p-4 sm:p-5", className)}>
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold [&_svg]:size-4 [&_svg]:text-accent">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function NextChallenge({ challenge }: { challenge: ChallengeView }) {
  const t = useT();
  const list = useQuery({
    queryKey: ["challenges", "list", { module: challenge.moduleId }],
    queryFn: () => http.get<ChallengeSummary[]>("/challenges", { module: challenge.moduleId }),
  });
  const next = list.data?.find((c) => c.id !== challenge.id && !c.solved);
  if (list.isLoading) return <Skeleton className="h-16" />;
  if (!next)
    return (
      <Button asChild variant="accent">
        <Link to={`/challenges?track=${challenge.trackId}&status=unsolved`}>
          {t("practice.challenge.moreTrack", { track: challenge.trackId })} <ArrowRight />
        </Link>
      </Button>
    );
  const m = typeMeta(next.type);
  const Icon = m.icon;
  return (
    <Link to={`/challenges/${next.id}`} className="flex items-center gap-3 rounded-2xl border border-accent/50 bg-accent-soft p-3.5 hover:bg-accent-soft/70" data-testid="next-challenge">
      <Icon className="size-5 shrink-0 text-accent-strong" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted">{t("practice.challenge.nextIn", { module: challenge.moduleTitle })}</span>
        <span className="block truncate font-semibold">{next.title}</span>
      </span>
      <ArrowRight className="size-4 shrink-0" />
    </Link>
  );
}

function Workspace({ c }: { c: ChallengeView }) {
  const t = useT();
  const meta = typeMeta(c.type);
  const isMission = c.type === "debugging-mission";
  const isSql = c.type === "sql";
  const isArrange = c.type === "arrange-steps";
  const isAnswer = ANSWER_TYPES.has(c.type);
  const language = (c.language ?? (isSql ? "sql" : "python")) as Language;
  const starter = useMemo<SourceFile[]>(
    () => (c.starterFiles.length ? c.starterFiles : [{ name: isSql ? "query.sql" : "main", content: "" }]),
    [c.starterFiles, isSql],
  );

  const [files, setFiles] = useState<SourceFile[]>(starter);
  const [active, setActive] = useState(0);
  const [stdin, setStdin] = useState(c.publicTests[0]?.input ?? "");
  const [answerText, setAnswerText] = useState("");
  const [order, setOrder] = useState<number[]>(() => (c.options ?? []).map((_, i) => i));
  const [answerIndex, setAnswerIndex] = useState<number | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [hints, setHints] = useState<string[]>(c.revealedHints);
  const [solution, setSolution] = useState<SolutionView | null>(null);
  const [hypoCorrect, setHypoCorrect] = useState(c.progress.hypothesisCorrect === true);
  const [skipGate, setSkipGate] = useState(false);
  const [readScenario, setReadScenario] = useState(false);
  const [myExplanation, setMyExplanation] = useState("");
  const [lastError, setLastError] = useState<string | null>(null);

  const run = useRunCode();
  const runtimes = useRuntimes();
  const runtime = c.language ? runtimes.data?.runtimes?.[c.language] : undefined;
  const invalidate = useProgressInvalidation();
  const qc = useQueryClient();
  const setContext = useMentor((s) => s.setContext);
  const ask = useMentor((s) => s.ask);
  const setMentorOpen = usePrefs((s) => s.setMentorOpen);

  const code = isAnswer ? (c.code ?? "") : (files[active]?.content ?? "");
  useEffect(() => {
    setContext({ challengeId: c.id, language: c.language ?? null, code, error: lastError, lastRunOutput: run.data?.stdout ?? null });
  }, [c.id, c.language, code, lastError, run.data, setContext]);
  useEffect(() => () => setContext({}), [setContext]);

  const solved = c.progress.solved || !!result?.passed;
  const attempts = Math.max(c.progress.attempts, result ? result.progress.attempts : 0);
  const explanation = result?.explanation ?? c.explanation ?? solution?.explanation;
  const rootCause = result?.rootCause ?? c.rootCause ?? solution?.rootCause;

  const doRun = () => {
    if (isAnswer) return;
    const body = isSql
      ? { language, code: files[0]?.content ?? "", dataset: c.dataset }
      : files.length > 1
        ? { language, files, stdin }
        : { language, code: files[0]?.content ?? "", stdin };
    run.mutate(body, {
      onSuccess: (r) => setLastError(r.status === "OK" ? null : [r.compileOutput, r.stderr].filter(Boolean).join("\n") || r.status),
      onError: (e) => toast.error(errorMessage(e)),
    });
  };

  const submit = useMutation({
    mutationFn: () => {
      let body: object;
      if (c.type === "predict-output") body = { answerText };
      else if (isArrange) body = { answerText: order.join(",") };
      else if (isAnswer) body = { answerIndex };
      else if (isSql) body = { code: files[0]?.content ?? "" }; // SQL is graded from `code`
      else body = { files };
      return http.post<SubmitResult>(`/challenges/${c.id}/submit`, body);
    },
    onSuccess: (r) => {
      setResult(r);
      showReward(r.reward);
      invalidate();
      const failed = r.report?.tests.find((t) => !t.passed);
      setLastError(r.passed ? null : r.report?.compileOutput || failed?.error || r.sql?.actual?.error || r.message);
      if (r.passed) setTimeout(() => document.getElementById("solved")?.scrollIntoView?.({ behavior: "smooth", block: "start" }), 200);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const askMentor = () => {
    ask(`I'm working on the challenge "${c.title}". Can you give me a hint that points me in the right direction without giving away the solution?`);
    setMentorOpen(true);
  };

  const updateFile = (content: string) => setFiles((fs) => fs.map((f, i) => (i === active ? { ...f, content } : f)));
  const loadSolution = () => solution && solution.files.length && setFiles(solution.files.map((f) => ({ ...f })));
  const edited = files.some((f, i) => f.content !== starter[i]?.content);

  // Debugging mission progress
  const stepsDone = [readScenario || hypoCorrect || solved, hypoCorrect || solved, edited || attempts > 0 || solved, solved, solved && !!rootCause];
  const currentStep = Math.max(0, stepsDone.findIndex((d) => !d));
  const gateEditor = isMission && (c.hypotheses?.length ?? 0) > 0 && !hypoCorrect && !solved && !skipGate;

  const canSubmit = c.type === "predict-output" ? answerText.trim().length > 0 : isArrange ? true : isAnswer ? answerIndex !== null : true;

  const stepIds = ["m-scenario", "m-hypothesis", "m-code", "m-results", "solved"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <header>
        <nav aria-label={t("practice.challenge.breadcrumbAria")} className="mb-3 flex flex-wrap items-center gap-1 text-sm text-muted">
          <Link to="/challenges" className="hover:text-fg">
            {t("nav.challenges")}
          </Link>
          <ChevronRight className="size-3.5" />
          <Link to={`/challenges?module=${c.moduleId}`} className="hover:text-fg">
            {c.moduleTitle}
          </Link>
        </nav>
        <div className="flex flex-wrap items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-strong">
            <meta.icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 data-read className="font-display text-2xl font-bold leading-tight sm:text-3xl">{c.title}</h1>
            <p data-read className="mt-1 text-[15px] text-muted">{c.objective}</p>
          </div>
          <ListenButton source={`challenge:${c.id}`} title={c.title} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone="accent">{t(meta.labelKey)}</Badge>
          <Badge tone={DIFFICULTY_TONE[c.difficulty]}>{DIFFICULTY_KEY[c.difficulty] ? t(DIFFICULTY_KEY[c.difficulty]) : c.difficulty}</Badge>
          <Badge>
            <Clock /> {t("practice.minutes", { n: c.minutes })}
          </Badge>
          {c.language && <Badge tone="info">{LANGUAGE_LABEL[c.language] ?? c.language}</Badge>}
          {c.weekly && (
            <Badge tone="lime">
              <CalendarClock /> {t("practice.challenge.weekly")}
            </Badge>
          )}
          {solved ? (
            <Badge tone="success">
              <CheckCircle2 /> {t("practice.solved")}
            </Badge>
          ) : attempts > 0 ? (
            <Badge tone="warning">
              {t(attempts === 1 ? "practice.challenge.attemptsOne" : "practice.challenge.attemptsOther", { n: attempts, score: Math.round(Math.max(c.progress.bestScore, result?.score ?? 0)) })}
            </Badge>
          ) : null}
        </div>
        <p className="mt-2 text-[13px] text-muted">{t(meta.explainKey)}</p>
      </header>

      {isMission && (
        <MissionStepper
          current={currentStep}
          done={stepsDone}
          onSelect={(i) => document.getElementById(stepIds[i]!)?.scrollIntoView?.({ behavior: "smooth", block: "start" })}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Brief column */}
        <div className="min-w-0 space-y-4">
          {isMission && (
            <>
              <Panel id="m-scenario" title={t("practice.challenge.step1")} icon={<FileCode2 />}>
                <ScenarioStep challenge={c} />
                {!stepsDone[0] && (
                  <Button size="sm" variant="secondary" className="mt-3" onClick={() => setReadScenario(true)}>
                    {t("practice.challenge.readError")} <ArrowRight />
                  </Button>
                )}
              </Panel>
              {(c.hypotheses?.length ?? 0) > 0 && (
                <Panel id="m-hypothesis" title={t("practice.challenge.step2")} icon={<ListChecks />}>
                  <HypothesisStep challenge={c} alreadyCorrect={hypoCorrect} onCorrect={() => setHypoCorrect(true)} />
                </Panel>
              )}
            </>
          )}
          <Panel title={isMission ? t("practice.challenge.yourTask") : t("practice.challenge.instructions")} icon={<BookOpen />}>
            <div data-read>
              <Markdown>{c.instructions}</Markdown>
            </div>
            {(c.mustContain.length > 0 || c.mustNotContain.length > 0) && (
              <div className="mt-4 rounded-xl bg-surface-2 p-3 text-sm">
                <p className="mb-1 font-semibold">{t("practice.challenge.codeReq")}</p>
                <ul className="space-y-0.5">
                  {c.mustContain.map((s) => (
                    <li key={`+${s}`}>
                      {t("practice.challenge.mustUse")} <code className="font-mono">{s}</code>
                    </li>
                  ))}
                  {c.mustNotContain.map((s) => (
                    <li key={`-${s}`}>
                      {t("practice.challenge.mustNotUse")} <code className="font-mono">{s}</code>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>
          {isSql && c.dataset && <SqlSchema dataset={c.dataset} />}
          {!isAnswer && !isSql && (c.publicTests.length > 0 || c.hiddenTestCount > 0) && (
            <Panel title={t("practice.challenge.examples")} icon={<ListChecks />}>
              <ul className="space-y-3">
                {c.publicTests.map((pt, i) => (
                  <li key={i} className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{pt.name}</span>
                      <button type="button" className="ml-auto cursor-pointer text-xs font-semibold text-accent-strong hover:underline" onClick={() => setStdin(pt.input)}>
                        {t("practice.challenge.useAsInput")}
                      </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <pre className="overflow-auto whitespace-pre-wrap rounded-lg bg-surface-2 p-2 font-mono text-[12px]">
                        <span className="mb-0.5 block font-sans text-[10px] uppercase tracking-wider text-muted">{t("practice.challenge.inputLabel")}</span>
                        {pt.input || t("practice.challenge.none")}
                      </pre>
                      <pre className="overflow-auto whitespace-pre-wrap rounded-lg bg-surface-2 p-2 font-mono text-[12px]">
                        <span className="mb-0.5 block font-sans text-[10px] uppercase tracking-wider text-muted">{t("practice.challenge.expectedOutput")}</span>
                        {pt.expected}
                      </pre>
                    </div>
                  </li>
                ))}
              </ul>
              {c.hiddenTestCount > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                  <EyeOff className="size-3.5" /> {t(c.hiddenTestCount === 1 ? "practice.challenge.hiddenOne" : "practice.challenge.hiddenOther", { n: c.hiddenTestCount })}
                </p>
              )}
            </Panel>
          )}
          <Panel title={t("practice.challenge.stuck")} icon={<MessageSquareText />}>
            <HelpPanel
              challenge={c}
              hints={hints}
              attempts={attempts}
              onHint={(h: HintResponse) => {
                setHints((hs) => [...hs, h.hint]);
                void qc.invalidateQueries({ queryKey: ["challenges", "detail", c.id] });
              }}
              onSolution={(s) => {
                setSolution(s);
                void qc.invalidateQueries({ queryKey: ["challenges", "detail", c.id] });
              }}
              onAskMentor={askMentor}
            />
          </Panel>
          {solution && <SolutionCard solution={solution} options={c.options} onLoad={!isAnswer ? loadSolution : undefined} />}
        </div>

        {/* Work column */}
        <div className="min-w-0 space-y-4" id="m-code">
          {isAnswer ? (
            <Panel title={c.type === "predict-output" ? t("practice.challenge.predictTitle") : t("practice.challenge.yourAnswer")} icon={<FileCode2 />}>
              {c.code && (
                <CodeEditor
                  value={c.code}
                  language={c.language ?? "text"}
                  readOnly
                  height={Math.min(420, Math.max(120, c.code.split("\n").length * 22 + 28))}
                  ariaLabel={t("practice.challenge.codeReadOnlyAria")}
                />
              )}
              {c.question && <Markdown className="mt-4 font-medium">{c.question}</Markdown>}
              {c.type === "predict-output" ? (
                <div className="mt-4">
                  <label htmlFor="predict-answer" className="mb-1.5 block text-sm font-medium">
                    {t("practice.challenge.exactOutput")}
                  </label>
                  <Textarea
                    id="predict-answer"
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    rows={4}
                    className="font-mono text-sm"
                    placeholder={t("practice.challenge.predictPlaceholder")}
                    disabled={solved && !!result?.passed}
                  />
                </div>
              ) : isArrange ? (
                <ArrangeSteps steps={c.options ?? []} order={order} onChange={setOrder} disabled={!!result?.passed} />
              ) : (
                <div role="radiogroup" aria-label={t("practice.challenge.optionsAria")} className="mt-4 grid gap-2">
                  {(c.options ?? []).map((o, i) => (
                    <label
                      key={i}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors",
                        answerIndex === i ? "border-accent bg-accent-soft" : "border-border hover:bg-surface-2",
                      )}
                    >
                      <input type="radio" name="answer" className="mt-0.5" checked={answerIndex === i} onChange={() => setAnswerIndex(i)} />
                      <span className="min-w-0 font-mono text-[13px]">{o}</span>
                    </label>
                  ))}
                </div>
              )}
              <Button className="mt-4" variant="accent" onClick={() => submit.mutate()} loading={submit.isPending} disabled={!canSubmit}>
                <Send /> {t("practice.challenge.submitAnswer")}
              </Button>
            </Panel>
          ) : (
            <div className="relative space-y-3">
              {gateEditor && (
                <div className="rounded-2xl border border-accent/40 bg-accent-soft p-4 text-sm">
                  <p className="font-semibold">{t("practice.challenge.gateTitle")}</p>
                  <p className="mt-1 text-fg/80">{t("practice.challenge.gateText")}</p>
                  <Button size="sm" variant="link" className="mt-1 px-0" onClick={() => setSkipGate(true)}>
                    {t("practice.challenge.gateSkip")}
                  </Button>
                </div>
              )}
              <div className={cn(gateEditor && "pointer-events-none select-none opacity-40 blur-[1px]")} aria-hidden={gateEditor || undefined} {...(gateEditor ? { inert: "" } : {})}>
                {isMission && <p className="mb-2 text-sm font-semibold">{t("practice.challenge.step3")}</p>}
                {files.length > 1 && (
                  <div role="tablist" aria-label={t("practice.challenge.filesAria")} className="mb-2 flex gap-1 overflow-x-auto">
                    {files.map((f, i) => (
                      <button
                        key={f.name}
                        type="button"
                        role="tab"
                        aria-selected={active === i}
                        onClick={() => setActive(i)}
                        className={cn(
                          "shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono text-xs",
                          active === i ? "bg-code-bg text-white" : "bg-surface-2 text-muted hover:text-fg",
                        )}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                )}
                <CodeEditor
                  key={`${active}`}
                  value={files[active]?.content ?? ""}
                  onChange={updateFile}
                  language={language}
                  height={400}
                  onRun={doRun}
                  ariaLabel={t("practice.challenge.editorAria", { name: files[active]?.name ?? "code" })}
                />
                {!isSql && (
                  <div className="mt-3">
                    <label htmlFor="stdin" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">
                      {t("practice.challenge.stdinLabel")}
                    </label>
                    <Textarea id="stdin" value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} className="min-h-0 font-mono text-[13px]" />
                  </div>
                )}
                {runtime && !runtime.available && (
                  <p role="alert" className="mt-3 rounded-xl bg-warning-soft p-3 text-sm text-warning">
                    {t("practice.challenge.runtimeNA", { language: LANGUAGE_LABEL[c.language ?? ""] ?? c.language ?? "", detail: runtime.detail })}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2" id="m-results">
                  <Button variant="secondary" onClick={doRun} loading={run.isPending}>
                    <Play /> {t("common.run")}
                  </Button>
                  <Button variant="accent" onClick={() => submit.mutate()} loading={submit.isPending}>
                    <Send /> {isMission ? t("practice.challenge.step4") : t("common.submit")}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setFiles(starter.map((f) => ({ ...f })));
                      setResult(null);
                      run.reset();
                    }}
                  >
                    <RotateCcw /> {t("common.reset")}
                  </Button>
                  <span className="ml-auto self-center text-xs text-muted">{t("practice.challenge.ctrlEnter")}</span>
                </div>
              </div>
              {(run.isPending || run.data) && <RunOutput result={run.data} running={run.isPending} />}
            </div>
          )}

          {result && (
            <Panel title={t("practice.challenge.result")} icon={result.passed ? <CheckCircle2 /> : <XCircle />}>
              {result.report ? (
                <TestReport report={result.report} />
              ) : result.sql ? (
                <SqlReportView report={result.sql} />
              ) : (
                <div
                  role="status"
                  className={cn("flex items-center gap-3 rounded-xl p-3.5", result.passed ? "bg-success-soft text-success" : "bg-danger-soft text-danger")}
                  data-testid="answer-result"
                >
                  {result.passed ? <CheckCircle2 className="size-5" /> : <XCircle className="size-5" />}
                  <span className="font-semibold">{result.message}</span>
                </div>
              )}
              {!result.passed && result.report && <p className="mt-3 text-sm text-muted">{result.message}</p>}
            </Panel>
          )}
        </div>
      </div>

      {solved && (
        <motion.section
          id="solved"
          initial={result?.passed ? { opacity: 0, y: 16 } : false}
          animate={{ opacity: 1, y: 0 }}
          className="scroll-mt-24 space-y-4"
          data-testid="solved-panel"
        >
          <div className="glow rounded-3xl bg-gradient-brand p-6 text-white">
            <p className="flex items-center gap-3 font-display text-2xl font-bold">
              <PartyPopper className="size-7" /> {result?.passed ? t("practice.challenge.solvedNow") : t("practice.challenge.solvedBefore")}
            </p>
            <p className="mt-1 text-white/85">
              {t(c.progress.solutionRevealed ? "practice.challenge.scoreRevealed" : "practice.challenge.score", { score: Math.round(result?.score ?? c.progress.bestScore) })}
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {isMission && rootCause && (
              <Panel title={t("practice.challenge.step5")} icon={<MessageSquareText />} className="lg:col-span-2">
                <Markdown>{rootCause}</Markdown>
                <label htmlFor="my-explanation" className="mt-4 block text-sm font-medium">
                  {t("practice.challenge.ownWords")}
                </label>
                <Textarea id="my-explanation" value={myExplanation} onChange={(e) => setMyExplanation(e.target.value)} rows={2} className="mt-1.5" />
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  disabled={!myExplanation.trim()}
                  onClick={() => {
                    ask(`Here is my root-cause explanation for the debugging mission "${c.title}":\n\n${myExplanation.trim()}\n\nIs it accurate and complete? What would a senior developer add?`);
                    setMentorOpen(true);
                  }}
                >
                  {t("practice.challenge.checkExplanation")}
                </Button>
              </Panel>
            )}
            {explanation && (
              <Panel title={t("practice.challenge.why")} icon={<BookOpen />}>
                <Markdown>{explanation}</Markdown>
              </Panel>
            )}
            <Panel title={t("practice.challenge.keepGoing")} icon={<ArrowRight />}>
              <div className="space-y-3">
                <NextChallenge challenge={c} />
                {c.relatedLessons.length > 0 && (
                  <div>
                    <p className="mb-1 text-sm text-muted">{t("practice.challenge.related")}</p>
                    <ul className="flex flex-wrap gap-2">
                      {c.relatedLessons.map((id) => (
                        <li key={id}>
                          <Link to={`/learn/${id}`} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-3 py-1 text-sm hover:bg-border">
                            <BookOpen className="size-3.5" /> {humanizeId(id)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Panel>
          </div>
        </motion.section>
      )}
      {!solved && c.relatedLessons.length > 0 && (
        <Card className="flex flex-wrap items-center gap-2 p-4 text-sm">
          <span className="text-muted">{t("practice.challenge.refresher")}</span>
          {c.relatedLessons.map((id) => (
            <Link key={id} to={`/learn/${id}`} className="font-medium text-accent-strong hover:underline">
              {humanizeId(id)}
            </Link>
          ))}
        </Card>
      )}
    </div>
  );
}

export default function ChallengePage() {
  const t = useT();
  const { challengeId = "" } = useParams();
  const q = useQuery({
    queryKey: ["challenges", "detail", challengeId],
    queryFn: () => http.get<ChallengeView>(`/challenges/${challengeId}`),
    enabled: !!challengeId,
  });
  if (q.isLoading)
    return (
      <div className="space-y-4" aria-busy>
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  if (q.isError || !q.data) return <ErrorState message={errorMessage(q.error, t("practice.challenge.loadError"))} onRetry={() => void q.refetch()} />;
  return <Workspace key={q.data.id} c={q.data} />;
}
