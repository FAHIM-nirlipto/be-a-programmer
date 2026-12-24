import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Briefcase, Bot, Code2, Expand, MessageSquarePlus, Swords, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, Switch } from "@/components/ui/misc";
import { useT } from "@/lib/i18n";
import { useMe } from "@/lib/queries";
import type { MentorContext, MentorMode } from "@/lib/types";
import { useMentor } from "@/stores/mentor";
import { usePrefs } from "@/stores/prefs";
import { ChatThread, Composer, NoticeBanner, ProviderBadge } from "./ChatThread";
import { MODES, prettyId, suggestedPrompts, useMentorSession } from "./modes";
import { useMentorChat, useMentorStatus } from "./useMentorChat";

function ContextChip({ ctx, includeCode, setIncludeCode }: { ctx: MentorContext; includeCode: boolean; setIncludeCode: (v: boolean) => void }) {
  const t = useT();
  const item = ctx.challengeId
    ? { icon: <Swords className="size-3.5" />, label: t("grow.drawer.ctxChallenge", { name: prettyId(ctx.challengeId) }) }
    : ctx.lessonId
      ? { icon: <BookOpen className="size-3.5" />, label: t("grow.drawer.ctxLesson", { name: prettyId(ctx.lessonId) }) }
      : ctx.interviewBank
        ? { icon: <Briefcase className="size-3.5" />, label: t("grow.drawer.ctxInterview", { name: prettyId(ctx.interviewBank) }) }
        : ctx.code
          ? { icon: <Code2 className="size-3.5" />, label: t("grow.drawer.ctxCode", { language: ctx.language ?? "" }) }
          : null;
  if (!item) {
    return <p className="text-xs text-muted">{t("grow.drawer.noContext")}</p>;
  }
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span
        className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium"
        title={t("grow.drawer.ctxTitle")}
      >
        {item.icon}
        <span className="truncate">{item.label}</span>
      </span>
      {ctx.code && (
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted">
          <Switch checked={includeCode} onCheckedChange={setIncludeCode} aria-label={t("grow.drawer.includeCode")} />
          {t("grow.drawer.includeCode")}
        </label>
      )}
    </div>
  );
}

/** The floating mentor: a right-side drawer (full screen on phones) available on every signed-in page. */
export function MentorDrawer() {
  const t = useT();
  const open = usePrefs((s) => s.mentorOpen);
  const setOpen = usePrefs((s) => s.setMentorOpen);
  const context = useMentor((s) => s.context);
  const pendingQuestion = useMentor((s) => s.pendingQuestion);
  const sessionMode = useMentorSession((s) => s.mode);
  const setSessionMode = useMentorSession((s) => s.setMode);
  const resetToken = useMentorSession((s) => s.resetToken);
  const me = useMe();
  const status = useMentorStatus();
  const chat = useMentorChat();
  const [draft, setDraft] = useState("");
  const [includeCode, setIncludeCode] = useState(true);
  const lang = usePrefs((s) => s.lang);
  const input = useRef<HTMLTextAreaElement>(null);

  const mode: MentorMode = sessionMode ?? me.data?.profile.mentorMode ?? "BEGINNER_TEACHER";
  const prompts = useMemo(() => suggestedPrompts(context, lang), [context, lang]);

  const sendText = (text: string) => {
    const ctx: MentorContext = { ...context };
    if (!includeCode) delete ctx.code;
    chat.send(text, { mode, context: ctx });
  };

  // A new conversation was requested by another page (mock interview, project supervisor...).
  const seenReset = useRef(resetToken);
  useEffect(() => {
    if (resetToken !== seenReset.current) {
      seenReset.current = resetToken;
      chat.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetToken]);

  // A page asked a question ("Help me understand this error"): send it as soon as the drawer is open.
  useEffect(() => {
    if (!open || !pendingQuestion) return;
    const q = useMentor.getState().consumeQuestion();
    if (q) sendText(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingQuestion]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => input.current?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [open, setOpen]);

  const submit = () => {
    if (!draft.trim() || chat.pending) return;
    sendText(draft);
    setDraft("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="mentor-drawer"
          role="dialog"
          aria-label={t("grow.drawer.dialogLabel")}
          initial={{ x: "100%", opacity: 0.6 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0.6 }}
          transition={{ type: "spring", stiffness: 380, damping: 38 }}
          className="fixed inset-0 z-[60] flex flex-col border-l border-border bg-bg shadow-2xl sm:left-auto sm:w-[440px]"
        >
          <header className="flex items-center gap-2 border-b border-border bg-surface px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-brand text-white" aria-hidden>
              <Bot className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-semibold leading-tight">{t("nav.mentor")}</h2>
              <ProviderBadge status={status.data} loading={status.isLoading} className="mt-0.5 max-w-full truncate text-[11px]" />
            </div>
            <Button variant="ghost" size="icon-sm" onClick={chat.reset} aria-label={t("grow.drawer.newChat")} title={t("grow.drawer.newChat")}>
              <MessageSquarePlus />
            </Button>
            <Button variant="ghost" size="icon-sm" asChild>
              <Link to="/mentor" onClick={() => setOpen(false)} aria-label={t("grow.drawer.openFull")} title={t("grow.drawer.openFull")}>
                <Expand />
              </Link>
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label={t("grow.drawer.closeLabel")} title={t("grow.drawer.closeTitle")}>
              <X />
            </Button>
          </header>

          <div className="space-y-2.5 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <label htmlFor="mentor-mode" className="shrink-0 text-xs font-semibold text-muted">
                {t("grow.drawer.mode")}
              </label>
              <Select id="mentor-mode" value={mode} onChange={(e) => setSessionMode(e.target.value as MentorMode)} className="h-9 text-[13px]">
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {t(`grow.mode.${m}.label`)} - {t(`grow.mode.${m}.short`)}
                  </option>
                ))}
              </Select>
            </div>
            <ContextChip ctx={context} includeCode={includeCode} setIncludeCode={setIncludeCode} />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {chat.notice && <NoticeBanner notice={chat.notice} />}
            {chat.messages.length === 0 && !chat.pending ? (
              <div className="py-4">
                <p className="text-sm text-muted">
                  {t(`grow.mode.${mode}.description`)} {t("grow.drawer.hintsFirst")}
                </p>
                <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{t("grow.drawer.tryAsking")}</p>
                <div className="flex flex-wrap gap-2">
                  {prompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendText(p)}
                      className="cursor-pointer rounded-full border border-border bg-surface px-3 py-1.5 text-[13px] font-medium hover:border-accent hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <ChatThread messages={chat.messages} pending={chat.pending} className={chat.notice ? "mt-3" : undefined} />
            )}
          </div>

          <div className="border-t border-border bg-surface px-4 py-3">
            {chat.messages.length > 0 && (
              <div className="-mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1">
                {prompts.slice(0, 4).map((p) => (
                  <button
                    key={p}
                    type="button"
                    disabled={chat.pending}
                    onClick={() => sendText(p)}
                    className="shrink-0 cursor-pointer rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted hover:text-fg disabled:opacity-50"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
            <Composer ref={input} value={draft} onChange={setDraft} onSend={submit} pending={chat.pending} />
            <p className="mt-1.5 text-[11px] text-muted">{t("grow.drawer.footer")}</p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
