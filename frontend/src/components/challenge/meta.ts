import {
  Blocks,
  Bug,
  Code2,
  Database,
  Eye,
  ListChecks,
  PencilRuler,
  Puzzle,
  Search,
  Siren,
  type LucideIcon,
} from "lucide-react";
import type { ChallengeType, Difficulty } from "@/lib/types";

export interface TypeMeta {
  label: string;
  icon: LucideIcon;
  /** One sentence telling the learner what this kind of challenge asks of them. */
  explain: string;
  runnable: boolean;
}

export const CHALLENGE_TYPES: Record<ChallengeType, TypeMeta> = {
  "write-code": { label: "Write code", icon: Code2, runnable: true, explain: "Write a program from scratch that passes the tests." },
  "find-bug": { label: "Find the bug", icon: Bug, runnable: true, explain: "The code almost works - find the mistake and fix it." },
  "complete-code": { label: "Complete the code", icon: Puzzle, runnable: true, explain: "Fill in the missing parts of a working skeleton." },
  refactor: { label: "Refactor", icon: PencilRuler, runnable: true, explain: "Make working code cleaner without changing what it does." },
  "build-feature": { label: "Build a feature", icon: Blocks, runnable: true, explain: "Add a realistic feature to a small existing program." },
  "debugging-mission": { label: "Debugging mission", icon: Siren, runnable: true, explain: "Investigate a real crash like a professional: read, hypothesise, fix, explain." },
  sql: { label: "SQL query", icon: Database, runnable: true, explain: "Write a query against a sample database that returns the right rows." },
  "predict-output": { label: "Predict the output", icon: Eye, runnable: false, explain: "Read the code and type exactly what it prints - no running allowed." },
  "multiple-choice": { label: "Multiple choice", icon: ListChecks, runnable: false, explain: "Pick the right answer to a concept question." },
  "code-reading": { label: "Code reading", icon: Search, runnable: false, explain: "Trace unfamiliar code line by line and answer a question about it." },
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
