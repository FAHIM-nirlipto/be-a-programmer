import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Clock,
  GraduationCap,
  Lightbulb,
  MessageSquarePlus,
  MessagesSquare,
  ShieldCheck,
  Target,
  Trash2,
} from "lucide-react";
import { ChatThread, Composer, NoticeBanner, ProviderBadge } from "@/components/mentor/ChatThread";
import { MODES, TEACHING_RULE_KEYS, prettyId, suggestedPrompts } from "@/components/mentor/modes";
import { usePrefs } from "@/stores/prefs";
import { useConversations, useMentorChat, useMentorStatus } from "@/components/mentor/useMentorChat";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardTitle, PageHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { tr, useT } from "@/lib/i18n";
import { useMe } from "@/lib/queries";
import type { ChatMessage, Conversation, MentorMode, MentorStatus, Plan } from "@/lib/types";
import { cn } from "@/lib/utils";

function relTime(iso: string) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return tr("grow.mentor.justNow");
  if (diff < 3600) return tr("grow.mentor.minAgo", { n: Math.floor(diff / 60) });
  if (diff < 86400) return tr("grow.mentor.hAgo", { n: Math.floor(diff / 3600) });
  return d.toLocaleDateString();
}

/** Renders the `code` parts of a translated text as <code>. */
function withCode(text: string) {
  return text.split("`").map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part));
}

function ConversationList({
  activeId,
  onOpen,
  onNew,
}: {
  activeId: number | null;
  onOpen: (c: Conversation) => void;
  onNew: () => void;
}) {
  const t = useT();
  const qc = useQueryClient();
  const list = useConversations();
  const del = useMutation({
    mutationFn: (id: number) => http.del<void>(`/mentor/conversations/${id}`),
    onSuccess: (_d, id) => {
      void qc.invalidateQueries({ queryKey: ["mentor", "conversations"] });
      if (id === activeId) onNew();
      toast.success(t("grow.mentor.deleted"));
    },
  });
  return (
    <Card className="flex min-w-0 flex-col p-0">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <CardTitle className="text-sm">{t("grow.mentor.history")}</CardTitle>
        <Button size="sm" variant="outline" onClick={onNew}>
          <MessageSquarePlus /> {t("grow.drawer.newChat")}
        </Button>
      </div>
      <div className="max-h-72 overflow-y-auto p-2 lg:max-h-[calc(100dvh-16rem)]">
        {list.isLoading && (
          <div className="space-y-2 p-2">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        )}
        {list.isError && <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />}
        {list.data?.length === 0 && <p className="p-3 text-sm text-muted">{t("grow.mentor.noConversations")}</p>}
        <ul className="space-y-0.5">
          {list.data?.map((c) => (
            <li key={c.id} className="group flex items-center gap-1">
              <button
                type="button"
                onClick={() => onOpen(c)}
                aria-current={c.id === activeId ? "true" : undefined}
                className={cn(
                  "min-w-0 flex-1 cursor-pointer rounded-lg px-3 py-2 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring",
                  c.id === activeId && "bg-accent-soft text-accent-strong",
                )}
              >
                <span className="block truncate text-[13px] font-medium">{c.title}</span>
                <span className="block truncate text-[11px] text-muted">
                  {MODES.includes(c.mode) ? t(`grow.mode.${c.mode}.label`) : c.mode} · {relTime(c.updatedAt)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => del.mutate(c.id)}
                disabled={del.isPending}
                className="cursor-pointer rounded-md p-1.5 text-muted opacity-70 hover:bg-danger-soft hover:text-danger group-hover:opacity-100"
                aria-label={t("grow.mentor.deleteLabel", { title: c.title })}
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function ProviderCard({ status, loading }: { status?: MentorStatus; loading: boolean }) {
  const t = useT();
  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <CardTitle>{t("grow.mentor.whoAnswers")}</CardTitle>
        <ProviderBadge status={status} loading={loading} />
      </div>
      <p className="mt-2 text-sm text-muted">{status?.aiAvailable ? t("grow.mentor.aiAnswers") : t("grow.mentor.offlineAnswers")}</p>
      <ul className="mt-4 space-y-3">
        {status?.providers.map((p) => (
          <li key={p.id} className="rounded-xl border border-border p-3">
            <div className="flex flex-wrap items-center gap-2">
              {p.reachable ? (
                <CheckCircle2 className="size-4 text-success" aria-hidden />
              ) : (
                <CircleDashed className="size-4 text-muted" aria-hidden />
              )}
              <span className="text-sm font-semibold">{p.label}</span>
              <Badge tone={p.reachable ? "success" : p.configured ? "warning" : "neutral"}>
                {p.reachable ? t("grow.mentor.statusReady") : p.configured ? t("grow.mentor.statusUnreachable") : t("grow.mentor.statusNotConfigured")}
              </Badge>
            </div>
            {p.id !== "rule-based" && !p.reachable && (
              <p className="mt-2 text-[13px] text-muted">
                {p.help.split("`").map((part, i) =>
                  i % 2 === 1 ? (
                    <code key={i} className="rounded bg-surface-2 px-1 font-mono text-[12px] text-fg">
                      {part}
                    </code>
                  ) : (
                    part
                  ),
                )}
              </p>
            )}
          </li>
        ))}
      </ul>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold">{t("grow.mentor.enableTitle")}</summary>
        <div className="mt-2 space-y-2 text-[13px] text-muted">
          <p>
            <b className="text-fg">{t("grow.mentor.ollamaTitle")}</b> {withCode(t("grow.mentor.ollamaBody"))}
          </p>
          <p>
            <b className="text-fg">{t("grow.mentor.openaiTitle")}</b> {withCode(t("grow.mentor.openaiBody"))}
          </p>
          <p>{t("grow.mentor.restart")}</p>
        </div>
      </details>
    </Card>
  );
}

const VERDICT_TONE = { REALISTIC: "success", TIGHT: "warning", UNREALISTIC: "danger" } as const;

function PlanPanel() {
  const t = useT();
  const plan = useQuery({ queryKey: ["planner", "plan"], queryFn: () => http.get<Plan>("/mentor/plan") });
  return (
    <Card>
      <div className="flex items-center gap-2">
        <Target className="size-5 text-accent" aria-hidden />
        <CardTitle>{t("grow.mentor.planTitle")}</CardTitle>
      </div>
      {plan.isLoading && (
        <div className="mt-4 space-y-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-24" />
        </div>
      )}
      {plan.isError && <ErrorState message={errorMessage(plan.error)} onRetry={() => void plan.refetch()} />}
      {plan.data && (
        <div className="mt-3 space-y-4 text-sm">
          <div className="rounded-xl bg-surface-2 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{plan.data.estimate.trackTitle}</span>
              <Badge tone={VERDICT_TONE[plan.data.estimate.verdict]}>{t(`grow.mentor.verdict.${plan.data.estimate.verdict}`)}</Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-muted">
              <Clock className="size-3.5" aria-hidden />{" "}
              {t("grow.mentor.planEstimate", {
                months: plan.data.estimate.estimatedMonths,
                hours: plan.data.estimate.totalHoursNeeded,
                minutes: plan.data.estimate.weeklyMinutes,
                target: plan.data.estimate.targetMonths,
              })}
            </p>
            <p className="mt-1 text-muted">{plan.data.estimate.note}</p>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{t("grow.mentor.weakTopics")}</p>
            {plan.data.weakTopics.length === 0 ? (
              <p className="text-muted">{t("grow.mentor.noWeakTopics")}</p>
            ) : (
              <ul className="space-y-1">
                {plan.data.weakTopics.map((w) => (
                  <li key={w.lessonId} className="flex items-center justify-between gap-2">
                    <Link to={`/learn/${w.lessonId}`} className="truncate text-accent-strong hover:underline">
                      {w.title}
                    </Link>
                    <Badge tone="warning">{w.quizScore}%</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {plan.data.nextLessons.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{t("grow.mentor.nextLessons")}</p>
              <ol className="list-decimal space-y-0.5 pl-5">
                {plan.data.nextLessons.slice(0, 5).map((id) => (
                  <li key={id}>
                    <Link to={`/learn/${id}`} className="text-accent-strong hover:underline">
                      {prettyId(id.replace(/^[a-z]+-/, ""))}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {plan.data.advice.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{t("grow.mentor.advice")}</p>
              <ul className="space-y-1.5">
                {plan.data.advice.map((a) => (
                  <li key={a} className="flex gap-2">
                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Button asChild variant="outline" size="sm">
            <Link to="/planner">{t("grow.mentor.openPlanner")}</Link>
          </Button>
        </div>
      )}
    </Card>
  );
}

export default function MentorPage() {
  const lang = usePrefs((s) => s.lang);
  const t = useT();
  const me = useMe();
  const status = useMentorStatus();
  const chat = useMentorChat();
  const [mode, setMode] = useState<MentorMode | null>(null);
  const [draft, setDraft] = useState("");
  const [loadingConv, setLoadingConv] = useState(false);
  const activeMode: MentorMode = mode ?? me.data?.profile.mentorMode ?? "BEGINNER_TEACHER";

  const openConversation = async (c: Conversation) => {
    setLoadingConv(true);
    try {
      const res = await http.get<{ conversation: Conversation; messages: ChatMessage[] }>(`/mentor/conversations/${c.id}`);
      chat.load(c.id, res.messages);
      setMode(res.conversation.mode);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoadingConv(false);
    }
  };

  const send = (text: string) => chat.send(text, { mode: activeMode });
  const submit = () => {
    if (!draft.trim() || chat.pending) return;
    send(draft);
    setDraft("");
  };

  return (
    <div>
      <PageHeader
        eyebrow={t("nav.groupLearn")}
        title={t("nav.mentor")}
        description={t("grow.mentor.description")}
        actions={<ProviderBadge status={status.data} loading={status.isLoading} />}
      />

      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <ConversationList activeId={chat.conversationId} onOpen={(c) => void openConversation(c)} onNew={chat.reset} />
        </div>

        <Card className="flex min-h-[520px] min-w-0 flex-col p-0">
          <div className="border-b border-border px-4 py-3">
            <p id="mode-label" className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              {t("grow.mentor.teachingMode")}
            </p>
            <div role="radiogroup" aria-labelledby="mode-label" className="flex flex-wrap gap-1.5">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={activeMode === m}
                  onClick={() => setMode(m)}
                  title={t(`grow.mode.${m}.description`)}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    activeMode === m ? "border-accent bg-accent-soft text-accent-strong" : "border-border text-muted hover:text-fg",
                  )}
                >
                  {t(`grow.mode.${m}.label`)}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-muted">{t(`grow.mode.${activeMode}.description`)}</p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {chat.notice && <NoticeBanner notice={chat.notice} />}
            {loadingConv ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-2/3" />
                <Skeleton className="ml-auto h-10 w-1/2" />
              </div>
            ) : chat.messages.length === 0 && !chat.pending ? (
              <EmptyState
                icon={<MessagesSquare />}
                title={t("grow.mentor.emptyTitle")}
                description={t("grow.mentor.emptyDescription")}
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    {suggestedPrompts({}, lang).map((p) => (
                      <Button key={p} size="sm" variant="secondary" onClick={() => send(p)}>
                        {p}
                      </Button>
                    ))}
                  </div>
                }
              />
            ) : (
              <ChatThread messages={chat.messages} pending={chat.pending} className={chat.notice ? "mt-3" : undefined} />
            )}
          </div>
          <div className="border-t border-border px-4 py-3">
            <Composer value={draft} onChange={setDraft} onSend={submit} pending={chat.pending} />
          </div>
        </Card>

        <div className="min-w-0 space-y-5 lg:col-span-2 xl:col-span-1">
          <ProviderCard status={status.data} loading={status.isLoading} />
          <PlanPanel />
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-success" aria-hidden />
            <CardTitle>{t("grow.mentor.howTeaches")}</CardTitle>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {TEACHING_RULE_KEYS.map((r) => (
              <li key={r} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                <span>{t(r)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex gap-2 rounded-xl bg-warning-soft p-3 text-[13px] text-warning">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("grow.mentor.aiWrong")}
          </p>
        </Card>
        <Card>
          <div className="flex items-center gap-2">
            <GraduationCap className="size-5 text-accent" aria-hidden />
            <CardTitle>{t("grow.mentor.eightModes")}</CardTitle>
          </div>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {MODES.map((m) => (
              <div key={m} className="min-w-0">
                <dt className="text-sm font-semibold">{t(`grow.mode.${m}.label`)}</dt>
                <dd className="text-[13px] text-muted">{t(`grow.mode.${m}.description`)}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </div>
  );
}
