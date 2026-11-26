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

type Status = Coverage["tracks"][number]["moduleDetails"][number]["status"];

const STATUS: Record<Status, { label: string; icon: typeof CheckCircle2; cls: string; bar: string; text: string }> = {
  COMPLETE: { label: "Complete", icon: CheckCircle2, cls: "text-success", bar: "bg-success", text: "Lessons and practice challenges written." },
  LESSONS_ONLY: { label: "Lessons only", icon: FileText, cls: "text-info", bar: "bg-info", text: "Lessons written; challenges still to come." },
  PLANNED: { label: "Planned", icon: Hourglass, cls: "text-muted", bar: "bg-border", text: "On the roadmap, not written yet." },
};

function TrackCoverage({ t }: { t: Coverage["tracks"][number] }) {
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
            {t.lessons} lessons · {t.challenges} challenges · {t.projects} projects
          </p>
        </div>
        <p className="text-sm">
          <span className="font-display text-2xl font-bold">{t.modules - t.planned}</span>
          <span className="text-muted"> / {t.modules} modules written</span>
        </p>
      </div>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${t.complete} complete, ${lessonsOnly} lessons only, ${t.planned} planned`}>
        <div className="bg-success" style={{ width: `${pct(t.complete)}%` }} />
        <div className="bg-info" style={{ width: `${pct(lessonsOnly)}%` }} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span>
          <span className="font-semibold text-success">{t.complete}</span> complete
        </span>
        <span>
          <span className="font-semibold text-info">{lessonsOnly}</span> lessons only
        </span>
        <span>
          <span className="font-semibold text-fg">{t.planned}</span> planned
        </span>
      </div>
      <Button variant="ghost" size="sm" className="mt-3 -ml-2" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <ChevronDown className={cn("transition-transform", open && "rotate-180")} /> {open ? "Hide modules" : "Show modules"}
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
                      <s.icon className={cn("size-4 shrink-0", s.cls)} aria-label={s.label} />
                      <span className={cn("min-w-0 flex-1 truncate", m.status === "PLANNED" && "text-muted")}>{m.title}</span>
                      <span className="hidden shrink-0 text-xs text-muted min-[420px]:inline">
                        {m.lessons}L · {m.challenges}C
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
              <ArrowLeft /> {token ? "Dashboard" : "Home"}
            </Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">Honest content coverage</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">What is written today</h1>
        <p className="mt-2 max-w-2xl text-muted">
          This report is computed from the curriculum files on the server, not typed by hand. Planned modules appear on the roadmaps but
          their lessons are not written yet - we would rather tell you than pretend.
        </p>

        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {(Object.keys(STATUS) as Status[]).map((k) => {
            const s = STATUS[k];
            return (
              <li key={k} className="flex items-center gap-2">
                <s.icon className={cn("size-4", s.cls)} aria-hidden /> <span className="font-semibold">{s.label}</span>
                <span className="text-muted">- {s.text}</span>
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
                { k: "Modules written", v: `${totals.modules - totals.planned}/${totals.modules}` },
                { k: "Lessons", v: d.totalLessons },
                { k: "Challenges", v: d.totalChallenges },
                { k: "Projects", v: d.totalProjects },
                { k: "Interview questions", v: d.interviewQuestions },
                { k: "Lessons in বাংলা", v: d.translatedLessons },
              ].map((x) => (
                <div key={x.k} className="card min-w-0 p-4">
                  <p className="font-display text-2xl font-bold">{x.v}</p>
                  <p className="text-xs text-muted">{x.k}</p>
                </div>
              ))}
            </div>
            {d.issues > 0 && (
              <p className="mt-4 flex items-center gap-2 text-sm text-warning">
                <CircleDashed className="size-4" /> {d.issues} curriculum loading issue{d.issues === 1 ? "" : "s"} reported to admins.
              </p>
            )}
            <p className="mt-4 text-sm text-muted">
              Plus <Badge>{d.totalResources}</Badge> reference guides in the resource library.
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
              <Link to="/register">Start learning free</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
