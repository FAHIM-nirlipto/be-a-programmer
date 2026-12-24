import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { FEATURES, plan, type Feature } from "./plan";

const CAPACITY = 10;

/** Rank five ideas with RICE, then change one guess and watch the plan change. */
export function PriorityLab() {
  const t = useT();
  const [features, setFeatures] = useState(FEATURES);
  const [capacity, setCapacity] = useState(CAPACITY);
  const { items, used } = useMemo(() => plan(features, capacity), [features, capacity]);
  const name = (id: string) => t(`practice.priority.feature.${id}` as MessageKey);
  const edit = (id: string, change: Partial<Feature>) => setFeatures((all) => all.map((f) => (f.id === id ? { ...f, ...change } : f)));

  const slider = (f: Feature, key: "confidence" | "effort", min: number, max: number, step: number) => (
    <label className="block text-xs text-muted">
      <span className="flex justify-between gap-2">
        {t(`practice.priority.${key}`)}
        <span className="font-mono text-fg tabular-nums">{key === "confidence" ? `${f[key]}%` : f[key]}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={f[key]}
        onChange={(e) => edit(f.id, { [key]: Number(e.target.value) })}
        aria-label={`${name(f.id)}: ${t(`practice.priority.${key}`)}`}
        className="mt-1 w-full accent-[var(--accent)]"
      />
    </label>
  );

  return (
    <div className="min-w-0">
      <label className="mb-4 block max-w-sm text-sm">
        <span className="flex justify-between gap-2 font-medium">
          {t("practice.priority.capacity")} <span className="font-mono tabular-nums">{capacity}</span>
        </span>
        <input type="range" min={2} max={18} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="mt-1 w-full accent-[var(--accent)]" />
      </label>
      <ol className="divide-y divide-border rounded-xl border border-border bg-surface">
        {items.map((f, i) => (
          <li key={f.id} data-testid={`feature-${f.id}`} data-fits={f.fits} className="grid items-center gap-x-6 gap-y-3 p-4 md:grid-cols-[1.4fr_1fr_1fr_auto]">
            <div className="min-w-0">
              <p className="font-semibold">
                {i + 1}. {name(f.id)}
              </p>
              <p className="mt-0.5 text-xs text-muted">{t("practice.priority.facts", { reach: f.reach.toLocaleString("en"), impact: f.impact })}</p>
              <label className="mt-1.5 inline-flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={f.must}
                  onChange={(e) => edit(f.id, { must: e.target.checked })}
                  aria-label={`${name(f.id)}: ${t("practice.priority.must")}`}
                  className="size-4 accent-[var(--accent)]"
                />
                {t("practice.priority.must")}
              </label>
            </div>
            {slider(f, "confidence", 10, 100, 10)}
            {slider(f, "effort", 1, 12, 1)}
            <div className="flex items-baseline justify-between gap-3 md:w-28 md:flex-col md:items-end md:gap-0">
              <span className="font-mono text-xl font-bold tabular-nums">{f.score.toLocaleString("en")}</span>
              <span className={cn("text-xs font-medium", f.fits ? "text-success" : "text-muted")}>{f.fits ? t("practice.priority.inPlan") : t("practice.priority.notNow")}</span>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p data-testid="priority-verdict" aria-live="polite" className="min-w-0 flex-1 basis-56 text-sm">
          {t("practice.priority.verdict", { used, capacity })}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setFeatures(FEATURES);
            setCapacity(CAPACITY);
          }}
        >
          <RotateCcw /> {t("practice.startAgain")}
        </Button>
      </div>
    </div>
  );
}
