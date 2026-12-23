import { useCallback, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorMessage, http } from "@/lib/api";
import { tr } from "@/lib/i18n";
import type { ChatMessage, ChatResponse, Conversation, MentorContext, MentorMode, MentorStatus } from "@/lib/types";

export interface ThreadMessage {
  key: string;
  role: "user" | "assistant";
  content: string;
  provider?: string | null;
  notice?: string | null;
  failed?: boolean;
}

export function useMentorStatus() {
  return useQuery({ queryKey: ["mentor", "status"], queryFn: () => http.get<MentorStatus>("/mentor/status"), staleTime: 60_000 });
}

export function useConversations(enabled = true) {
  return useQuery({
    queryKey: ["mentor", "conversations"],
    queryFn: () => http.get<Conversation[]>("/mentor/conversations"),
    enabled,
  });
}

let seq = 0;
const nextKey = () => `m${++seq}`;

/** Chat state for one mentor thread. The reply always comes from the backend - nothing is generated client-side. */
export function useMentorChat() {
  const qc = useQueryClient();
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const mutation = useMutation({
    meta: { silent: true },
    mutationFn: (vars: { message: string; mode?: MentorMode | null; context?: MentorContext; conversationId: number | null }) =>
      http.post<ChatResponse>("/mentor/chat", {
        conversationId: vars.conversationId ?? undefined,
        mode: vars.mode ?? undefined,
        message: vars.message,
        context: vars.context,
      }),
  });

  const send = useCallback(
    (message: string, opts: { mode?: MentorMode | null; context?: MentorContext } = {}) => {
      const text = message.trim();
      if (!text || mutation.isPending) return;
      setMessages((m) => [...m, { key: nextKey(), role: "user", content: text }]);
      mutation.mutate(
        { message: text, mode: opts.mode, context: opts.context, conversationId },
        {
          onSuccess: (res) => {
            setConversationId(res.conversationId);
            setNotice(res.notice ?? null);
            setMessages((m) => [
              ...m,
              { key: nextKey(), role: "assistant", content: res.reply, provider: res.provider, notice: res.notice },
            ]);
            void qc.invalidateQueries({ queryKey: ["mentor", "conversations"] });
          },
          onError: (err) => {
            setMessages((m) => [
              ...m,
              {
                key: nextKey(),
                role: "assistant",
                content: tr("grow.chat.couldNotAnswer", { error: errorMessage(err) }),
                failed: true,
              },
            ]);
          },
        },
      );
    },
    [conversationId, mutation, qc],
  );

  const reset = useCallback(() => {
    setMessages([]);
    setConversationId(null);
    setNotice(null);
    mutation.reset();
  }, [mutation]);

  const load = useCallback((id: number, history: ChatMessage[]) => {
    setConversationId(id);
    setNotice(null);
    setMessages(history.map((h) => ({ key: `h${h.id}`, role: h.role, content: h.content, provider: h.provider })));
  }, []);

  return { messages, conversationId, notice, pending: mutation.isPending, send, reset, load };
}
