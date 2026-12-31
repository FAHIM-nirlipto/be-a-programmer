import {
  Blocks,
  Bug,
  Code2,
  Database,
  Eye,
  ListOrdered,
  ListChecks,
  PencilRuler,
  Puzzle,
  Search,
  Siren,
  type LucideIcon,
} from "lucide-react";
import type { ChallengeType, Difficulty } from "@/lib/types";
import type { MessageKey } from "@/lib/i18n";

export interface TypeMeta {
  /** English label - prefer `labelKey` with `t()` so the text follows the UI language. */
  label: string;
  labelKey: MessageKey;
  icon: LucideIcon;
  /** One sentence telling the learner what this kind of challenge asks of them (English; `explainKey` for `t()`). */
  explain: string;
  explainKey: MessageKey;
  runnable: boolean;
}

export const CHALLENGE_TYPES: Record<ChallengeType, TypeMeta> = {
  "write-code": { labelKey: "practice.type.writeCode.label", explainKey: "practice.type.writeCode.explain", label: "Write code", icon: Code2, runnable: true, explain: "Write a program from scratch that passes the tests." },
  "find-bug": { labelKey: "practice.type.findBug.label", explainKey: "practice.type.findBug.explain", label: "Find the bug", icon: Bug, runnable: true, explain: "The code almost works - find the mistake and fix it." },
  "complete-code": { labelKey: "practice.type.completeCode.label", explainKey: "practice.type.completeCode.explain", label: "Complete the code", icon: Puzzle, runnable: true, explain: "Fill in the missing parts of a working skeleton." },
  refactor: { labelKey: "practice.type.refactor.label", explainKey: "practice.type.refactor.explain", label: "Refactor", icon: PencilRuler, runnable: true, explain: "Make working code cleaner without changing what it does." },
  "build-feature": { labelKey: "practice.type.buildFeature.label", explainKey: "practice.type.buildFeature.explain", label: "Build a feature", icon: Blocks, runnable: true, explain: "Add a realistic feature to a small existing program." },
  "debugging-mission": { labelKey: "practice.type.debuggingMission.label", explainKey: "practice.type.debuggingMission.explain", label: "Debugging mission", icon: Siren, runnable: true, explain: "Investigate a real crash like a professional: read, hypothesise, fix, explain." },
  sql: { labelKey: "practice.type.sql.label", explainKey: "practice.type.sql.explain", label: "SQL query", icon: Database, runnable: true, explain: "Write a query against a sample database that returns the right rows." },
  "predict-output": { labelKey: "practice.type.predictOutput.label", explainKey: "practice.type.predictOutput.explain", label: "Predict the output", icon: Eye, runnable: false, explain: "Read the code and type exactly what it prints - no running allowed." },
  "multiple-choice": { labelKey: "practice.type.multipleChoice.label", explainKey: "practice.type.multipleChoice.explain", label: "Multiple choice", icon: ListChecks, runnable: false, explain: "Pick the right answer to a concept question." },
  "code-reading": { labelKey: "practice.type.codeReading.label", explainKey: "practice.type.codeReading.explain", label: "Code reading", icon: Search, runnable: false, explain: "Trace unfamiliar code line by line and answer a question about it." },
  "arrange-steps": { labelKey: "practice.type.arrange.label", explainKey: "practice.type.arrange.explain", label: "Put in order", icon: ListOrdered, runnable: false, explain: "Put the steps into the order in which they really happen." },
};

export function typeMeta(type: ChallengeType): TypeMeta {
  return CHALLENGE_TYPES[type] ?? CHALLENGE_TYPES["write-code"];
}

export const DIFFICULTY_TONE: Record<Difficulty | "beginner" | "intermediate" | "advanced", "success" | "warning" | "danger"> = {
  easy: "success",
  medium: "warning",
  hard: "danger",
  beginner: "success",
  intermediate: "warning",
  advanced: "danger",
};

/** Translation key of a difficulty word ("easy" → "practice.difficulty.easy"); render with `t()`. */
export const DIFFICULTY_KEY: Record<Difficulty | "beginner" | "intermediate" | "advanced", MessageKey> = {
  easy: "practice.difficulty.easy",
  medium: "practice.difficulty.medium",
  hard: "practice.difficulty.hard",
  beginner: "practice.difficulty.beginner",
  intermediate: "practice.difficulty.intermediate",
  advanced: "practice.difficulty.advanced",
};

export const LANGUAGE_LABEL: Record<string, string> = {
  java: "Java",
  python: "Python",
  javascript: "JavaScript",
  sql: "SQL",
  c: "C",
  cpp: "C++",
  go: "Go",
  php: "PHP",
};

/** "fund-loops" → "Fund loops" - used when only an id is known (related lessons). */
export function humanizeId(id: string) {
  const s = id.replace(/[-_]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
