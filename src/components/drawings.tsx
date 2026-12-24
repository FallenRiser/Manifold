// Trees, graphs and rows of cells, drawn from short strings. Used by the labs and by the problems, so a
// picture in a question and a picture in a lab look the same. Works on the server and in labs.
//
//   tree    "8(3(1,6),10(,14))"      a node, then its left and right child in brackets; either may be empty
//   graph   "A-B B-C:4 C>D:2@0.3"    - both ways, > one way, :weight, @where the weight sits along the edge
//
// The checker reads the same strings out of the page (scripts/math_cases.py, `tree` and `graph`), so what
// is drawn is what was checked. Positions move by plain x / cx attributes, so changes glide.

export type Tone = "on" | "soft" | "warm" | "dim" | undefined;
export type Tree = { v: string; l?: Tree; r?: Tree };

const SKY = "var(--fam, var(--c-metrics))"; // the colour of the track the drawing stands in
const MONO = "ui-monospace, monospace";
const look = (t: Tone, accent: string) =>
  t === "on" ? { fill: accent, stroke: accent, ink: "var(--surface)" }
  : t === "warm" ? { fill: "var(--c-neural)", stroke: "var(--c-neural)", ink: "var(--surface)" }
  : t === "soft" ? { fill: `color-mix(in srgb, ${accent} 22%, var(--surface))`, stroke: accent, ink: "var(--ink)" }
  : { fill: "var(--surface)", stroke: "var(--border-strong)", ink: "var(--ink)" };
const halo: React.CSSProperties = { paintOrder: "stroke", stroke: "var(--ground, var(--surface))", strokeWidth: 4, strokeLinejoin: "round" };
const f1 = (v: number) => Math.round(v * 10) / 10;

// ---- trees -------------------------------------------------------------------------------------

export function parseTree(s: string): Tree | undefined {
  let i = 0;
  const node = (): Tree | undefined => {
    let v = "";
    while (i < s.length && !"(),".includes(s[i])) v += s[i++];
    v = v.trim();
    if (!v) return undefined;
    const t: Tree = { v };
    if (s[i] === "(") {
      i++; t.l = node();
      if (s[i] === ",") { i++; t.r = node(); }
      i++; // the closing bracket
    }
    return t;
  };
  return node();
}

/** An array read as a complete tree: the children of i are 2i + 1 and 2i + 2. */
export const heapTree = (a: (string | number)[], i = 0): Tree | undefined =>
  i < a.length ? { v: String(a[i]), l: heapTree(a, 2 * i + 1), r: heapTree(a, 2 * i + 2) } : undefined;

/** `path` spells the way down from the root: "" is the root, "LR" is left, then right. */
export type TreeSpot = { v: string; path: string; x: number; y: number };

export function treeSpots(t: Tree | undefined): TreeSpot[] {
  const out: TreeSpot[] = [];
  const go = (n: Tree | undefined, path: string) => {
    if (!n) return;
    go(n.l, path + "L");
    out.push({ v: n.v, path, x: out.length, y: path.length });
    go(n.r, path + "R");
  };
  go(t, "");
  return out;
}

export function TreeDraw({ t, label, tone, edgeTone, sub, onPick, accent = SKY, gap = 38, max }: {
  t: string | Tree | undefined;
  /** what the picture shows, for screen readers */
  label: string;
  tone?: (v: string, path: string) => Tone;
  /** the edge above the node at `path` */
  edgeTone?: (path: string) => Tone;
  /** a small note under a node */
  sub?: (v: string, path: string) => string | number | undefined;
  onPick?: (v: string, path: string) => void;
  accent?: string;
  /** pixels between neighbours, left to right */
  gap?: number;
  /** cap on the drawn width */
  max?: number;
}) {
  const spots = treeSpots(typeof t === "string" ? parseTree(t) : t);
  const R = 16, GY = 56, W = Math.max(1, spots.length - 1) * gap + 2 * R + 12, H = Math.max(0, ...spots.map((s) => s.y)) * GY + 2 * R + (sub ? 26 : 10);
  const X = (s: TreeSpot) => f1(R + 6 + s.x * gap + (spots.length === 1 ? gap / 2 : 0)), Y = (s: TreeSpot) => R + 5 + s.y * GY;
  const by = new Map(spots.map((s) => [s.path, s]));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ display: "block", width: "100%", maxWidth: max ?? Math.round(W * 1.15), height: "auto", margin: "0 auto" }} role="img" aria-label={label}>
      {spots.filter((s) => s.path).map((s) => {
        const p = by.get(s.path.slice(0, -1))!, e = edgeTone?.(s.path);
        return <line key={s.path} x1={X(p)} y1={Y(p)} x2={X(s)} y2={Y(s)} stroke={e && e !== "dim" ? look(e, accent).stroke : "var(--border-strong)"} strokeWidth={e && e !== "dim" ? 3 : 1.6} opacity={e === "dim" ? 0.35 : 1} />;
      })}
      {spots.map((s) => {
        const k = tone?.(s.v, s.path), c = look(k, accent), note = sub?.(s.v, s.path);
        return (
          <g key={s.path || "root"} onClick={onPick && (() => onPick(s.v, s.path))} style={onPick ? { cursor: "pointer" } : undefined}>
            {k === "dim" && <circle cx={X(s)} cy={Y(s)} r={R} fill="var(--surface)" />}
            <g opacity={k === "dim" ? 0.45 : 1}>
              <circle cx={X(s)} cy={Y(s)} r={R} fill={c.fill} stroke={c.stroke} strokeWidth={1.8} />
              <text x={X(s)} y={Y(s) + 5} textAnchor="middle" fontSize={s.v.length > 2 ? 12 : 14.5} fontWeight={600} fontFamily={MONO} fill={c.ink}>{s.v}</text>
              {note !== undefined && <text x={X(s)} y={Y(s) + R + 15} textAnchor="middle" fontSize={14} fill="var(--muted)" style={halo}>{note}</text>}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

// ---- graphs ------------------------------------------------------------------------------------

export type Edge = { u: string; v: string; w?: string; one: boolean; at: number };

export const parseEdges = (s: string): Edge[] =>
  s.trim().split(/\s+/).filter(Boolean).map((e) => {
    const m = /^([^->:@]+)([->])([^->:@]+)(?::([^@]+))?(?:@([\d.]+))?$/.exec(e);
    if (!m) throw new Error(`cannot read the edge "${e}"`);
    return { u: m[1], v: m[3], w: m[4], one: m[2] === ">", at: m[5] ? Number(m[5]) : 0.5 };
  });

export function GraphDraw({ g, at, label, tone, edgeTone, sub, noteSize = 12.5, above = [], onPick, accent = SKY, unit = 78, max }: {
  g: string | Edge[];
  /** grid position of every node: { A: [0, 0], B: [1, 0.5] } */
  at: Record<string, [number, number]>;
  label: string;
  tone?: (id: string) => Tone;
  edgeTone?: (u: string, v: string) => Tone;
  /** a small note under a node */
  sub?: (id: string) => string | number | undefined;
  /** how large the notes are written. 14.5 or more if the question is about them */
  noteSize?: number;
  /** nodes whose note goes above instead, because an edge leaves downwards */
  above?: string[];
  onPick?: (id: string) => void;
  accent?: string;
  /** pixels per grid step */
  unit?: number;
  max?: number;
}) {
  const edges = typeof g === "string" ? parseEdges(g) : g;
  const R = 17, xs = Object.values(at).map((p) => p[0]), ys = Object.values(at).map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const pad = sub ? 15 : 8, W = f1((Math.max(...xs) - x0) * unit + 2 * (R + pad)), up = above.length ? 16 : 0, H = f1((Math.max(...ys) - y0) * unit + 2 * R + (sub ? 30 : 14) + up);
  const X = (n: string) => f1((at[n][0] - x0) * unit + R + pad), Y = (n: string) => f1((at[n][1] - y0) * unit + R + 7 + up);
  const both = new Set(edges.filter((e) => e.one).map((e) => `${e.u}>${e.v}`));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ display: "block", width: "100%", maxWidth: max ?? Math.round(W * 1.1), height: "auto", margin: "0 auto" }} role="img" aria-label={label}>
      {edges.map((e) => {
        const k = edgeTone?.(e.u, e.v), on = k && k !== "dim", ink = on ? look(k, accent).stroke : "var(--border-strong)";
        const dx = X(e.v) - X(e.u), dy = Y(e.v) - Y(e.u), len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        const bend = e.one && both.has(`${e.v}>${e.u}`) ? 16 : 0;                     // a pair of opposite arrows
        const sx = X(e.u) + ux * R - uy * bend * 0.4, sy = Y(e.u) + uy * R + ux * bend * 0.4;
        const tip = e.one ? R + 8 : R, tx = X(e.v) - ux * tip - uy * bend * 0.4, ty = Y(e.v) - uy * tip + ux * bend * 0.4;
        const cx = (sx + tx) / 2 - uy * bend, cy = (sy + ty) / 2 + ux * bend;
        const q = (a: number, b: number, c: number) => (1 - e.at) ** 2 * a + 2 * e.at * (1 - e.at) * b + e.at ** 2 * c;
        return (
          <g key={`${e.u}${e.one ? ">" : "-"}${e.v}`} opacity={k === "dim" ? 0.35 : 1}>
            <path d={`M${f1(sx)} ${f1(sy)} Q${f1(cx)} ${f1(cy)} ${f1(tx)} ${f1(ty)}`} fill="none" stroke={ink} strokeWidth={on ? 3.2 : 1.8} />
            {e.one && <path d={`M${f1(tx + ux * 8)} ${f1(ty + uy * 8)} L${f1(tx - ux * 2 - uy * 5)} ${f1(ty - uy * 2 + ux * 5)} L${f1(tx - ux * 2 + uy * 5)} ${f1(ty - uy * 2 - ux * 5)}Z`} fill={ink} />}
            {e.w !== undefined && <text x={f1(q(sx, cx, tx))} y={f1(q(sy, cy, ty) + 5)} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)" style={{ ...halo, strokeWidth: 7 }}>{e.w.replace("-", "−")}</text>}
          </g>
        );
      })}
      {Object.keys(at).map((n) => {
        const k = tone?.(n), c = look(k, accent), note = sub?.(n);
        return (
          <g key={n} onClick={onPick && (() => onPick(n))} style={onPick ? { cursor: "pointer" } : undefined}>
            {k === "dim" && <circle cx={X(n)} cy={Y(n)} r={R} fill="var(--surface)" />}
            <g opacity={k === "dim" ? 0.45 : 1}>
              <circle cx={X(n)} cy={Y(n)} r={R} fill={c.fill} stroke={c.stroke} strokeWidth={1.8} />
              <text x={X(n)} y={Y(n) + 5} textAnchor="middle" fontSize={n.length > 2 ? 12 : 15} fontWeight={600} fill={c.ink}>{n}</text>
              {note !== undefined && <text x={X(n)} y={above.includes(n) ? Y(n) - R - 7 : Y(n) + R + 15} textAnchor="middle" fontSize={noteSize} fill="var(--muted)" style={halo}>{note}</text>}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

// ---- a row of cells ------------------------------------------------------------------------------

export function CellRow({ cells, label, keys, tone, index = true, marks, onPick, accent = SKY, size = 38, max }: {
  /** null draws an empty cell */
  cells: (string | number | null)[];
  label: string;
  /** give each item its own key and it glides to its new place when the order changes */
  keys?: (string | number)[];
  tone?: (i: number) => Tone;
  /** show 0, 1, 2, … under the cells */
  index?: boolean;
  /** pointers under the row: { low: 0, high: 7 } */
  marks?: Record<string, number | undefined>;
  onPick?: (i: number) => void;
  accent?: string;
  size?: number;
  max?: number;
}) {
  const under = new Map<number, string[]>();
  for (const [n, i] of Object.entries(marks ?? {})) if (i !== undefined) under.set(i, [...(under.get(i) ?? []), n]);
  const lo = Math.min(0, ...under.keys()), hi = Math.max(cells.length - 1, ...under.keys());
  const rows = marks ? Math.max(1, ...[...under.values()].map((v) => v.length)) : 0;
  const W = (hi - lo + 1) * size + 8, H = size + 6 + (index ? 17 : 0) + rows * 16 + (rows ? 4 : 0);
  const X = (i: number) => 4 + (i - lo) * size;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ display: "block", width: "100%", maxWidth: max ?? Math.round(W * 1.12), height: "auto" }} role="img" aria-label={label}>
      {cells.map((_, i) => <rect key={`slot${i}`} x={X(i) + 1.5} y={3} width={size - 3} height={size - 3} rx={7} fill="none" stroke="var(--border)" strokeDasharray="3 3" />)}
      {cells.map((v, i) => {
        const k = tone?.(i), c = look(k, accent), s = v === null ? "" : String(v);
        return (
          <g key={keys ? keys[i] : i} opacity={k === "dim" ? 0.35 : 1} onClick={onPick && (() => onPick(i))} style={onPick ? { cursor: "pointer" } : undefined}>
            {(v !== null || k) && <rect x={X(i) + 1.5} y={3} width={size - 3} height={size - 3} rx={7} fill={c.fill} stroke={c.stroke} strokeWidth={1.6} />}
            <text x={X(i) + size / 2} y={3 + size / 2 + 4} textAnchor="middle" fontSize={s.length > 3 ? 11.5 : 15} fontWeight={600} fontFamily={MONO} fill={c.ink}>{s}</text>
          </g>
        );
      })}
      {index && cells.map((_, i) => <text key={`i${i}`} x={X(i) + size / 2} y={size + 16} textAnchor="middle" fontSize={13} fill="var(--muted)">{i}</text>)}
      {[...under].flatMap(([i, names]) => names.map((n, j) => (
        <text key={n} x={X(i) + size / 2} y={size + 6 + (index ? 17 : 0) + 11 + j * 16} textAnchor="middle" fontSize={13} fontWeight={700} fill={accent}>{n}</text>
      )))}
    </svg>
  );
}
