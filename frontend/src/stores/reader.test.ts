import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { textSegments } from "@/lib/reader/segments";
import { useReader } from "./reader";

const voice = (name: string, lang: string, localService: boolean) => ({ name, lang, localService, voiceURI: name, default: false }) as SpeechSynthesisVoice;
const ZIRA = voice("Zira", "en-US", true);
const ARIA = voice("Aria Online (Natural)", "en-US", false);
const NABANITA = voice("Nabanita Online (Natural)", "bn-BD", false);

let said: SpeechSynthesisUtterance[];
let voices: SpeechSynthesisVoice[];
const last = () => said[said.length - 1]!;
const fire = (u: SpeechSynthesisUtterance, name: "onstart" | "onend" | "onerror") => (u[name] as unknown as (e: object) => void)({ error: "network" });
const start = (text = "One. Two. Three.", nextUrl?: string) => useReader.getState().start({ key: "k", title: "T", segments: textSegments(text), nextUrl });

beforeEach(() => {
  said = [];
  voices = [ZIRA, ARIA];
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { getVoices: () => voices, speak: (u: SpeechSynthesisUtterance) => said.push(u), cancel: vi.fn() });
});
afterEach(() => {
  useReader.getState().stop();
  useReader.setState({ rate: 1, autoNext: false, autoStart: null, voice: { en: null, bn: null } });
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("read-aloud player", () => {
  it("reads sentence after sentence and closes at the end", async () => {
    await start();
    expect(last().voice).toBe(ARIA);
    fire(last(), "onend");
    fire(last(), "onend");
    expect(said.map((u) => u.text)).toEqual(["One.", "Two.", "Three."]);
    fire(last(), "onend");
    expect(useReader.getState().status).toBe("idle");
  });

  it("resumes the paused sentence and ignores late events of the cancelled one", async () => {
    await start();
    const old = last();
    useReader.getState().toggle();
    fire(old, "onend");
    fire(old, "onerror");
    expect(useReader.getState()).toMatchObject({ status: "paused", index: 0, error: null });
    useReader.getState().toggle();
    expect(last().text).toBe("One.");
    expect(said).toHaveLength(2);
  });

  it("applies a new speed at once", async () => {
    await start();
    useReader.getState().setRate(1.5);
    expect(last()).toMatchObject({ text: "One.", rate: 1.5 });
  });

  it("falls back to an installed voice when the online one fails, then reports failure", async () => {
    await start();
    fire(last(), "onerror");
    expect(last().voice).toBe(ZIRA);
    fire(last(), "onerror");
    expect(useReader.getState()).toMatchObject({ status: "paused", error: "failed" });
  });

  it("notices a voice that never starts", async () => {
    vi.useFakeTimers();
    voices = [ZIRA];
    await start();
    vi.advanceTimersByTime(8000);
    expect(useReader.getState().error).toBe("failed");
  });

  it("gives a slow online voice more time", async () => {
    vi.useFakeTimers();
    await start();
    vi.advanceTimersByTime(20_000);
    expect(useReader.getState()).toMatchObject({ status: "playing", waiting: true });
    fire(last(), "onstart");
    vi.advanceTimersByTime(60_000);
    expect(useReader.getState()).toMatchObject({ status: "playing", waiting: false });
    expect(said).toHaveLength(1);
  });

  it("says so when there is no Bangla voice, and uses one when there is", async () => {
    await start("এটি একটি বাক্স।");
    expect(said).toHaveLength(0);
    expect(useReader.getState().error).toBe("noBangla");
    voices = [ZIRA, NABANITA];
    useReader.getState().toggle();
    expect(last().voice).toBe(NABANITA);
  });

  it("asks for the next lesson only when that option is on", async () => {
    await start("One.", "/learn/b");
    fire(last(), "onend");
    expect(useReader.getState().autoStart).toBeNull();
    useReader.setState({ autoNext: true });
    await start("One.", "/learn/b");
    fire(last(), "onend");
    expect(useReader.getState().autoStart).toBe("/learn/b");
  });
});
