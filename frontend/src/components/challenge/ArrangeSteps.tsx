import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useT } from "@/lib/i18n";

/** Short plain texts in which only `code` is marked up. */
export function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) => (i % 2 ? <code key={i} className="rounded bg-surface-2 px-1 font-mono text-[0.92em] break-words">{part}</code> : part))}
    </>
  );
}

const plain = (text: string) => text.replaceAll("`", "");

/** Reorder steps with buttons, so that it works with a keyboard, a screen reader and a small touch screen. */
export function ArrangeSteps({ steps, order, onChange, disabled }: { steps: string[]; order: number[]; onChange: (order: number[]) => void; disabled?: boolean }) {
  const t = useT();
  const [moved, setMoved] = useState("");
  const move = (from: number, to: number) => {
    const next = [...order];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
    setMoved(t("practice.arrange.moved", { step: plain(steps[order[from]!]!), n: to + 1 }));
  };
  const button = "grid size-9 cursor-pointer place-items-center rounded-lg border border-border hover:bg-surface-2 disabled:cursor-default disabled:opacity-30 [&_svg]:size-4";
  return (
    <>
      <ol aria-label={t("practice.arrange.aria")} className="mt-4 grid gap-2">
        {order.map((step, i) => (
          <li key={step} data-testid="arrange-step" className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2 text-sm">
            <span className="w-5 shrink-0 text-right font-mono text-muted">{i + 1}</span>
            <span className="min-w-0 flex-1"><InlineCode text={steps[step]!} /></span>
            <span className="flex shrink-0 gap-1">
              <button type="button" className={button} disabled={disabled || i === 0} onClick={() => move(i, i - 1)} aria-label={t("practice.arrange.up", { step: plain(steps[step]!) })}>
                <ArrowUp />
              </button>
              <button type="button" className={button} disabled={disabled || i === order.length - 1} onClick={() => move(i, i + 1)} aria-label={t("practice.arrange.down", { step: plain(steps[step]!) })}>
                <ArrowDown />
              </button>
            </span>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="sr-only">
        {moved}
      </p>
    </>
  );
}
