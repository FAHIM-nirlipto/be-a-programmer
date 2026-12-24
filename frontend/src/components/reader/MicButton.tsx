import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/stores/prefs";

/** The part of the Web Speech recognition API used here (TypeScript has no types for it). */
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

function recognitionClass(): (new () => Recognition) | undefined {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Voice typing: adds what the learner says to the end of `value`. Hidden where the browser cannot do it. */
export function MicButton({ value, onChange, maxLength, className }: { value: string; onChange: (v: string) => void; maxLength?: number; className?: string }) {
  const t = useT();
  const lang = usePrefs((s) => s.lang);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };

  useEffect(
    () => () => {
      const r = recognition.current;
      if (!r) return;
      r.onresult = r.onerror = r.onend = null;
      r.abort();
    },
    [],
  );

  const Recognizer = recognitionClass();
  if (!Recognizer) return null;

  const start = () => {
    const r = new Recognizer();
    r.lang = lang === "bn" ? "bn-BD" : "en-US";
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (e) => {
      let said = "";
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i]!.isFinal) said += e.results[i]![0]!.transcript;
      said = said.trim();
      if (!said) return;
      const before = latest.current.value;
      const text = before && !/\s$/.test(before) ? `${before} ${said}` : before + said;
      const next = maxLength ? text.slice(0, maxLength) : text;
      latest.current.value = next; // two results may arrive before the next render
      latest.current.onChange(next);
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      toast.error(t(e.error === "not-allowed" ? "reader.micDenied" : "reader.micFailed"));
    };
    r.onend = () => {
      recognition.current = null;
      setListening(false);
    };
    recognition.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      recognition.current = null;
      toast.error(t("reader.micFailed"));
    }
  };

  const label = listening ? t("reader.micStop") : t("reader.mic");
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={() => (listening ? recognition.current?.stop() : start())}
      aria-label={label}
      aria-pressed={listening}
      title={`${label}. ${t("reader.micHint")}`}
      className={cn(listening && "animate-pulse border-danger text-danger", className)}
    >
      {listening ? <MicOff /> : <Mic />}
    </Button>
  );
}
