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
                <Star /> Your career path
              </Badge>
            )}
            {extra && <Badge tone="info">Extra track</Badge>}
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
          <Clock className="size-3" /> ~{t.estimatedHours} h
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-xl bg-surface-2 p-2">
          <dt className="text-muted">Lessons</dt>
          <dd className="font-display text-base font-bold">{t.lessonCount}</dd>
        </div>
        <div className="rounded-xl bg-surface-2 p-2">
          <dt className="text-muted">Challenges</dt>
          <dd className="font-display text-base font-bold">{t.challengeCount}</dd>
        </div>
        <div className="rounded-xl bg-surface-2 p-2">
          <dt className="text-muted">Projects</dt>
          <dd className="font-display text-base font-bold">{t.projectCount}</dd>
        </div>
      </dl>

      <div className="mt-4 space-y-3">
        <div>
          <div className="mb-1 flex justify-between gap-2 text-xs">
            <span className="text-muted">Content coverage</span>
            <span className="font-semibold">{coverageText(t)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div className="h-full rounded-full" style={{ width: `${t.coveragePercent}%`, backgroundColor: t.color }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-muted">Your progress</span>
            <span className="font-semibold">{progress}%</span>
          </div>
          <ProgressBar value={progress} label={`Your progress in ${t.title}`} />
        </div>
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Button asChild variant={career ? "accent" : "default"} size="sm">
          <Link to={`/roadmaps/${t.id}`}>
            Open roadmap <ArrowRight />
          </Link>
        </Button>
        {lab && (
          <Button asChild variant="outline" size="sm">
            <Link to={`/labs?lab=${lab.lab}`}>
              <FlaskConical /> Try the lab
            </Link>
          </Button>
        )}
        {!career && (
          <>
            <Button variant="outline" size="sm" onClick={onCareer} disabled={busy}>
              <Star /> Make career path
            </Button>
            <Button variant="ghost" size="sm" onClick={onToggleExtra} disabled={busy} aria-pressed={extra}>
              {extra ? <Minus /> : <Plus />} {extra ? "Remove extra" : "Add as extra"}
            </Button>
          </>
        )}
      </div>
    </article>
  );
}

export default function RoadmapsPage() {
  const tracks = useTracks();
  const me = useMe();
  const update = useProfileUpdate();
  const profile = me.data?.profile;
  const [group, setGroup] = useState<PathGroup>("all");

  const setCareer = (t: TrackSummary) =>
    update.mutate(
      { careerTrack: t.id, extraTracks: (profile?.extraTracks ?? []).filter((x) => x !== t.id) },
      { onSuccess: () => toast.success(`${t.title} is now your career path. Your plan and missions follow it.`) },
    );
  const toggleExtra = (t: TrackSummary) => {
    const current = profile?.extraTracks ?? [];
    const on = current.includes(t.id);
    update.mutate(
      { extraTracks: on ? current.filter((x) => x !== t.id) : [...current, t.id] },
      { onSuccess: () => toast.success(on ? `${t.title} removed from extra tracks` : `${t.title} added as an extra track`) },
    );
  };

  const sorted = (tracks.data ?? [])
    .filter((t) => inGroup(t.id, group))
    .sort((a, b) => Number(b.id === profile?.careerTrack) - Number(a.id === profile?.careerTrack));

  return (
    <div>
      <PageHeader
        eyebrow="Roadmaps"
        title="Career paths"
        description="Each roadmap goes from fundamentals to professional readiness. Coverage shows how much is written today - planned modules are clearly marked, never hidden."
        actions={
          <Button asChild variant="outline">
            <Link to="/coverage">Coverage report</Link>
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
      {tracks.data && tracks.data.length === 0 && <EmptyState title="No roadmaps loaded" description="Ask an admin to reload the curriculum." />}
      <Segmented label="Filter career paths" value={group} onChange={setGroup} options={PATH_GROUPS} className="mb-5" />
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
