import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, Bug, Siren, Stethoscope } from "lucide-react";
import { errorMessage, http } from "@/lib/api";
import type { ChallengeSummary } from "@/lib/types";
import { useTracks } from "@/lib/queries";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { EmptyState, ErrorState, ProgressBar, Segmented, Skeleton } from "@/components/ui/misc";
import { ChallengeCard } from "@/components/challenge/ChallengeCard";
import { InvestigationMethod } from "@/components/debug/method";
import { useMentor } from "@/stores/mentor";
import { usePrefs } from "@/stores/prefs";

type Kind = "all" | "debugging-mission" | "find-bug";

function ErrorHelper() {
  const [text, setText] = useState("");
  const ask = useMentor((s) => s.ask);
  const patch = useMentor((s) => s.patchContext);
  const setMentorOpen = usePrefs((s) => s.setMentorOpen);
  const submit = () => {
    const err = text.trim();
    if (!err) return;
    patch({ error: err });
    ask(`Help me investigate this error:\n\n\`\`\`\n${err}\n\`\`\`\n\nWalk me through reading it, the likely hypotheses and what to inspect first.`);
    setMentorOpen(true);
  };
  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <Stethoscope className="size-5 text-accent" />
        <h2 className="font-semibold">Paste an error, investigate it with the mentor</h2>
      </div>
      <p className="text-sm text-muted">
        A stack trace, a compiler message or a failing test. The mentor coaches you through the method above instead of just handing you a fix.
      </p>
      <label htmlFor="paste-error" className="sr-only">
        Error message
      </label>
      <Textarea
        id="paste-error"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        placeholder={'Traceback (most recent call last):\n  File "main.py", line 4, in <module>\nIndexError: list index out of range'}
        className="font-mono text-[13px]"
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") submit();
        }}
      />
      <Button variant="accent" onClick={submit} disabled={!text.trim()}>
        <Bot /> Investigate with the mentor
      </Button>
    </Card>
  );
}

export default function DebugLabPage() {
  const tracks = useTracks();
  const [kind, setKind] = useState<Kind>("all");
  const list = useQuery({
    queryKey: ["challenges", "list", { type: "debugging" }],
    queryFn: () => http.get<ChallengeSummary[]>("/challenges", { type: "debugging" }),
  });

  const groups = useMemo(() => {
    const items = (list.data ?? []).filter((c) => kind === "all" || c.type === kind);
    const byTrack = new Map<string, ChallengeSummary[]>();
    for (const c of items) byTrack.set(c.trackId, [...(byTrack.get(c.trackId) ?? []), c]);
    // Missions first inside each track: they teach the method end to end.
    for (const arr of byTrack.values()) arr.sort((a, b) => (a.type === b.type ? 0 : a.type === "debugging-mission" ? -1 : 1));
    return Array.from(byTrack.entries());
  }, [list.data, kind]);

  const total = list.data?.length ?? 0;
  const solved = list.data?.filter((c) => c.solved).length ?? 0;
  const titleOf = (id: string) => tracks.data?.find((t) => t.id === id)?.title ?? id;
  const colorOf = (id: string) => tracks.data?.find((t) => t.id === id)?.color;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Practice"
        title="Debugging Lab"
        description="Professional developers spend much of their day finding out why code misbehaves. Here you practise the investigation method on real, runnable bugs."
      />

      <section aria-labelledby="method" className="space-y-3">
        <h2 id="method" className="font-display text-lg font-semibold">
          The investigation method
        </h2>
        <InvestigationMethod />
        <p className="text-sm text-muted">
          Debugging missions walk you through every step. "Find the bug" challenges let you practise steps 3 to 6 on your own.
        </p>
      </section>

      <ErrorHelper />

      <section aria-labelledby="cases" className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="cases" className="font-display text-lg font-semibold">
            Cases to investigate
          </h2>
          <Segmented<Kind>
            label="Kind"
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: "all", label: "All" },
              { value: "debugging-mission", label: "Missions" },
              { value: "find-bug", label: "Find the bug" },
            ]}
          />
          {total > 0 && (
            <div className="ml-auto flex min-w-40 items-center gap-2 text-sm text-muted">
              <ProgressBar value={(solved / total) * 100} className="w-24" label="Cases solved" />
              {solved}/{total} solved
            </div>
          )}
        </div>
        {list.isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        ) : list.isError ? (
          <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
        ) : groups.length === 0 ? (
          <Card>
            <EmptyState icon={<Bug />} title="No debugging cases yet" description="New cases are added with the curriculum." />
          </Card>
        ) : (
          groups.map(([trackId, items]) => (
            <div key={trackId} className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
                <span className="size-2.5 rounded-full" style={{ background: colorOf(trackId) ?? "var(--accent)" }} />
                {titleOf(trackId)}
                <span className="font-normal normal-case tracking-normal">
                  · <Siren className="inline size-3.5" /> {items.filter((c) => c.type === "debugging-mission").length} missions ·{" "}
                  <Bug className="inline size-3.5" /> {items.filter((c) => c.type === "find-bug").length} bugs
                </span>
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((c) => (
                  <li key={c.id} className="min-w-0">
                    <ChallengeCard c={c} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
