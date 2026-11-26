export const LEVELS = ["beginner", "elementary", "intermediate", "advanced", "professional"] as const;

export const LEVEL_TONE: Record<string, "lime" | "success" | "info" | "accent" | "warning"> = {
  beginner: "lime",
  elementary: "success",
  intermediate: "info",
  advanced: "accent",
  professional: "warning",
};

export const STATUS_LABEL: Record<string, { label: string; tone: "neutral" | "info" | "success" }> = {
  NOT_STARTED: { label: "Not started", tone: "neutral" },
  IN_PROGRESS: { label: "In progress", tone: "info" },
  COMPLETED: { label: "Completed", tone: "success" },
};

export function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
