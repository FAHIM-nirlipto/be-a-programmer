import { useMemo, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { DEADLINE, PROJECT, schedule } from "./plan";

const MAX_DAYS = 20;

/** Change how long a task takes and see whether the finish date moves. Only the critical path decides. */
export function PlanLab() {
  const t = useT();
  const [tasks, setTasks] = useState(PROJECT);
  const plan = useMemo(() => schedule(tasks), [tasks]);
  const late = plan.finish - DEADLINE;
  const scale = Math.max(plan.finish, DEADLINE);
  const name = (id: string) => t(`practice.plan.task.${id}` as MessageKey);
  const change = (id: string, by: number) => setTasks((all) => all.map((x) => (x.id === id ? { ...x, days: Math.min(MAX_DAYS, Math.max(1, x.days + by)) } : x)));

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded-sm bg-accent" aria-hidden /> {t("practice.plan.critical")}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded-sm bg-cyan/50" aria-hidden /> {t("practice.plan.hasSlack")}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-0.5 bg-danger" aria-hidden /> {t("practice.plan.deadline", { day: DEADLINE })}
        </span>
      </div>
      <ol className="divide-y divide-border rounded-xl border border-border bg-surface">
        {plan.tasks.map((x) => {
          const critical = x.slack === 0;
          return (
            <li key={x.id} data-testid={`plan-${x.id}`} data-critical={critical} className="grid items-center gap-x-4 gap-y-2 p-3 sm:grid-cols-[13rem_1fr]">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{name(x.id)}</p>
                  <p className="text-xs text-muted">{critical ? t("practice.plan.noSlack") : t("practice.plan.slack", { days: x.slack })}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="outline" size="icon-sm" disabled={x.days <= 1} onClick={() => change(x.id, -1)} aria-label={t("practice.plan.less", { task: name(x.id) })}>
                    <Minus />
                  </Button>
                  <span className="w-6 text-center font-mono text-sm tabular-nums">{x.days}</span>
                  <Button variant="outline" size="icon-sm" disabled={x.days >= MAX_DAYS} onClick={() => change(x.id, 1)} aria-label={t("practice.plan.more", { task: name(x.id) })}>
                    <Plus />
                  </Button>
                </div>
              </div>
              <div className="relative h-7 rounded-md bg-surface-2" role="img" aria-label={t("practice.plan.bar", { task: name(x.id), from: x.start + 1, to: x.finish })}>
                <div
                  className={cn("absolute inset-y-0 rounded-md transition-all motion-reduce:transition-none", critical ? "bg-accent" : "bg-cyan/50")}
                  style={{ left: `${(x.start / scale) * 100}%`, width: `${(x.days / scale) * 100}%` }}
                />
                <div className="absolute inset-y-0 w-0.5 -translate-x-full bg-danger" style={{ left: `${(DEADLINE / scale) * 100}%` }} aria-hidden />
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p data-testid="plan-verdict" aria-live="polite" className={cn("min-w-0 flex-1 basis-56 text-sm", late > 0 && "text-danger")}>
          {late > 0
            ? t("practice.plan.late", { finish: plan.finish, deadline: DEADLINE, days: late })
            : t("practice.plan.onTime", { finish: plan.finish, deadline: DEADLINE, days: -late })}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setTasks(PROJECT)}>
          <RotateCcw /> {t("practice.startAgain")}
        </Button>
      </div>
    </div>
  );
}
