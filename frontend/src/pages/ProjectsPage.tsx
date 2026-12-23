import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Clock, FolderKanban, Hammer, Layers, ListChecks, Rocket } from "lucide-react";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, ProgressBar, Segmented, Select, Skeleton } from "@/components/ui/misc";
import { LEVELS, LEVEL_TONE, STATUS_LABEL, levelLabel } from "@/components/project/levels";
import { errorMessage, http } from "@/lib/api";
import { useT, type MessageKey } from "@/lib/i18n";
import { useTracks } from "@/lib/queries";
import type { ProjectSummary } from "@/lib/types";

type LevelFilter = "all" | (typeof LEVELS)[number];

const INTRO: { icon: ReactNode; titleKey: MessageKey; textKey: MessageKey }[] = [
  { icon: <Hammer />, titleKey: "projects.list.introBuildTitle", textKey: "projects.list.introBuildText" },
  { icon: <ListChecks />, titleKey: "projects.list.introMilestonesTitle", textKey: "projects.list.introMilestonesText" },
  { icon: <Rocket />, titleKey: "projects.list.introPortfolioTitle", textKey: "projects.list.introPortfolioText" },
];

export default function ProjectsPage() {
  const t = useT();
  const tracks = useTracks();
  const [track, setTrack] = useState("");
  const [level, setLevel] = useState<LevelFilter>("all");
  const projects = useQuery({
    queryKey: ["projects", track],
    queryFn: () => http.get<ProjectSummary[]>("/projects", { track }),
  });
  const trackTitle = useMemo(() => new Map(tracks.data?.map((t) => [t.id, t]) ?? []), [tracks.data]);
  const list = (projects.data ?? []).filter((p) => level === "all" || p.level === level);
  const active = (projects.data ?? []).filter((p) => p.status === "IN_PROGRESS");

  return (
    <div>
      <PageHeader
        eyebrow={t("nav.groupPractice")}
        title={t("nav.projects")}
        description={t("projects.list.description")}
      />

      <Card className="mb-6 bg-gradient-to-br from-accent-soft/60 to-surface">
        <div className="grid gap-4 sm:grid-cols-3">
          {INTRO.map((x) => (
            <div key={x.titleKey} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface text-accent-strong [&_svg]:size-5" aria-hidden>
                {x.icon}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{t(x.titleKey)}</p>
                <p className="text-[13px] text-muted">{t(x.textKey)}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="project-track">
          {t("projects.track")}
        </label>
        <Select id="project-track" value={track} onChange={(e) => setTrack(e.target.value)} className="sm:w-64">
          <option value="">{t("projects.allTracks")}</option>
          {tracks.data?.filter((tk) => tk.projectCount > 0).map((tk) => (
            <option key={tk.id} value={tk.id}>
              {tk.title}
            </option>
          ))}
        </Select>
        <div className="min-w-0 overflow-x-auto">
          <Segmented<LevelFilter>
            label={t("projects.list.level")}
            size="sm"
            value={level}
            onChange={setLevel}
            options={[{ value: "all", label: t("projects.list.allLevels") }, ...LEVELS.map((l) => ({ value: l, label: levelLabel(l) }))]}
          />
        </div>
      </div>

      {active.length > 0 && level === "all" && (
        <p className="mb-4 text-sm text-muted">
          {t(active.length === 1 ? "projects.list.inProgressOne" : "projects.list.inProgressOther", { n: active.length })}{" "}
          <Link to={`/projects/${active[0]!.id}`} className="font-semibold text-accent-strong hover:underline">
            {t("projects.list.continueLink", { title: active[0]!.title })}
          </Link>
          {t("projects.list.inProgressEnd")}
        </p>
      )}

      {projects.isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-56" />
          ))}
        </div>
      )}
      {projects.isError && <ErrorState message={errorMessage(projects.error)} onRetry={() => void projects.refetch()} />}
      {projects.data && list.length === 0 && (
        <EmptyState
          icon={<FolderKanban />}
          title={t("projects.list.emptyTitle")}
          description={t("projects.list.emptyDescription")}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setTrack("");
                setLevel("all");
              }}
            >
              {t("projects.clearFilters")}
            </Button>
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p, i) => {
          const tk = trackTitle.get(p.trackId);
          const st = STATUS_LABEL[p.status] ?? STATUS_LABEL.NOT_STARTED!;
          const pct = p.milestoneCount ? (p.milestonesDone / p.milestoneCount) * 100 : 0;
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 8) * 0.03 }}
              className="min-w-0"
            >
              <Link
                to={`/projects/${p.id}`}
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={LEVEL_TONE[p.level] ?? "neutral"}>{levelLabel(p.level)}</Badge>
                  <Badge tone={st.tone}>{t(st.labelKey)}</Badge>
                  <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted">
                    <Clock className="size-3.5" aria-hidden /> {t("projects.hoursShort", { n: p.hours })}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold group-hover:text-accent-strong">{p.title}</h2>
                {tk && (
                  <p className="mt-0.5 text-xs font-medium" style={{ color: tk.color }}>
                    {tk.title}
                  </p>
                )}
                <p className="mt-2 line-clamp-3 text-[13px] text-muted">{p.summary}</p>
                <div className="mt-3 flex min-w-0 items-start gap-1.5 text-xs text-muted">
                  <Layers className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span className="line-clamp-2">{p.stacks.join(" · ")}</span>
                </div>
                <div className="mt-auto pt-4">
                  <div className="mb-1 flex justify-between text-xs text-muted">
                    <span>{t("projects.list.milestones")}</span>
                    <span>
                      {p.milestonesDone}/{p.milestoneCount}
                    </span>
                  </div>
                  <ProgressBar value={pct} label={t("projects.milestonesOf", { title: p.title })} />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
