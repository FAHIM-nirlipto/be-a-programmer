import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useT } from "@/lib/i18n";

/** A plain (non-runnable) code block with a copy button - for shell commands and schemas. */
export function CopyBlock({ code, label }: { code: string; label: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-border bg-code-bg">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">{label}</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(code);
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          }}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label={t("projects.copyBlock.copyLabel", { label })}
        >
          {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {done ? t("common.copied") : t("common.copy")}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-slate-100">{code.replace(/\n$/, "")}</pre>
    </div>
  );
}
