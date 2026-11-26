import { create } from "zustand";
import type { MentorContext } from "@/lib/types";

/**
 * Pages publish what the learner is looking at (lesson, challenge, current code, last VERIFIED run output) so the
 * mentor drawer can send it as context. Nothing here is ever sent unless the learner asks the mentor something.
 */
interface MentorState {
  context: MentorContext;
  /** A question to pre-fill and send when the drawer opens (e.g. "Help me understand this error"). */
  pendingQuestion: string | null;
  setContext: (ctx: MentorContext) => void;
  patchContext: (ctx: Partial<MentorContext>) => void;
  ask: (question: string) => void;
  consumeQuestion: () => string | null;
}

export const useMentor = create<MentorState>((set, get) => ({
  context: {},
  pendingQuestion: null,
  setContext: (context) => set({ context }),
  patchContext: (ctx) => set({ context: { ...get().context, ...ctx } }),
  ask: (question) => set({ pendingQuestion: question }),
  consumeQuestion: () => {
    const q = get().pendingQuestion;
    set({ pendingQuestion: null });
    return q;
  },
}));
