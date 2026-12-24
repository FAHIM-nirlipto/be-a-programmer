import type { Lang } from "@/stores/prefs";

export function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function voicesFor(lang: Lang): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
}

/** Natural-sounding online voices first while there is a connection; installed voices when offline. */
export function pickVoice(voices: SpeechSynthesisVoice[], preferred: string | null, localOnly: boolean): SpeechSynthesisVoice | undefined {
  const usable = localOnly ? voices.filter((v) => v.localService) : voices;
  const chosen = usable.find((v) => v.voiceURI === preferred);
  if (chosen) return chosen;
  const score = (v: SpeechSynthesisVoice) =>
    (/natural/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (/^(en-us|bn-bd)$/i.test(v.lang.replace("_", "-")) ? 1 : 0);
  return [...usable].sort((a, b) => score(b) - score(a))[0];
}

/** Browsers load the voice list late: wait for it, but not for long. */
export function loadVoices(timeout = 1500): Promise<void> {
  const synth = window.speechSynthesis;
  if (synth.getVoices().length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      synth.removeEventListener?.("voiceschanged", done);
      resolve();
    };
    const timer = setTimeout(done, timeout);
    synth.addEventListener?.("voiceschanged", done);
  });
}
