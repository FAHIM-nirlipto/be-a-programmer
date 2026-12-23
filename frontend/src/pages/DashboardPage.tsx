import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  FolderKanban,
  Map as MapIcon,
  Sparkles,
  Swords,
  Target,
  Trophy,
  TrendingUp,
} from "lucide-react";
import { MissionRow, SectionTitle, Stat } from "@/components/dashboard/widgets";
import { AchievementBadge, levelProgress } from "@/components/portfolio/achievements";
import { scheduledItemLink } from "@/components/planner/items";
import { CompetencyChip } from "@/components/roadmap/meta";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, ProgressBar, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import type { Dashboard } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/stores/prefs";

function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy>
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-56 lg:col-span-2" />
        <Skeleton className="h-56" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    </div>
  );
}

const DIFF_TONE = { easy: "success", medium: "warning", hard: "danger" } as const;
const DIFF_KEY = { easy: "dashboard.weekly.easy", medium: "dashboard.weekly.medium", hard: "dashboard.weekly.hard" } as const;

export default function DashboardPage() {
  const t = useT();
  const setMentorOpen = usePrefs((s) => s.setMentorOpen);
  const q =useQuery({ queryKey: ["dashboard"], queryFn: () => http.get<Dashboard>("/dashboard") });

  if (q.isLoading) return <DashboardSkeleton />;
  if (q.isError || !q.data) return <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />;
  const d = q.data;
  const s = d.stats;
  const lesson = d.continueLesson ?? d.recommended;
  const xpPct = levelProgress(s.totalXp, s.level);
  const minutesPct = d.daily.goalMinutes > 0 ? (d.daily.minutesLogged / d.daily.goalMinutes) * 100 : 0;
  const earned = s.achievements.filter((a) => a.earned);
  const nextLocked = s.achievements.filter((a) => !a.earned).slice(0, Math.max(0, 4 - earned.length));
  const strip = [...earned.slice(-4), ...nextLocked];
  const skills = d.trackSkills;

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------ welcome + next action */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{t("dashboard.welcome")},</p>
          <h1 className="text-2xl font-bold sm:text-3xl">{d.displayName}</h1>
        </div>
        <Link to={`/roadmaps/${d.careerTrack}`} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium hover:border-accent/50">
          <MapIcon className="size-4 text-accent-strong" /> {d.careerTrackTitle}
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative min-w-0 overflow-hidden rounded-2xl bg-gradient-brand p-6 text-white lg:col-span-2"
          aria-labelledby="next-step"
        >
          <div className="relative">
            <p id="next-step" className="text-sm font-medium text-white/80">
              {d.continueLesson ? t("dashboard.continue") : t("dashboard.recommended")}
            </p>
            {lesson ? (
              <>
                <h2 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">{lesson.title}</h2>
                <p className="mt-1 text-sm text-white/80">
                  {lesson.moduleTitle} · <Clock className="inline size-3.5" /> {lesson.minutes} {t("common.minutes")}
                </p>
                <p className="mt-2 text-sm text-white/85">{lesson.reason}</p>
              </>
            ) : (
              <h2 className="mt-2 text-2xl font-bold">{d.nextAction}</h2>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-spark text-[#12142a] hover:bg-spark/90">
                <Link to={lesson ? `/learn/${lesson.id}` : d.nextActionLink}>
                  {lesson ? (d.continueLesson ? t("common.continue") : t("common.start")) : t("common.next")} <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="mt-5 rounded-xl bg-white/12 px-4 py-3 text-sm backdrop-blur">
              <span className="font-semibold">{t("dashboard.nextAction")}</span>
              <Link to={d.nextActionLink} className="underline decoration-white/50 underline-offset-4 hover:decoration-white">
                {d.nextAction}
              </Link>
            </div>
          </div>
        </motion.section>

        {/* level + streak */}
        <Card className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-lime-soft font-display text-xl font-bold text-lime">{s.level.level}</span>
            <div className="min-w-0">
              <p className="text-xs text-muted">{t("dashboard.level.label", { n: s.level.level })}</p>
              <p className="truncate font-semibold">{s.level.title}</p>
            </div>
          </div>
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-semibold">{s.totalXp} XP</span>
              <span className="text-muted">
                {s.level.nextLevelXp ? t("dashboard.level.xpTo", { xp: s.level.nextLevelXp - s.totalXp, title: s.level.nextTitle ?? t("dashboard.level.nextLevel") }) : t("dashboard.level.top")}
              </span>
            </div>
            <ProgressBar value={xpPct} label={t("dashboard.level.progressLabel")} />
          </div>
          <div className="mt-auto grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-warning-soft p-3">
              <p className="flex items-center gap-1.5 font-display text-2xl font-bold text-warning">
                <Flame className="size-5" /> {s.currentStreak}
              </p>
              <p className="text-xs text-muted">{t("dashboard.streak")} · {t("dashboard.level.bestStreak", { n: s.bestStreak })}</p>
            </div>
            <div className="rounded-xl bg-accent-soft p-3">
              <p className="flex items-center gap-1.5 font-display text-2xl font-bold text-accent-strong">
                <Sparkles className="size-5" /> {s.xpThisWeek}
              </p>
              <p className="text-xs text-muted">{t("dashboard.level.xpThisWeek")}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* ------------------------------------------------------------ missions + daily */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <SectionTitle action={<span className="text-xs font-semibold text-muted">{t("dashboard.missions.doneCount", { done: d.daily.missionsDone, total: d.daily.missionsTotal })}</span>}>
            {t("dashboard.todayMission")}
          </SectionTitle>
          {d.missions.length === 0 ? (
            <EmptyState title={t("dashboard.missions.emptyTitle")} description={t("dashboard.missions.emptyDescription")} />
          ) : (
            <ul className="space-y-2">
              {d.missions.map((m) => (
                <MissionRow key={m.id} m={m} />
              ))}
            </ul>
          )}
        </Card>
        <Card className="min-w-0">
          <SectionTitle>{t("dashboard.daily.title")}</SectionTitle>
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-muted">{t("dashboard.daily.missions")}</span>
                <span className="font-semibold">
                  {d.daily.missionsDone} / {d.daily.missionsTotal}
                </span>
              </div>
              <ProgressBar value={d.daily.missionsTotal ? (d.daily.missionsDone / d.daily.missionsTotal) * 100 : 0} label={t("dashboard.daily.missionsLabel")} />
            </div>
            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-muted">{t("dashboard.daily.studyTime")}</span>
                <span className="font-semibold">
                  {t("dashboard.daily.minutesOfGoal", { done: d.daily.minutesLogged, goal: d.daily.goalMinutes })}
                </span>
              </div>
              <ProgressBar value={minutesPct} label={t("dashboard.daily.minutesLabel")} />
            </div>
            <p className="flex items-center gap-2 text-sm">
              <Target className="size-4 text-success" />
              <span>
                <span className="font-semibold">{d.daily.outcomesToday}</span> <span className="text-muted">{t("dashboard.daily.outcomes")}</span>
              </span>
            </p>
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link to="/planner">
                <Clock /> {t("dashboard.daily.logTime")}
              </Link>
            </Button>
          </div>
        </Card>
      </div>

      {/* ------------------------------------------------------------ counters */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
        <Stat icon={BookOpen} label={t("dashboard.counters.lessons")} value={d.counters.lessonsCompleted} />
        <Stat icon={Swords} label={t("dashboard.counters.challenges")} value={d.counters.challengesSolved} hint={t("dashboard.counters.attempted", { n: d.counters.challengesAttempted })} tone="info" />
        <Stat icon={TrendingUp} label={t("dashboard.counters.successRate")} value={`${Math.round(d.counters.successRate)}%`} tone="success" />
        <Stat icon={Clock} label={t("dashboard.counters.studyMinutes")} value={d.counters.studyMinutes} tone="warning" />
      </div>

      {/* ------------------------------------------------------------ skills + schedule */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <SectionTitle
            action={
              <Button asChild variant="link" size="sm" className="px-0">
                <Link to={`/roadmaps/${d.careerTrack}`}>
                  {t("dashboard.skills.openRoadmap")} <ArrowRight />
                </Link>
              </Button>
            }
          >
            {t("dashboard.skills.title", { track: skills?.title ?? d.careerTrackTitle })}
          </SectionTitle>
          {skills ? (
            <>
              <div className="mb-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-surface-2 p-2.5">
                  <p className="font-display text-lg font-bold">{skills.percent}%</p>
                  <p className="text-[11px] text-muted">{t("dashboard.skills.lessonsDone")}</p>
                </div>
                <div className="rounded-xl bg-surface-2 p-2.5">
                  <p className="font-display text-lg font-bold">
                    {skills.lessonsCompleted}/{skills.lessonCount}
                  </p>
                  <p className="text-[11px] text-muted">{t("dashboard.skills.lessons")}</p>
                </div>
                <div className="rounded-xl bg-surface-2 p-2.5">
                  <p className="font-display text-lg font-bold">
                    {skills.skillsCompetent}/{skills.skillsTotal}
                  </p>
                  <p className="text-[11px] text-muted">{t("dashboard.skills.competent")}</p>
                </div>
              </div>
              <ul className="space-y-1.5">
                {skills.stages
                  .flatMap((st) => st.skills)
                  .filter((sk) => !sk.planned)
                  .sort((a, b) => Number(b.competency !== "NOT_STARTED") - Number(a.competency !== "NOT_STARTED"))
                  .slice(0, 5)
                  .map((sk) => (
                    <li key={sk.id} className="flex min-w-0 items-center justify-between gap-3 text-sm">
                      <Link to={sk.nextLessonId ? `/learn/${sk.nextLessonId}` : `/challenges?module=${sk.id}`} className="min-w-0 truncate hover:text-accent-strong">
                        {sk.title}
                      </Link>
                      <CompetencyChip value={sk.competency} className="shrink-0" />
                    </li>
                  ))}
              </ul>
              <p className="mt-3 text-xs text-muted">{t("dashboard.skills.note")}</p>
            </>
          ) : (
            <EmptyState icon={<MapIcon />} title={t("dashboard.skills.emptyTitle")} action={<Button asChild variant="outline"><Link to="/roadmaps">{t("dashboard.skills.choosePath")}</Link></Button>} />
          )}
        </Card>

        <Card className="min-w-0">
          <SectionTitle
            action={
              <Button asChild variant="link" size="sm" className="px-0">
                <Link to="/planner">{t("dashboard.schedule.planner")}</Link>
              </Button>
            }
          >
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="size-4 text-accent-strong" /> {t("dashboard.schedule.title")}
            </span>
          </SectionTitle>
          {d.today.length === 0 ? (
            <EmptyState
              className="py-6"
              title={t("dashboard.schedule.emptyTitle")}
              description={t("dashboard.schedule.emptyDescription")}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link to="/planner">{t("dashboard.schedule.plan")}</Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-2">
              {d.today.map((it) => (
                <li key={it.id}>
                  <Link to={scheduledItemLink(it)} className="flex min-w-0 items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
                    {it.done ? <CheckCircle2 className="size-4 shrink-0 text-success" aria-label={t("dashboard.schedule.done")} /> : <Circle className="size-4 shrink-0 text-muted" aria-label={t("dashboard.schedule.todo")} />}
                    <span className={cn("min-w-0 flex-1 truncate text-sm", it.done && "text-muted line-through")}>{it.title}</span>
                    <span className="shrink-0 text-xs text-muted">{t("dashboard.schedule.minutesShort", { n: it.minutes })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* ------------------------------------------------------------ challenges + projects + mentor */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0">
          <SectionTitle>
            <span className="inline-flex items-center gap-2">
              <Trophy className="size-4 text-warning" /> {t("dashboard.weekly.title")}
            </span>
          </SectionTitle>
          {d.weeklyChallenge ? (
            <div>
              <p className="font-semibold">{d.weeklyChallenge.title}</p>
              <p className="mt-1 text-sm text-muted">{d.weeklyChallenge.objective}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone={DIFF_TONE[d.weeklyChallenge.difficulty]}>{t(DIFF_KEY[d.weeklyChallenge.difficulty])}</Badge>
                <Badge>{d.weeklyChallenge.moduleTitle}</Badge>
                {d.weeklyChallenge.solved && <Badge tone="success">{t("dashboard.weekly.solved")}</Badge>}
                <Badge tone="lime">{t("dashboard.weekly.bonus")}</Badge>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link to={`/challenges/${d.weeklyChallenge.id}`}>
                  {d.weeklyChallenge.solved ? t("dashboard.weekly.review") : t("dashboard.weekly.take")} <ArrowRight />
                </Link>
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted">{t("dashboard.weekly.none")}</p>
          )}
        </Card>

        <Card className="min-w-0">
          <SectionTitle
            action={
              <Button asChild variant="link" size="sm" className="px-0">
                <Link to="/challenges">{t("dashboard.all")}</Link>
              </Button>
            }
          >
            {t("dashboard.recent.title")}
          </SectionTitle>
          {d.recentChallenges.length === 0 ? (
            <EmptyState
              className="py-6"
              title={t("dashboard.recent.emptyTitle")}
              description={t("dashboard.recent.emptyDescription")}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link to="/challenges">{t("dashboard.recent.browse")}</Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-2">
              {d.recentChallenges.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link to={`/challenges/${c.id}`} className="flex min-w-0 items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
                    {c.solved ? <CheckCircle2 className="size-4 shrink-0 text-success" aria-label={t("dashboard.recent.solved")} /> : <Circle className="size-4 shrink-0 text-warning" aria-label={t("dashboard.recent.notSolved")} />}
                    <span className="min-w-0 flex-1 truncate text-sm">{c.title}</span>
                    <span className="shrink-0 text-xs text-muted">{c.bestScore}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="min-w-0">
          <SectionTitle
            action={
              <Button asChild variant="link" size="sm" className="px-0">
                <Link to="/projects">{t("dashboard.all")}</Link>
              </Button>
            }
          >
            <span className="inline-flex items-center gap-2">
              <FolderKanban className="size-4 text-info" /> {t("dashboard.projects.title")}
            </span>
          </SectionTitle>
          {d.projects.length === 0 ? (
            <EmptyState
              className="py-6"
              title={t("dashboard.projects.emptyTitle")}
              description={t("dashboard.projects.emptyDescription")}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link to="/projects">{t("dashboard.projects.find")}</Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {d.projects.map((p) => (
                <li key={p.id}>
                  <Link to={`/projects/${p.id}`} className="block rounded-xl p-2 hover:bg-surface-2">
                    <div className="mb-1.5 flex justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate font-medium">{p.title}</span>
                      <span className="shrink-0 text-xs text-muted">
                        {p.milestonesDone}/{p.milestonesTotal}
                      </span>
                    </div>
                    <ProgressBar value={p.milestonesTotal ? (p.milestonesDone / p.milestonesTotal) * 100 : 0} label={t("dashboard.projects.milestonesLabel", { title: p.title })} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* ------------------------------------------------------------ mentor + achievements */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex min-w-0 flex-col gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-gradient-brand text-white">
            <Bot className="size-5" />
          </span>
          <div>
            <p className="font-semibold">{t("dashboard.mentor.title")}</p>
            <p className="mt-1 text-sm text-muted">{t("dashboard.mentor.description")}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-2">
            <Button variant="accent" size="sm" onClick={() => setMentorOpen(true)}>
              {t("common.askMentor")}
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/mentor">{t("dashboard.mentor.openFull")}</Link>
            </Button>
          </div>
        </Card>
        <Card className="min-w-0 lg:col-span-2">
          <SectionTitle
            action={
              <Button asChild variant="link" size="sm" className="px-0">
                <Link to="/portfolio">
                  {t("dashboard.achievements.earned", { earned: earned.length, total: s.achievements.length })} <ArrowRight />
                </Link>
              </Button>
            }
          >
            {t("dashboard.achievements.title")}
          </SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            {strip.map((a) => (
              <AchievementBadge key={a.id} a={a} compact />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
