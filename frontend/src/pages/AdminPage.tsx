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
import { tr, useT } from "@/lib/i18n";
import type { AdminCurriculum, AdminStats } from "@/lib/types";
import { useAuth } from "@/stores/auth";

function Forbidden() {
  const t = useT();
  return (
    <EmptyState
      icon={<ShieldOff />}
      title={t("account.admin.forbiddenTitle")}
      description={t("account.admin.forbiddenText")}
      action={
        <Button asChild variant="accent">
          <Link to="/dashboard">{t("account.admin.backToDashboard")}</Link>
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
  const t = useT();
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
      toast.success(tr(d.issues.length === 1 ? "account.admin.reloadedOne" : "account.admin.reloadedOther", { n: d.issues.length }));
    },
  });
  const detect = useMutation({
    mutationFn: () => http.post<unknown>("/admin/runtimes/detect"),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      void qc.invalidateQueries({ queryKey: ["runtimes"] });
      toast.success(tr("account.admin.redetected"));
    },
  });

  const forbidden = [stats.error, curriculum.error].some((e) => e instanceof ApiError && e.status === 403);
  if (forbidden) return <Forbidden />;

  const issues = curriculum.data?.issues ?? [];
  const shownIssues = showAll ? issues : issues.slice(0, 15);
  const cov = curriculum.data?.coverage;
  const how1 = t("account.admin.how1").split("{dir}");
  const how2 = t("account.admin.how2").split("{file}");
  const how3 = t("account.admin.how3").split("{command}");
  const how4 = t("account.admin.how4").split("{button}");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button variant="accent" onClick={() => reload.mutate()} loading={reload.isPending}>
          {!reload.isPending && <RefreshCw />} {t("account.admin.reload")}
        </Button>
        <Button variant="outline" onClick={() => detect.mutate()} loading={detect.isPending}>
          {!detect.isPending && <ScanSearch />} {t("account.admin.redetect")}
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
            <Stat icon={<Users />} label={t("account.admin.users")} value={stats.data.users} />
            <Stat icon={<Terminal />} label={t("account.admin.codeRuns")} value={stats.data.executionsLast24h} />
            <Stat icon={<Cpu />} label={t("account.admin.executionMode")} value={stats.data.executionMode} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="min-w-0">
              <CardTitle>{t("account.admin.runtimes")}</CardTitle>
              <ul className="mt-3 space-y-2">
                {Object.entries(stats.data.runtimes).map(([lang, r]) => (
                  <li key={lang} className="flex min-w-0 items-start gap-2 text-sm">
                    {r.available ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label={t("account.admin.availableAria")} />
                    ) : (
                      <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-label={t("account.admin.unavailableAria")} />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {lang} <span className="font-normal text-muted">{r.version ?? (r.available ? "" : t("account.admin.notAvailable"))}</span>
                      </p>
                      <p className="break-words text-xs text-muted">{r.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>{t("account.admin.mentor")}</CardTitle>
                <ProviderBadge status={stats.data.mentor} />
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {stats.data.mentor.providers.map((p) => (
                  <li key={p.id} className="min-w-0">
                    <span className="font-semibold">{p.label}</span>{" "}
                    <Badge tone={p.reachable ? "success" : p.configured ? "warning" : "neutral"}>
                      {p.reachable ? t("account.admin.ready") : p.configured ? t("account.admin.unreachable") : t("account.admin.notConfigured")}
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
            <CardTitle>{t("account.admin.issuesTitle")}</CardTitle>
            {curriculum.data && <Badge tone={issues.length ? "warning" : "success"}>{issues.length}</Badge>}
          </div>
          {curriculum.data && <code className="break-all text-xs text-muted">root: {curriculum.data.contentRoot}</code>}
        </div>
        {curriculum.isLoading && <Skeleton className="mt-3 h-32" />}
        {curriculum.isError && <ErrorState message={errorMessage(curriculum.error)} onRetry={() => void curriculum.refetch()} />}
        {curriculum.data && issues.length === 0 && (
          <p className="mt-3 flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="size-4" /> {t("account.admin.noIssues")}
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
                {showAll ? t("account.admin.showFewer") : t("account.admin.showAll", { n: issues.length })}
              </Button>
            )}
          </>
        )}
      </Card>

      {cov && (
        <Card className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>{t("account.admin.coverageTitle")}</CardTitle>
            <p className="text-xs text-muted">
              {t("account.admin.coverageSummary", {
                lessons: cov.totalLessons,
                challenges: cov.totalChallenges,
                projects: cov.totalProjects,
                resources: cov.totalResources,
                questions: cov.interviewQuestions,
                translated: cov.translatedLessons,
              })}
            </p>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2 pr-3">{t("account.admin.colTrack")}</th>
                  <th className="py-2 pr-3">{t("account.admin.colModules")}</th>
                  <th className="py-2 pr-3 text-right">{t("account.admin.colPlanned")}</th>
                  <th className="py-2 pr-3 text-right">{t("account.admin.colLessons")}</th>
                  <th className="py-2 pr-3 text-right">{t("account.admin.colChallenges")}</th>
                  <th className="py-2 text-right">{t("account.admin.colProjects")}</th>
                </tr>
              </thead>
              <tbody>
                {cov.tracks.map((x) => (
                  <tr key={x.id} className="border-t border-border">
                    <td className="py-2 pr-3 font-medium">{x.title}</td>
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={x.modules ? (x.complete / x.modules) * 100 : 0} className="w-24" label={t("account.admin.trackCoverage", { title: x.title })} />
                        <span className="text-xs text-muted">
                          {x.complete}/{x.modules}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 pr-3 text-right">{x.planned}</td>
                    <td className="py-2 pr-3 text-right">{x.lessons}</td>
                    <td className="py-2 pr-3 text-right">{x.challenges}</td>
                    <td className="py-2 text-right">{x.projects}</td>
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
          <CardTitle>{t("account.admin.howTitle")}</CardTitle>
        </div>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">
          <li>
            {how1[0]}
            <code>curriculum/</code>
            {how1[1]}
          </li>
          <li>
            {how2[0]}
            <code>docs/CURRICULUM_ARCHITECTURE.md</code>
            {how2[1]}
          </li>
          <li>
            {how3[0]}
            <code>python scripts/validate_curriculum.py --run</code>
            {how3[1]}
          </li>
          <li>
            {how4[0]}
            <b>{t("account.admin.reload")}</b>
            {how4[1]}
          </li>
        </ol>
      </Card>
    </div>
  );
}

export default function AdminPage() {
  const user = useAuth((s) => s.user);
  const t = useT();
  return (
    <div>
      <PageHeader eyebrow={t("nav.admin")} title={t("account.admin.title")} description={t("account.admin.description")} />
      {user?.role === "ADMIN" ? <AdminConsole /> : <Forbidden />}
    </div>
  );
}
