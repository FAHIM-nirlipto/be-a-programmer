import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Briefcase, CheckCircle2, Clock, FlaskConical, FolderKanban, GraduationCap, ListChecks, Target } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { SkillLegend, SkillTree } from "@/components/roadmap/SkillTree";
import { TRACK_LAB, TrackIcon, coverageText, levelLabel } from "@/components/roadmap/meta";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, ProgressBar, Skeleton } from "@/components/ui/misc";
import { ApiError, errorMessage, http } from "@/lib/api";
import { useMe, useTracks } from "@/lib/queries";
import type { TrackDetail } from "@/lib/types";
import { useT } from "@/lib/i18n";

function ListCard({ icon: Icon, title, items, note }: { icon: typeof Target; title: string; items: string[]; note?: string }) {
  if (items.length === 0) return null;
  return (
    <Card className="min-w-0">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Icon className="size-4 text-accent-strong" /> {title}
      </h2>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
      <ul className="mt-3 space-y-2">
        {items.map((x) => (
          <li key={x} className="flex gap-2 text-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-muted" /> <span className="min-w-0">{x}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function RoadmapDetailPage() {
  const msg = useT();
  const { trackId = "" } = useParams();
  const tracks = useTracks();
  const me = useMe();
  const q = useQuery({ queryKey: ["track", trackId], queryFn: () => http.get<TrackDetail>(`/tracks/${trackId}`), enabled: !!trackId });

  if (q.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-24" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (q.isError || !q.data) {
    if (q.error instanceof ApiError && q.error.status === 404) {
      return (
        <EmptyState
          title={msg("learn.roadmap.notFound")}
          description={msg("learn.roadmap.notFoundDescription", { id: trackId })}
          action={
            <Button asChild variant="accent">
              <Link to="/roadmaps">{msg("learn.roadmap.seeAll")}</Link>
            </Button>
          }
        />
      );
    }
    return <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />;
  }

  const d = q.data;
  const t = d.summary;
  const sk = d.skills;
  const isCareer = me.data?.profile.careerTrack === t.id;
  const lab = TRACK_LAB[t.id];
  const titleOf = (id: string) => tracks.data?.find((x) => x.id === id)?.title ?? id;

  return (
    <div className="pb-24">
      <Link to="/roadmaps" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> {msg("learn.shared.allRoadmaps")}
      </Link>

      {/* ------------------------------------------------------------ header */}
      <header className="rounded-2xl p-5 sm:p-7" style={{ backgroundColor: `color-mix(in srgb, ${t.color} 13%, var(--surface))` }}>
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <TrackIcon track={t} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold sm:text-3xl">{t.title}</h1>
              {isCareer && <Badge tone="accent">{msg("learn.shared.yourCareerPath")}</Badge>}
            </div>
            <p className="mt-1 text-muted">{t.tagline}</p>
            <div className="mt-4 text-[15px] [&_.prose-lesson]:text-[15px]">
              <Markdown>{t.description}</Markdown>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <Badge>
                <Clock /> {msg("learn.roadmap.hours", { hours: t.estimatedHours })}
              </Badge>
              {t.languages.map((l) => (
                <Badge key={l} className="font-mono">
                  {l}
                </Badge>
              ))}
              <Badge tone={t.modulesWithContent < t.moduleCount ? "warning" : "success"}>{coverageText(t)}</Badge>
            </div>
            {t.prerequisites.length > 0 && (
              <p className="mt-3 text-sm text-muted">
                {msg("learn.roadmap.prerequisites")}{" "}
                {t.prerequisites.map((p, i) => (
                  <span key={p}>
                    {i > 0 && ", "}
                    <Link to={`/roadmaps/${p}`} className="font-medium text-accent-strong hover:underline">
                      {titleOf(p)}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {lab && (
                <Button asChild variant="outline">
                  <Link to={`/labs?lab=${lab.lab}`}>
                    <FlaskConical /> {msg(lab.labelKey)}
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to={`/exams?track=${t.id}`}>
                  <GraduationCap /> {msg("exams.trackLink")}
                </Link>
              </Button>
            </div>
          </div>
          <div className="w-full shrink-0 rounded-2xl border border-border bg-bg p-4 md:w-60">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{msg("learn.shared.yourProgress")}</p>
            <p className="mt-1 font-display text-3xl font-bold">{sk.percent}%</p>
            <ProgressBar value={sk.percent} label={msg("learn.roadmap.progressLabel")} className="mt-2" />
            <p className="mt-2 text-xs text-muted">
              {msg("learn.roadmap.progressSummary", { done: sk.lessonsCompleted, total: sk.lessonCount, competent: sk.skillsCompetent, skills: sk.skillsTotal })}
            </p>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------ outcomes / readiness */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <ListCard icon={Target} title={msg("learn.roadmap.outcomes")} items={d.outcomes} />
        <ListCard
          icon={GraduationCap}
          title={msg("learn.roadmap.readiness")}
          items={d.readiness}
          note={msg("learn.roadmap.readinessNote")}
        />
        <ListCard icon={ListChecks} title={msg("learn.roadmap.portfolio")} items={d.portfolio} />
      </div>

      {/* ------------------------------------------------------------ skill tree */}
      <section className="mt-10" aria-labelledby="tree-title">
        <h2 id="tree-title" className="mb-1 text-xl font-bold">
          {msg("learn.roadmap.skillTree")}
        </h2>
        <p className="mb-4 text-sm text-muted">{msg("learn.roadmap.skillTreeHint")}</p>
        <div className="mb-6">
          <SkillLegend />
        </div>
        {sk.stages.length === 0 ? <EmptyState title={msg("learn.roadmap.noStages")} description={msg("learn.roadmap.noStagesDescription")} /> : <SkillTree stages={sk.stages} color={t.color} />}
      </section>

      {/* ------------------------------------------------------------ projects + interview */}
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <FolderKanban className="size-4 text-info" /> {msg("learn.roadmap.projects")}
          </h2>
          {d.projects.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{msg("learn.roadmap.noProjects")}</p>
          ) : (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {d.projects.map((p) => (
                <li key={p.id}>
                  <Link to={`/projects/${p.id}`} className="flex h-full min-w-0 flex-col rounded-xl border border-border p-3 hover:border-accent/50 hover:bg-surface-2/60">
                    <span className="text-sm font-semibold">{p.title}</span>
                    <span className="mt-1 text-xs capitalize text-muted">
                      {msg("learn.roadmap.projectMeta", { level: levelLabel(p.level), hours: p.hours })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="flex min-w-0 flex-col">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Briefcase className="size-4 text-warning" /> {msg("learn.roadmap.interview")}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {msg("learn.roadmap.interviewText")}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-auto self-start">
            <Link to={d.interview ? `/interview?bank=${d.interview}` : "/interview"}>
              {msg("learn.roadmap.openBank")} <ArrowRight />
            </Link>
          </Button>
        </Card>
      </div>

      {/* ------------------------------------------------------------ sticky CTA */}
      {d.nextLessonId && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-start pl-4 pr-20 sm:justify-center sm:px-20 lg:pl-64">
          <Button asChild variant="accent" size="lg" className="glow pointer-events-auto max-w-full">
            <Link to={`/learn/${d.nextLessonId}`}>
              <span className="truncate">{msg("learn.roadmap.continue")}</span> <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
