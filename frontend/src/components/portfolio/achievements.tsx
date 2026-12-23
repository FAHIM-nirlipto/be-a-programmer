import {
  Award,
  Blocks,
  BookOpen,
  Bot,
  Bug,
  CheckCircle2,
  Compass,
  Database,
  Flag,
  Flame,
  Lock,
  Medal,
  MessageSquare,
  Play,
  Plug,
  Rocket,
  Search,
  Server,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { useT } from "@/lib/i18n";
import type { AchievementView, LevelView } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  play: Play,
  bot: Bot,
  blocks: Blocks,
  "book-open": BookOpen,
  bug: Bug,
  search: Search,
  trophy: Trophy,
  medal: Medal,
  database: Database,
  plug: Plug,
  "check-circle": CheckCircle2,
  rocket: Rocket,
  flag: Flag,
  server: Server,
  compass: Compass,
  flame: Flame,
  target: Target,
  "message-square": MessageSquare,
};

export function achievementIcon(name: string): LucideIcon {
  return ICONS[name] ?? Award;
}

export function AchievementBadge({ a, compact }: { a: AchievementView; compact?: boolean }) {
  const t = useT();
  const Icon = a.earned ? achievementIcon(a.icon) : Lock;
  return (
    <div
      className={cn(
        "flex min-w-0 items-start gap-3 rounded-2xl border p-3",
        a.earned ? "border-accent/30 bg-accent-soft/50" : "border-dashed border-border bg-surface opacity-75",
      )}
      title={a.description}
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl",
          a.earned ? "bg-gradient-brand text-white" : "bg-surface-2 text-muted",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{a.title}</p>
        {!compact && <p className="mt-0.5 text-xs text-muted">{a.description}</p>}
        <p className="mt-0.5 text-[11px] font-medium text-muted">
          {a.earned ? (a.earnedAt ? t("projects.achievement.earnedOn", { date: new Date(a.earnedAt).toLocaleDateString() }) : t("projects.achievement.earned")) : t("projects.achievement.locked")}
        </p>
      </div>
    </div>
  );
}

/** Percent of the way from this level's minimum XP to the next level. */
export function levelProgress(totalXp: number, level: LevelView) {
  if (!level.nextLevelXp) return 100;
  const span = level.nextLevelXp - level.minXp;
  return span > 0 ? Math.max(0, Math.min(100, ((totalXp - level.minXp) / span) * 100)) : 100;
}
