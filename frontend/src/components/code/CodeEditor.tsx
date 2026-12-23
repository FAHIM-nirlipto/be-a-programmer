import Editor, { loader, type OnMount } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import tsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Serve Monaco from our own bundle instead of a CDN: the academy must work offline.
// JavaScript/TypeScript need their language worker (validation, formatting); everything else uses the base worker.
self.MonacoEnvironment = {
  getWorker: (_id: string, label: string) =>
    label === "typescript" || label === "javascript" ? new tsWorker() : new editorWorker(),
};
loader.config({ monaco });

const MONACO_LANG: Record<string, string> = {
  java: "java",
  python: "python",
  javascript: "javascript",
  sql: "sql",
  c: "c",
  cpp: "cpp",
  go: "go",
  php: "php",
  text: "plaintext",
};

function useDarkMode() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const obs = new MutationObserver(() => setDark(document.documentElement.classList.contains("dark")));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

export interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language: string;
  height?: number | string;
  readOnly?: boolean;
  className?: string;
  /** Ctrl/Cmd+Enter inside the editor. */
  onRun?: () => void;
  ariaLabel?: string;
}

/** Monaco editor with syntax highlighting, line numbers, formatting (Shift+Alt+F) and Ctrl+Enter to run. */
export function CodeEditor({ value, onChange, language, height = 320, readOnly, className, onRun, ariaLabel }: CodeEditorProps) {
  const t = useT();
  const dark = useDarkMode();
  const handleMount: OnMount = (editor, m) => {
    if (onRun) editor.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Enter, () => onRun());
  };
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-code-bg", className)} data-testid="code-editor">
      <Editor
        height={height}
        language={MONACO_LANG[language] ?? "plaintext"}
        value={value}
        theme={dark ? "vs-dark" : "vs"}
        onChange={(v) => onChange?.(v ?? "")}
        onMount={handleMount}
        loading={<div className="p-4 font-mono text-sm text-muted">{t("shell.editor.loading")}</div>}
        options={{
          readOnly,
          ariaLabel: ariaLabel ?? t("shell.editor.ariaLabel", { language }),
          fontFamily: '"JetBrains Mono Variable", Consolas, monospace',
          fontSize: 14,
          lineHeight: 22,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          tabSize: language === "python" ? 4 : 4,
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: "line",
          smoothScrolling: true,
          wordWrap: "on",
          formatOnPaste: false,
        }}
      />
    </div>
  );
}
