import { AlertTriangle, CheckCircle2, Clock, ShieldCheck, TerminalSquare, XCircle } from "lucide-react";
import type { RunResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useT, type MessageKey } from "@/lib/i18n";

const STATUS: Record<string, { labelKey: MessageKey; tone: string }> = {
  OK: { labelKey: "shell.run.finished", tone: "text-success" },
  COMPILE_ERROR: { labelKey: "shell.run.compileError", tone: "text-danger" },
  RUNTIME_ERROR: { labelKey: "shell.run.runtimeError", tone: "text-danger" },
  TIMEOUT: { labelKey: "shell.run.timeout", tone: "text-warning" },
  OUTPUT_LIMIT: { labelKey: "shell.run.outputLimit", tone: "text-warning" },
  REJECTED: { labelKey: "shell.run.rejected", tone: "text-danger" },
  UNAVAILABLE: { labelKey: "run.unavailable", tone: "text-warning" },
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
        <span className="inline-block size-2 animate-pulse rounded-full bg-cyan" /> {t("shell.run.running")}
      </div>
    );
  }
  if (!result) {
    return (
      <div className={cn("flex items-center gap-2 rounded-xl border border-dashed border-border p-4 text-sm text-muted", className)}>
        <TerminalSquare className="size-4" /> {t("shell.run.placeholder")}
      </div>
    );
  }
  const s = STATUS[result.status] ?? STATUS.RUNTIME_ERROR;
  const Icon = result.status === "OK" ? CheckCircle2 : result.status === "TIMEOUT" ? Clock : result.status === "UNAVAILABLE" ? AlertTriangle : XCircle;
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-code-bg text-slate-200", className)} data-testid="run-output">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-2 text-xs">
        <span className={cn("inline-flex items-center gap-1.5 font-semibold", s.tone)}>
          <Icon className="size-4" /> {t(s.labelKey)}
        </span>
        {result.exitCode != null && <span className="text-slate-400">exit {result.exitCode}</span>}
        <span className="text-slate-400">{result.durationMs} ms</span>
        {result.verified && (
          <span className="ml-auto inline-flex items-center gap-1 text-lime" title={t("shell.run.executedBy", { engine: result.engine })}>
            <ShieldCheck className="size-3.5" /> {t("run.verified")}
          </span>
        )}
      </div>
      <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-[13px] leading-6">
        {result.compileOutput && <span className="text-red-300">{result.compileOutput}</span>}
        {result.stdout}
        {result.stderr && <span className="text-red-300">{result.stderr}</span>}
        {!result.compileOutput && !result.stdout && !result.stderr && <span className="text-slate-500">{t("shell.run.noOutput")}</span>}
      </pre>
      {result.truncated && <p className="px-4 pb-3 text-xs text-warning">{t("shell.run.truncated")}</p>}
    </div>
  );
}
