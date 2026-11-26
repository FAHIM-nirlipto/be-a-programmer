import { AlertTriangle, CheckCircle2, EyeOff, ListChecks, ShieldCheck, XCircle } from "lucide-react";
import type { GradeReport, TestOutcome } from "@/lib/types";
import { Badge } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function OutputBox({ label, value, tone }: { label: string; value?: string | null; tone?: "good" | "bad" }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
      <pre
        className={cn(
          "max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-lg border bg-code-bg p-2.5 font-mono text-[12.5px] leading-5 text-slate-200",
          tone === "good" ? "border-success/40" : tone === "bad" ? "border-danger/50" : "border-white/10",
        )}
      >
        {value === undefined || value === null || value === "" ? <span className="text-slate-500">(empty)</span> : value}
      </pre>
    </div>
  );
}

function TestRow({ test }: { test: TestOutcome }) {
  return (
    <li className="rounded-xl border border-border bg-surface p-3" data-testid="test-row">
      <div className="flex flex-wrap items-center gap-2">
        {test.passed ? (
          <CheckCircle2 className="size-4 shrink-0 text-success" aria-label="passed" />
        ) : (
          <XCircle className="size-4 shrink-0 text-danger" aria-label="failed" />
        )}
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{test.name}</span>
        {test.hidden && (
          <Badge tone="neutral">
            <EyeOff /> hidden
          </Badge>
        )}
        {test.status !== "OK" && <Badge tone="warning">{test.status.replace(/_/g, " ").toLowerCase()}</Badge>}
        <span className="text-xs text-muted">{test.durationMs} ms</span>
      </div>
      {test.hidden ? (
        <p className="mt-2 text-[13px] text-muted">
          {test.passed
            ? "Passed. Hidden tests check cases you have not seen."
            : "A hidden test failed. Its input is kept private so you solve the general problem - think about edge cases (empty input, one item, large or negative numbers)."}
        </p>
      ) : (
        !test.passed && (
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <OutputBox label="Input" value={test.input} />
            <OutputBox label="Expected" value={test.expected} tone="good" />
            <OutputBox label="Your output" value={test.actual} tone="bad" />
          </div>
        )
      )}
      {test.error && !test.hidden && (
        <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-danger-soft p-2.5 font-mono text-[12px] text-danger">
          {test.error}
        </pre>
      )}
    </li>
  );
}

/** A real grading report from the backend runner: compile output, every test (hidden ones without details) and static checks. */
export function TestReport({ report, className }: { report: GradeReport; className?: string }) {
  if (!report.available) {
    return (
      <div role="alert" className={cn("flex gap-3 rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm", className)}>
        <AlertTriangle className="size-5 shrink-0 text-warning" />
        <div>
          <p className="font-semibold text-warning">Could not grade right now</p>
          <p className="mt-1 text-fg/80">{report.message}</p>
        </div>
      </div>
    );
  }
  return (
    <section aria-label="Test results" className={cn("space-y-3", className)} data-testid="test-report">
      <div
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-xl border p-3.5",
          report.passed ? "border-success/40 bg-success-soft" : "border-danger/40 bg-danger-soft",
        )}
      >
        {report.passed ? <CheckCircle2 className="size-5 text-success" /> : <XCircle className="size-5 text-danger" />}
        <div className="min-w-0 flex-1">
          <p className={cn("font-semibold", report.passed ? "text-success" : "text-danger")}>
            {report.passed ? "All tests passed" : `${report.passedCount} of ${report.total} tests passed`}
          </p>
          {report.message && !/^\d+ of \d+ tests passed\.?$/.test(report.message.trim()) && (
            <p className="text-[13px] text-fg/80">{report.message}</p>
          )}
        </div>
        <span className="font-display text-xl font-bold">{Math.round(report.score)}%</span>
        <span className="inline-flex items-center gap-1 text-xs text-muted" title="Graded by actually running your code">
          <ShieldCheck className="size-3.5 text-lime" /> {report.engine}
        </span>
      </div>
      {report.compileOutput && (
        <div>
          <p className="mb-1 text-xs font-semibold text-danger">Compiler output</p>
          <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-code-bg p-3 font-mono text-[12.5px] text-red-300">
            {report.compileOutput}
          </pre>
        </div>
      )}
      {report.tests.length > 0 && (
        <ul className="space-y-2">
          {report.tests.map((t, i) => (
            <TestRow key={`${t.name}-${i}`} test={t} />
          ))}
        </ul>
      )}
      {report.checks.length > 0 && (
        <div className="rounded-xl border border-border p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <ListChecks className="size-3.5" /> Code checks
          </p>
          <ul className="space-y-1.5 text-sm">
            {report.checks.map((c, i) => (
              <li key={i} className="flex gap-2">
                {c.passed ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-danger" />}
                <span>
                  <span className="font-medium">{c.rule}</span>
                  {c.message && <span className="text-muted"> - {c.message}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
