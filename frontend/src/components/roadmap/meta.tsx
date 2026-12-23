import {
  Blocks,
  Bot,
  Brain,
  Code2,
  Coffee,
  Database,
  Globe,
  Layers,
  Lock,
  Map as MapIcon,
  ShieldCheck,
  Sparkles,
  Sprout,
  Server,
  Smartphone,
  Cloud,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import type { Competency, TrackSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  coffee: Coffee,
  bot: Bot,
  blocks: Blocks,
  code: Code2,
  globe: Globe,
  brain: Brain,
  sparkles: Sparkles,
  layers: Layers,
  database: Database,
  "shield-check": ShieldCheck,
  lock: Lock,
  sprout: Sprout,
  server: Server,
  smartphone: Smartphone,
  cloud: Cloud,
  terminal: Terminal,
};

export function trackIcon(name?: string | null): LucideIcon {
  return (name && ICONS[name]) || MapIcon;
}

export type PathGroup = "all" | "build" | "ai" | "trust";

export const PATH_GROUPS: { value: PathGroup; label: string }[] = [
  { value: "all", label: "All paths" },
  { value: "build", label: "Web and backend" },
  { value: "ai", label: "AI and data" },
  { value: "trust", label: "Security, quality and blockchain" },
];

const GROUP_OF: Record<string, PathGroup> = {
  java: "build",
  python: "build",
  django: "build",
  "full-stack": "build",
  database: "build",
  "machine-learning": "ai",
  "ai-engineering": "ai",
  "ai-agent-dev": "ai",
  "qa-automation": "trust",
  cybersecurity: "trust",
  blockchain: "trust",
};

/** Paths without a group (the foundations, or a track added later) stay visible under "All paths". */
export function inGroup(trackId: string, group: PathGroup) {
  return group === "all" || GROUP_OF[trackId] === group;
}

/** Tracks that have a hands-on simulator on the Live Labs page. */
export const TRACK_LAB: Record<string, { lab: "agent" | "chain"; label: string }> = {
  "ai-agent-dev": { lab: "agent", label: "Step through an agent run" },
  blockchain: { lab: "chain", label: "Break and repair a blockchain" },
};

/** Rounded tile with the track's own colour and icon. */
export function TrackIcon({ track, className, size = "md" }: { track: Pick<TrackSummary, "icon" | "color">; className?: string; size?: "sm" | "md" | "lg" }) {
  const Icon = trackIcon(track.icon);
  const box = size === "sm" ? "size-9 rounded-xl [&_svg]:size-4.5" : size === "lg" ? "size-16 rounded-2xl [&_svg]:size-8" : "size-12 rounded-2xl [&_svg]:size-6";
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center", box, className)}
      style={{ backgroundColor: `color-mix(in srgb, ${track.color} 16%, transparent)`, color: track.color }}
    >
      <Icon />
    </span>
  );
}

export const COMPETENCY_ORDER: Competency[] = ["NOT_STARTED", "LEARNING", "PRACTICING", "DEVELOPING", "COMPETENT", "ADVANCED"];

export const COMPETENCY: Record<Competency, { label: string; dot: string; chip: string; ring: string; meaning: string }> = {
  NOT_STARTED: {
    label: "Not started",
    dot: "bg-border",
    chip: "bg-surface-2 text-muted",
    ring: "border-border",
    meaning: "No lessons or challenges completed yet.",
  },
  LEARNING: {
    label: "Learning",
    dot: "bg-info",
    chip: "bg-info-soft text-info",
    ring: "border-info/50",
    meaning: "You have started the lessons.",
  },
  PRACTICING: {
    label: "Practicing",
    dot: "bg-cyan",
    chip: "bg-cyan/15 text-cyan",
    ring: "border-cyan/50",
    meaning: "Lessons passed and you are solving its challenges.",
  },
  DEVELOPING: {
    label: "Developing",
    dot: "bg-warning",
    chip: "bg-warning-soft text-warning",
    ring: "border-warning/50",
    meaning: "Most assessments passed; a few gaps remain.",
  },
  COMPETENT: {
    label: "Competent",
    dot: "bg-success",
    chip: "bg-success-soft text-success",
    ring: "border-success/60",
    meaning: "Quizzes and challenges passed - demonstrated, not just read.",
  },
  ADVANCED: {
    label: "Advanced",
    dot: "bg-accent",
    chip: "bg-accent-soft text-accent-strong",
    ring: "border-accent/70",
    meaning: "Everything solved with strong scores, including the hard challenges.",
  },
};

export function CompetencyChip({ value, className }: { value: Competency; className?: string }) {
  const c = COMPETENCY[value];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold", c.chip, className)}>
      <span className={cn("size-1.5 rounded-full", c.dot)} aria-hidden />
      {c.label}
    </span>
  );
}

/** Honest content coverage line for a track. */
export function coverageText(t: Pick<TrackSummary, "modulesWithContent" | "moduleCount">) {
  return `${t.modulesWithContent} of ${t.moduleCount} modules written`;
}

export const EXPERIENCE_LABEL = {
  NONE: "Complete beginner",
  BEGINNER: "Beginner",
  SOME: "Some experience",
  PROFESSIONAL: "Professional",
} as const;
