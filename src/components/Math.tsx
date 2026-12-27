import katex from "katex";

// Server-rendered KaTeX. renderToString runs at build/SSR time, so the output is
// deterministic HTML with zero client JS and no hydration mismatch. throwOnError is off
// so a typo degrades to red source text instead of crashing the page.
function render(tex: string, displayMode: boolean) {
  const html = katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: false,
    output: "htmlAndMathml",
  });
  return displayMode ? breakAtRelations(html) : html;
}

/** the direct children of the element that opens right before `from`, as strings, and where that element closes */
function children(html: string, from: number): { list: string[]; end: number } {
  const list: string[] = [], tag = /<(\/?)span/g;
  let depth = 0, start = from;
  tag.lastIndex = from;
  for (let m = tag.exec(html); m; m = tag.exec(html)) {
    if (!m[1]) { if (depth++ === 0) start = m.index; continue; }
    if (depth === 0) return { list, end: m.index };
    if (--depth === 0) list.push(html.slice(start, m.index + 7));
  }
  return { list: [], end: from };
}

// KaTeX cuts a formula into pieces after every =, + and so on, and a line may break between any two of them. On a phone
// a break after = reads far better than one inside a sum. So everything up to and including a relation becomes one group:
// a group moves to the next line as a whole, and only breaks inside when it's wider than the line by itself.
function breakAtRelations(html: string): string {
  const open = '<span class="katex-html" aria-hidden="true">', at = html.indexOf(open);
  if (at < 0) return html;
  const { list, end } = children(html, at + open.length);
  if (list.length < 3 || !list.every((b) => b.startsWith('<span class="base">'))) return html;
  const groups = [""];
  let size = [0];
  list.forEach((b, i) => {
    groups[groups.length - 1] += b; size[size.length - 1] += 1;
    const inside = children(b, 19).list.filter((c) => !c.startsWith('<span class="mspace"'));
    if (i < list.length - 1 && inside[inside.length - 1]?.startsWith('<span class="mrel')) { groups.push(""); size = [...size, 0]; }
  });
  return html.slice(0, at + open.length) + groups.map((g, i) => (size[i] > 1 ? `<span class="rel">${g}</span>` : g)).join("") + html.slice(end);
}

// Inline math: <M>{String.raw`R^2 = 1 - \frac{SSR}{SST}`}</M>
export function M({ children }: { children: string }) {
  // a long inline formula cannot wrap, so on a phone it scrolls inside its own line (globals.css .m-long)
  return <span className={children.length > 44 ? "m-long" : undefined} dangerouslySetInnerHTML={{ __html: render(children, false) }} />;
}

// Several equations set side by side with \qquad, cut where the \qquads are. Only the outermost ones count: one inside
// braces, an environment or a \left \right pair belongs to its equation. A size or colour switch would lose its reach, so
// those stay whole.
export function pieces(tex: string): string[] {
  if (!tex.includes("\\qquad") || /\\(small|footnotesize|scriptsize|large|Large|color|textcolor|tag)\b/.test(tex)) return [tex];
  const out = [""];
  let depth = 0;
  for (const part of tex.split(/(\\qquad(?![a-zA-Z])|\\begin\{|\\end\{|\\left(?![a-zA-Z])|\\right(?![a-zA-Z])|\\[{}]|[{}])/)) {
    if (part === "\\qquad" && depth === 0) { out.push(""); continue; }
    if (part === "\\begin{") depth += 1;               // its closing brace takes one off, so count both
    if (part === "\\begin{" || part === "\\end{" || part === "{" || part === "\\left") depth += 1;
    if (part === "\\end{") depth -= 1;
    if (part === "}" || part === "\\right") depth -= 1;
    out[out.length - 1] += part;
  }
  return depth === 0 ? out.map((s) => s.replace(/^(\s|\\quad(?![a-zA-Z])|\\[;,])+|(\s|\\quad(?![a-zA-Z]))+$/g, "")).filter(Boolean) : [tex];
}

// Display (centered block) math, styled to match the old mathBlock panel. Side-by-side equations go onto lines of their
// own when there isn't room (.math-row in globals.css), so nothing hides off the edge of a phone.
export function MathBlock({ children, tight = false }: { children: string; /** less air, for the steps of an example */ tight?: boolean }) {
  const parts = pieces(children), air: React.CSSProperties = tight ? { padding: "3px 16px", margin: "6px 0 4px", borderRadius: 11 } : { padding: "14px 18px", margin: "0.9rem 0 1.3rem", borderRadius: 14 };
  if (parts.length > 1) {
    return (
      <div className={`math-row${tight ? " math-tight" : ""}`} style={{ background: "var(--canvas)", border: "1px solid var(--border)", ...air, overflowX: "auto", color: "var(--ink)" }}>
        {parts.map((p, i) => <div key={i} dangerouslySetInnerHTML={{ __html: render(p, true) }} />)}
      </div>
    );
  }
  return (
    <div
      className={tight ? "math-tight" : undefined}
      style={{
        background: "var(--canvas)",
        border: "1px solid var(--border)",
        ...air,
        overflowX: "auto",
        color: "var(--ink)",
      }}
      dangerouslySetInnerHTML={{ __html: render(children, true) }}
    />
  );
}
