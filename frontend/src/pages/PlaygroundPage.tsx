import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { loader } from "@monaco-editor/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Bot, Check, ClipboardCopy, FilePlus2, Play, RotateCcw, Save, ScanSearch, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { Language, Snippet } from "@/lib/types";
import { PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/misc";
import { CodeEditor } from "@/components/code/CodeEditor";
import { RunOutput } from "@/components/code/RunOutput";
import { useRunCode, useRuntimes } from "@/components/code/useRun";
import { SqlSchema } from "@/components/challenge/SqlParts";
import { SnippetList } from "@/components/playground/Snippets";
import { COMING_SOON, DATASETS, FORMATTABLE, INSTALL_HINT, PLAY_LANGUAGES, TEMPLATES } from "@/components/playground/templates";
import { useMentor } from "@/stores/mentor";
import { usePrefs } from "@/stores/prefs";
import { cn } from "@/lib/utils";

const isLanguage = (v: string | null): v is Language => !!v && PLAY_LANGUAGES.some((l) => l.id === v);

export default function PlaygroundPage() {
  const [params] = useSearchParams();
  const initialLang: Language = isLanguage(params.get("lang")) ? (params.get("lang") as Language) : "python";
  const [lang, setLang] = useState<Language>(initialLang);
  // One draft per language, so switching languages never destroys work.
  const [drafts, setDrafts] = useState<Record<Language, string>>(() => ({ ...TEMPLATES, [initialLang]: params.get("code") ?? TEMPLATES[initialLang] }));
  const [stdin, setStdin] = useState("");
  const [dataset, setDataset] = useState(DATASETS.some((d) => d.id === params.get("dataset")) ? params.get("dataset")! : "school");
  const [current, setCurrent] = useState<Snippet | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [copied, setCopied] = useState(false);
  const editorBox = useRef<HTMLDivElement>(null);

  const code = drafts[lang];
  const setCode = (v: string) => setDrafts((d) => ({ ...d, [lang]: v }));
  const runtimes = useRuntimes();
  const runtime = runtimes.data?.runtimes?.[lang];
  const unavailable = runtime ? !runtime.available : false;
  const run = useRunCode();
  const qc = useQueryClient();
  const setContext = useMentor((s) => s.setContext);
  const ask = useMentor((s) => s.ask);
  const setMentorOpen = usePrefs((s) => s.setMentorOpen);

  const result = run.data;
  const errorText = result && result.status !== "OK" ? [result.compileOutput, result.stderr].filter(Boolean).join("\n") || result.status : null;
  useEffect(() => {
    setContext({ language: lang, code, lastRunOutput: result?.stdout ?? null, error: errorText });
  }, [lang, code, result, errorText, setContext]);
  useEffect(() => () => setContext({}), [setContext]);

  const doRun = () => {
    if (run.isPending) return;
    run.mutate(
      lang === "sql" ? { language: lang, code, dataset, purpose: "PLAYGROUND" } : { language: lang, code, stdin, purpose: "PLAYGROUND" },
      { onError: (e) => toast.error(errorMessage(e)) },
    );
  };

  const save = useMutation({
    mutationFn: (asNew: boolean) => {
      const body = { title: title.trim(), language: lang, code, stdin };
      return current && !asNew ? http.put<Snippet>(`/run/snippets/${current.id}`, body) : http.post<Snippet>("/run/snippets", body);
    },
    onSuccess: (s) => {
      setCurrent(s);
      setSaveOpen(false);
      toast.success(`Saved "${s.title}"`);
      void qc.invalidateQueries({ queryKey: ["snippets"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const loadSnippet = (s: Snippet) => {
    setLang(s.language);
    setDrafts((d) => ({ ...d, [s.language]: s.code }));
    setStdin(s.stdin ?? "");
    setCurrent(s);
    run.reset();
  };

  const format = async () => {
    try {
      // The CodeEditor already configured the loader with our local Monaco build.
      const monaco = await loader.init();
      const ed = monaco.editor.getEditors().find((e) => editorBox.current?.contains(e.getContainerDomNode()));
      const action = ed?.getAction("editor.action.formatDocument");
      if (!action || !action.isSupported()) {
        toast.info("No formatter is available for this language in the editor yet.");
        return;
      }
      await action.run();
    } catch (e) {
      console.warn("[playground] format failed", e);
      toast.error("Formatting is not available right now.");
    }
  };

  const copy = () => {
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const askMentor = (q: string) => {
    ask(q);
    setMentorOpen(true);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Practice"
        title="Code Playground"
        description="Write and run real code - every run executes in a sandboxed process on the server. Nothing is simulated."
        actions={
          <>
            <Button variant="outline" onClick={() => askMentor(`Can you explain what this ${lang} code does, step by step?`)}>
              <Bot /> Ask mentor about this code
            </Button>
            <Button variant="outline" onClick={() => askMentor(`Please review my ${lang} code like a senior developer: correctness, readability, naming, edge cases and one concrete improvement.`)}>
              <ScanSearch /> Review my code
            </Button>
          </>
        }
      />

      {/* Language picker */}
      <div className="flex flex-wrap items-center gap-2">
        <Segmented<Language>
          label="Language"
          value={lang}
          onChange={(l) => {
            setLang(l);
            run.reset();
          }}
          options={PLAY_LANGUAGES.map((l) => ({
            value: l.id,
            label: (
              <span className="inline-flex items-center gap-1.5">
                {l.label}
                {runtimes.data && !runtimes.data.runtimes[l.id]?.available && <AlertTriangle className="size-3.5 text-warning" aria-label="not available" />}
              </span>
            ),
          }))}
        />
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Coming soon">
          {COMING_SOON.map((l) => (
            <span
              key={l}
              title="Coming soon - runner adapters planned"
              className="cursor-not-allowed rounded-xl border border-dashed border-border px-2.5 py-1 text-xs text-muted"
            >
              {l}
            </span>
          ))}
          <span className="text-xs text-muted">coming soon - runner adapters planned</span>
        </div>
      </div>

      {unavailable && runtime && (
        <div role="alert" className="flex gap-3 rounded-2xl border border-warning/40 bg-warning-soft p-4 text-sm" data-testid="runtime-unavailable">
          <AlertTriangle className="size-5 shrink-0 text-warning" />
          <div>
            <p className="font-semibold text-warning">{PLAY_LANGUAGES.find((l) => l.id === lang)?.label} is not available on this server</p>
            <p className="mt-1 text-fg/80">{runtime.detail}</p>
            <p className="mt-1 text-fg/80">{INSTALL_HINT[lang]}</p>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
        {/* Editor */}
        <div className="min-w-0 space-y-3" ref={editorBox}>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="accent" onClick={doRun} loading={run.isPending} disabled={unavailable}>
              <Play /> Run
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCode(TEMPLATES[lang])}>
              <RotateCcw /> Reset
            </Button>
            <Button variant="ghost" size="sm" onClick={copy}>
              {copied ? <Check /> : <ClipboardCopy />} {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void format()}
              disabled={!FORMATTABLE.has(lang)}
              title={FORMATTABLE.has(lang) ? "Format document (Shift+Alt+F)" : "The editor has no formatter for this language yet"}
            >
              <Wand2 /> Format
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTitle(current?.title ?? "");
                setSaveOpen(true);
              }}
            >
              <Save /> Save
            </Button>
            <span className="ml-auto hidden text-xs text-muted sm:inline">Ctrl+Enter to run</span>
          </div>
          {current && (
            <p className="text-xs text-muted">
              Editing snippet <b className="text-fg">{current.title}</b>
            </p>
          )}
          <CodeEditor value={code} onChange={setCode} language={lang} height="min(62vh, 560px)" onRun={doRun} ariaLabel={`${lang} playground editor`} />
        </div>

        {/* Input / output */}
        <div className="min-w-0 space-y-4">
          {lang === "sql" ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Dataset</p>
              <Segmented label="SQL dataset" size="sm" value={dataset} onChange={setDataset} options={DATASETS.map((d) => ({ value: d.id, label: d.label }))} />
              <SqlSchema dataset={dataset} />
            </div>
          ) : (
            <div>
              <label htmlFor="pg-stdin" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">
                Input (stdin)
              </label>
              <Textarea
                id="pg-stdin"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={4}
                placeholder="Text your program reads with input() / Scanner / stdin"
                className="font-mono text-[13px]"
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    doRun();
                  }
                }}
              />
            </div>
          )}
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Output</p>
            <RunOutput result={result} running={run.isPending} />
            {result && result.status !== "OK" && result.status !== "UNAVAILABLE" && (
              <Button
                variant="link"
                size="sm"
                className="mt-1 px-0"
                onClick={() => askMentor(`My ${lang} code failed with ${result.status}. Help me understand the error and how to investigate it:\n\n\`\`\`\n${errorText ?? ""}\n\`\`\``)}
              >
                <Bot /> Ask the mentor about this error
              </Button>
            )}
          </div>
          <div className="rounded-2xl border border-border bg-surface p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold">My snippets</p>
              {current && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCurrent(null);
                    setCode(TEMPLATES[lang]);
                    setStdin("");
                  }}
                >
                  <FilePlus2 /> New
                </Button>
              )}
            </div>
            <SnippetList currentId={current?.id ?? null} onLoad={loadSnippet} onDeleted={(id) => current?.id === id && setCurrent(null)} />
          </div>
        </div>
      </div>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{current ? "Save snippet" : "Save as a new snippet"}</DialogTitle>
            <DialogDescription>Snippets are private to you.</DialogDescription>
          </DialogHeader>
          <form
            className={cn("space-y-4 px-5 pb-5")}
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim()) save.mutate(false);
            }}
          >
            <div className="space-y-1.5">
              <label htmlFor="snippet-title" className="text-sm font-medium">
                Title
              </label>
              <Input id="snippet-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} autoFocus placeholder="e.g. FizzBuzz with a while loop" />
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              {current && (
                <Button type="button" variant="outline" disabled={!title.trim()} loading={save.isPending} onClick={() => save.mutate(true)}>
                  Save as new
                </Button>
              )}
              <Button type="submit" variant="accent" disabled={!title.trim()} loading={save.isPending}>
                {current ? "Update" : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
