import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Bot,
  CheckCircle2,
  ChevronRight,
  Clock,
  Dumbbell,
  GraduationCap,
  Languages,
  ListChecks,
  PartyPopper,
  Target,
  Trophy,
} from "lucide-react";
import { errorMessage, http } from "@/lib/api";
import type { LessonView, Reward } from "@/lib/types";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorState, Segmented, Skeleton } from "@/components/ui/misc";
import { Markdown } from "@/components/Markdown";
import { showReward, useProgressInvalidation } from "@/components/reward";
import { LessonExercise } from "@/components/lesson/LessonExercise";
import { LessonQuiz } from "@/components/lesson/LessonQuiz";
import { Outline, ReadingProgress, useSectionOutline } from "@/components/lesson/Outline";
import { ListenButton, pageElements, readElements } from "@/components/reader/ListenButton";
import { ReadingOptions, useReadingStyle } from "@/components/reader/ReadingView";
import { useBookmark } from "@/components/lesson/useBookmark";
import { DIFFICULTY_TONE, typeMeta } from "@/components/challenge/meta";
import { levelLabel } from "@/components/roadmap/meta";
import { useT } from "@/lib/i18n";
import { usePrefs, type Lang } from "@/stores/prefs";
import { useMentor } from "@/stores/mentor";
import { useReader } from "@/stores/reader";
import { cn } from "@/lib/utils";

function SectionTitle({ id, icon, children }: { id: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent-strong [&_svg]:size-5">{icon}</span>
      <h2 id={id} className="scroll-mt-24 text-xl font-semibold sm:text-2xl">
        {children}
      </h2>
    </div>
  );
}

function LessonSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-4" aria-busy>
      <Skeleton className="h-4 w-56" />
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function LessonPage() {
  const { lessonId = "" } = useParams();
  const t = useT();
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const setMentorOpen = usePrefs((s) => s.setMentorOpen);
  const setContext = useMentor((s) => s.setContext);
  const ask = useMentor((s) => s.ask);
  const qc = useQueryClient();
  const invalidateProgress = useProgressInvalidation();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [justCompleted, setJustCompleted] = useState(false);
  const readingStyle = useReadingStyle();
  const focus = usePrefs((s) => s.focus);
  const setFocus = usePrefs((s) => s.setFocus);
  const autoStart = useReader((s) => s.autoStart);

  const lesson = useQuery({
    queryKey: ["lesson", lessonId, lang],
    queryFn: () => http.get<LessonView>(`/lessons/${lessonId}`, { lang }),
    enabled: !!lessonId,
  });
  const l = lesson.data;
  const bookmark = useBookmark("LESSON", lessonId);
  const { headings, active } = useSectionOutline(bodyRef, `${lessonId}-${lang}-${l ? l.body.length : 0}`);

  useEffect(() => {
    setJustCompleted(false);
    window.scrollTo?.({ top: 0 });
  }, [lessonId]);

  const ctxLanguage = l?.exercise?.language ?? l?.language;
  useEffect(() => {
    if (l?.id) setContext({ lessonId: l.id, language: ctxLanguage });
    return () => setContext({});
  }, [l?.id, ctxLanguage, setContext]);

  useEffect(() => () => setFocus(false), [setFocus]);

  // "Continue with the next lesson": the player opened this page and waits for its text.
  useEffect(() => {
    if (!l || autoStart !== `/learn/${l.id}`) return;
    void readElements({ key: `lesson:${l.id}`, title: l.title, nextUrl: l.next ? `/learn/${l.next.id}` : null }, pageElements());
  }, [l, autoStart]);

  if (lesson.isLoading) return <LessonSkeleton />;
  if (lesson.isError || !l)
    return <ErrorState message={errorMessage(lesson.error, t("learn.lesson.loadError"))} onRetry={() => void lesson.refetch()} />;

  const completed = l.progress.status === "COMPLETED" || justCompleted;

  const afterGraded = (r: { reward: Reward; lessonCompleted: boolean }) => {
    showReward(r.reward);
    invalidateProgress();
    void qc.invalidateQueries({ queryKey: ["lesson", lessonId] });
    if (r.lessonCompleted && l.progress.status !== "COMPLETED") {
      setJustCompleted(true);
      setTimeout(() => document.getElementById("finish")?.scrollIntoView?.({ behavior: "smooth", block: "center" }), 250);
    }
  };

  const extraSections = [
    ...(l.exercise ? [{ id: "exercise", text: t("lesson.exercise") }] : []),
    ...(l.quiz.length ? [{ id: "quiz", text: t("lesson.quiz") }] : []),
    ...(l.challenges.length ? [{ id: "practice", text: t("lesson.practice") }] : []),
    { id: "finish", text: completed ? t("lesson.completed") : t("learn.lesson.finish") },
  ];

  const askMentor = () => {
    ask(t("learn.lesson.mentorPrompt", { title: l.title }));
    setMentorOpen(true);
  };

  const quizPassed = l.progress.quizBestScore >= l.passMark;

  return (
    <>
      <ReadingProgress />
      <div className={cn("grid gap-10", !focus && "xl:grid-cols-[minmax(0,1fr)_220px]")}>
        <article className="mx-auto w-full min-w-0 max-w-3xl">
          <nav aria-label={t("learn.lesson.breadcrumb")} className="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted">
            <Link to="/learn" className="hover:text-fg">
              {t("nav.learn")}
            </Link>
            <ChevronRight className="size-3.5" />
            <Link to={`/roadmaps/${l.trackId}`} className="hover:text-fg">
              {l.trackTitle}
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-fg/80">{l.moduleTitle}</span>
          </nav>

          <header className="mb-6">
            <h1 data-read className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{l.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone={DIFFICULTY_TONE[l.difficulty]}>{levelLabel(l.difficulty)}</Badge>
              <Badge>
                <Clock /> {l.minutes} {t("common.minutes")}
              </Badge>
              {completed ? (
                <Badge tone="success">
                  <CheckCircle2 /> {t("lesson.completed")}
                </Badge>
              ) : (
                <Badge tone="accent">{t("learn.lesson.inProgress")}</Badge>
              )}
              {l.progress.quizAttempts > 0 && <Badge>{t("learn.lesson.quizBest", { score: Math.round(l.progress.quizBestScore) })}</Badge>}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Segmented<Lang>
                label={t("learn.lesson.language")}
                size="sm"
                value={lang}
                onChange={setLang}
                options={[
                  { value: "en", label: "EN" },
                  { value: "bn", label: "বাংলা" },
                ]}
              />
              <ListenButton source={`lesson:${l.id}`} title={l.title} nextUrl={l.next ? `/learn/${l.next.id}` : null} />
              <Button variant="outline" size="sm" onClick={bookmark.toggle} loading={bookmark.pending} aria-pressed={bookmark.bookmarked}>
                {bookmark.bookmarked ? <BookmarkCheck className="text-accent" /> : <Bookmark />}
                {bookmark.bookmarked ? t("learn.lesson.bookmarked") : t("learn.lesson.bookmark")}
              </Button>
              <Button variant="outline" size="sm" onClick={askMentor}>
                <Bot /> {t("learn.lesson.askMentor")}
              </Button>
              <ReadingOptions withFocus />
            </div>
            {lang === "bn" && !l.translated && (
              <p role="note" className="mt-3 flex items-center gap-2 rounded-xl bg-info-soft px-3 py-2 text-sm text-info">
                <Languages className="size-4 shrink-0" /> {t("lesson.notTranslated")}
              </p>
            )}
          </header>

          {(l.objectives.length > 0 || l.prerequisites.length > 0) && (
            <Card className="mb-8 grid gap-5 bg-gradient-to-br from-accent-soft/60 to-surface sm:grid-cols-[1fr_auto]">
              {l.objectives.length > 0 && (
                <div className="min-w-0" data-read>
                  <p className="mb-2 flex items-center gap-2 font-semibold">
                    <Target className="size-4 text-accent" /> {t("lesson.objectives")}
                  </p>
                  <ul className="space-y-1.5 text-[14.5px]">
                    {l.objectives.map((o, i) => (
                      <li key={i} className="flex gap-2">
                        <CheckCircle2 className="mt-1 size-4 shrink-0 text-success" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {l.prerequisites.length > 0 && (
                <div className="min-w-0 sm:max-w-56">
                  <p className="mb-2 text-sm font-semibold text-muted">{t("learn.lesson.before")}</p>
                  <ul className="space-y-1 text-sm">
                    {l.prerequisites.map((p) => (
                      <li key={p.id}>
                        <Link to={`/learn/${p.id}`} className="text-accent-strong hover:underline">
                          {p.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}

          <div ref={bodyRef} data-read className="reading" style={readingStyle}>
            <Markdown>{l.body}</Markdown>
          </div>

          {l.exercise && (
            <section className="mt-14 border-t border-border pt-10">
              <SectionTitle id="exercise" icon={<Dumbbell />}>
                {t("lesson.exercise")}
              </SectionTitle>
              <LessonExercise lessonId={l.id} exercise={l.exercise} passed={l.progress.exercisePassed} onResult={afterGraded} />
            </section>
          )}

          {l.quiz.length > 0 && (
            <section className="mt-14 border-t border-border pt-10">
              <SectionTitle id="quiz" icon={<ListChecks />}>
                {t("lesson.quiz")}
              </SectionTitle>
              <LessonQuiz
                key={`${l.id}-${lang}`}
                lessonId={l.id}
                questions={l.quiz}
                passMark={l.passMark}
                bestScore={l.progress.quizBestScore}
                attempts={l.progress.quizAttempts}
                onResult={afterGraded}
              />
            </section>
          )}

          {l.challenges.length > 0 && (
            <section className="mt-14 border-t border-border pt-10">
              <SectionTitle id="practice" icon={<Trophy />}>
                {t("lesson.practice")}
              </SectionTitle>
              <ul className="grid gap-2 sm:grid-cols-2">
                {l.challenges.map((c) => {
                  const m = typeMeta(c.type);
                  const Icon = m.icon;
                  return (
                    <li key={c.id} className="min-w-0">
                      <Link
                        to={`/challenges/${c.id}`}
                        className="flex h-full items-center gap-3 rounded-2xl border border-border bg-surface p-3.5 transition-colors hover:border-accent/50 hover:bg-surface-2"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-accent-strong">
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{c.title}</span>
                          <span className="text-xs text-muted">
                            {m.label} · {levelLabel(c.difficulty)}
                          </span>
                        </span>
                        {c.solved ? (
                          <CheckCircle2 className="size-5 shrink-0 text-success" aria-label={t("learn.lesson.solved")} />
                        ) : (
                          <ArrowRight className="size-4 shrink-0 text-muted" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section id="finish" className="mt-14 scroll-mt-24 border-t border-border pt-10">
            {completed ? (
              <motion.div
                initial={justCompleted ? { opacity: 0, scale: 0.96, y: 12 } : false}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
                className="glow relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-white sm:p-8"
                data-testid="lesson-complete"
              >
                <div className="flex items-center gap-3">
                  <PartyPopper className="size-8 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-bold">{justCompleted ? t("learn.lesson.youDidIt") : t("lesson.completed")}</p>
                    <p className="text-white/85">
                      {l.exercise ? t("learn.lesson.passedQuizAndExercise") : t("learn.lesson.passedQuiz")}
                    </p>
                  </div>
                </div>
                {l.next ? (
                  <Button asChild size="lg" className="mt-6 max-w-full bg-white text-[#2a1a7a] hover:bg-white/90">
                    <Link to={`/learn/${l.next.id}`}>
                      <span className="truncate">
                        {t("lesson.next")}: {l.next.title}
                      </span>
                      <ArrowRight />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild size="lg" className="mt-6 bg-white text-[#2a1a7a] hover:bg-white/90">
                    <Link to={`/roadmaps/${l.trackId}`}>
                      {t("learn.lesson.backToRoadmap")} <ArrowRight />
                    </Link>
                  </Button>
                )}
              </motion.div>
            ) : (
              <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <GraduationCap className="size-8 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{t("learn.lesson.toComplete")}</p>
                  <ul className="mt-1 space-y-0.5 text-sm text-muted">
                    <li className={cn(quizPassed && "text-success")}>
                      {quizPassed ? "✓" : "•"} {t("learn.lesson.needQuiz", { pass: l.passMark })}
                    </li>
                    {l.exercise && (
                      <li className={cn(l.progress.exercisePassed && "text-success")}>
                        {l.progress.exercisePassed ? "✓" : "•"} {t("learn.lesson.needExercise")}
                      </li>
                    )}
                  </ul>
                </div>
                <Button variant="accent" onClick={() => document.getElementById(l.exercise && !l.progress.exercisePassed ? "exercise" : "quiz")?.scrollIntoView?.({ behavior: "smooth" })}>
                  {l.exercise && !l.progress.exercisePassed ? t("learn.lesson.goToExercise") : t("learn.lesson.takeQuiz")}
                </Button>
              </Card>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {l.previous ? (
                <Link to={`/learn/${l.previous.id}`} className="min-w-0 rounded-2xl border border-border bg-surface p-4 hover:bg-surface-2">
                  <span className="flex items-center gap-1 text-xs text-muted">
                    <ArrowLeft className="size-3.5" /> {t("learn.lesson.previous")}
                  </span>
                  <span className="mt-1 block truncate font-medium">{l.previous.title}</span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {l.next ? (
                <Link
                  to={`/learn/${l.next.id}`}
                  className={cn(
                    "min-w-0 rounded-2xl border p-4 text-right transition-colors",
                    completed ? "border-accent bg-accent-soft hover:bg-accent-soft/70" : "border-border bg-surface hover:bg-surface-2",
                  )}
                >
                  <span className="flex items-center justify-end gap-1 text-xs text-muted">
                    {t("lesson.next")} · {l.next.minutes} {t("common.minutes")} <ArrowRight className="size-3.5" />
                  </span>
                  <span className="mt-1 block truncate font-semibold">{l.next.title}</span>
                </Link>
              ) : (
                <Link to={`/roadmaps/${l.trackId}`} className="min-w-0 rounded-2xl border border-accent bg-accent-soft p-4 text-right">
                  <span className="block text-xs text-muted">{t("learn.lesson.endOfPath")}</span>
                  <span className="mt-1 block truncate font-semibold">{t("learn.lesson.backToTrackRoadmap", { track: l.trackTitle })}</span>
                </Link>
              )}
            </div>
          </section>
        </article>

        <aside className={cn("hidden", !focus && "xl:block")}>
          <div className="sticky top-24">
            <Outline headings={headings} active={active} extra={extraSections} />
          </div>
        </aside>
      </div>
    </>
  );
}
