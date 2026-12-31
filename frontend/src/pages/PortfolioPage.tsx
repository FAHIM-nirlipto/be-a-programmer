import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Award, Clock, Download, ExternalLink, Flame, FolderKanban, GraduationCap, Info, Sparkles, Trophy } from "lucide-react";
import { Stat } from "@/components/dashboard/widgets";
import { AchievementBadge, levelProgress } from "@/components/portfolio/achievements";
import { levelLabel } from "@/components/project/levels";
import { CompetencyChip } from "@/components/roadmap/meta";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, ProgressBar, Skeleton } from "@/components/ui/misc";
import { download, errorMessage, http } from "@/lib/api";
import { useT, type MessageKey } from "@/lib/i18n";
import type { Portfolio } from "@/lib/types";

const STATUS_TONE = { COMPLETED: "success", IN_PROGRESS: "info", NOT_STARTED: "neutral" } as const;
const STATUS_KEY: Record<string, MessageKey> = {
  COMPLETED: "projects.portfolio.statusCompleted",
  IN_PROGRESS: "projects.portfolio.statusInProgress",
  NOT_STARTED: "projects.portfolio.statusNotStarted",
};
function safeUrl(url?: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export default function PortfolioPage() {
  const t = useT();
  const q = useQuery({ queryKey: ["portfolio"], queryFn: () => http.get<Portfolio>("/portfolio") });
  const [downloading, setDownloading] = useState(false);

  const exportReport = async () => {
    setDownloading(true);
    try {
      await download("/portfolio/export", "progress-report.md");
    } catch (e) {
      toast.error(errorMessage(e, t("projects.portfolio.downloadError")));
    } finally {
      setDownloading(false);
    }
  };

  if (q.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-64" />
      </div>
    );
  }
  if (q.isError || !q.data) return <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />;
  const p = q.data;
  const s = p.stats;
  const earned = s.achievements.filter((a) => a.earned);
  const locked = s.achievements.filter((a) => !a.earned);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("projects.portfolio.eyebrow")}
        title={p.displayName}
        description={t("projects.portfolio.since", {
          username: p.username,
          date: new Date(p.memberSince).toLocaleDateString(undefined, { month: "long", year: "numeric" }),
        })}
        actions={
          <Button variant="accent" onClick={exportReport} loading={downloading}>
            <Download /> {t("projects.portfolio.downloadReport")}
          </Button>
        }
      />

      <p className="flex gap-2.5 rounded-xl border border-info/30 bg-info-soft px-4 py-3 text-sm text-info">
        <Info className="mt-0.5 size-4 shrink-0" />
        <span>
          {t("projects.portfolio.noticeBefore")} <strong>{t("projects.portfolio.noticeStrong")}</strong>
          {t("projects.portfolio.noticeAfter")}
        </span>
      </p>

      {/* level + counters */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-2xl bg-gradient-brand font-display text-2xl font-bold text-white">{s.level.level}</span>
            <div className="min-w-0">
              <p className="text-xs text-muted">{t("projects.portfolio.level", { n: s.level.level })}</p>
              <p className="truncate text-lg font-semibold">{s.level.title}</p>
            </div>
          </div>
          <div className="mt-4 mb-1.5 flex justify-between text-xs">
            <span className="font-semibold">{s.totalXp} XP</span>
            <span className="text-muted">{s.level.nextLevelXp ? t("projects.portfolio.xpFor", { xp: s.level.nextLevelXp, title: s.level.nextTitle ?? t("projects.portfolio.nextLevel") }) : t("projects.portfolio.topLevel")}</span>
          </div>
          <ProgressBar value={levelProgress(s.totalXp, s.level)} label={t("projects.portfolio.xpProgress")} />
        </Card>
        <div className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:col-span-2">
          <Stat icon={Flame} label={t("projects.portfolio.statStreak")} value={s.currentStreak} hint={t("projects.portfolio.statBest", { n: s.bestStreak })} tone="warning" />
          <Stat icon={Sparkles} label={t("projects.portfolio.statXpWeek")} value={s.xpThisWeek} tone="lime" />
          <Stat icon={Trophy} label={t("projects.portfolio.statAchievements")} value={`${earned.length}/${s.achievements.length}`} />
          <Stat icon={Clock} label={t("projects.portfolio.statStudyTime")} value={t("projects.hoursShort", { n: Math.round((p.studyMinutes / 60) * 10) / 10 })} tone="info" />
        </div>
      </div>

      {/* track progress */}
      <Card className="min-w-0">
        <h2 className="text-base font-semibold">{t("projects.portfolio.trackProgress")}</h2>
        {p.tracks.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t("projects.portfolio.noTracks")}</p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {p.tracks.map((tk) => (
              <li key={tk.trackId} className="min-w-0">
                <div className="mb-1.5 flex justify-between gap-2 text-sm">
                  <Link to={`/roadmaps/${tk.trackId}`} className="min-w-0 truncate font-medium hover:text-accent-strong">
                    {tk.title}
                  </Link>
                  <span className="shrink-0 text-xs text-muted">
                    {t("projects.portfolio.trackCounts", {
                      lessonsDone: tk.lessonsCompleted,
                      lessons: tk.lessonCount,
                      skillsDone: tk.skillsCompetent,
                      skills: tk.skillsTotal,
                    })}
                  </span>
                </div>
                <ProgressBar value={tk.percent} label={t("projects.portfolio.progressOf", { title: tk.title })} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* demonstrated skills */}
      <Card className="min-w-0">
        <h2 className="text-base font-semibold">{t("projects.portfolio.skills")}</h2>
        <p className="mt-1 text-xs text-muted">{t("projects.portfolio.skillsHint")}</p>
        {p.demonstratedSkills.length === 0 ? (
          <EmptyState
            icon={<Award />}
            title={t("projects.portfolio.noSkillsTitle")}
            description={t("projects.portfolio.noSkillsDescription")}
            action={
              <Button asChild variant="outline">
                <Link to="/dashboard">{t("projects.portfolio.goNextStep")}</Link>
              </Button>
            }
          />
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs text-muted">
                <tr className="border-b border-border">
                  <th className="py-2 pr-3 font-medium">{t("projects.portfolio.colSkill")}</th>
                  <th className="py-2 pr-3 font-medium">{t("projects.portfolio.colCompetency")}</th>
                  <th className="py-2 pr-3 font-medium">{t("projects.portfolio.colLessons")}</th>
                  <th className="py-2 font-medium">{t("projects.portfolio.colChallenges")}</th>
                </tr>
              </thead>
              <tbody>
                {p.demonstratedSkills.map((d) => (
                  <tr key={d.trackTitle + d.skill} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 pr-3">
                      <span className="font-medium">{d.skill}</span>
                      <span className="block text-xs text-muted">{d.trackTitle}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <CompetencyChip value={d.competency} />
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      {d.lessonsCompleted}/{d.lessonCount}
                    </td>
                    <td className="py-2.5 tabular-nums">
                      {d.challengesSolved}/{d.challengeCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {p.exams.length > 0 && (
        <Card className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <GraduationCap className="size-4 text-info" /> {t("exams.portfolio")}
          </h2>
          <p className="mt-1 text-xs text-muted">{t("exams.portfolioHint")}</p>
          <ul className="mt-3 divide-y divide-border">
            {p.exams.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                <span className="min-w-0 flex-1 basis-48">
                  <span className="font-medium">{e.trackTitle}</span> <span className="text-muted">{e.stageTitle ?? t("exams.final")}</span>
                </span>
                <Badge tone="success">{e.score}%</Badge>
                <span className="text-xs text-muted">{new Date(e.startedAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* projects */}
      <Card className="min-w-0">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <FolderKanban className="size-4 text-info" /> {t("nav.projects")}
        </h2>
        {p.projects.length === 0 ? (
          <EmptyState
            title={t("projects.portfolio.noProjectsTitle")}
            description={t("projects.portfolio.noProjectsDescription")}
            action={
              <Button asChild variant="outline">
                <Link to="/projects">{t("projects.portfolio.chooseProject")}</Link>
              </Button>
            }
          />
        ) : (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {p.projects.map((pr) => {
              const repo = safeUrl(pr.repoUrl);
              return (
                <li key={pr.id} className="min-w-0 rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/projects/${pr.id}`} className="min-w-0 font-semibold hover:text-accent-strong">
                      {pr.title}
                    </Link>
                    <Badge tone={STATUS_TONE[pr.status as keyof typeof STATUS_TONE] ?? "neutral"} className="shrink-0">
                      {STATUS_KEY[pr.status] ? t(STATUS_KEY[pr.status]!) : pr.status.replace("_", " ").toLowerCase()}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs capitalize text-muted">
                    {levelLabel(pr.level)}
                    {pr.implementation && ` · ${pr.implementation}`}
                  </p>
                  <div className="mt-3 mb-1 flex justify-between text-xs">
                    <span className="text-muted">{t("projects.milestonesSelfAssessed")}</span>
                    <span className="font-semibold">
                      {pr.milestonesDone}/{pr.milestonesTotal}
                    </span>
                  </div>
                  <ProgressBar value={pr.milestonesTotal ? (pr.milestonesDone / pr.milestonesTotal) * 100 : 0} label={t("projects.milestonesOf", { title: pr.title })} />
                  {repo ? (
                    <a href={repo} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-accent-strong hover:underline">
                      <ExternalLink className="size-3.5 shrink-0" /> <span className="truncate">{repo.replace(/^https?:\/\//, "")}</span>
                    </a>
                  ) : (
                    <p className="mt-3 text-xs text-muted">{t("projects.portfolio.noRepo")}</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* achievements */}
      <Card className="min-w-0">
        <h2 className="text-base font-semibold">{t("projects.portfolio.achievements")}</h2>
        <p className="mt-1 text-xs text-muted">
          {t("projects.portfolio.achievementsHint", { earned: earned.length, locked: locked.length })}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[...earned, ...locked].map((a) => (
            <AchievementBadge key={a.id} a={a} />
          ))}
        </div>
      </Card>
    </div>
  );
}
