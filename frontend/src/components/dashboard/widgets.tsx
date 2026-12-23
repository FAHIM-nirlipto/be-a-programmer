import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Bug, CheckCircle2, Circle, RotateCcw, Swords, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import type { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";

const MISSION_ICON: Record<Mission["kind"], LucideIcon> = {
  LEARN: BookOpen,
  PRACTICE: Swords,
  DEBUG: Bug,
  REVIEW: RotateCcw,
};

const MISSION_TONE: Record<Mission["kind"], string> = {
  LEARN: "bg-accent-soft text-accent-strong",
  PRACTICE: "bg-info-soft text-info",
  DEBUG: "bg-danger-soft text-danger",
  REVIEW: "bg-warning-soft text-warning",
};

export function MissionRow({ m }: { m: Mission }) {
  const t = useT();
  const Icon = MISSION_ICON[m.kind] ?? BookOpen;
  return (
    <li>
      <Link
        to={m.link}
        className={cn(
          "group flex min-w-0 items-start gap-3 rounded-xl border p-3 transition-colors",
          m.done ? "border-success/30 bg-success-soft/40" : "border-border hover:border-accent/50 hover:bg-surface-2/60",
        )}
      >
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", MISSION_TONE[m.kind])}>
          <Icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block text-sm font-semibold", m.done && "text-muted line-through")}>{m.title}</span>
          <span className="mt-0.5 block text-xs text-muted">{m.description}</span>
        </span>
        {m.done ? (
          <CheckCircle2 className="size-5 shrink-0 text-success" aria-label={t("dashboard.missions.done")} />
        ) : (
          <Circle className="size-5 shrink-0 text-border group-hover:text-accent" aria-label={t("dashboard.missions.notDone")} />
        )}
      </Link>
    </li>
  );
}

export function Stat({ icon: Icon, label, value, hint, tone = "accent" }: { icon: LucideIcon; label: string; value: ReactNode; hint?: string; tone?: "accent" | "info" | "success" | "warning" | "lime" }) {
  const tones = {
    accent: "bg-accent-soft text-accent-strong",
    info: "bg-info-soft text-info",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    lime: "bg-lime-soft text-lime",
  };
  return (
    <div className="card flex min-w-0 items-center gap-3 p-4">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tones[tone])}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="font-display text-xl font-bold leading-none">{value}</p>
        <p className="mt-1 truncate text-xs text-muted">{label}</p>
        {hint && <p className="truncate text-[11px] text-muted">{hint}</p>}
      </div>
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold">{children}</h2>
      {action}
    </div>
  );
}
