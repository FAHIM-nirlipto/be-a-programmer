import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock, Compass, Dumbbell, Lock, PlayCircle, Sparkles } from "lucide-react";
import { errorMessage, http } from "@/lib/api";
import type { Competency, Dashboard, LessonCard, SkillNode, TrackDetail } from "@/lib/types";
import { useMe, useTracks } from "@/lib/queries";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, ProgressBar, Segmented, Skeleton } from "@/components/ui/misc";
import { useT, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const COMPETENCY: Record<Competency, { labelKey: MessageKey; tone: "neutral" | "accent" | "info" | "warning" | "success" | "lime" }> = {
  NOT_STARTED: { labelKey: "learn.competency.notStarted", tone: "neutral" },
  LEARNING: { labelKey: "learn.competency.learning", tone: "accent" },
  PRACTICING: { labelKey: "learn.competency.practicing", tone: "info" },
  DEVELOPING: { labelKey: "learn.competency.developing", tone: "warning" },
  COMPETENT: { labelKey: "learn.competency.competent", tone: "success" },
  ADVANCED: { labelKey: "learn.competency.advanced", tone: "lime" },
};

function HeroLesson({ card, label }: { card: LessonCard; label: string }) {
  const t = useT();
  return (
    <div className="glow relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-white sm:p-8">
      <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-2xl" />
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
        <Sparkles className="size-4" /> {label}
      </p>
      <h2 className="mt-2 font-display text-2xl font-bold leading-tight sm:text-3xl">{card.title}</h2>
      <p className="mt-1 text-white/85">
        {card.moduleTitle} · <Clock className="inline size-3.5" /> {card.minutes} {t("common.minutes")}
      </p>
      {card.reason && <p className="mt-2 max-w-xl text-sm text-white/80">{card.reason}</p>}
      <Button asChild size="lg" className="mt-5 bg-white text-[#2a1a7a] hover:bg-white/90">
        <Link to={`/learn/${card.id}`}>
          <PlayCircle /> {t("common.continue")}
        </Link>
      </Button>
    </div>
  );
}

function ModuleRow({ skill }: { skill: SkillNode }) {
  const t = useT();
  const done = skill.lessonCount > 0 && skill.lessonsCompleted >= skill.lessonCount;
  const pct = skill.lessonCount ? (skill.lessonsCompleted / skill.lessonCount) * 100 : 0;
  const c = COMPETENCY[skill.competency];
  const inner = (
    <>
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl",
          done ? "bg-success-soft text-success" : skill.planned ? "bg-surface-2 text-muted" : "bg-accent-soft text-accent-strong",
        )}
      >
        {done ? <CheckCircle2 className="size-5" /> : skill.planned ? <Lock className="size-4" /> : <BookOpen className="size-5" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{skill.title}</span>
          {skill.planned ? <Badge>{t("learn.shared.planned")}</Badge> : <Badge tone={c.tone}>{t(c.labelKey)}</Badge>}
        </span>
        {skill.summary && <span className="mt-0.5 block text-[13px] text-muted">{skill.summary}</span>}
        {!skill.planned && (
          <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="size-3.5" /> {t("learn.shared.lessonsCount", { done: skill.lessonsCompleted, total: skill.lessonCount })}
            </span>
            {skill.challengeCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <Dumbbell className="size-3.5" /> {t("learn.shared.challengesCount", { done: skill.challengesSolved, total: skill.challengeCount })}
              </span>
            )}
            <ProgressBar value={pct} className="h-1.5 w-24" label={t("learn.shared.progressOf", { title: skill.title })} />
          </span>
        )}
      </span>
      {!skill.planned && (skill.nextLessonId ? <ChevronRight className="size-5 shrink-0 text-muted" /> : null)}
    </>
  );
  const cls = "flex items-start gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors";
  if (skill.planned) return <div className={cn(cls, "opacity-70")}>{inner}</div>;
  if (skill.nextLessonId)
    return (
      <Link to={`/learn/${skill.nextLessonId}`} className={cn(cls, "hover:border-accent/50 hover:bg-surface-2")} aria-label={t(done ? "learn.index.ariaReview" : "learn.index.ariaNextLesson", { title: skill.title })}>
        {inner}
      </Link>
    );
  return (
    <Link to={`/challenges?module=${skill.id}`} className={cn(cls, "hover:bg-surface-2")} aria-label={t("learn.index.ariaPractice", { title: skill.title })}>
      {inner}
    </Link>
  );
}

function TrackModules({ trackId }: { trackId: string }) {
  const t = useT();
  const track = useQuery({ queryKey: ["track", trackId], queryFn: () => http.get<TrackDetail>(`/tracks/${trackId}`) });
  if (track.isLoading)
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  if (track.isError || !track.data) return <ErrorState message={errorMessage(track.error)} onRetry={() => void track.refetch()} />;
  const d = track.data;
  const s = d.skills;
  return (
    <div className="space-y-8">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="h-12 w-1.5 shrink-0 rounded-full max-sm:hidden" style={{ background: d.summary.color }} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold">{d.summary.title}</p>
          <p className="text-sm text-muted">
            {t("learn.index.trackSummary", { done: s.lessonsCompleted, total: s.lessonCount, competent: s.skillsCompetent, skills: s.skillsTotal })}
          </p>
          <ProgressBar value={s.percent} className="mt-2" label={t("learn.shared.progressOf", { title: d.summary.title })} />
        </div>
        <div className="flex flex-wrap gap-2">
          {d.nextLessonId && (
            <Button asChild variant="accent">
              <Link to={`/learn/${d.nextLessonId}`}>
                {t("lesson.next")} <ArrowRight />
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to={`/roadmaps/${trackId}`}>{t("learn.index.roadmap")}</Link>
          </Button>
        </div>
      </Card>
      {s.stages.map((stage) => (
        <section key={stage.id} aria-labelledby={`stage-${stage.id}`}>
          <h3 id={`stage-${stage.id}`} className="font-display text-lg font-semibold">
            {stage.title}
          </h3>
          {stage.summary && <p className="mb-3 text-sm text-muted">{stage.summary}</p>}
          <div className="grid gap-2.5 md:grid-cols-2">
            {stage.skills.map((sk) => (
              <ModuleRow key={sk.id} skill={sk} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function LearnIndexPage() {
  const t = useT();
  const me = useMe();
  const tracks = useTracks();
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: () => http.get<Dashboard>("/dashboard") });

  const myTracks = useMemo(() => {
    const p = me.data?.profile;
    const ids = ["fundamentals", p?.careerTrack, ...(p?.extraTracks ?? [])].filter((x): x is string => !!x);
    return Array.from(new Set(ids));
  }, [me.data]);
  const [selected, setSelected] = useState<string | null>(null);
  const current = selected ?? (me.data?.profile.careerTrack || "fundamentals");
  const titleOf = (id: string) => tracks.data?.find((x) => x.id === id)?.title ?? id;

  const hero = dashboard.data?.continueLesson ?? dashboard.data?.recommended;
  const heroLabel = dashboard.data?.continueLesson ? t("dashboard.continue") : t("dashboard.recommended");

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={t("nav.learn")}
        title={t("learn.index.title")}
        description={t("learn.index.description")}
        actions={
          <Button asChild variant="outline">
            <Link to="/roadmaps">
              <Compass /> {t("learn.shared.allRoadmaps")}
            </Link>
          </Button>
        }
      />

      {dashboard.isLoading ? (
        <Skeleton className="h-52 rounded-3xl" />
      ) : hero ? (
        <HeroLesson card={hero} label={heroLabel} />
      ) : dashboard.isError ? (
        <ErrorState message={errorMessage(dashboard.error)} onRetry={() => void dashboard.refetch()} />
      ) : (
        <Card>
          <EmptyState
            icon={<CheckCircle2 />}
            title={t("learn.index.emptyTitle")}
            description={t("learn.index.emptyDescription")}
            action={
              <Button asChild variant="accent">
                <Link to="/challenges">{t("learn.index.practise")}</Link>
              </Button>
            }
          />
        </Card>
      )}

      <section aria-labelledby="browse">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="browse" className="font-display text-xl font-semibold">
            {t("learn.index.browse")}
          </h2>
          {myTracks.length > 1 && (
            <Segmented
              label={t("learn.index.track")}
              size="sm"
              value={current}
              onChange={setSelected}
              options={myTracks.map((id) => ({ value: id, label: titleOf(id) }))}
            />
          )}
        </div>
        {me.isLoading ? <Skeleton className="h-40" /> : <TrackModules key={current} trackId={current} />}
      </section>
    </div>
  );
}
