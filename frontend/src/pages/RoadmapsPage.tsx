import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowRight, Clock, FlaskConical, Minus, Plus, Star } from "lucide-react";
import { PATH_GROUPS, TRACK_LAB, TrackIcon, coverageText, inGroup, type PathGroup } from "@/components/roadmap/meta";
import { Badge, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, ProgressBar, Segmented, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { useMe, useTracks } from "@/lib/queries";
import type { Profile, TrackSummary } from "@/lib/types";
import { useT } from "@/lib/i18n";

function useProfileUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Profile>) => http.put("/me/profile", patch),
    onSuccess: () => {
      for (const k of ["me", "dashboard", "tracks", "track", "skills", "planner"]) void qc.invalidateQueries({ queryKey: [k] });
    },
  });
}

function TrackCard({ t, career, extra, onCareer, onToggleExtra, busy }: { t: TrackSummary; career: boolean; extra: boolean; onCareer: () => void; onToggleExtra: () => void; busy: boolean }) {
  const msg = useT();
  const progress = t.progressPercent ?? 0;
  const lab = TRACK_LAB[t.id];
  return (
    <article className={`card flex min-w-0 flex-col p-5 ${career ? "ring-2 ring-accent" : ""}`}>
      <div className="flex items-start gap-3">
        <TrackIcon track={t} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold leading-tight">
              <Link to={`/roadmaps/${t.id}`} className="hover:text-accent-strong">
                {t.title}
              </Link>
            </h2>
            {career && (
              <Badge tone="accent">
                <Star /> {msg("learn.shared.yourCareerPath")}
              </Badge>
            )}
            {extra && <Badge tone="info">{msg("learn.roadmaps.extraTrack")}</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">{t.tagline}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {t.languages.map((l) => (
          <span key={l} className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-muted">
            {l}
          </span>
        ))}
        <span className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-0.5 text-[11px] text-muted">
          <Clock className="size-3" /> {msg("learn.roadmaps.hoursShort", { hours: t.estimatedHours })}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-xl bg-surface-2 p-2">
          <dt className="text-muted">{msg("learn.shared.lessons")}</dt>
          <dd className="font-display text-base font-bold">{t.lessonCount}</dd>
        </div>
        <div className="rounded-xl bg-surface-2 p-2">
          <dt className="text-muted">{msg("nav.challenges")}</dt>
          <dd className="font-display text-base font-bold">{t.challengeCount}</dd>
        </div>
        <div className="rounded-xl bg-surface-2 p-2">
          <dt className="text-muted">{msg("nav.projects")}</dt>
          <dd className="font-display text-base font-bold">{t.projectCount}</dd>
        </div>
      </dl>

      <div className="mt-4 space-y-3">
        <div>
          <div className="mb-1 flex justify-between gap-2 text-xs">
            <span className="text-muted">{msg("learn.roadmaps.contentCoverage")}</span>
            <span className="font-semibold">{coverageText(t)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div className="h-full rounded-full" style={{ width: `${t.coveragePercent}%`, backgroundColor: t.color }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-muted">{msg("learn.shared.yourProgress")}</span>
            <span className="font-semibold">{progress}%</span>
          </div>
          <ProgressBar value={progress} label={msg("learn.roadmaps.progressIn", { title: t.title })} />
        </div>
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Button asChild variant={career ? "accent" : "default"} size="sm">
          <Link to={`/roadmaps/${t.id}`}>
            {msg("learn.roadmaps.open")} <ArrowRight />
          </Link>
        </Button>
        {lab && (
          <Button asChild variant="outline" size="sm">
            <Link to={`/labs?lab=${lab.lab}`}>
              <FlaskConical /> {msg("learn.roadmaps.tryLab")}
            </Link>
          </Button>
        )}
        {!career && (
          <>
            <Button variant="outline" size="sm" onClick={onCareer} disabled={busy}>
              <Star /> {msg("learn.roadmaps.makeCareer")}
            </Button>
            <Button variant="ghost" size="sm" onClick={onToggleExtra} disabled={busy} aria-pressed={extra}>
              {extra ? <Minus /> : <Plus />} {extra ? msg("learn.roadmaps.removeExtra") : msg("learn.roadmaps.addExtra")}
            </Button>
          </>
        )}
      </div>
    </article>
  );
}

export default function RoadmapsPage() {
  const msg = useT();
  const tracks = useTracks();
  const me = useMe();
  const update = useProfileUpdate();
  const profile = me.data?.profile;
  const [group, setGroup] = useState<PathGroup>("all");

  const setCareer = (t: TrackSummary) =>
    update.mutate(
      { careerTrack: t.id, extraTracks: (profile?.extraTracks ?? []).filter((x) => x !== t.id) },
      { onSuccess: () => toast.success(msg("learn.roadmaps.careerSet", { title: t.title })) },
    );
  const toggleExtra = (t: TrackSummary) => {
    const current = profile?.extraTracks ?? [];
    const on = current.includes(t.id);
    update.mutate(
      { extraTracks: on ? current.filter((x) => x !== t.id) : [...current, t.id] },
      { onSuccess: () => toast.success(msg(on ? "learn.roadmaps.extraRemoved" : "learn.roadmaps.extraAdded", { title: t.title })) },
    );
  };

  const sorted = (tracks.data ?? [])
    .filter((t) => inGroup(t.id, group))
    .sort((a, b) => Number(b.id === profile?.careerTrack) - Number(a.id === profile?.careerTrack));

  return (
    <div>
      <PageHeader
        eyebrow={msg("learn.roadmaps.eyebrow")}
        title={msg("learn.roadmaps.title")}
        description={msg("learn.roadmaps.description")}
        actions={
          <Button asChild variant="outline">
            <Link to="/coverage">{msg("learn.roadmaps.coverageReport")}</Link>
          </Button>
        }
      />
      {tracks.isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      )}
      {tracks.isError && <ErrorState message={errorMessage(tracks.error)} onRetry={() => tracks.refetch()} />}
      {tracks.data && tracks.data.length === 0 && <EmptyState title={msg("learn.roadmaps.emptyTitle")} description={msg("learn.roadmaps.emptyDescription")} />}
      <Segmented
        label={msg("learn.roadmaps.filter")}
        value={group}
        onChange={setGroup}
        options={PATH_GROUPS.map((g) => ({ value: g.value, label: msg(g.labelKey) }))}
        className="mb-5"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sorted.map((t) => (
          <TrackCard
            key={t.id}
            t={t}
            career={profile?.careerTrack === t.id}
            extra={!!profile?.extraTracks.includes(t.id)}
            onCareer={() => setCareer(t)}
            onToggleExtra={() => toggleExtra(t)}
            busy={update.isPending || !profile}
          />
        ))}
      </div>
    </div>
  );
}
