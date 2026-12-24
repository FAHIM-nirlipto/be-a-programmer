import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useMentor } from "@/stores/mentor";
import { usePrefs } from "@/stores/prefs";
import { useReader } from "@/stores/reader";
import { ListenButton } from "./ListenButton";
import { MicButton } from "./MicButton";
import { ReaderBar } from "./ReaderBar";
import { SelectionTools } from "./SelectionTools";

function stubSpeech() {
  const said: string[] = [];
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", {
    getVoices: () => [{ name: "Zira", lang: "en-US", localService: true, voiceURI: "zira" }],
    speak: (u: { text: string }) => said.push(u.text),
    cancel: () => {},
  });
  return said;
}

afterEach(() => {
  act(() => useReader.getState().stop());
  vi.unstubAllGlobals();
});

describe("reading tools", () => {
  it("reads the page, marks the current block and reacts to player and keys", async () => {
    const said = stubSpeech();
    render(
      <MemoryRouter>
        <main id="main">
          <ListenButton source="x" title="Variables" />
          <h1 data-read>Variables</h1>
          <p>Not read.</p>
          <div data-read><p>A named box.</p></div>
        </main>
        <ReaderBar />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Listen" }));
    await screen.findByTestId("reader-bar");
    await act(async () => {});
    expect(screen.getByRole("heading", { name: "Variables" })).toHaveAttribute("data-reading", "text");
    fireEvent.click(screen.getByRole("button", { name: "Next sentence" }));
    expect(screen.getByText("A named box.")).toHaveAttribute("data-reading", "text");
    expect(said).toEqual(["Variables", "A named box."]);
    fireEvent.keyDown(document.body, { key: "k" });
    expect(useReader.getState().status).toBe("paused");
    fireEvent.click(screen.getByRole("button", { name: "Stop and close the player" }));
    expect(screen.queryByTestId("reader-bar")).not.toBeInTheDocument();
    expect(document.querySelector("[data-reading]")).toBeNull();
  });

  it("sends selected lesson text to the mentor", async () => {
    Range.prototype.getBoundingClientRect ??= () => new DOMRect(200, 300, 50, 20);
    render(<><p data-read>A variable is a box.</p><SelectionTools /></>);
    window.getSelection()!.selectAllChildren(screen.getByText("A variable is a box."));
    fireEvent.pointerUp(document);
    fireEvent.click(await screen.findByRole("button", { name: "Ask the mentor" }));
    expect(useMentor.getState().pendingQuestion).toContain("A variable is a box.");
    expect(usePrefs.getState().mentorOpen).toBe(true);
    usePrefs.setState({ mentorOpen: false });
    useMentor.getState().consumeQuestion();
  });

  it("adds spoken words to the text", () => {
    let rec: { onresult?: (e: object) => void; onend?: () => void } = {};
    vi.stubGlobal("webkitSpeechRecognition", class { constructor() { rec = this as typeof rec; } start() {} stop() {} abort() {} });
    function Box() {
      const [v, setV] = useState("Hello");
      return <><output>{v}</output><MicButton value={v} onChange={setV} /></>;
    }
    render(<Box />);
    fireEvent.click(screen.getByRole("button", { name: "Type with your voice" }));
    act(() => rec.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: " big world" }], { isFinal: true })] }));
    expect(screen.getByRole("status")).toHaveTextContent("Hello big world");
    act(() => rec.onend?.());
    expect(screen.getByRole("button", { name: "Type with your voice" })).toHaveAttribute("aria-pressed", "false");
  });
});
