import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, ArrowRight, Bell, BellOff, CalendarClock, CalendarDays, CheckCircle2, Lightbulb, RefreshCw, Sparkles, TrendingDown } from "lucide-react";
import { StudyTimer } from "@/components/planner/StudyTimer";
import { addDays, formatDay, isoDay, scheduledItemLink } from "@/components/planner/items";
import { notificationsSupported } from "@/components/planner/reminder";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useMe } from "@/lib/queries";
import type { LearningSession, Plan, ScheduledItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const VERDICT = {
  REALISTIC: { tone: "success", cls: "border-success/40 bg-success-soft/50" },
  TIGHT: { tone: "warning", cls: "border-warning/40 bg-warning-soft/50" },
  UNREALISTIC: { tone: "danger", cls: "border-danger/40 bg-danger-soft/50" },
} as const;

const TYPE_TONE = { LESSON: "accent", CHALLENGE: "info", PROJECT: "lime", REVIEW: "warning" } as const;

function Estimate({ plan }: { plan: Plan }) {
  const t = useT();
  const e = plan.estimate;
  const v = VERDICT[e.verdict];
  return (
    <Card className={cn("min-w-0 border-2", v.cls)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{t("grow.planner.estimateTitle", { track: e.trackTitle })}</h2>
        <Badge tone={v.tone}>{t(`grow.planner.verdict.${e.verdict}`)}</Badge>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: t("grow.planner.hoursNeeded"), v: e.totalHoursNeeded },
          { k: t("grow.planner.perWeek"), v: t("grow.planner.hours", { n: Math.round((e.weeklyMinutes / 60) * 10) / 10 }) },
          { k: t("grow.planner.estimated"), v: t("grow.planner.months", { n: e.estimatedMonths }) },
          { k: t("grow.planner.yourTarget"), v: t("grow.planner.months", { n: e.targetMonths }) },
        ].map((x) => (
          <div key={x.k} className="rounded-xl bg-surface p-3">
            <p className="font-display text-xl font-bold">{x.v}</p>
            <p className="text-xs text-muted">{x.k}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm">{e.note}</p>
      <p className="mt-2 text-xs text-muted">
        {t("grow.planner.basedOn", {
          lessons: e.remainingLessons,
          hours: Math.round(e.remainingLessonMinutes / 60),
          projectHours: e.projectHours,
        })}
      </p>
      {e.verdict !== "REALISTIC" && (
        <p className="mt-3 flex gap-2 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>
            {t("grow.planner.considerBefore")}{" "}
            <Link to="/settings" className="font-semibold text-accent-strong hover:underline">
              {t("nav.settings")}
            </Link>
            {t("grow.planner.considerAfter")}
          </span>
        </p>
      )}
    </Card>
  );
}

function Schedule() {
  const t = useT();
  const qc = useQueryClient();
  const from = isoDay(new Date());
  const to = isoDay(addDays(new Date(), 13));
  const items = useQuery({ queryKey: ["planner", "items", from, to], queryFn: () => http.get<ScheduledItem[]>("/planner/items", { from, to }) });
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["planner"] });
    void qc.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const generate = useMutation({
    mutationFn: () => http.post<ScheduledItem[]>("/planner/generate", undefined, { days: 14 }),
    onSuccess: (r) => {
      toast.success(t("grow.planner.planned", { n: r.length }));
      refresh();
    },
  });
  const reschedule = useMutation({
    mutationFn: () => http.post<{ moved: number }>("/planner/reschedule-missed"),
    onSuccess: (r) => {
      toast.success(
        r.moved > 0
          ? t(r.moved === 1 ? "grow.planner.movedOne" : "grow.planner.movedOther", { n: r.moved })
          : t("grow.planner.nothingMissed"),
      );
      refresh();
    },
  });
  const toggle = useMutation({
    mutationFn: (it: ScheduledItem) => http.patch<ScheduledItem>(`/planner/items/${it.id}`, { done: !it.done }),
    onMutate: async (it) => {
      const key = ["planner", "items", from, to];
      await qc.cancelQueries({ queryKey: key });
      qc.setQueryData<ScheduledItem[]>(key, (old) => old?.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)));
    },
    onSettled: refresh,
  });

  const grouped = useMemo(() => {
    const map = new Map<string, ScheduledItem[]>();
    for (const it of items.data ?? []) {
      const list = map.get(it.day) ?? [];
      list.push(it);
      map.set(it.day, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [items.data]);

  return (
    <Card className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <CalendarDays className="size-4 text-accent-strong" /> {t("grow.planner.next14")}
          </h2>
          <p className="text-xs text-muted">{t("grow.planner.scheduleHint")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => reschedule.mutate()} loading={reschedule.isPending}>
            <CalendarClock /> {t("grow.planner.rescheduleMissed")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => generate.mutate()} loading={generate.isPending}>
            <RefreshCw /> {grouped.length ? t("grow.planner.rebuild") : t("grow.planner.generate")}
          </Button>
        </div>
      </div>

      <div className="mt-4">
        {items.isLoading && <Skeleton className="h-48" />}
        {items.isError && <ErrorState message={errorMessage(items.error)} onRetry={() => items.refetch()} />}
        {items.data && grouped.length === 0 && (
          <EmptyState
            icon={<CalendarDays />}
            title={t("grow.planner.noSchedule")}
            description={t("grow.planner.noScheduleDescription")}
            action={
              <Button variant="accent" onClick={() => generate.mutate()} loading={generate.isPending}>
                <Sparkles /> {t("grow.planner.generateMine")}
              </Button>
            }
          />
        )}
        <ol className="space-y-5">
          {grouped.map(([day, list]) => {
            const done = list.filter((x) => x.done).length;
            const mins = list.reduce((n, x) => n + x.minutes, 0);
            return (
              <li key={day}>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className={cn("text-sm font-semibold", day === isoDay(new Date()) && "text-accent-strong")}>{formatDay(day)}</h3>
                  <span className="text-xs text-muted">
                    {t("grow.planner.dayStats", { done, total: list.length, minutes: mins })}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {list.map((it) => (
                    <li key={it.id} className={cn("flex min-w-0 items-center gap-3 rounded-xl border border-border p-2.5", it.done && "bg-surface-2/60")}>
                      <input
                        type="checkbox"
                        checked={it.done}
                        onChange={() => toggle.mutate(it)}
                        aria-label={t(it.done ? "grow.planner.markNotDone" : "grow.planner.markDone", { title: it.title })}
                        className="size-4.5 shrink-0 cursor-pointer accent-[var(--accent)]"
                      />
                      <Link to={scheduledItemLink(it)} className={cn("min-w-0 flex-1 truncate text-sm hover:text-accent-strong", it.done && "text-muted line-through")}>
                        {it.title}
                      </Link>
                      <Badge tone={TYPE_TONE[it.itemType]} className="hidden shrink-0 capitalize min-[420px]:inline-flex">
                        {t(`grow.planner.itemType.${it.itemType}`)}
                      </Badge>
                      <span className="shrink-0 text-xs text-muted">{t("grow.planner.minutesShort", { n: it.minutes })}</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </Card>
  );
}

function Reminder() {
  const t = useT();
  const me = useMe();
  const qc = useQueryClient();
  const saved = me.data?.profile.reminderTime ?? "";
  const [time, setTime] = useState(saved);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(notificationsSupported() ? Notification.permission : "unsupported");
  useEffect(() => setTime(saved), [saved]);

  const save = useMutation({
    mutationFn: (reminderTime: string) => http.put("/me/profile", { reminderTime }),
    onSuccess: (_r, v) => {
      toast.success(v ? t("grow.planner.reminderSet", { time: v }) : t("grow.planner.reminderOff"));
      void qc.invalidateQueries({ queryKey: ["me"] });
    },
  });

  const enable = async () => {
    if (perm === "unsupported") return;
    const p = perm === "granted" ? perm : await Notification.requestPermission();
    setPerm(p);
    if (p === "granted") save.mutate(time || "19:00");
  };

  return (
    <Card className="min-w-0">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Bell className="size-4 text-warning" /> {t("grow.planner.dailyReminder")}
      </h2>
      <p className="mt-1 text-xs text-muted">
        {t("grow.planner.reminderBefore")} <strong>{t("grow.planner.reminderStrong")}</strong> {t("grow.planner.reminderAfter")}
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <Field label={t("grow.planner.reminderTime")} htmlFor="reminder-time" className="w-36">
          <Input id="reminder-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
        {perm === "granted" ? (
          <Button variant="accent" onClick={() => save.mutate(time)} disabled={!time || time === saved} loading={save.isPending}>
            {t("common.save")}
          </Button>
        ) : (
          <Button variant="accent" onClick={enable} disabled={perm === "unsupported" || perm === "denied"} loading={save.isPending}>
            <Bell /> {t("grow.planner.enableNotifications")}
          </Button>
        )}
        {saved && (
          <Button
            variant="ghost"
            onClick={() => {
              setTime("");
              save.mutate("");
            }}
          >
            <BellOff /> {t("grow.planner.turnOff")}
          </Button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted">
        {perm === "unsupported" && t("grow.planner.permUnsupported")}
        {perm === "denied" && t("grow.planner.permDenied")}
        {perm === "granted" && (saved ? t("grow.planner.reminderActive", { time: saved }) : t("grow.planner.permGranted"))}
        {perm === "default" && t("grow.planner.permDefault")}
      </p>
    </Card>
  );
}

function Sessions() {
  const t = useT();
  const s =useQuery({ queryKey: ["planner", "sessions"], queryFn: () => http.get<LearningSession[]>("/planner/sessions") });
  const total = (s.data ?? []).reduce((n, x) => n + x.minutes, 0);
  return (
    <Card className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">{t("grow.planner.recentSessions")}</h2>
        {s.data && s.data.length > 0 && <span className="text-xs text-muted">{t("grow.planner.hoursIn30", { n: Math.round((total / 60) * 10) / 10 })}</span>}
      </div>
      {s.isLoading && <Skeleton className="mt-3 h-24" />}
      {s.isError && <ErrorState message={errorMessage(s.error)} onRetry={() => s.refetch()} />}
      {s.data?.length === 0 && <p className="mt-2 text-sm text-muted">{t("grow.planner.noSessions")}</p>}
      <ul className="mt-3 divide-y divide-border">
        {s.data?.slice(0, 10).map((x) => (
          <li key={x.id} className="flex min-w-0 items-center justify-between gap-3 py-2 text-sm">
            <span className="min-w-0">
              <span className="block">{formatDay(x.day)}</span>
              {x.note && <span className="block truncate text-xs text-muted">{x.note}</span>}
            </span>
            <span className="shrink-0 font-semibold">{t("grow.planner.minutes", { n: x.minutes })}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function PlannerPage() {
  const t = useT();
  const plan = useQuery({ queryKey: ["planner", "plan"], queryFn: () => http.get<Plan>("/planner/plan") });

  return (
    <div>
      <PageHeader
        eyebrow={t("nav.planner")}
        title={t("grow.planner.title")}
        description={t("grow.planner.description")}
        actions={
          plan.data?.nextLessons[0] ? (
            <Button asChild variant="accent">
              <Link to={`/learn/${plan.data.nextLessons[0]}`}>
                {t("lesson.next")} <ArrowRight />
              </Link>
            </Button>
          ) : undefined
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {plan.isLoading && <Skeleton className="h-56" />}
          {plan.isError && <ErrorState message={errorMessage(plan.error)} onRetry={() => plan.refetch()} />}
          {plan.data && <Estimate plan={plan.data} />}
          <Schedule />
          {plan.data && (
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="min-w-0">
                <h2 className="text-base font-semibold">{t("grow.planner.goodDay")}</h2>
                <p className="mt-1 text-xs text-muted">{t("grow.planner.goodDayHint")}</p>
                <ol className="mt-3 space-y-2.5">
                  {plan.data.dailyTemplate.map((x, i) => (
                    <li key={x.activity} className="flex gap-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-xs font-bold text-accent-strong">{i + 1}</span>
                      <span className="min-w-0 text-sm">
                        <span className="font-semibold">{x.activity}</span> <span className="text-muted">{t("grow.planner.activityMinutes", { n: x.minutes })}</span>
                        <span className="block text-xs text-muted">{x.description}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </Card>
              <Card className="min-w-0">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <TrendingDown className="size-4 text-danger" /> {t("grow.mentor.weakTopics")}
                </h2>
                {plan.data.weakTopics.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">{t("grow.planner.noWeakTopics")}</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {plan.data.weakTopics.map((w) => (
                      <li key={w.lessonId}>
                        <Link to={`/learn/${w.lessonId}`} className="flex min-w-0 items-center justify-between gap-2 rounded-lg p-1.5 text-sm hover:bg-surface-2">
                          <span className="min-w-0 truncate">{w.title}</span>
                          <Badge tone="danger">{w.quizScore}%</Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          )}
          {plan.data && plan.data.advice.length > 0 && (
            <Card className="min-w-0">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Lightbulb className="size-4 text-warning" /> {t("grow.mentor.advice")}
              </h2>
              <ul className="mt-3 space-y-2">
                {plan.data.advice.map((a) => (
                  <li key={a} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> {a}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
        <div className="min-w-0 space-y-4">
          <StudyTimer />
          <Sessions />
          <Reminder />
        </div>
      </div>
    </div>
  );
}
