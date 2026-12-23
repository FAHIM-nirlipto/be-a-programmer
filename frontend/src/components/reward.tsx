import { toast } from "sonner";
import { Award, Sparkles, TrendingUp } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { tr } from "@/lib/i18n";
import type { Reward } from "@/lib/types";

/** Celebrates real outcomes: XP, newly earned achievements and level-ups. Silent when nothing was earned. */
export function showReward(reward?: Reward | null) {
  if (!reward) return;
  if (reward.xp > 0) {
    toast.success(`+${reward.xp} XP`, { icon: <Sparkles className="size-4 text-lime" />, duration: 2500 });
  }
  for (const a of reward.newAchievements ?? []) {
    toast(tr("shell.reward.achievement", { title: a.title }), {
      description: a.description,
      icon: <Award className="size-4 text-accent" />,
      duration: 6000,
    });
  }
  if (reward.levelUp && reward.level) {
    toast(tr("shell.reward.levelUp", { title: reward.level.title }), { icon: <TrendingUp className="size-4 text-cyan" />, duration: 6000 });
  }
}

/** Invalidate the queries that depend on progress after a graded action. */
export function useProgressInvalidation() {
  const qc = useQueryClient();
  return () => {
    for (const key of ["dashboard", "tracks", "track", "skills", "challenges", "gamification", "portfolio", "planner"]) {
      void qc.invalidateQueries({ queryKey: [key] });
    }
  };
}
