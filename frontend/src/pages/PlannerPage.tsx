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
import { useMe } from "@/lib/queries";
import type { LearningSession, Plan, ScheduledItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const VERDICT = {
  REALISTIC: { label: "Realistic", tone: "success", cls: "border-success/40 bg-success-soft/50" },
  TIGHT: { label: "Tight", tone: "warning", cls: "border-warning/40 bg-warning-soft/50" },
  UNREALISTIC: { label: "Unrealistic", tone: "danger", cls: "border-danger/40 bg-danger-soft/50" },
} as const;

const TYPE_TONE = { LESSON: "accent", CHALLENGE: "info", PROJECT: "lime", REVIEW: "warning" } as const;

function Estimate({ plan }: { plan: Plan }) {
  const e = plan.estimate;
  const v = VERDICT[e.verdict];
  return (
    <Card className={cn("min-w-0 border-2", v.cls)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Your realistic estimate · {e.trackTitle}</h2>
        <Badge tone={v.tone}>{v.label}</Badge>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: "Hours needed", v: e.totalHoursNeeded },
          { k: "Per week", v: `${Math.round((e.weeklyMinutes / 60) * 10) / 10} h` },
          { k: "Estimated", v: `${e.estimatedMonths} mo` },
          { k: "Your target", v: `${e.targetMonths} mo` },
        ].map((x) => (
          <div key={x.k} className="rounded-xl bg-surface p-3">
            <p className="font-display text-xl font-bold">{x.v}</p>
            <p className="text-xs text-muted">{x.k}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm">{e.note}</p>
      <p className="mt-2 text-xs text-muted">
        Based on {e.remainingLessons} remaining lessons ({Math.round(e.remainingLessonMinutes / 60)} h) plus about {e.projectHours} h of projects and
        practice. It is an estimate, not a promise - real learning has slow weeks, and that is normal.
      </p>
      {e.verdict !== "REALISTIC" && (
        <p className="mt-3 flex gap-2 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>
            Consider more study time per week or a later target in{" "}
            <Link to="/settings" className="font-semibold text-accent-strong hover:underline">
              Settings
            </Link>
            .
          </span>
        </p>
      )}
    </Card>
  );
}

function Schedule() {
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
      toast.success(`Planned ${r.length} items for the next 14 days`);
      refresh();
    },
  });
  const reschedule = useMutation({
    mutationFn: () => http.post<{ moved: number }>("/planner/reschedule-missed"),
    onSuccess: (r) => {
      toast.success(r.moved > 0 ? `Moved ${r.moved} missed item${r.moved === 1 ? "" : "s"} forward` : "Nothing missed - nice work");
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
            <CalendarDays className="size-4 text-accent-strong" /> Next 14 days
          </h2>
          <p className="text-xs text-muted">Built from your roadmap and your study days. Tick items as you finish them.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => reschedule.mutate()} loading={reschedule.isPending}>
            <CalendarClock /> Reschedule missed
          </Button>
          <Button variant="outline" size="sm" onClick={() => generate.mutate()} loading={generate.isPending}>
            <RefreshCw /> {grouped.length ? "Rebuild schedule" : "Generate schedule"}
          </Button>
        </div>
      </div>

      <div className="mt-4">
        {items.isLoading && <Skeleton className="h-48" />}
        {items.isError && <ErrorState message={errorMessage(items.error)} onRetry={() => items.refetch()} />}
        {items.data && grouped.length === 0 && (
          <EmptyState
            icon={<CalendarDays />}
            title="No schedule yet"
            description="Generate a two-week plan: the next lessons, practice challenges and review sessions, spread over your study days."
            action={
              <Button variant="accent" onClick={() => generate.mutate()} loading={generate.isPending}>
                <Sparkles /> Generate my schedule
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
                    {done}/{list.length} done · {mins} min
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {list.map((it) => (
                    <li key={it.id} className={cn("flex min-w-0 items-center gap-3 rounded-xl border border-border p-2.5", it.done && "bg-surface-2/60")}>
                      <input
                        type="checkbox"
                        checked={it.done}
                        onChange={() => toggle.mutate(it)}
                        aria-label={`Mark “${it.title}” as ${it.done ? "not done" : "done"}`}
                        className="size-4.5 shrink-0 cursor-pointer accent-[var(--accent)]"
                      />
                      <Link to={scheduledItemLink(it)} className={cn("min-w-0 flex-1 truncate text-sm hover:text-accent-strong", it.done && "text-muted line-through")}>
                        {it.title}
                      </Link>
                      <Badge tone={TYPE_TONE[it.itemType]} className="hidden shrink-0 capitalize min-[420px]:inline-flex">
                        {it.itemType.toLowerCase()}
                      </Badge>
                      <span className="shrink-0 text-xs text-muted">{it.minutes}m</span>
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
  const me = useMe();
  const qc = useQueryClient();
  const saved = me.data?.profile.reminderTime ?? "";
  const [time, setTime] = useState(saved);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(notificationsSupported() ? Notification.permission : "unsupported");
  useEffect(() => setTime(saved), [saved]);

  const save = useMutation({
    mutationFn: (reminderTime: string) => http.put("/me/profile", { reminderTime }),
    onSuccess: (_r, v) => {
      toast.success(v ? `Daily reminder set for ${v}` : "Reminder turned off");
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
        <Bell className="size-4 text-warning" /> Daily reminder
      </h2>
      <p className="mt-1 text-xs text-muted">
        A browser notification at your study time. It only works <strong>while a Be A Programmer tab is open</strong> - there is no
        background push service in this offline-first app.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <Field label="Reminder time" htmlFor="reminder-time" className="w-36">
          <Input id="reminder-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
        {perm === "granted" ? (
          <Button variant="accent" onClick={() => save.mutate(time)} disabled={!time || time === saved} loading={save.isPending}>
            Save
          </Button>
        ) : (
          <Button variant="accent" onClick={enable} disabled={perm === "unsupported" || perm === "denied"} loading={save.isPending}>
            <Bell /> Enable notifications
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
            <BellOff /> Turn off
          </Button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted">
        {perm === "unsupported" && "This browser does not support notifications."}
        {perm === "denied" && "Notifications are blocked for this site. Allow them in your browser's site settings, then reload."}
        {perm === "granted" && (saved ? `Reminder active at ${saved}.` : "Notifications allowed - choose a time and save.")}
        {perm === "default" && "Your browser will ask for permission."}
      </p>
    </Card>
  );
}

function Sessions() {
  const s = useQuery({ queryKey: ["planner", "sessions"], queryFn: () => http.get<LearningSession[]>("/planner/sessions") });
  const total = (s.data ?? []).reduce((n, x) => n + x.minutes, 0);
  return (
    <Card className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">Recent sessions</h2>
        {s.data && s.data.length > 0 && <span className="text-xs text-muted">{Math.round((total / 60) * 10) / 10} h in 30 days</span>}
      </div>
      {s.isLoading && <Skeleton className="mt-3 h-24" />}
      {s.isError && <ErrorState message={errorMessage(s.error)} onRetry={() => s.refetch()} />}
      {s.data?.length === 0 && <p className="mt-2 text-sm text-muted">No study time logged yet. Use the timer above, then log it.</p>}
      <ul className="mt-3 divide-y divide-border">
        {s.data?.slice(0, 10).map((x) => (
          <li key={x.id} className="flex min-w-0 items-center justify-between gap-3 py-2 text-sm">
            <span className="min-w-0">
              <span className="block">{formatDay(x.day)}</span>
              {x.note && <span className="block truncate text-xs text-muted">{x.note}</span>}
            </span>
            <span className="shrink-0 font-semibold">{x.minutes} min</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function PlannerPage() {
  const plan = useQuery({ queryKey: ["planner", "plan"], queryFn: () => http.get<Plan>("/planner/plan") });

  return (
    <div>
      <PageHeader
        eyebrow="Planner"
        title="Your study plan"
        description="An honest estimate, a two-week schedule and a timer. Small daily sessions beat weekend marathons."
        actions={
          plan.data?.nextLessons[0] ? (
            <Button asChild variant="accent">
              <Link to={`/learn/${plan.data.nextLessons[0]}`}>
                Next lesson <ArrowRight />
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
                <h2 className="text-base font-semibold">A good study day</h2>
                <p className="mt-1 text-xs text-muted">How to split your daily time.</p>
                <ol className="mt-3 space-y-2.5">
                  {plan.data.dailyTemplate.map((x, i) => (
                    <li key={x.activity} className="flex gap-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-xs font-bold text-accent-strong">{i + 1}</span>
                      <span className="min-w-0 text-sm">
                        <span className="font-semibold">{x.activity}</span> <span className="text-muted">· {x.minutes} min</span>
                        <span className="block text-xs text-muted">{x.description}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </Card>
              <Card className="min-w-0">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <TrendingDown className="size-4 text-danger" /> Weak topics
                </h2>
                {plan.data.weakTopics.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">No weak quiz scores so far. Weak topics appear here when a quiz score is low - revisit them.</p>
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
                <Lightbulb className="size-4 text-warning" /> Advice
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
