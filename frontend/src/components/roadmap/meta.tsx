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
  CircuitBoard,
  ClipboardList,
  Compass,
  Cpu,
  Kanban,
  Network,
  Sparkles,
  Sprout,
  Server,
  Smartphone,
  Cloud,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import type { Competency, TrackSummary } from "@/lib/types";
import { tr, useT, type MessageKey } from "@/lib/i18n";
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
  kanban: Kanban,
  compass: Compass,
  "clipboard-list": ClipboardList,
  cpu: Cpu,
  network: Network,
  "circuit-board": CircuitBoard,
};

export function trackIcon(name?: string | null): LucideIcon {
  return (name && ICONS[name]) || MapIcon;
}

export type PathGroup = "all" | "build" | "ai" | "trust" | "systems" | "lead";

export const PATH_GROUPS: { value: PathGroup; label: string; labelKey: MessageKey }[] = [
  { value: "all", label: "All paths", labelKey: "learn.pathGroup.all" },
  { value: "build", label: "Web and backend", labelKey: "learn.pathGroup.build" },
  { value: "ai", label: "AI and data", labelKey: "learn.pathGroup.ai" },
  { value: "trust", label: "Security, quality and blockchain", labelKey: "learn.pathGroup.trust" },
  { value: "systems", label: "Computers, networks and electronics", labelKey: "learn.pathGroup.systems" },
  { value: "lead", label: "Projects, products and analysis", labelKey: "learn.pathGroup.lead" },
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
  "computer-fundamentals": "systems",
  networking: "systems",
  electronics: "systems",
  "project-management": "lead",
  "product-management": "lead",
  "business-analysis": "lead",
};

/** Paths without a group (the foundations, or a track added later) stay visible under "All paths". */
export function inGroup(trackId: string, group: PathGroup) {
  return group === "all" || GROUP_OF[trackId] === group;
}

/** Tracks that have a hands-on simulator on the Live Labs page. */
export const TRACK_LAB: Record<string, { lab: "agent" | "chain" | "plan" | "priority" | "git" | "subnet" | "circuit" | "cpu"; label: string; labelKey: MessageKey }> = {
  "ai-agent-dev": { lab: "agent", label: "Step through an agent run", labelKey: "learn.trackLab.agent" },
  blockchain: { lab: "chain", label: "Break and repair a blockchain", labelKey: "learn.trackLab.chain" },
  "project-management": { lab: "plan", label: "Move the finish date of a project", labelKey: "learn.trackLab.plan" },
  "product-management": { lab: "priority", label: "Choose what to build next", labelKey: "learn.trackLab.priority" },
  fundamentals: { lab: "git", label: "Practise Git with a commit graph", labelKey: "learn.trackLab.git" },
  networking: { lab: "subnet", label: "Split a network into subnets", labelKey: "learn.trackLab.subnet" },
  electronics: { lab: "circuit", label: "Light an LED without burning it", labelKey: "learn.trackLab.circuit" },
  "computer-fundamentals": { lab: "cpu", label: "Step through a tiny CPU", labelKey: "learn.trackLab.cpu" },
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

export const COMPETENCY: Record<Competency, { label: string; labelKey: MessageKey; dot: string; chip: string; ring: string; meaning: string; meaningKey: MessageKey }> = {
  NOT_STARTED: {
    label: "Not started",
    labelKey: "learn.competency.notStarted",
    meaningKey: "learn.competency.notStartedMeaning",
    dot: "bg-border",
    chip: "bg-surface-2 text-muted",
    ring: "border-border",
    meaning: "No lessons or challenges completed yet.",
  },
  LEARNING: {
    label: "Learning",
    labelKey: "learn.competency.learning",
    meaningKey: "learn.competency.learningMeaning",
    dot: "bg-info",
    chip: "bg-info-soft text-info",
    ring: "border-info/50",
    meaning: "You have started the lessons.",
  },
  PRACTICING: {
    label: "Practicing",
    labelKey: "learn.competency.practicing",
    meaningKey: "learn.competency.practicingMeaning",
    dot: "bg-cyan",
    chip: "bg-cyan/15 text-cyan",
    ring: "border-cyan/50",
    meaning: "Lessons passed and you are solving its challenges.",
  },
  DEVELOPING: {
    label: "Developing",
    labelKey: "learn.competency.developing",
    meaningKey: "learn.competency.developingMeaning",
    dot: "bg-warning",
    chip: "bg-warning-soft text-warning",
    ring: "border-warning/50",
    meaning: "Most assessments passed; a few gaps remain.",
  },
  COMPETENT: {
    label: "Competent",
    labelKey: "learn.competency.competent",
    meaningKey: "learn.competency.competentMeaning",
    dot: "bg-success",
    chip: "bg-success-soft text-success",
    ring: "border-success/60",
    meaning: "Quizzes and challenges passed - demonstrated, not just read.",
  },
  ADVANCED: {
    label: "Advanced",
    labelKey: "learn.competency.advanced",
    meaningKey: "learn.competency.advancedMeaning",
    dot: "bg-accent",
    chip: "bg-accent-soft text-accent-strong",
    ring: "border-accent/70",
    meaning: "Everything solved with strong scores, including the hard challenges.",
  },
};

export function CompetencyChip({ value, className }: { value: Competency; className?: string }) {
  const t = useT();
  const c = COMPETENCY[value];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold", c.chip, className)}>
      <span className={cn("size-1.5 rounded-full", c.dot)} aria-hidden />
      {t(c.labelKey)}
    </span>
  );
}

/** Honest content coverage line for a track. */
export function coverageText(t: Pick<TrackSummary, "modulesWithContent" | "moduleCount">) {
  return tr("learn.coverageText", { written: t.modulesWithContent, total: t.moduleCount });
}

export const EXPERIENCE_LABEL = {
  NONE: "Complete beginner",
  BEGINNER: "Beginner",
  SOME: "Some experience",
  PROFESSIONAL: "Professional",
} as const;

/** Translation keys for EXPERIENCE_LABEL: `t(EXPERIENCE_LABEL_KEY[level])`. */
export const EXPERIENCE_LABEL_KEY: Record<keyof typeof EXPERIENCE_LABEL, MessageKey> = {
  NONE: "learn.experience.none",
  BEGINNER: "learn.experience.beginner",
  SOME: "learn.experience.some",
  PROFESSIONAL: "learn.experience.professional",
};

const LEVEL_KEY: Record<string, MessageKey> = {
  beginner: "learn.level.beginner",
  intermediate: "learn.level.intermediate",
  advanced: "learn.level.advanced",
  easy: "learn.level.easy",
  medium: "learn.level.medium",
  hard: "learn.level.hard",
};

/** Lesson difficulty / project level in the learner's language; unknown values are shown as they are. */
export function levelLabel(level: string) {
  const key = LEVEL_KEY[level];
  return key ? tr(key) : level;
}
