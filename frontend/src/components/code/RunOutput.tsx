import { AlertTriangle, CheckCircle2, Clock, ShieldCheck, TerminalSquare, XCircle } from "lucide-react";
import type { RunResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

const STATUS: Record<string, { label: string; tone: string }> = {
  OK: { label: "Finished", tone: "text-success" },
  COMPILE_ERROR: { label: "Compilation error", tone: "text-danger" },
  RUNTIME_ERROR: { label: "Runtime error", tone: "text-danger" },
  TIMEOUT: { label: "Time limit exceeded", tone: "text-warning" },
  OUTPUT_LIMIT: { label: "Output limit exceeded", tone: "text-warning" },
  REJECTED: { label: "Rejected", tone: "text-danger" },
  UNAVAILABLE: { label: "Runtime not available", tone: "text-warning" },
};

/**
 * Shows the output of a REAL execution. The "Verified execution" badge is only shown when the backend actually ran
 * the code; an unavailable runtime is reported plainly instead of faking output.
 */
export function RunOutput({ result, running, className }: { result?: RunResponse | null; running?: boolean; className?: string }) {
  const t = useT();
  if (running) {
    return (
      <div className={cn("rounded-xl border border-border bg-code-bg p-4 font-mono text-sm text-slate-300", className)} role="status">
        <span className="inline-block size-2 animate-pulse rounded-full bg-cyan" /> Running your code...
      </div>
    );
  }
  if (!result) {
    return (
      <div className={cn("flex items-center gap-2 rounded-xl border border-dashed border-border p-4 text-sm text-muted", className)}>
        <TerminalSquare className="size-4" /> Output appears here. Press Run (Ctrl+Enter).
      </div>
    );
  }
  const s = STATUS[result.status] ?? STATUS.RUNTIME_ERROR;
  const Icon = result.status === "OK" ? CheckCircle2 : result.status === "TIMEOUT" ? Clock : result.status === "UNAVAILABLE" ? AlertTriangle : XCircle;
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-code-bg text-slate-200", className)} data-testid="run-output">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-2 text-xs">
        <span className={cn("inline-flex items-center gap-1.5 font-semibold", s.tone)}>
          <Icon className="size-4" /> {s.label}
        </span>
        {result.exitCode != null && <span className="text-slate-400">exit {result.exitCode}</span>}
        <span className="text-slate-400">{result.durationMs} ms</span>
        {result.verified && (
          <span className="ml-auto inline-flex items-center gap-1 text-lime" title={`Executed by the ${result.engine} runner`}>
            <ShieldCheck className="size-3.5" /> {t("run.verified")}
          </span>
        )}
      </div>
      <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-[13px] leading-6">
        {result.compileOutput && <span className="text-red-300">{result.compileOutput}</span>}
        {result.stdout}
        {result.stderr && <span className="text-red-300">{result.stderr}</span>}
        {!result.compileOutput && !result.stdout && !result.stderr && <span className="text-slate-500">(no output)</span>}
      </pre>
      {result.truncated && <p className="px-4 pb-3 text-xs text-warning">Output was truncated.</p>}
    </div>
  );
}
