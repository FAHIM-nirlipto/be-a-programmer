import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Cpu, FileWarning, RefreshCw, ScanSearch, ShieldOff, Terminal, Users, XCircle } from "lucide-react";
import { ProviderBadge } from "@/components/mentor/ChatThread";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardTitle, PageHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, ProgressBar, Skeleton } from "@/components/ui/misc";
import { ApiError, errorMessage, http } from "@/lib/api";
import type { AdminCurriculum, AdminStats } from "@/lib/types";
import { useAuth } from "@/stores/auth";

function Forbidden() {
  return (
    <EmptyState
      icon={<ShieldOff />}
      title="This area is for administrators"
      description="Your account is a learner account, so the admin tools are hidden. Nothing is wrong - keep learning!"
      action={
        <Button asChild variant="accent">
          <Link to="/dashboard">Back to your dashboard</Link>
        </Button>
      }
      className="py-20"
    />
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <Card className="flex min-w-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-strong [&_svg]:size-5" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate text-xl font-bold">{value}</p>
      </div>
    </Card>
  );
}

function AdminConsole() {
  const qc = useQueryClient();
  const stats = useQuery({ queryKey: ["admin", "stats"], queryFn: () => http.get<AdminStats>("/admin/stats") });
  const curriculum = useQuery({ queryKey: ["admin", "curriculum"], queryFn: () => http.get<AdminCurriculum>("/admin/curriculum") });
  const [showAll, setShowAll] = useState(false);

  const reload = useMutation({
    mutationFn: () => http.post<AdminCurriculum>("/admin/curriculum/reload"),
    onSuccess: (d) => {
      qc.setQueryData(["admin", "curriculum"], d);
      for (const k of ["tracks", "track", "skills", "challenges", "resources", "projects", "interview", "coverage"]) {
        void qc.invalidateQueries({ queryKey: [k] });
      }
      toast.success(`Curriculum reloaded - ${d.issues.length} issue${d.issues.length === 1 ? "" : "s"}`);
    },
  });
  const detect = useMutation({
    mutationFn: () => http.post<unknown>("/admin/runtimes/detect"),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      void qc.invalidateQueries({ queryKey: ["runtimes"] });
      toast.success("Runtimes re-detected");
    },
  });

  const forbidden = [stats.error, curriculum.error].some((e) => e instanceof ApiError && e.status === 403);
  if (forbidden) return <Forbidden />;

  const issues = curriculum.data?.issues ?? [];
  const shownIssues = showAll ? issues : issues.slice(0, 15);
  const cov = curriculum.data?.coverage;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button variant="accent" onClick={() => reload.mutate()} loading={reload.isPending}>
          {!reload.isPending && <RefreshCw />} Reload curriculum
        </Button>
        <Button variant="outline" onClick={() => detect.mutate()} loading={detect.isPending}>
          {!detect.isPending && <ScanSearch />} Re-detect runtimes
        </Button>
      </div>

      {stats.isLoading && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      )}
      {stats.isError && <ErrorState message={errorMessage(stats.error)} onRetry={() => void stats.refetch()} />}
      {stats.data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon={<Users />} label="Users" value={stats.data.users} />
            <Stat icon={<Terminal />} label="Code runs (last 24 h)" value={stats.data.executionsLast24h} />
            <Stat icon={<Cpu />} label="Execution mode" value={stats.data.executionMode} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="min-w-0">
              <CardTitle>Runtimes</CardTitle>
              <ul className="mt-3 space-y-2">
                {Object.entries(stats.data.runtimes).map(([lang, r]) => (
                  <li key={lang} className="flex min-w-0 items-start gap-2 text-sm">
                    {r.available ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="available" />
                    ) : (
                      <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-label="unavailable" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {lang} <span className="font-normal text-muted">{r.version ?? (r.available ? "" : "not available")}</span>
                      </p>
                      <p className="break-words text-xs text-muted">{r.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>AI mentor</CardTitle>
                <ProviderBadge status={stats.data.mentor} />
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {stats.data.mentor.providers.map((p) => (
                  <li key={p.id} className="min-w-0">
                    <span className="font-semibold">{p.label}</span>{" "}
                    <Badge tone={p.reachable ? "success" : p.configured ? "warning" : "neutral"}>
                      {p.reachable ? "ready" : p.configured ? "unreachable" : "not configured"}
                    </Badge>
                    {!p.reachable && <p className="break-words text-xs text-muted">{p.help}</p>}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}

      <Card className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileWarning className="size-5 text-warning" aria-hidden />
            <CardTitle>Curriculum load issues</CardTitle>
            {curriculum.data && <Badge tone={issues.length ? "warning" : "success"}>{issues.length}</Badge>}
          </div>
          {curriculum.data && <code className="break-all text-xs text-muted">root: {curriculum.data.contentRoot}</code>}
        </div>
        {curriculum.isLoading && <Skeleton className="mt-3 h-32" />}
        {curriculum.isError && <ErrorState message={errorMessage(curriculum.error)} onRetry={() => void curriculum.refetch()} />}
        {curriculum.data && issues.length === 0 && (
          <p className="mt-3 flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="size-4" /> No issues - every file loaded cleanly.
          </p>
        )}
        {issues.length > 0 && (
          <>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
              {shownIssues.map((i, n) => (
                <li key={n} className="flex min-w-0 flex-col gap-0.5 px-3 py-2 sm:flex-row sm:gap-3">
                  <code className="shrink-0 break-all text-xs text-accent-strong sm:w-[45%]">curriculum/{i.path}</code>
                  <span className="min-w-0 text-sm">{i.message}</span>
                </li>
              ))}
            </ul>
            {issues.length > 15 && (
              <Button variant="link" size="sm" className="mt-2 px-0" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show fewer" : `Show all ${issues.length} issues`}
              </Button>
            )}
          </>
        )}
      </Card>

      {cov && (
        <Card className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Coverage per track</CardTitle>
            <p className="text-xs text-muted">
              {cov.totalLessons} lessons · {cov.totalChallenges} challenges · {cov.totalProjects} projects · {cov.totalResources} resources ·{" "}
              {cov.interviewQuestions} interview questions · {cov.translatedLessons} translated
            </p>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2 pr-3">Track</th>
                  <th className="py-2 pr-3">Modules complete</th>
                  <th className="py-2 pr-3 text-right">Planned</th>
                  <th className="py-2 pr-3 text-right">Lessons</th>
                  <th className="py-2 pr-3 text-right">Challenges</th>
                  <th className="py-2 text-right">Projects</th>
                </tr>
              </thead>
              <tbody>
                {cov.tracks.map((t) => (
                  <tr key={t.id} className="border-t border-border">
                    <td className="py-2 pr-3 font-medium">{t.title}</td>
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={t.modules ? (t.complete / t.modules) * 100 : 0} className="w-24" label={`${t.title} coverage`} />
                        <span className="text-xs text-muted">
                          {t.complete}/{t.modules}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 pr-3 text-right">{t.planned}</td>
                    <td className="py-2 pr-3 text-right">{t.lessons}</td>
                    <td className="py-2 pr-3 text-right">{t.challenges}</td>
                    <td className="py-2 text-right">{t.projects}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-2">
          <AlertTriangle className="size-5 text-info" aria-hidden />
          <CardTitle>How content is edited</CardTitle>
        </div>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">
          <li>
            All learning content lives as files in <code>curriculum/</code> (Markdown lessons with front matter, YAML challenges, projects,
            interview banks and resources). There is no content database to edit.
          </li>
          <li>
            The structure and file formats are described in <code>docs/CURRICULUM_ARCHITECTURE.md</code>.
          </li>
          <li>
            Validate your changes (and run every example and reference solution) with{" "}
            <code>python scripts/validate_curriculum.py --run</code>.
          </li>
          <li>
            Click <b>Reload curriculum</b> above to re-read the files without restarting the server; fix anything listed under load issues.
          </li>
        </ol>
      </Card>
    </div>
  );
}

export default function AdminPage() {
  const user = useAuth((s) => s.user);
  return (
    <div>
      <PageHeader eyebrow="Admin" title="Administration" description="Platform health, curriculum load issues and coverage, runtimes and the AI mentor." />
      {user?.role === "ADMIN" ? <AdminConsole /> : <Forbidden />}
    </div>
  );
}
