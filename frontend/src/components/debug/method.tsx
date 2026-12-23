import { FileWarning, FlaskConical, Lightbulb, MessageSquareText, ScanSearch, TestTube2, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

export const INVESTIGATION_STEPS = [
  { key: "read", titleKey: "practice.method.read.title", textKey: "practice.method.read.text", title: "Read the error", icon: FileWarning, text: "Read the whole message, bottom line first: the error type and the exact file and line." },
  { key: "identify", titleKey: "practice.method.identify.title", textKey: "practice.method.identify.text", title: "Identify", icon: ScanSearch, text: "Find the line and the value that is wrong. What did you expect it to be?" },
  { key: "hypothesis", titleKey: "practice.method.hypothesis.title", textKey: "practice.method.hypothesis.text", title: "Hypothesis", icon: Lightbulb, text: "Say one specific cause you can test - not \"something is broken\"." },
  { key: "inspect", titleKey: "practice.method.inspect.title", textKey: "practice.method.inspect.text", title: "Inspect", icon: FlaskConical, text: "Check the hypothesis: print values, trace the loop by hand, read the docs." },
  { key: "fix", titleKey: "practice.method.fix.title", textKey: "practice.method.fix.text", title: "Fix", icon: Wrench, text: "Make the smallest change that removes the cause, not just the symptom." },
  { key: "test", titleKey: "practice.method.test.title", textKey: "practice.method.test.text", title: "Run tests", icon: TestTube2, text: "Run every test, including edge cases, to prove the fix and catch regressions." },
  { key: "explain", titleKey: "practice.method.explain.title", textKey: "practice.method.explain.text", title: "Explain the root cause", icon: MessageSquareText, text: "Write one sentence a teammate could learn from. That is how seniors grow." },
] as const;

/** The professional debugging method, drawn as a horizontal flow (wraps on small screens). */
export function InvestigationMethod({ className, compact }: { className?: string; compact?: boolean }) {
  const t = useT();
  return (
    <ol className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7", className)} aria-label={t("practice.method.aria")}>
      {INVESTIGATION_STEPS.map((s, i) => {
        const Icon = s.icon;
        return (
          <li key={s.key} className="relative min-w-0 rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-strong">
                <Icon className="size-4" />
              </span>
              <span className="font-mono text-xs text-muted">0{i + 1}</span>
            </div>
            <p className="mt-2.5 text-sm font-semibold">{t(s.titleKey)}</p>
            {!compact && <p className="mt-1 text-[13px] leading-5 text-muted">{t(s.textKey)}</p>}
          </li>
        );
      })}
    </ol>
  );
}
