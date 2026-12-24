import { useEffect, useState } from "react";
import { Pause, Play, Settings2, SkipBack, SkipForward, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, Switch } from "@/components/ui/misc";
import { useT } from "@/lib/i18n";
import { pickVoice, voicesFor } from "@/lib/reader/voices";
import { cn } from "@/lib/utils";
import { usePrefs, type Lang } from "@/stores/prefs";
import { RATES, useReader } from "@/stores/reader";
import { useReaderPage } from "./useReaderPage";

/** Rough speaking speed at 1x, used only for "about n min left". */
const CHARS_PER_MINUTE = 850;

function VoiceSelect({ lang }: { lang: Lang }) {
  const t = useT();
  const preferred = useReader((s) => s.voice[lang]);
  const setVoice = useReader((s) => s.setVoice);
  const [voices, setVoices] = useState(() => voicesFor(lang));
  useEffect(() => {
    const refresh = () => setVoices(voicesFor(lang));
    window.speechSynthesis.addEventListener?.("voiceschanged", refresh);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", refresh);
  }, [lang]);
  const id = `reader-voice-${lang}`;
  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={id} className="text-xs font-semibold text-muted">
        {lang === "bn" ? t("reader.voiceBn") : t("reader.voiceEn")}
      </label>
      {voices.length === 0 ? (
        <p className="text-sm">{t("reader.voiceNone")}</p>
      ) : (
        <Select id={id} className="h-9 text-[13px]" value={pickVoice(voices, preferred, false)?.voiceURI} onChange={(e) => setVoice(lang, e.target.value)}>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name}
              {v.localService ? "" : ` (${t("reader.voiceOnline")})`}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
}

/** Player docked at the bottom of every signed-in page while something is being read. */
export function ReaderBar() {
  useReaderPage();
  const t = useT();
  const s = useReader();
  const focus = usePrefs((p) => p.focus);
  const [options, setOptions] = useState(false);
  // Between sentences the voice is silent for a moment; only a longer wait is worth a message.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!s.waiting) return;
    const timer = setTimeout(() => setSlow(true), 1200);
    return () => clearTimeout(timer);
  }, [s.waiting, s.index]);
  if (s.status === "idle") return null;

  const total = s.segments.length;
  const left = s.segments.slice(s.index).reduce((n, x) => n + x.text.length, 0);
  const minutes = Math.max(1, Math.round(left / (CHARS_PER_MINUTE * s.rate)));
  const playing = s.status === "playing";

  return (
    <section
      aria-label={t("reader.player")}
      data-testid="reader-bar"
      className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface shadow-[0_-8px_24px_-16px_rgb(10_8_40/0.5)]", !focus && "lg:left-64")}
    >
      <input
        type="range"
        min={0}
        max={Math.max(0, total - 1)}
        value={s.index}
        onChange={(e) => s.jump(Number(e.target.value))}
        aria-label={t("reader.progress")}
        className="absolute inset-x-0 -top-2 h-4 w-full cursor-pointer accent-[var(--accent)]"
      />
      <div className="mx-auto max-w-5xl px-3 pb-3 pt-3.5 sm:px-6">
        {options && (
          <div id="reader-options" className="mb-3 grid gap-x-6 gap-y-3 border-b border-border pb-3 sm:grid-cols-2">
            <VoiceSelect lang="en" />
            <VoiceSelect lang="bn" />
            <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
              {t("reader.follow")}
              <Switch checked={s.follow} onCheckedChange={s.setFollow} />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
              {t("reader.autoNext")}
              <Switch checked={s.autoNext} onCheckedChange={s.setAutoNext} />
            </label>
            <p className="text-xs text-muted sm:col-span-2">
              {t("reader.tip")} {t("reader.privacy")}
            </p>
          </div>
        )}
        {s.error && (
          <p role="alert" className="mb-2 flex items-start gap-2 rounded-xl bg-warning-soft px-3 py-2 text-[13px] text-warning">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {t(s.error === "noBangla" ? "reader.noBangla" : "reader.failed")}
          </p>
        )}
        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="icon-sm" onClick={() => s.jump(s.index - 1)} disabled={s.index === 0} aria-label={t("reader.previous")}>
            <SkipBack />
          </Button>
          <Button variant="accent" size="icon" onClick={s.toggle} aria-label={playing ? t("reader.pause") : t("reader.resume")}>
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => s.jump(s.index + 1)} disabled={s.index >= total - 1} aria-label={t("reader.next")}>
            <SkipForward />
          </Button>
          <div className="min-w-0 flex-1 px-1">
            <p className="truncate text-sm font-semibold">{s.title}</p>
            <p className="truncate text-xs text-muted">{slow ? t("reader.waiting") : t("reader.position", { n: s.index + 1, total, min: minutes })}</p>
          </div>
          <Select aria-label={t("reader.speed")} value={s.rate} onChange={(e) => s.setRate(Number(e.target.value))} className="h-8 w-[4.75rem] shrink-0 px-2 text-[13px]">
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r}x
              </option>
            ))}
          </Select>
          <Button variant="ghost" size="icon-sm" onClick={() => setOptions((o) => !o)} aria-expanded={options} aria-controls="reader-options" aria-label={t("reader.options")}>
            <Settings2 />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={s.stop} aria-label={t("reader.close")}>
            <X />
          </Button>
        </div>
      </div>
    </section>
  );
}
