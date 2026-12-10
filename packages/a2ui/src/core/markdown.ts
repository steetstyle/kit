// The small Markdown subset the A2UI Text component renders, parsed to a tree both renderers draw.
// No HTML is passed through; links keep only http(s) and mailto URLs.

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong" | "em"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: Inline[] };

export type Block =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: Inline[] }
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "code"; text: string };

const SAFE_URL = /^(https?:|mailto:)/i;

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*\s][^*]*\*)|(_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ type: "text", text: src.slice(last, m.index) });
    const t = m[0];
    if (m[1]) out.push({ type: "code", text: t.slice(1, -1) });
    else if (m[2] || m[3]) out.push({ type: "strong", children: parseInline(t.slice(2, -2)) });
    else if (m[4] || m[5]) out.push({ type: "em", children: parseInline(t.slice(1, -1)) });
    else {
      const [, label, href] = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t) as RegExpExecArray;
      if (SAFE_URL.test(href)) out.push({ type: "link", href, children: parseInline(label) });
      else out.push({ type: "text", text: label });
    }
    last = m.index + t.length;
  }
  if (last < src.length) out.push({ type: "text", text: src.slice(last) });
  return out;
}

/**
 * Headings keep their relative depth but start at `baseLevel`, so "### Title" in a reply under the page's h1 becomes an h2
 * (heading levels must not skip). Pass baseLevel 1 to keep the levels as written.
 */
export function normalizeHeadings(blocks: Block[], baseLevel = 2): Block[] {
  const levels = blocks.filter((b) => b.type === "heading").map((b) => (b as { level: number }).level);
  if (!levels.length) return blocks;
  const min = Math.min(...levels);
  return blocks.map((b) => (b.type === "heading" ? { ...b, level: Math.min(6, baseLevel + b.level - min) as 1 } : b));
}

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "paragraph", children: parseInline(para.join(" ")) });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush();
      const code: string[] = [];
      while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i]);
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      blocks.push({ type: "heading", level: h[1].length as 1, children: parseInline(h[2]) });
      continue;
    }
    const li = /^\s*([-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (li) {
      flush();
      const ordered = /\d/.test(li[1]);
      const prev = blocks[blocks.length - 1];
      if (prev?.type === "list" && prev.ordered === ordered) prev.items.push(parseInline(li[2]));
      else blocks.push({ type: "list", ordered, items: [parseInline(li[2])] });
      continue;
    }
    if (!line.trim()) flush();
    else para.push(line.trim());
  }
  flush();
  return blocks;
}
