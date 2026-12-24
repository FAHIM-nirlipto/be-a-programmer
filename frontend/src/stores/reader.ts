import { create } from "zustand";
import type { Segment } from "@/lib/reader/segments";
import { loadVoices, pickVoice, speechSupported, voicesFor } from "@/lib/reader/voices";
import type { Lang } from "@/stores/prefs";

/**
 * Read-aloud player on top of the browser's own speech engine (no server, no API key).
 *
 * One sentence = one utterance. Pausing cancels the current sentence and resuming says it again, because
 * speechSynthesis.pause() is unreliable for online voices and on Android.
 */

export type ReaderStatus = "idle" | "playing" | "paused";
export type ReaderError = "noBangla" | "failed";
export const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

export interface ReaderSource {
  /** Identifies what is read, so its button can show the state. */
  key: string;
  title: string;
  segments: Segment[];
  /** Page to continue with when "play next lesson" is on. */
  nextUrl?: string | null;
}

interface ReaderState {
  status: ReaderStatus;
  key: string | null;
  title: string;
  segments: Segment[];
  index: number;
  /** Offsets of the word being said inside the current segment (not every voice reports it). */
  word: [number, number] | null;
  nextUrl: string | null;
  /** The voice was asked to speak but has not made a sound yet. */
  waiting: boolean;
  error: ReaderError | null;
  /** Page that should start reading by itself once it has loaded. */
  autoStart: string | null;
  rate: number;
  voice: Record<Lang, string | null>;
  autoNext: boolean;
  follow: boolean;
  start: (source: ReaderSource) => Promise<void>;
  toggle: () => void;
  jump: (index: number) => void;
  stop: () => void;
  setRate: (rate: number) => void;
  setVoice: (lang: Lang, uri: string) => void;
  setAutoNext: (on: boolean) => void;
  setFollow: (on: boolean) => void;
  clearAutoStart: () => void;
}

/** An online voice normally needs 1-5 seconds for its first sentence, and sometimes more than 8. */
const START_TIMEOUT = { installed: 8000, online: 25_000 };

function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the setting lasts until the page is closed */
  }
}

/** Every (re)start gets a new number; events of older utterances are ignored. */
let run = 0;
/** Chrome may garbage-collect an utterance that nobody holds and then never fires `end`. */
let current: SpeechSynthesisUtterance | null = null;
let watchdog: ReturnType<typeof setTimeout> | undefined;
/** Set after an online voice failed, so the rest is read by an installed voice. */
let localOnly = false;

function silence() {
  run++;
  clearTimeout(watchdog);
  current = null;
  if (speechSupported()) window.speechSynthesis.cancel();
}

const savedRate = Number(load("bap.read.rate"));

export const useReader = create<ReaderState>((set, get) => {
  const fail = (error: ReaderError) => {
    silence();
    set({ status: "paused", error, word: null, waiting: false });
  };

  const advance = () => {
    const { index, segments, autoNext, nextUrl } = get();
    if (index + 1 < segments.length) {
      set({ index: index + 1 });
      speak();
      return;
    }
    get().stop();
    if (autoNext && nextUrl) set({ autoStart: nextUrl });
  };

  const speak = () => {
    silence();
    const mine = run;
    const { segments, index, rate, voice: preferred } = get();
    const segment = segments[index];
    if (!segment) return get().stop();
    const voice = pickVoice(voicesFor(segment.lang), preferred[segment.lang], localOnly);
    // An English voice skips Bangla letters silently, so never pretend to read them.
    if (!voice && segment.lang === "bn") return fail(localOnly ? "failed" : "noBangla");

    const u = new SpeechSynthesisUtterance(segment.text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? "en-US";
    u.rate = rate;
    const broken = () => {
      if (mine !== run) return;
      if (voice && !voice.localService && !localOnly) {
        localOnly = true;
        speak();
      } else fail("failed");
    };
    u.onstart = () => {
      if (mine !== run) return;
      clearTimeout(watchdog);
      set({ waiting: false });
    };
    u.onboundary = (e) => {
      if (mine !== run || e.name === "sentence") return;
      const length = e.charLength || /^\S+/.exec(segment.text.slice(e.charIndex))?.[0].length || 0;
      set({ word: length ? [e.charIndex, e.charIndex + length] : null });
    };
    u.onend = () => {
      if (mine === run) advance();
    };
    u.onerror = broken;
    current = u;
    set({ status: "playing", error: null, word: null, waiting: true });
    watchdog = setTimeout(broken, voice && !voice.localService ? START_TIMEOUT.online : START_TIMEOUT.installed);
    window.speechSynthesis.speak(current);
  };

  return {
    status: "idle",
    key: null,
    title: "",
    segments: [],
    index: 0,
    word: null,
    nextUrl: null,
    waiting: false,
    error: null,
    autoStart: null,
    rate: (RATES as readonly number[]).includes(savedRate) ? savedRate : 1,
    voice: { en: load("bap.read.voice.en"), bn: load("bap.read.voice.bn") },
    autoNext: load("bap.read.autoNext") === "1",
    follow: load("bap.read.follow") !== "0",

    start: async ({ key, title, segments, nextUrl }) => {
      if (!speechSupported() || segments.length === 0) return;
      silence();
      const mine = run;
      localOnly = typeof navigator !== "undefined" && navigator.onLine === false;
      set({ status: "playing", key, title, segments, index: 0, word: null, nextUrl: nextUrl ?? null, error: null, autoStart: null });
      await loadVoices();
      if (mine !== run) return; // stopped or restarted while the voices were loading
      speak();
    },
    toggle: () => {
      const { status } = get();
      if (status === "playing") {
        silence();
        set({ status: "paused", word: null, waiting: false });
      } else if (status === "paused") {
        localOnly = navigator.onLine === false;
        speak();
      }
    },
    jump: (index) => {
      const { status, segments } = get();
      if (status === "idle") return;
      set({ index: Math.max(0, Math.min(segments.length - 1, index)), word: null });
      speak();
    },
    stop: () => {
      silence();
      set({ status: "idle", key: null, title: "", segments: [], index: 0, word: null, nextUrl: null, waiting: false, error: null });
    },
    setRate: (rate) => {
      save("bap.read.rate", String(rate));
      set({ rate });
      if (get().status === "playing") speak();
    },
    setVoice: (lang, uri) => {
      save(`bap.read.voice.${lang}`, uri);
      localOnly = navigator.onLine === false;
      set({ voice: { ...get().voice, [lang]: uri } });
      if (get().status === "playing") speak();
    },
    setAutoNext: (autoNext) => {
      save("bap.read.autoNext", autoNext ? "1" : "0");
      set({ autoNext });
    },
    setFollow: (follow) => {
      save("bap.read.follow", follow ? "1" : "0");
      set({ follow });
    },
    clearAutoStart: () => set({ autoStart: null }),
  };
});

// Chrome keeps talking after a reload unless it is told to stop.
if (typeof window !== "undefined") window.addEventListener("pagehide", silence);
