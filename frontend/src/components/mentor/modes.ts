import { create } from "zustand";
import type { MessageKey } from "@/lib/i18n";
import type { MentorContext, MentorMode } from "@/lib/types";
import { useMentor } from "@/stores/mentor";
import { usePrefs } from "@/stores/prefs";

export interface ModeInfo {
  label: string;
  short: string;
  description: string;
}

/**
 * The eight teaching modes (mirrors MentorService.MODES on the backend). These are the English texts; on screen
 * use the i18n keys `grow.mode.<MODE>.label|short|description`.
 */
export const MODE_INFO: Record<MentorMode, ModeInfo> = {
  BEGINNER_TEACHER: {
    label: "Beginner Teacher",
    short: "Patient, simple words",
    description: "Patient explanations with everyday analogies. No jargon without explaining it first.",
  },
  SENIOR_DEVELOPER: {
    label: "Senior Developer",
    short: "Pragmatic trade-offs",
    description: "Pragmatic advice about trade-offs, real-world practices and the conventions teams actually follow.",
  },
  DEBUGGING_MENTOR: {
    label: "Debugging Mentor",
    short: "Teaches the investigation",
    description: "Teaches you to investigate: read the error, form a hypothesis, test it, verify. It will not just hand you the fix.",
  },
  CODE_REVIEWER: {
    label: "Code Reviewer",
    short: "Honest code review",
    description: "Reviews correctness, readability, naming, error handling, security, performance, design and tests - with concrete examples.",
  },
  INTERVIEWER: {
    label: "Interviewer",
    short: "Mock interview",
    description: "Asks ONE interview question at a time, waits for your answer, evaluates it honestly (strengths, gaps, model answer) and moves on.",
  },
  PROJECT_SUPERVISOR: {
    label: "Project Supervisor",
    short: "Scope and milestones",
    description: "Helps you plan milestones, scope, priorities and acceptance criteria - and asks for evidence of progress.",
  },
  ARCHITECTURE_MENTOR: {
    label: "Architecture Mentor",
    short: "Layers and data flow",
    description: "Explains layers, boundaries, data flow and trade-offs with simple text diagrams.",
  },
  SOCRATIC_TUTOR: {
    label: "Socratic Tutor",
    short: "Guiding questions",
    description: "Answers mostly with guiding questions that lead you to the answer yourself.",
  },
};

export const MODES = Object.keys(MODE_INFO) as MentorMode[];

export const TEACHING_RULES = [
  "Hints before solutions: the mentor guides you step by step instead of dumping finished code.",
  "It never fabricates run results: only output from a real platform run is treated as verified; predictions are labelled as predictions.",
  "It never sees hidden tests or reference solutions, so it cannot leak them.",
  "AI is a mentor, not a replacement for thinking - try first, then ask.",
];

/** i18n keys of TEACHING_RULES, in the same order. */
export const TEACHING_RULE_KEYS: MessageKey[] = ["grow.mentor.rule1", "grow.mentor.rule2", "grow.mentor.rule3", "grow.mentor.rule4"];

/**
 * Mentor session state owned by the mentor feature (mode + "start a fresh conversation" requests). The shared
 * `useMentor` store keeps the page context and pending question.
 */
interface MentorSessionState {
  mode: MentorMode | null;
  /** Incremented when a caller wants the drawer to start a new conversation (e.g. a mock interview). */
  resetToken: number;
  setMode: (m: MentorMode) => void;
  requestReset: () => void;
}

export const useMentorSession = create<MentorSessionState>((set, get) => ({
  mode: null,
  resetToken: 0,
  setMode: (mode) => set({ mode }),
  requestReset: () => set({ resetToken: get().resetToken + 1 }),
}));

export function prettyId(id: string) {
  return id.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const PROMPTS = {
  en: {
    interview: ["Start the mock interview", "Ask me a harder question"],
    next: "What should I learn next?",
    hint: "Give me a hint",
    fails: "Why does this code fail?",
    explain: "Explain this concept simply",
    review: "Review my code",
    another: "Give me another exercise",
  },
  bn: {
    interview: ["মক ইন্টারভিউ শুরু করুন", "আরও কঠিন একটি প্রশ্ন করুন"],
    next: "এরপর কী শিখব?",
    hint: "আমাকে একটি হিন্ট দিন",
    fails: "এই কোড কাজ করছে না কেন?",
    explain: "এই ধারণাটি সহজ করে বুঝিয়ে দিন",
    review: "আমার কোড রিভিউ করুন",
    another: "আরেকটি এক্সারসাইজ দিন",
  },
};

/**
 * Suggested prompts that fit what the learner is looking at, in the interface language. The text is sent as the
 * learner's message, so it must contain a trigger word that the offline mentor knows (RuleBasedMentor on the backend).
 */
export function suggestedPrompts(ctx: MentorContext, lang: "en" | "bn" = "en"): string[] {
  const p = PROMPTS[lang];
  if (ctx.interviewBank) return [...p.interview, p.next];
  if (ctx.challengeId) return [p.hint, p.fails, p.explain, ...(ctx.code ? [p.review] : []), p.another];
  if (ctx.lessonId) return [...(ctx.error ? [p.fails] : []), p.explain, p.another, ...(ctx.code ? [p.review] : []), p.next];
  if (ctx.code) return [p.fails, p.review, p.explain, p.next];
  return [p.next, p.explain, p.another, p.hint];
}

/** Opens the floating mentor drawer, optionally in a given mode, with extra context and a question to send. */
export function openMentor(opts: { mode?: MentorMode; question?: string; context?: Partial<MentorContext>; fresh?: boolean } = {}) {
  const session = useMentorSession.getState();
  if (opts.mode) session.setMode(opts.mode);
  if (opts.fresh) session.requestReset();
  if (opts.context) useMentor.getState().patchContext(opts.context);
  if (opts.question) useMentor.getState().ask(opts.question);
  usePrefs.getState().setMentorOpen(true);
}
