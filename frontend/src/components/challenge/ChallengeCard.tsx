import { Link } from "react-router-dom";
import { CheckCircle2, Clock } from "lucide-react";
import type { ChallengeSummary } from "@/lib/types";
import { Badge } from "@/components/ui/card";
import { DIFFICULTY_KEY, DIFFICULTY_TONE, LANGUAGE_LABEL, typeMeta } from "./meta";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

/** One challenge in a list: type icon, title, objective, difficulty, time, solved state and best score. */
export function ChallengeCard({ c, showModule = true }: { c: ChallengeSummary; showModule?: boolean }) {
  const t = useT();
  const m = typeMeta(c.type);
  const Icon = m.icon;
  return (
    <Link
      to={`/challenges/${c.id}`}
      className={cn(
        "group flex h-full min-w-0 flex-col rounded-2xl border bg-surface p-4 transition-all hover:-translate-y-0.5 hover:shadow-md",
        c.solved ? "border-success/40" : "border-border hover:border-accent/50",
      )}
      data-testid="challenge-card"
    >
      <div className="flex items-start gap-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", c.solved ? "bg-success-soft text-success" : "bg-accent-soft text-accent-strong")}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted">
            {t(m.labelKey)}
            {c.language ? ` · ${LANGUAGE_LABEL[c.language] ?? c.language}` : ""}
          </p>
          <p className="mt-0.5 font-semibold leading-snug group-hover:text-accent-strong">{c.title}</p>
        </div>
        {c.solved && <CheckCircle2 className="size-5 shrink-0 text-success" aria-label={t("practice.solved")} />}
      </div>
      <p className="mt-2 line-clamp-2 flex-1 text-[13.5px] text-muted">{c.objective}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone={DIFFICULTY_TONE[c.difficulty]}>{DIFFICULTY_KEY[c.difficulty] ? t(DIFFICULTY_KEY[c.difficulty]) : c.difficulty}</Badge>
        <Badge>
          <Clock /> {t("practice.minutes", { n: c.minutes })}
        </Badge>
        {showModule && <span className="min-w-0 truncate text-xs text-muted">{c.moduleTitle}</span>}
        <span className="ml-auto text-xs">
          {c.solved ? (
            <span className="font-semibold text-success">{t("practice.card.solvedScore", { score: Math.round(c.bestScore) })}</span>
          ) : c.attempts > 0 ? (
            <span className="text-warning">{t("practice.card.bestTries", { score: Math.round(c.bestScore), n: c.attempts })}</span>
          ) : null}
        </span>
      </div>
    </Link>
  );
}
