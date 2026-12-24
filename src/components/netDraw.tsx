import { M } from "@/components/Math";
import { parseNet, rowsFor } from "@/lib/bayes";

// A Bayesian network from two short strings: `net` says who listens to whom (src/lib/bayes.ts), and `rows` where everything
// stands, "R . W / . J ." being two rows of a grid. NetTables shows the tables of the same string, so that a picture, its tables and
// the checker can't disagree. Works on the server and in labs.

type Tone = "on" | "soft" | "warm" | "dim" | undefined;
const ORCHID = "var(--c-theory)";
const f1 = (v: number) => Math.round(v * 10) / 10;
const halo: React.CSSProperties = { paintOrder: "stroke", stroke: "var(--ground, var(--surface))", strokeWidth: 4, strokeLinejoin: "round" };

/** "R rain, W road works" as { R: "rain", W: "road works" } */
export const wordsOf = (s?: string): Record<string, string> =>
  Object.fromEntries((s ?? "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => [x[0], x.slice(1).trim()]));

export function NetDraw({ net, rows, words, seen = [], label, tone, edgeTone, note, fill, extra = [], onPick, accent = ORCHID, gap, rise = 72, max }: {
  net: string;
  rows: string;
  /** what the letters stand for. With words, a letter stands in a pill beside its word */
  words?: string;
  /** what has been seen: filled in */
  seen?: string[];
  /** what the picture shows, for screen readers */
  label: string;
  tone?: (v: string) => Tone;
  edgeTone?: (u: string, v: string) => Tone;
  /** a short line under a variable */
  note?: (v: string) => string | undefined;
  /** fills a variable from the left, 0 to 1 */
  fill?: (v: string) => number | undefined;
  /** lines without an arrowhead, such as "RW" */
  extra?: string[];
  onPick?: (v: string) => void;
  accent?: string;
  /** pixels between two columns */
  gap?: number;
  rise?: number;
  max?: number;
}) {
  const vars = parseNet(net), w = wordsOf(words), grid = rows.split("/").map((x) => x.trim().split(/\s+/)), at = new Map<string, [number, number]>();
  grid.forEach((cells, y) => cells.forEach((v, x) => { if (v !== ".") at.set(v, [x, y]); }));
  const wide = (v: string) => (w[v] ? 27 + w[v].length * 7.5 : 34), cols = Math.max(...grid.map((g) => g.length));
  const big = Math.max(...vars.map((v) => wide(v.name))), step = gap ?? (words ? Math.max(62, big * 0.62 + 18) : 62);
  // the outermost pills decide how much room is needed at the sides
  const left = Math.max(...vars.map((v) => wide(v.name) / 2 - at.get(v.name)![0] * step)) + 4, right = Math.max(...vars.map((v) => at.get(v.name)![0] * step + wide(v.name) / 2)) + 4;
  const W = f1(left + right), H = (grid.length - 1) * rise + 34 + 8 + (note ? 20 : 0);
  const X = (v: string) => f1(at.get(v)![0] * step + left), Y = (v: string) => at.get(v)![1] * rise + 21;
  // where the line from (0, 0) in direction (dx, dy) leaves a pill
  const edge = (v: string, dx: number, dy: number) => {
    const h = wide(v) / 2 - 17, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    if (Math.abs(uy) > 0.02 && Math.abs((ux / uy) * 17) <= h) return 17 / Math.abs(uy);
    const cx = Math.sign(ux) * h, b = ux * cx, q = Math.sqrt(Math.max(0, 17 * 17 - (cx * cx - b * b)));
    return b + q;
  };
  const look = (k: Tone) => (k === "on" ? { fill: accent, stroke: accent, ink: "var(--surface)" } : k === "warm" ? { fill: "var(--c-neural)", stroke: "var(--c-neural)", ink: "var(--surface)" } : k === "soft" ? { fill: `color-mix(in srgb, ${accent} 22%, var(--surface))`, stroke: accent, ink: "var(--ink)" } : { fill: "var(--surface)", stroke: "var(--border-strong)", ink: "var(--ink)" });
  const lines = [...vars.flatMap((v) => v.parents.map((u) => ({ u, v: v.name, tip: true }))), ...extra.map((e) => ({ u: e[0], v: e[1], tip: false }))];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role={onPick ? "group" : "img"} aria-label={label} style={{ display: "block", width: "100%", maxWidth: max ?? Math.round(W * 1.08), height: "auto", margin: "10px auto" }}>
      {lines.map(({ u, v, tip }) => {
        const dx = X(v) - X(u), dy = Y(v) - Y(u), len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, k = edgeTone?.(u, v), on = k && k !== "dim";
        const a = edge(u, dx, dy) + 1, b = edge(v, -dx, -dy) + (tip ? 9 : 1), ink = on ? look(k).stroke : tip ? "var(--border-strong)" : "var(--c-neural)";
        const x1 = X(u) + ux * a, y1 = Y(u) + uy * a, x2 = X(v) - ux * b, y2 = Y(v) - uy * b;
        return (
          <g key={`${u}${tip ? ">" : "-"}${v}`} opacity={k === "dim" ? 0.3 : 1}>
            <line x1={f1(x1)} y1={f1(y1)} x2={f1(x2)} y2={f1(y2)} stroke={ink} strokeWidth={on || !tip ? 3 : 1.9} strokeDasharray={tip ? undefined : "6 4"} />
            {tip && <path d={`M${f1(x2 + ux * 8)} ${f1(y2 + uy * 8)}L${f1(x2 - ux * 2 - uy * 5.5)} ${f1(y2 - uy * 2 + ux * 5.5)}L${f1(x2 - ux * 2 + uy * 5.5)} ${f1(y2 - uy * 2 - ux * 5.5)}Z`} fill={ink} />}
          </g>
        );
      })}
      {vars.map(({ name: v }) => {
        const x = X(v), y = Y(v), b = wide(v), k = tone?.(v) ?? (seen.includes(v) ? "on" : undefined), c = look(k), part = fill?.(v), say = note?.(v), pick = onPick && (() => onPick(v));
        return (
          <g key={v} role={pick ? "button" : undefined} tabIndex={pick ? 0 : undefined} aria-label={pick ? `${v}${w[v] ? `, ${w[v]}` : ""}${say ? `, ${say}` : ""}` : undefined} onClick={pick}
            onKeyDown={pick && ((e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } })} style={pick ? { cursor: "pointer" } : undefined}>
            {k === "dim" && <rect x={f1(x - b / 2)} y={y - 17} width={b} height={34} rx={17} fill="var(--ground, var(--surface))" />}
            <g opacity={k === "dim" ? 0.4 : 1}>
              <rect x={f1(x - b / 2)} y={y - 17} width={b} height={34} rx={17} fill={part === undefined ? c.fill : "var(--surface)"} stroke={c.stroke} strokeWidth={1.9} />
              {part !== undefined && <><clipPath id={`pill-${v}-${Math.round(b)}`}><rect x={f1(x - b / 2 + 1)} y={y - 16} width={b - 2} height={32} rx={16} /></clipPath>
                <rect x={f1(x - b / 2 + 1)} y={y - 16} width={f1((b - 2) * part)} height={32} clipPath={`url(#pill-${v}-${Math.round(b)})`} fill={k === "on" ? accent : `color-mix(in srgb, ${accent} 30%, var(--surface))`} /></>}
              {w[v] ? (
                <text x={x} y={y + 5} textAnchor="middle" fontSize={14.5} fill={part !== undefined && k === "on" && part < 0.5 ? "var(--ink)" : c.ink}><tspan fontWeight={750}>{v}</tspan>{" "}{w[v]}</text>
              ) : <text x={x} y={y + 5.5} textAnchor="middle" fontSize={16} fontWeight={650} fill={c.ink}>{v}</text>}
            </g>
            {say !== undefined && <text x={x} y={y + 33} textAnchor="middle" fontSize={14.5} fontWeight={650} fill="var(--ink)" style={halo}>{say}</text>}
          </g>
        );
      })}
    </svg>
  );
}

const cell: React.CSSProperties = { padding: "4px 10px", textAlign: "center", borderBottom: "1px solid var(--border)" };
const tidy = (v: number) => String(Math.round(v * 1e6) / 1e6);

/** The tables of a network, side by side: for every combination of the parents, the chance of "yes". */
export function NetTables({ net, only, accent = ORCHID }: {
  net: string;
  /** show just these variables */
  only?: string[];
  accent?: string;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 22px", alignItems: "flex-start", margin: "1rem 0" }}>
      {parseNet(net).filter((v) => !only || only.includes(v.name)).map((v) => {
        const head = <M>{v.parents.length ? `P(${v.name} \\mid ${v.parents.join(", ")})` : `P(${v.name})`}</M>;
        return (
          <table key={v.name} style={{ borderCollapse: "collapse", fontSize: 14.5, color: "var(--ink)" }}>
            <thead><tr>{v.parents.map((q) => <th key={q} style={{ ...cell, borderBottom: "1.5px solid var(--border-strong)" }}><M>{q}</M></th>)}<th style={{ ...cell, borderBottom: "1.5px solid var(--border-strong)", whiteSpace: "nowrap" }}>{head}</th></tr></thead>
            <tbody>
              {rowsFor(v.parents).map((row, i) => (
                <tr key={i}>
                  {row.map((b, j) => <td key={j} style={{ ...cell, color: b ? "var(--ink)" : "var(--muted)" }}>{b ? "yes" : "no"}</td>)}
                  <td style={{ ...cell, fontWeight: 650, color: accent }}>{tidy(v.p[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
    </div>
  );
}

/** "A B | C D" in words: A and B are independent, given C and D. The checker reads the same string. */
export function Ind({ of }: { of: string }) {
  const [ends, seen = ""] = of.split("|"), [a, b] = ends.trim().split(/\s+/), z = seen.trim().split(/\s+/).filter(Boolean);
  return <><M>{a}</M> and <M>{b}</M> are independent{z.length > 0 && <>, given {z.map((v, i) => <span key={v}>{i === 0 ? "" : i === z.length - 1 ? " and " : ", "}<M>{v}</M></span>)}</>}</>;
}

/** One table about some variables, "AB: 2 1 3 4", with a row for every combination. It needn't add up to anything. */
export function FactorTable({ of, name = "f", accent = ORCHID }: { of: string; name?: string; accent?: string }) {
  const [head, nums] = of.split(":"), vs = [...head.trim()], p = nums.trim().split(/\s+/);
  return (
    <table style={{ borderCollapse: "collapse", fontSize: 14.5, color: "var(--ink)", margin: 0, width: "auto" }}>
      <thead><tr>{vs.map((v) => <th key={v} style={{ ...cell, borderBottom: "1.5px solid var(--border-strong)" }}><M>{v}</M></th>)}<th style={{ ...cell, borderBottom: "1.5px solid var(--border-strong)", whiteSpace: "nowrap" }}><M>{`${name}(${vs.join(", ")})`}</M></th></tr></thead>
      <tbody>{rowsFor(vs).map((row, i) => <tr key={i}>{row.map((b, j) => <td key={j} style={{ ...cell, color: b ? "var(--ink)" : "var(--muted)" }}>{b ? "yes" : "no"}</td>)}<td style={{ ...cell, fontWeight: 650, color: accent }}>{p[i]}</td></tr>)}</tbody>
    </table>
  );
}
/** tables next to each other, and below each other on a phone */
export const SideBySide = ({ children }: { children: React.ReactNode }) => <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 30px", alignItems: "flex-start", margin: "1rem 0" }}>{children}</div>;
