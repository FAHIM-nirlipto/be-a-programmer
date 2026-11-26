export interface TocEntry {
  level: 2 | 3;
  text: string;
}

/** Extracts ## and ### headings from Markdown, ignoring fenced code blocks. Inline Markdown is stripped. */
export function extractToc(markdown: string): TocEntry[] {
  const out: TocEntry[] = [];
  let fence: string | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    const f = /^\s*(```+|~~~+)/.exec(line);
    if (f) {
      if (!fence) fence = f[1]![0]!;
      else if (f[1]![0] === fence) fence = null;
      continue;
    }
    if (fence) continue;
    const h = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (h) {
      const text = h[2]!.replace(/`([^`]*)`/g, "$1").replace(/\*\*|__|\*|_/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim();
      out.push({ level: h[1]!.length as 2 | 3, text });
    }
  }
  return out;
}
