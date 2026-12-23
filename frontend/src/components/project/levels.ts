import { tr, type MessageKey } from "@/lib/i18n";

export const LEVELS = ["beginner", "elementary", "intermediate", "advanced", "professional"] as const;

export const LEVEL_TONE: Record<string, "lime" | "success" | "info" | "accent" | "warning"> = {
  beginner: "lime",
  elementary: "success",
  intermediate: "info",
  advanced: "accent",
  professional: "warning",
};

export const STATUS_LABEL: Record<string, { label: string; labelKey: MessageKey; tone: "neutral" | "info" | "success" }> = {
  NOT_STARTED: { label: "Not started", labelKey: "projects.status.notStarted", tone: "neutral" },
  IN_PROGRESS: { label: "In progress", labelKey: "projects.status.inProgress", tone: "info" },
  COMPLETED: { label: "Completed", labelKey: "projects.status.completed", tone: "success" },
};

export function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const LEVEL_KEY: Record<string, MessageKey> = {
  beginner: "projects.level.beginner",
  elementary: "projects.level.elementary",
  intermediate: "projects.level.intermediate",
  advanced: "projects.level.advanced",
  professional: "projects.level.professional",
};

/** The level name in the learner's language ("Beginner"); unknown levels are capitalised as they are. Call at render time. */
export function levelLabel(level: string) {
  const key = LEVEL_KEY[level];
  return key ? tr(key) : capitalize(level);
}
