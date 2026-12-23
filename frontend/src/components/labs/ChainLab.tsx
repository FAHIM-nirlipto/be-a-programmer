import { useMemo, useState } from "react";
import { Check, Link2, Link2Off, Pickaxe, RotateCcw, Unlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT, type MessageKey } from "@/lib/i18n";
import { buildChain, GENESIS_PREV, hashBlock, inspect, mine, TARGET, type Block, type BlockState } from "./chain";

const ENTRIES = ["Rahim pays Karim 50", "Karim pays Sadia 20", "Sadia pays Rahim 5", "Rahim pays Nila 12"];

const STATE_TEXT: Record<BlockState, MessageKey> = {
  valid: "practice.chain.state.valid",
  "bad-work": "practice.chain.state.badWork",
  "bad-link": "practice.chain.state.badLink",
  "after-break": "practice.chain.state.afterBreak",
};

function Hash({ value, good }: { value: string; good: boolean }) {
  return (
    <span className="font-mono text-xs" title={value}>
      <span className={cn("font-bold", good ? "text-success" : "text-danger")}>{value.slice(0, TARGET.length)}</span>
      <span className="text-muted">{value.slice(TARGET.length, 12)}…</span>
    </span>
  );
}

/** Edit a block, watch the chain break, then see what repairing it costs. Every hash is computed in the page. */
export function ChainLab({ compact }: { compact?: boolean }) {
  const t = useT();
  const original = useMemo(() => buildChain(compact ? ENTRIES.slice(0, 3) : ENTRIES), [compact]);
  const [chain, setChain] = useState<Block[]>(original);
  const [work, setWork] = useState(0);
  const checked = useMemo(() => inspect(chain), [chain]);
  const honestTip = useMemo(() => inspect(original).at(-1)!.hash, [original]);
  const firstBroken = checked.findIndex((c) => c.state !== "valid");
  const rewritten = firstBroken < 0 && checked.at(-1)!.hash !== honestTip;

  const edit = (i: number, data: string) => setChain((c) => c.map((b, j) => (j === i ? { ...b, data } : b)));
  const remine = (from: number, to: number) => {
    const next = [...chain];
    let tried = 0;
    for (let i = from; i <= to; i++) {
      const prev = i === 0 ? GENESIS_PREV : hashBlock(i - 1, next[i - 1]);
      const r = mine(i, next[i].data, prev);
      next[i] = r.block;
      tried += r.attempts;
    }
    setChain(next);
    setWork((w) => w + tried);
  };
  const reset = () => {
    setChain(original);
    setWork(0);
  };

  return (
    <div className="min-w-0">
      <ol className={cn("grid gap-3", !compact && "sm:grid-cols-2 xl:grid-cols-4")}>
        {chain.map((b, i) => {
          const { hash, state } = checked[i];
          const ok = state === "valid";
          const linked = state !== "bad-link";
          return (
            <li key={i} className={cn("min-w-0 rounded-xl border bg-surface p-3.5 transition-colors", ok ? "border-border" : "border-danger/60 bg-danger-soft/40")}>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-sm font-semibold">{t("practice.chain.block", { n: i + 1 })}</span>
                <span className={cn("inline-flex items-center gap-1 text-right text-xs font-medium", ok ? "text-success" : "text-danger")}>
                  {ok ? <Check className="size-3.5 shrink-0" aria-hidden /> : <Unlink className="size-3.5 shrink-0" aria-hidden />}
                  {t(STATE_TEXT[state])}
                </span>
              </div>
              <input
                value={b.data}
                maxLength={60}
                onChange={(e) => edit(i, e.target.value)}
                aria-label={t("practice.chain.dataAria", { n: i + 1 })}
                className="mt-2 h-10 w-full rounded-lg border border-border bg-bg px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
              />
              <dl className={cn("mt-2.5 text-xs", compact ? "flex flex-wrap gap-x-5 gap-y-1" : "space-y-1")}>
                <div className="flex items-center justify-between gap-2">
                  <dt className="inline-flex items-center gap-1 text-muted">
                    {linked ? <Link2 className="size-3" aria-hidden /> : <Link2Off className="size-3 text-danger" aria-hidden />} {t("practice.chain.previous")}
                  </dt>
                  <dd><Hash value={b.prevHash} good={linked} /></dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted">{t("practice.chain.hash")}</dt>
                  <dd><Hash value={hash} good={hash.startsWith(TARGET)} /></dd>
                </div>
                {!compact && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted">{t("practice.chain.nonce")}</dt>
                    <dd className="font-mono tabular-nums">{b.nonce}</dd>
                  </div>
                )}
              </dl>
              {!compact && (
                <Button variant="outline" size="sm" className="mt-3 w-full" disabled={ok} onClick={() => remine(i, i)}>
                  <Pickaxe /> {t("practice.chain.mineBlock", { n: i + 1 })}
                </Button>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p data-testid="chain-verdict" aria-live="polite" className={cn("min-w-0 flex-1 basis-56 text-sm", firstBroken >= 0 ? "text-danger" : "text-fg")}>
          {firstBroken >= 0
            ? t("practice.chain.verdictBroken", { n: firstBroken + 1 })
            : rewritten
              ? t("practice.chain.verdictRewritten", { hashes: work.toLocaleString("en") })
              : t("practice.chain.verdictOk")}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="accent" size="sm" disabled={firstBroken < 0} onClick={() => remine(firstBroken, chain.length - 1)}>
            <Pickaxe /> {t("practice.chain.remineAll")}
          </Button>
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw /> {t("practice.startAgain")}
          </Button>
        </div>
      </div>
    </div>
  );
}
