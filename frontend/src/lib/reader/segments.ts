/**
 * Turns rendered lesson content into short pieces a speech engine can say one after another.
 * Works on the DOM (not on Markdown), so what is heard is what is shown, and every piece can be highlighted.
 */

export interface Segment {
  text: string;
  /** Voice needed: Bangla if the piece contains Bangla letters, otherwise English. */
  lang: "en" | "bn";
  /** Block the text comes from; null for free text such as a selection. */
  el: HTMLElement | null;
  /** DOM range for characters [start, end) of `text`; null when there is nothing to highlight. */
  range: (start: number, end: number) => Range | null;
}

export interface SegmentLabels {
  code: string;
  diagram: string;
}

const BANGLA = /[\u0980-\u09FF]/;
const SPEAKABLE = /[\p{L}\p{N}]/u;
const ABBREVIATION = /(?:^|[\s(])(?:e\.g|i\.e|vs|mr|mrs|dr|approx|fig)\.$/i;
const MAX_LENGTH = 220;

export const hasBangla = (text: string) => BANGLA.test(text);

/** Sentence boundaries as trimmed [start, end) offsets. Long sentences are cut: some engines stop after ~15 seconds. */
export function splitSentences(text: string, max = MAX_LENGTH): [number, number][] {
  const out: [number, number][] = [];
  const push = (from: number, to: number) => {
    let start = from;
    let end = to;
    while (start < end && /\s/.test(text[start]!)) start++;
    while (end > start && /\s/.test(text[end - 1]!)) end--;
    while (end - start > max) {
      const part = text.slice(start, start + max);
      const comma = Math.max(part.lastIndexOf(", "), part.lastIndexOf("; "), part.lastIndexOf(": "));
      const space = part.lastIndexOf(" ");
      const cut = comma > max / 3 ? comma + 1 : space > 0 ? space : max;
      out.push([start, start + cut]);
      start += cut;
      while (start < end && /\s/.test(text[start]!)) start++;
    }
    if (SPEAKABLE.test(text.slice(start, end))) out.push([start, end]);
  };
  let from = 0;
  for (const m of text.matchAll(/[.!?\u0964]+["')\]\u201d\u2019]*(?=\s|$)/g)) {
    const end = m.index + m[0].length;
    const soFar = text.slice(from, end);
    if (ABBREVIATION.test(soFar) || /^\s*\d+\.$/.test(soFar)) continue;
    push(from, end);
    from = end;
  }
  push(from, text.length);
  return out;
}

interface Piece {
  node: Text;
  at: number;
}

/** Text of one block, remembering which text node every character came from. */
class Run {
  text = "";
  private pieces: Piece[] = [];

  add(node: Text) {
    this.pieces.push({ node, at: this.text.length });
    this.text += node.data.replace(/\s/g, " "); // same length, so offsets stay valid
  }

  gap(text: string) {
    this.text += text;
  }

  flush(el: HTMLElement, out: Segment[]) {
    const { pieces, text } = this;
    for (const [start, end] of splitSentences(text)) {
      const sentence = text.slice(start, end);
      out.push({
        text: sentence,
        lang: hasBangla(sentence) ? "bn" : "en",
        el,
        range: (from, to) => toRange(pieces, start + from, Math.min(end, start + to)),
      });
    }
    this.text = "";
    this.pieces = [];
  }
}

function toRange(pieces: Piece[], start: number, end: number): Range | null {
  const hit = pieces.filter((p) => p.at < end && p.at + p.node.length > start);
  const first = hit[0];
  const last = hit[hit.length - 1];
  if (!first || !last || !first.node.isConnected || !last.node.isConnected) return null;
  const range = document.createRange();
  range.setStart(first.node, Math.max(0, start - first.at));
  range.setEnd(last.node, Math.min(last.node.length, end - last.at));
  return range;
}

const BLOCKS = new Set(["P", "DIV", "SECTION", "ARTICLE", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "BLOCKQUOTE", "TABLE", "THEAD", "TBODY", "HR", "DL", "DT", "DD"]);
const SKIP = new Set(["BUTTON", "SVG", "SCRIPT", "STYLE", "INPUT", "TEXTAREA", "SELECT"]);

export function collectSegments(roots: Iterable<HTMLElement>, labels: SegmentLabels): Segment[] {
  const out: Segment[] = [];

  const inline = (node: Node, run: Run) => {
    if (node instanceof Text) run.add(node);
    else if (node instanceof Element && !skipped(node)) {
      if (node.tagName === "BR") run.gap(" ");
      node.childNodes.forEach((c) => inline(c, run));
    }
  };

  const visit = (el: HTMLElement) => {
    const run = new Run();
    for (const child of Array.from(el.childNodes)) {
      if (!(child instanceof HTMLElement)) {
        if (child instanceof Text) run.add(child);
        continue;
      }
      if (skipped(child)) continue;
      if (child.dataset.code !== undefined || child.tagName === "PRE") {
        run.flush(el, out);
        const text = child.dataset.code === "text" ? labels.diagram : labels.code;
        out.push({ text, lang: hasBangla(text) ? "bn" : "en", el: child, range: () => null });
      } else if (child.tagName === "TR") {
        const row = new Run();
        Array.from(child.children).forEach((cell, i) => {
          if (i > 0) row.gap(", ");
          inline(cell, row);
        });
        row.flush(child, out);
      } else if (BLOCKS.has(child.tagName)) {
        run.flush(el, out);
        visit(child);
      } else inline(child, run);
    }
    run.flush(el, out);
  };

  for (const root of roots) visit(root);
  return out;
}

function skipped(el: Element) {
  return SKIP.has(el.tagName.toUpperCase()) || el.getAttribute("aria-hidden") === "true";
}

export function textSegments(text: string): Segment[] {
  const flat = text.replace(/\s+/g, " ");
  return splitSentences(flat).map(([a, b]) => {
    const sentence = flat.slice(a, b);
    return { text: sentence, lang: hasBangla(sentence) ? "bn" : "en", el: null, range: () => null };
  });
}
