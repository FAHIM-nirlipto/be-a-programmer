import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { useT, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EMPTY_REPO, MISSIONS, run, writeFile, type Mission, type Repo } from "./git";

const COLOURS = ["var(--accent)", "var(--info)", "var(--success)", "var(--warning)"];
const ROW = 44;
const LANE = 22;

/** One command that moves each mission forward, for learners who do not know what to type yet. */
const EXAMPLES: Record<Mission, string[]> = {
  commit: ["git init", "echo \"My shop\" > README.md", "git add README.md", "git commit -m \"Add README\""],
  branch: ["git switch -c prices", "echo \"My shop: all prices\" > README.md", "git add .", "git commit -m \"Describe prices\""],
  merge: ["git switch main", "git merge prices"],
  conflict: ["git switch -c title", "echo \"Best shop\" > README.md", "git add .", "git commit -m \"New title\"", "git switch main", "echo \"Cheap shop\" > README.md", "git add .", "git commit -m \"Other title\"", "git merge title"],
  resolve: ["git status", "cat README.md", "echo \"Best and cheap shop\" > README.md", "git add README.md", "git commit -m \"Merge title\""],
};

function Graph({ repo }: { repo: Repo }) {
  const t = useT();
  const lanes = [...new Set(repo.commits.map((c) => c.branch))];
  const rows = [...repo.commits].reverse();
  if (!rows.length) return <p className="p-4 text-sm text-muted">{t("labs.git.noCommits")}</p>;
  const x = (branch: string) => 14 + lanes.indexOf(branch) * LANE;
  const y = (id: string) => rows.findIndex((c) => c.id === id) * ROW + ROW / 2;
  const width = lanes.length * LANE + 10;
  return (
    <div className="flex min-w-0 p-2" data-testid="git-graph">
      <svg width={width} height={rows.length * ROW} aria-hidden className="shrink-0">
        {rows.flatMap((c) =>
          c.parents.map((p) => {
            const parent = repo.commits.find((q) => q.id === p)!;
            const [x1, y1, x2, y2] = [x(c.branch), y(c.id), x(parent.branch), y(p)];
            return <path key={c.id + p} d={`M${x1} ${y1} C${x1} ${y1 + 26} ${x2} ${y2 - 26} ${x2} ${y2}`} fill="none" stroke="var(--border)" strokeWidth={2.5} />;
          }),
        )}
        {rows.map((c) => (
          <circle key={c.id} cx={x(c.branch)} cy={y(c.id)} r={6} fill={COLOURS[lanes.indexOf(c.branch) % COLOURS.length]} />
        ))}
      </svg>
      <ol className="min-w-0 flex-1">
        {rows.map((c) => (
          <li key={c.id} style={{ height: ROW }} className="flex min-w-0 items-center gap-2 text-sm">
            <code className="shrink-0 font-mono text-xs text-muted">{c.id}</code>
            {Object.keys(repo.branches)
              .filter((b) => repo.branches[b] === c.id)
              .map((b) => (
                <span key={b} className={cn("shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold", b === repo.head ? "bg-accent text-accent-fg" : "bg-surface-2")}>
                  {b === repo.head ? `HEAD → ${b}` : b}
                </span>
              ))}
            <span className="min-w-0 truncate">{c.message}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Type real Git commands and watch the commit graph grow. Nothing touches the learner's disk. */
export function GitLab() {
  const t = useT();
  const [repo, setRepo] = useState(EMPTY_REPO);
  const [lines, setLines] = useState<{ cmd: string; out: string; ok: boolean }[]>([]);
  const [input, setInput] = useState("");
  const [cursor, setCursor] = useState<number | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const current = MISSIONS.find((m) => !repo.done.includes(m));

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [lines]);

  const execute = () => {
    if (!input.trim()) return;
    const r = run(repo, input);
    setRepo(r.repo);
    setLines((l) => [...l, { cmd: input, out: r.output, ok: r.ok }].slice(-200));
    setInput("");
    setCursor(null);
  };
  const recall = (step: number) => {
    const at = Math.max(0, Math.min(lines.length, (cursor ?? lines.length) + step));
    setCursor(at);
    setInput(lines[at]?.cmd ?? "");
  };

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0 space-y-4">
        <div className="overflow-hidden rounded-xl bg-code-bg text-slate-100">
          <div ref={screen} tabIndex={0} role="log" aria-label={t("labs.git.terminal")} className="h-72 overflow-auto p-4 font-mono text-[13px] leading-6">
            <p className="text-slate-400">{t("labs.git.welcome")}</p>
            {lines.map((l, i) => (
              <div key={i}>
                <p>
                  <span className="text-lime-400">$</span> {l.cmd}
                </p>
                {l.out && <pre className={cn("whitespace-pre-wrap font-mono", l.ok ? "text-slate-300" : "text-amber-300")}>{l.out}</pre>}
              </div>
            ))}
          </div>
          <form
            className="flex items-center gap-2 border-t border-white/10 px-4 py-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              execute();
            }}
          >
            <span aria-hidden className="font-mono text-lime-400">$</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  recall(e.key === "ArrowUp" ? -1 : 1);
                }
              }}
              aria-label={t("labs.git.command")}
              placeholder="git init"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent font-mono text-[13px] outline-none placeholder:text-slate-500"
            />
            <Button type="submit" size="sm" variant="accent">
              {t("common.run")}
            </Button>
          </form>
        </div>
        <section className="min-w-0 rounded-xl border border-border bg-surface">
          <h3 className="border-b border-border px-4 py-2.5 text-sm font-semibold">{t("labs.git.graph")}</h3>
          <Graph repo={repo} />
        </section>
      </div>

      <div className="min-w-0 space-y-4">
        <section className="rounded-xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold">{t("labs.git.missions")}</h3>
          <ol className="mt-3 space-y-2 text-sm">
            {MISSIONS.map((m) => {
              const done = repo.done.includes(m);
              return (
                <li key={m} data-testid={`mission-${m}`} data-done={done} className={cn("flex gap-2", done && "text-muted")}>
                  {done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label={t("labs.git.done")} /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />}
                  {t(`labs.git.mission.${m}` as MessageKey)}
                </li>
              );
            })}
          </ol>
          {current ? (
            <>
              <Button size="sm" variant="link" className="mt-2 px-0" aria-expanded={showHelp} onClick={() => setShowHelp((s) => !s)}>
                {t(showHelp ? "labs.git.hideCommands" : "labs.git.showCommands")}
              </Button>
              {showHelp && (
                <ul className="mt-1 space-y-1">
                  {EXAMPLES[current].map((c) => (
                    <li key={c}>
                      <button type="button" onClick={() => setInput(c)} className="w-full cursor-pointer rounded-lg bg-surface-2 px-2.5 py-1.5 text-left font-mono text-xs break-all hover:bg-accent-soft">
                        {c}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p role="status" className="mt-3 text-sm font-medium text-success">{t("labs.git.allDone")}</p>
          )}
        </section>
        <section className="rounded-xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold">{t("labs.git.files")}</h3>
          {Object.keys(repo.work).length === 0 && <p className="mt-2 text-sm text-muted">{t("labs.git.noFiles")}</p>}
          {Object.entries(repo.work).map(([name, content]) => (
            <label key={name} className="mt-3 block text-sm">
              <span className="font-mono text-xs">{name}</span>
              <Textarea rows={Math.min(7, content.split("\n").length + 1)} value={content} onChange={(e) => setRepo((r) => writeFile(r, name, e.target.value))} className="mt-1 min-h-0 font-mono text-[13px]" />
            </label>
          ))}
          <NewFile onCreate={(name) => setRepo((r) => (name in r.work ? r : writeFile(r, name, "")))} />
        </section>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setRepo(EMPTY_REPO);
            setLines([]);
            setShowHelp(false);
          }}
        >
          <RotateCcw /> {t("practice.startAgain")}
        </Button>
      </div>
    </div>
  );
}

function NewFile({ onCreate }: { onCreate: (name: string) => void }) {
  const t = useT();
  const [name, setName] = useState("");
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const clean = name.trim().replace(/\s+/g, "-");
        if (clean) onCreate(clean);
        setName("");
      }}
    >
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="notes.txt" aria-label={t("labs.git.newFile")} className="h-9 min-w-0 flex-1 font-mono text-sm" />
      <Button type="submit" size="sm" variant="outline">
        {t("labs.git.create")}
      </Button>
    </form>
  );
}
