import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { GraduationCap, Info } from "lucide-react";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Select, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useMe, useTracks } from "@/lib/queries";
import type { ExamSummary, ExamView, TrackDetail } from "@/lib/types";

export default function ExamsPage() {
  const t = useT();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const me = useMe();
  const tracks = useTracks();
  const trackId = params.get("track") ?? me.data?.profile.careerTrack ?? "fundamentals";
  const detail = useQuery({ queryKey: ["track", trackId], queryFn: () => http.get<TrackDetail>(`/tracks/${trackId}`) });
  const history = useQuery({ queryKey: ["exams"], queryFn: () => http.get<ExamSummary[]>("/exams") });
  const start = useMutation({
    mutationFn: (stageId: string | null) => http.post<ExamView>("/exams", { trackId, stageId }),
    onSuccess: (e) => navigate(`/exams/${e.summary.id}`),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const row = (stageId: string | null, title: string, text: string) => {
    const mine = (history.data ?? []).filter((a) => a.trackId === trackId && (a.stageId ?? null) === stageId);
    const best = Math.max(0, ...mine.filter((a) => a.passed).map((a) => a.score));
    const open = mine.some((a) => a.open);
    return (
      <li key={stageId ?? "final"} className="flex flex-wrap items-center gap-3 border-t border-border py-4 first:border-t-0">
        <div className="min-w-0 flex-1 basis-60">
          <h3 className="font-semibold">{title}</h3>
          <p className="mt-0.5 text-sm text-muted">{text}</p>
        </div>
        {best > 0 && <Badge tone="success">{t("exams.passedBadge", { score: best })}</Badge>}
        <Button variant={open ? "accent" : "outline"} onClick={() => start.mutate(stageId)} loading={start.isPending && start.variables === stageId} disabled={start.isPending} aria-label={`${t(open ? "exams.resume" : "exams.start")}: ${title}`}>
          {t(open ? "exams.resume" : "exams.start")}
        </Button>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("exams.title")} description={t("exams.description")} />
      <p className="flex gap-2.5 rounded-xl border border-info/30 bg-info-soft px-4 py-3 text-sm text-info">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        {t("exams.rules", { pass: 70, practical: 50 })}
      </p>
      <Card className="min-w-0">
        <label className="block max-w-sm text-sm font-medium">
          {t("exams.track")}
          <Select value={trackId} onChange={(e) => setParams({ track: e.target.value }, { replace: true })} className="mt-1.5">
            {(tracks.data ?? []).map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </Select>
        </label>
        {detail.isLoading ? (
          <Skeleton className="mt-4 h-48" />
        ) : detail.isError || !detail.data ? (
          <ErrorState message={errorMessage(detail.error)} onRetry={() => detail.refetch()} />
        ) : (
          <ul className="mt-3">
            {detail.data.skills.stages.map((s) => row(s.id, s.title, t("exams.stageText")))}
            {row(null, t("exams.final"), t("exams.finalText"))}
          </ul>
        )}
      </Card>
      <Card className="min-w-0">
        <h2 className="text-base font-semibold">{t("exams.history")}</h2>
        {history.isError ? (
          <ErrorState message={errorMessage(history.error)} onRetry={() => history.refetch()} />
        ) : !history.data?.length ? (
          <EmptyState icon={<GraduationCap />} title={t("exams.noHistory")} />
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead className="text-xs text-muted">
                <tr className="border-b border-border">
                  <th className="py-2 pr-3 font-medium">{t("exams.colExam")}</th>
                  <th className="py-2 pr-3 font-medium">{t("exams.colDate")}</th>
                  <th className="py-2 font-medium">{t("exams.colResult")}</th>
                </tr>
              </thead>
              <tbody>
                {history.data.map((a) => (
                  <tr key={a.id} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 pr-3">
                      {a.open ? (
                        <Link to={`/exams/${a.id}`} className="font-medium text-accent-strong hover:underline">
                          {a.trackTitle}
                        </Link>
                      ) : (
                        <span className="font-medium">{a.trackTitle}</span>
                      )}
                      <span className="block text-xs text-muted">{a.stageTitle ?? t("exams.final")}</span>
                    </td>
                    <td className="py-2.5 pr-3">{new Date(a.startedAt).toLocaleDateString()}</td>
                    <td className="py-2.5">
                      <Badge tone={a.passed ? "success" : a.open ? "info" : "neutral"}>
                        {t(a.passed ? "exams.statusPassed" : a.open ? "exams.statusOpen" : a.submitted ? "exams.statusFailed" : "exams.statusExpired")}
                      </Badge>
                      {a.submitted && <span className="ml-2 tabular-nums">{a.score}%</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
