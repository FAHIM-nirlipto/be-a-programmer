import { useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Link } from "react-router-dom";
import { Check, Copy, Play, SquareArrowOutUpRight } from "lucide-react";
import { RunOutput } from "@/components/code/RunOutput";
import { useRunCode, useRuntimes } from "@/components/code/useRun";
import { useT } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useMentor } from "@/stores/mentor";

const RUNNABLE = new Set(["java", "python", "javascript", "sql", "c", "cpp", "go", "php"]);

interface HastNode {
  type: string;
  value?: string;
  children?: HastNode[];
  data?: { meta?: string };
  properties?: { className?: string[] };
}

function hastText(node?: HastNode): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(hastText).join("");
}

/** Encodes a snippet for the Playground URL (?lang=..&code=..). */
export function playgroundLink(language: string, code: string, dataset?: string | null) {
  const p = new URLSearchParams({ lang: language, code });
  if (dataset) p.set("dataset", dataset);
  return `/playground?${p.toString()}`;
}

function CopyButton({ text }: { text: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
      aria-label={t("shell.md.copyCode")}
    >
      {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {done ? t("common.copied") : t("common.copy")}
    </button>
  );
}

/** A fenced code block. Runnable languages get a Run button that executes the snippet for real. */
function CodeBlock({ language, meta, code, children }: { language: string; meta: string; code: string; children: ReactNode }) {
  const t = useT();
  const run = useRunCode();
  const runtimes = useRuntimes();
  const patch = useMentor((s) => s.patchContext);
  const dataset = /dataset=([\w-]+)/.exec(meta)?.[1] ?? null;
  const norun = /\bnorun\b/.test(meta);
  const javaPartial = language === "java" && !/class\s+Main\b/.test(code);
  const runnable = RUNNABLE.has(language) && !norun && !javaPartial && !(language === "sql" && !dataset);
  const available = runtimes.data?.runtimes?.[language as Language]?.available ?? true;
  return (
    <div data-code={language} className="not-prose group my-5 overflow-hidden rounded-xl border border-border bg-code-bg">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
          {language === "text" ? t("shell.md.diagram") : language || t("shell.md.code")}
          {dataset && <span className="ml-2 normal-case text-cyan">{t("shell.md.dataset", { name: dataset })}</span>}
          {norun && RUNNABLE.has(language) && <span className="ml-2 normal-case text-slate-500">{t("shell.md.readOnly")}</span>}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <CopyButton text={code} />
          {runnable && (
            <>
              <Link
                to={playgroundLink(language, code, dataset)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <SquareArrowOutUpRight className="size-3.5" /> {t("shell.md.playground")}
              </Link>
              <button
                type="button"
                disabled={run.isPending || !available}
                title={available ? t("shell.md.runExample") : runtimes.data?.runtimes?.[language as Language]?.detail}
                onClick={() =>
                  run.mutate(
                    { language: language as Language, code, dataset, purpose: "EXAMPLE" },
                    {
                      onSuccess: (r) =>
                        patch({ language, code, lastRunOutput: r.stdout, error: r.status === "OK" ? null : r.stderr || r.compileOutput }),
                    },
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-lime/90 px-2.5 py-1 text-xs font-semibold text-black hover:bg-lime disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play className="size-3.5" /> {t("common.run")}
              </button>
            </>
          )}
        </div>
      </div>
      <pre className={cn("overflow-x-auto p-4 font-mono text-[13.5px] leading-6 text-slate-100", language === "text" && "text-cyan-100")}>
        {children}
      </pre>
      {(run.isPending || run.data) && (
        <div className="border-t border-white/10 p-2">
          <RunOutput result={run.data} running={run.isPending} className="border-0" />
        </div>
      )}
    </div>
  );
}

const components: Components = {
  // Fenced blocks arrive as <pre><code class="language-x">; inline `code` keeps the default renderer.
  pre: ({ node, children }) => {
    const codeEl = (node as unknown as HastNode | undefined)?.children?.find((c) => c.type === "element");
    const cls = (codeEl?.properties?.className ?? []).join(" ");
    const language = /language-([\w+#-]+)/.exec(cls)?.[1] ?? "text";
    const code = hastText(codeEl).replace(/\n$/, "");
    return (
      <CodeBlock language={language} meta={codeEl?.data?.meta ?? ""} code={code}>
        {children}
      </CodeBlock>
    );
  },
  a: ({ href, children }) =>
    href?.startsWith("/") ? (
      <Link to={href}>{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    ),
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

/**
 * Renders curriculum Markdown. Raw HTML is NOT rendered (react-markdown skips it), so content - and AI answers that
 * reuse this component - cannot inject scripts.
 */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-lesson", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[[rehypeHighlight, { detect: false, ignoreMissing: true, aliases: { typescript: ["solidity", "sol"] } }]]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
