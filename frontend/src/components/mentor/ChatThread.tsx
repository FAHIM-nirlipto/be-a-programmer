import { forwardRef, useEffect, useId, useRef, type KeyboardEvent } from "react";
import { AlertTriangle, Bot, Cpu, SendHorizontal, Sparkles, UserRound } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { ListenButton } from "@/components/reader/ListenButton";
import { MicButton } from "@/components/reader/MicButton";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import type { MentorStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { ThreadMessage } from "./useMentorChat";

/** Always-visible, honest label of who is answering: the offline rule-based mentor or a real AI model. */
export function ProviderBadge({ status, loading, className }: { status?: MentorStatus; loading?: boolean; className?: string }) {
  const t = useT();
  if (loading || !status) {
    return (
      <Badge className={className} tone="neutral">
        <Cpu /> {t("grow.chat.checking")}
      </Badge>
    );
  }
  return status.aiAvailable ? (
    <Badge className={className} tone="accent" title={t("grow.chat.aiTitle")}>
      <Sparkles /> {status.activeLabel}
    </Badge>
  ) : (
    <Badge className={className} tone="info" title={t("grow.chat.offlineTitle")}>
      <Cpu /> {status.activeLabel || t("grow.chat.ruleBased")}
    </Badge>
  );
}

export function NoticeBanner({ notice }: { notice: string }) {
  return (
    <div role="status" className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft px-3 py-2 text-[13px] text-warning">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{notice}</span>
    </div>
  );
}

/** Renders the conversation; assistant replies go through the safe Markdown renderer. */
export function ChatThread({ messages, pending, className }: { messages: ThreadMessage[]; pending: boolean; className?: string }) {
  const t = useT();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: "end", behavior: "smooth" });
  }, [messages.length, pending]);
  return (
    <div className={cn("space-y-4", className)} aria-live="polite" aria-busy={pending}>
      {messages.map((m) =>
        m.role === "user" ? (
          <div key={m.key} className="flex justify-end gap-2">
            <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-3.5 py-2 text-[14px] text-accent-fg">
              {m.content}
            </div>
            <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-muted" aria-hidden>
              <UserRound className="size-4" />
            </span>
          </div>
        ) : (
          <div key={m.key} className="flex gap-2">
            <span
              className={cn(
                "mt-1 grid size-7 shrink-0 place-items-center rounded-full text-white",
                m.failed ? "bg-danger" : "bg-gradient-brand",
              )}
              aria-hidden
            >
              <Bot className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div
                data-read
                data-message={m.key}
                className={cn(
                  "min-w-0 rounded-2xl rounded-tl-md border px-3.5 py-2.5 text-[14px]",
                  m.failed ? "border-danger/30 bg-danger-soft" : "border-border bg-surface",
                )}
              >
                <Markdown className="text-[14px] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{m.content}</Markdown>
              </div>
              <div className="mt-1 flex items-center gap-1 px-1">
                {!m.failed && (
                  <ListenButton
                    compact
                    source={`chat:${m.key}`}
                    title={t("nav.mentor")}
                    elements={() => Array.from(document.querySelectorAll<HTMLElement>(`[data-message="${m.key}"]`)).slice(-1)}
                  />
                )}
                {m.provider && <p className="text-[11px] text-muted">{t("grow.chat.answeredBy", { provider: m.provider === "rule-based" ? t("grow.chat.ruleBased") : m.provider })}</p>}
              </div>
            </div>
          </div>
        ),
      )}
      {pending && (
        <div className="flex items-center gap-2 text-sm text-muted" role="status">
          <span className="grid size-7 place-items-center rounded-full bg-gradient-brand text-white" aria-hidden>
            <Bot className="size-4" />
          </span>
          <span className="inline-flex gap-1" aria-label={t("grow.chat.thinkingLabel")}>
            <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.2s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.1s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted" />
          </span>
          {t("grow.chat.thinking")}
        </div>
      )}
      <div ref={end} />
    </div>
  );
}

/** Enter sends, Shift+Enter inserts a new line. */
export const Composer = forwardRef<
  HTMLTextAreaElement,
  { value: string; onChange: (v: string) => void; onSend: () => void; pending: boolean; placeholder?: string }
>(({ value, onChange, onSend, pending, placeholder }, ref) => {
  const t = useT();
  const id = useId();
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onSend();
    }
  };
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      <label htmlFor={id} className="sr-only">
        {t("grow.chat.messageLabel")}
      </label>
      <textarea
        id={id}
        ref={ref}
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        maxLength={8000}
        placeholder={placeholder ?? t("grow.chat.placeholder")}
        className="max-h-40 min-h-12 flex-1 resize-y rounded-xl border border-border bg-surface px-3 py-2 text-[14px] leading-relaxed placeholder:text-muted focus-visible:outline-2 focus-visible:outline-ring"
      />
      <MicButton value={value} onChange={onChange} maxLength={8000} />
      <Button type="submit" variant="accent" size="icon" loading={pending} disabled={!value.trim()} aria-label={t("grow.chat.send")}>
        {!pending && <SendHorizontal />}
      </Button>
    </form>
  );
});
Composer.displayName = "Composer";
