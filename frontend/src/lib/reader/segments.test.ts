import { describe, expect, it } from "vitest";
import { collectSegments, splitSentences, textSegments } from "./segments";

const labels = { code: "Code here.", diagram: "Diagram here." };
const cut = (text: string, max?: number) => splitSentences(text, max).map(([a, b]) => text.slice(a, b));

function dom(html: string) {
  const root = document.createElement("div");
  root.innerHTML = html;
  document.body.append(root);
  return root;
}

describe("splitSentences", () => {
  it("splits English and Bangla, but not at abbreviations, decimals or list numbers", () => {
    expect(cut("Use a list, e.g. names. It costs 3.14! Done?")).toEqual(["Use a list, e.g. names.", "It costs 3.14!", "Done?"]);
    expect(cut("এটি একটি বাক্স। নাম দিন।")).toEqual(["এটি একটি বাক্স।", "নাম দিন।"]);
    expect(cut("1. First step")).toEqual(["1. First step"]);
  });

  it("cuts long sentences at spaces without losing words", () => {
    const text = Array.from({ length: 90 }, (_, i) => `word${i}`).join(" ");
    const parts = cut(text, 100);
    expect(parts.every((p) => p.length <= 100)).toBe(true);
    expect(parts.join(" ")).toBe(text);
  });

  it("drops pieces with nothing to say", () => {
    expect(cut("--- ... !")).toEqual([]);
  });
});

describe("collectSegments", () => {
  it("reads blocks in order, announces code and joins table rows", () => {
    const root = dom(
      `<h2>Title</h2><p>One <code>int</code>
       box. Two.</p><div data-code="java"><button>Copy</button><pre>int x;</pre></div><div data-code="text"><pre>+--+</pre></div>
       <ul><li>Outer<ul><li>Inner</li></ul></li></ul><table><tbody><tr><td>int</td><td>whole</td></tr></tbody></table>`,
    );
    expect(collectSegments([root], labels).map((s) => s.text.replace(/\s+/g, " "))).toEqual([
      "Title", "One int box.", "Two.", "Code here.", "Diagram here.", "Outer", "Inner", "int, whole",
    ]);
  });

  it("maps a word back to the text on the page, across inline elements", () => {
    const [, second] = collectSegments([dom("<p>First one. A <strong>named</strong> box.</p>")], labels);
    expect(second!.range(0, second!.text.length)?.toString()).toBe("A named box.");
    expect(second!.range(2, 7)?.toString()).toBe("named");
  });

  it("chooses the language per sentence", () => {
    expect(textSegments("Hello there. ভেরিয়েবল একটি বাক্স।").map((s) => s.lang)).toEqual(["en", "bn"]);
  });
});
