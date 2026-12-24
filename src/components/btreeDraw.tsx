// B+ trees and B-trees, drawn from short strings. Used by the lab, the text and the problems, so they all look the
// same. Works on the server and in labs.
//
//   "30(10 20(5|10 15|20 25)|40(30 35|40 45))"     the keys of a node, then its children in brackets, separated by |
//
// The checker reads the same strings out of the page (scripts/bplus_tree.py), so what is drawn is what was checked.
// The line to a child starts between two keys, because that gap is what the child holds. Positions move by plain
// x attributes, so changes glide.

import type { Tone } from "@/components/drawings";

export type BNode = { k: number[]; c?: BNode[] };

export function parseBTree(s: string): BNode {
  let i = 0;
  const node = (): BNode => {
    let v = "";
    while (i < s.length && !"(|)".includes(s[i])) v += s[i++];
    const k = v.trim().split(/\s+/).filter(Boolean).map(Number);
    if (s[i] !== "(") return { k };
    const c: BNode[] = [];
    do { i++; c.push(node()); } while (s[i] === "|");
    i++; // the closing bracket
    return { k, c };
  };
  return node();
}

const SKY = "var(--fam, var(--c-metrics))"; // the colour of the track the drawing stands in
const H = 27, STEP = 63, GAP = 13, PAD = 4;
const f1 = (v: number) => Math.round(v * 10) / 10;
const look = (t: Tone, accent: string, leaf: boolean) =>
  t === "on" ? { fill: accent, stroke: accent, ink: "var(--surface)" }
  : t === "warm" ? { fill: "var(--c-neural)", stroke: "var(--c-neural)", ink: "var(--surface)" }
  : { fill: t === "soft" ? `color-mix(in srgb, ${accent} 34%, var(--surface))` : leaf ? "var(--surface)" : `color-mix(in srgb, ${accent} 14%, var(--surface))`, stroke: t === "soft" ? accent : "var(--border-strong)", ink: "var(--ink)" };

/** `path` spells the way down: "" is the root, "0" its first child, "02" the third child of that one. */
export type BSpot = { n: BNode; path: string; x: number; y: number; w: number };

/** Leaves from left to right, every other node centred over its children. */
export function btreeSpots(t: BNode): { spots: BSpot[]; W: number; H: number; cell: number } {
  const all: number[] = [], list = (n: BNode) => { all.push(...n.k); n.c?.forEach(list); };
  list(t);
  const cell = Math.max(20, Math.round(Math.max(1, ...all.map((v) => String(v).length)) * 8.8 + 5));
  const spots: BSpot[] = [];
  let right = PAD;
  const go = (n: BNode, path: string): BSpot => {
    const kids = n.c?.map((c, i) => go(c, path + i)), w = Math.max(1, n.k.length) * cell;
    let x = right;
    if (kids) { const a = kids[0], b = kids[kids.length - 1]; x = f1((a.x + a.w / 2 + b.x + b.w / 2 - w) / 2); }
    else right += w + GAP;
    const s = { n, path, x, y: PAD + path.length * STEP, w };
    spots.push(s);
    return s;
  };
  go(t, "");
  return { spots, W: right - GAP + PAD, H: Math.max(...spots.map((s) => s.y)) + H + PAD, cell };
}

export function BTreeDraw({ t, label, tone, edgeTone, chain = true, accent = SKY, max }: {
  t: string | BNode;
  /** what the picture shows, for screen readers */
  label: string;
  /** colours single keys; ignore `key` to colour a whole node */
  tone?: (key: number, path: string) => Tone;
  /** the line above the node at `path` */
  edgeTone?: (path: string) => Tone;
  /** arrows between neighbouring leaves; false for a B-tree */
  chain?: boolean;
  accent?: string;
  /** cap on the drawn width */
  max?: number;
}) {
  const { spots, W, H: height, cell } = btreeSpots(typeof t === "string" ? parseBTree(t) : t);
  const by = new Map(spots.map((s) => [s.path, s])), leaves = spots.filter((s) => !s.n.c);
  // a key keeps its name when it changes places, so it glides there
  const used = new Map<string, number>(), name = (s: string) => { const n = used.get(s) ?? 0; used.set(s, n + 1); return n ? `${s}#${n}` : s; };
  return (
    <svg viewBox={`0 0 ${f1(W)} ${height}`} style={{ display: "block", width: "100%", maxWidth: max ?? Math.round(W * 1.1), height: "auto", margin: "0 auto" }} role="img" aria-label={label}>
      {spots.filter((s) => s.path).map((s) => {
        const p = by.get(s.path.slice(0, -1))!, e = edgeTone?.(s.path), on = e && e !== "dim";
        const x = f1(p.x + Number(s.path.slice(-1)) * cell), ink = on ? look(e, accent, true).stroke : "var(--border-strong)";
        return (
          <g key={name(`line${s.n.c ? "i" : "l"}${s.n.k[0]}`)}>
            <line x1={x} y1={p.y + H} x2={f1(s.x + s.w / 2)} y2={s.y} stroke={ink} strokeWidth={on ? 3 : 1.6} />
            <circle cx={x} cy={p.y + H} r={3} fill={ink} />
          </g>
        );
      })}
      {chain && leaves.slice(1).map((s, i) => {
        const a = f1(leaves[i].x + leaves[i].w + 1.5), y = s.y + H / 2;
        return leaves[i].y === s.y && <path key={name(`to${s.n.k[0]}`)} d={`M${a} ${y} H${f1(a + 6)} M${f1(a + 5)} ${y - 4} L${f1(a + 10)} ${y} L${f1(a + 5)} ${y + 4}Z`} stroke="var(--muted)" strokeWidth={1.5} fill="var(--muted)" />;
      })}
      {spots.flatMap((s) => (s.n.k.length ? s.n.k : [null]).map((v, i) => {
        const k = v === null ? undefined : tone?.(v, s.path), c = look(k, accent, !s.n.c), x = f1(s.x + i * cell);
        return (
          <g key={name(`${s.n.c ? "i" : "l"}${v}`)} opacity={k === "dim" ? 0.35 : 1}>
            <rect x={x} y={s.y} width={cell} height={H} rx={4} fill={c.fill} stroke={c.stroke} strokeWidth={1.6} strokeDasharray={v === null ? "3 3" : undefined} />
            {v !== null && <text x={f1(x + cell / 2)} y={s.y + H / 2 + 5} textAnchor="middle" fontSize={14.5} fontWeight={600} fontFamily="ui-monospace, monospace" fill={c.ink}>{v}</text>}
          </g>
        );
      }))}
    </svg>
  );
}
