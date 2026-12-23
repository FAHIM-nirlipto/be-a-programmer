import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, ChevronDown, CircleDashed, FileText, Hourglass } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import type { Coverage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/stores/auth";
import { useT, type MessageKey } from "@/lib/i18n";

type Status = Coverage["tracks"][number]["moduleDetails"][number]["status"];

const STATUS: Record<Status, { labelKey: MessageKey; icon: typeof CheckCircle2; cls: string; bar: string; textKey: MessageKey }> = {
  COMPLETE: { labelKey: "learn.coverage.statusComplete", icon: CheckCircle2, cls: "text-success", bar: "bg-success", textKey: "learn.coverage.statusCompleteText" },
  LESSONS_ONLY: { labelKey: "learn.coverage.statusLessonsOnly", icon: FileText, cls: "text-info", bar: "bg-info", textKey: "learn.coverage.statusLessonsOnlyText" },
  PLANNED: { labelKey: "learn.coverage.statusPlanned", icon: Hourglass, cls: "text-muted", bar: "bg-border", textKey: "learn.coverage.statusPlannedText" },
};

function TrackCoverage({ t }: { t: Coverage["tracks"][number] }) {
  const msg = useT();
  const [open, setOpen] = useState(false);
  const lessonsOnly = t.modules - t.complete - t.planned;
  const pct = (n: number) => (t.modules ? (n / t.modules) * 100 : 0);
  const stages = new Map<string, typeof t.moduleDetails>();
  for (const m of t.moduleDetails) stages.set(m.stage, [...(stages.get(m.stage) ?? []), m]);
  return (
    <article className="card min-w-0 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{t.title}</h2>
          <p className="text-sm text-muted">
            {msg("learn.coverage.trackCounts", { lessons: t.lessons, challenges: t.challenges, projects: t.projects })}
          </p>
        </div>
        <p className="text-sm">
          <span className="font-display text-2xl font-bold">{t.modules - t.planned}</span>
          <span className="text-muted"> {msg("learn.coverage.ofModulesWritten", { total: t.modules })}</span>
        </p>
      </div>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={msg("learn.coverage.barLabel", { complete: t.complete, lessonsOnly, planned: t.planned })}>
        <div className="bg-success" style={{ width: `${pct(t.complete)}%` }} />
        <div className="bg-info" style={{ width: `${pct(lessonsOnly)}%` }} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span>
          <span className="font-semibold text-success">{t.complete}</span> {msg("learn.coverage.complete")}
        </span>
        <span>
          <span className="font-semibold text-info">{lessonsOnly}</span> {msg("learn.coverage.lessonsOnly")}
        </span>
        <span>
          <span className="font-semibold text-fg">{t.planned}</span> {msg("learn.coverage.planned")}
        </span>
      </div>
      <Button variant="ghost" size="sm" className="mt-3 -ml-2" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <ChevronDown className={cn("transition-transform", open && "rotate-180")} /> {open ? msg("learn.coverage.hideModules") : msg("learn.coverage.showModules")}
      </Button>
      {open && (
        <div className="mt-2 space-y-4">
          {[...stages.entries()].map(([stage, mods]) => (
            <div key={stage}>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{stage}</h3>
              <ul className="divide-y divide-border rounded-xl border border-border">
                {mods.map((m) => {
                  const s = STATUS[m.status];
                  return (
                    <li key={m.id} className="flex min-w-0 items-center gap-3 px-3 py-2 text-sm">
                      <s.icon className={cn("size-4 shrink-0", s.cls)} aria-label={msg(s.labelKey)} />
                      <span className={cn("min-w-0 flex-1 truncate", m.status === "PLANNED" && "text-muted")}>{m.title}</span>
                      <span className="hidden shrink-0 text-xs text-muted min-[420px]:inline">
                        {msg("learn.coverage.moduleCounts", { lessons: m.lessons, challenges: m.challenges })}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

export default function CoveragePage() {
  const msg = useT();
  const token = useAuth((s) => s.token);
  const q = useQuery({ queryKey: ["coverage"], queryFn: () => http.get<Coverage>("/curriculum/coverage"), staleTime: 60_000 });
  const d = q.data;
  const totals = d
    ? d.tracks.reduce((a, t) => ({ modules: a.modules + t.modules, complete: a.complete + t.complete, planned: a.planned + t.planned }), { modules: 0, complete: 0, planned: 0 })
    : null;

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-bg/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to={token ? "/dashboard" : "/"}>
            <Logo />
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link to={token ? "/dashboard" : "/"}>
              <ArrowLeft /> {token ? msg("learn.coverage.dashboard") : msg("learn.coverage.home")}
            </Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">{msg("learn.coverage.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{msg("learn.coverage.title")}</h1>
        <p className="mt-2 max-w-2xl text-muted">
          {msg("learn.coverage.intro")}
        </p>

        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {(Object.keys(STATUS) as Status[]).map((k) => {
            const s = STATUS[k];
            return (
              <li key={k} className="flex items-center gap-2">
                <s.icon className={cn("size-4", s.cls)} aria-hidden /> <span className="font-semibold">{msg(s.labelKey)}</span>
                <span className="text-muted">- {msg(s.textKey)}</span>
              </li>
            );
          })}
        </ul>

        {q.isLoading && (
          <div className="mt-8 space-y-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        )}
        {q.isError && <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />}

        {d && totals && (
          <>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { k: msg("learn.coverage.modulesWritten"), v: `${totals.modules - totals.planned}/${totals.modules}` },
                { k: msg("learn.shared.lessons"), v: d.totalLessons },
                { k: msg("learn.coverage.challenges"), v: d.totalChallenges },
                { k: msg("learn.coverage.projects"), v: d.totalProjects },
                { k: msg("learn.coverage.interviewQuestions"), v: d.interviewQuestions },
                { k: msg("learn.coverage.banglaLessons"), v: d.translatedLessons },
              ].map((x) => (
                <div key={x.k} className="card min-w-0 p-4">
                  <p className="font-display text-2xl font-bold">{x.v}</p>
                  <p className="text-xs text-muted">{x.k}</p>
                </div>
              ))}
            </div>
            {d.issues > 0 && (
              <p className="mt-4 flex items-center gap-2 text-sm text-warning">
                <CircleDashed className="size-4" /> {msg(d.issues === 1 ? "learn.coverage.issuesOne" : "learn.coverage.issuesOther", { count: d.issues })}
              </p>
            )}
            <p className="mt-4 text-sm text-muted">
              {msg("learn.coverage.plusBefore")} <Badge>{d.totalResources}</Badge> {msg("learn.coverage.plusAfter")}
            </p>
            <div className="mt-6 space-y-4">
              {d.tracks.map((t) => (
                <TrackCoverage key={t.id} t={t} />
              ))}
            </div>
          </>
        )}

        {!token && (
          <div className="mt-10 text-center">
            <Button asChild variant="accent" size="lg">
              <Link to="/register">{msg("learn.coverage.startFree")}</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
