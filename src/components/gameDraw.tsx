import { everyNode, parseGame, type Game } from "@/lib/games";

// A game tree from a short string (src/lib/games.ts): a triangle that points up for MAX, one that points down for MIN, a circle
// for chance or for one of several players, and a box for each end of the game. Works on the server and in labs.

type Tone = "on" | "soft" | "warm" | "dim" | undefined;
const f1 = (v: number) => Math.round(v * 10) / 10;
const minus = (s: string) => s.replace(/-/g, "−");
const halo: React.CSSProperties = { paintOrder: "stroke", stroke: "var(--ground, var(--surface))", strokeWidth: 4, strokeLinejoin: "round" };

export function GameDraw({ t, who, label, note, tone, edgeTone, cut = [], onPick, text, accent = "var(--c-theory)", gap = 40, rise = 66, max, names = true }: {
  t: string;
  /** who moves at depth 0, 1, 2 …, repeated: "max", "min", or any other word for a player */
  who: string[];
  /** what the picture shows, for screen readers */
  label: string;
  /** a word or number beside a node */
  note?: (path: string) => string | undefined;
  tone?: (path: string) => Tone;
  /** the edge above the node at `path` */
  edgeTone?: (path: string) => Tone;
  /** nodes whose edge is crossed out */
  cut?: string[];
  onPick?: (path: string) => void;
  /** what a leaf shows instead of its own text */
  text?: (path: string) => string | undefined;
  accent?: string;
  /** pixels between two ends, left to right */
  gap?: number;
  rise?: number;
  max?: number;
  /** write who moves at the left of each level */
  names?: boolean;
}) {
  const root = parseGame(t), all = everyNode(root), leaves = all.filter((n) => !n.kids.length), wide = Math.max(...leaves.map((l) => l.text.length)) > 3;
  // three numbers or more at an end stand below each other, so that the tree stays narrow enough for a phone
  const pile = Math.max(...leaves.map((l) => l.text.split("/").length)), tall = pile > 2 ? pile : 1;
  const L = names ? 52 : 8, box = wide && tall === 1 ? Math.max(...leaves.map((l) => l.text.length)) * 9 + 8 : 30, step = Math.max(gap, box + 6), W = L + leaves.length * step + 6;
  const deep = Math.max(...all.map((n) => n.depth)), H = 30 + deep * rise + 30 + (tall - 1) * 18;
  const X = new Map<string, number>(), Y = (n: Game) => 26 + n.depth * rise;
  leaves.forEach((l, i) => X.set(l.path, f1(L + (i + 0.5) * step)));
  const place = (n: Game): number => { if (!n.kids.length) return X.get(n.path)!; const xs = n.kids.map(place), x = f1((xs[0] + xs[xs.length - 1]) / 2); X.set(n.path, x); return x; };
  place(root);
  const inner = [...new Set(all.filter((n) => n.kids.length).map((n) => n.depth))];
  const look = (k: Tone) => (k === "on" ? { fill: accent, stroke: accent, ink: "var(--surface)" } : k === "warm" ? { fill: "var(--c-neural)", stroke: "var(--c-neural)", ink: "var(--surface)" } : k === "soft" ? { fill: `color-mix(in srgb, ${accent} 22%, var(--surface))`, stroke: accent, ink: "var(--ink)" } : { fill: "var(--surface)", stroke: "var(--border-strong)", ink: "var(--ink)" });
  // a tree with many ends scrolls sideways on a phone, so that its numbers stay readable
  return (
    <div style={{ overflowX: "auto", overflowY: "hidden" }}>
    <svg viewBox={`0 0 ${f1(W)} ${H}`} role={onPick ? "group" : "img"} aria-label={label} style={{ display: "block", width: "100%", minWidth: Math.round(W * 0.69), maxWidth: max ?? Math.round(W), height: "auto", margin: "8px auto" }}>
      {names && inner.map((d) => { const n = all.find((m) => m.depth === d && m.kids.length)!; const w = n.chance ? "chance" : who[d % who.length]; return <text key={d} x={2} y={Y(n) + 5} fontSize={16} fontWeight={650} fill="var(--muted)">{w === "max" || w === "min" ? w.toUpperCase() : w}</text>; })}
      {all.flatMap((n) => n.kids.map((k) => {
        const e = edgeTone?.(k.path), x1 = X.get(n.path)!, x2 = X.get(k.path)!, y1 = Y(n) + (n.chance || !["max", "min"].includes(who[n.depth % who.length]) ? 15 : 13), y2 = Y(k) - 15, gone = cut.includes(k.path), mx = f1((x1 + x2) / 2), my = f1((y1 + y2) / 2);
        return (
          <g key={k.path}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={e === "on" ? accent : e === "warm" ? "var(--c-neural)" : "var(--border-strong)"} strokeWidth={e && e !== "dim" ? 3.4 : 1.7} opacity={e === "dim" || gone ? 0.45 : 1} />
            {gone && <path d={`M${mx - 9} ${my + 4}L${mx + 9} ${my - 4}`} stroke="var(--bad)" strokeWidth={3.2} strokeLinecap="round" />}
            {k.p !== undefined && <text x={f1(x1 + (x2 - x1) * 0.64)} y={f1(y1 + (y2 - y1) * 0.64 + 5)} fontSize={16} fontWeight={600} textAnchor="middle" fill="var(--ink)" style={halo}>{k.p}</text>}
          </g>
        );
      }))}
      {all.map((n) => {
        const x = X.get(n.path)!, y = Y(n), k = tone?.(n.path), c = look(k), w = who[n.depth % who.length], pick = onPick && !n.kids.length ? () => onPick(n.path) : undefined, shown = text?.(n.path) ?? n.text;
        const said = n.kids.length ? shown : shown.includes("/") ? `(${minus(shown.split("/").join(", "))})` : minus(shown), side = note?.(n.path);
        return (
          <g key={n.path || "root"} onClick={pick} style={pick ? { cursor: "pointer" } : undefined}>
            {k === "dim" && <circle cx={x} cy={y} r={14} fill="var(--ground, var(--surface))" />}
            <g opacity={k === "dim" ? 0.4 : 1}>
              {!n.kids.length ? <rect x={f1(x - box / 2)} y={y - 14} width={box} height={28 + (tall - 1) * 18} rx={6} fill={c.fill} stroke={c.stroke} strokeWidth={1.7} />
                : n.chance || (w !== "max" && w !== "min") ? <circle cx={x} cy={y} r={15} fill={c.fill} stroke={c.stroke} strokeWidth={1.8} />
                : <path d={w === "max" ? `M${x} ${y - 19}L${x + 20} ${y + 14}H${x - 20}Z` : `M${x} ${y + 17}L${x + 20} ${y - 16}H${x - 20}Z`} fill={c.fill} stroke={c.stroke} strokeWidth={1.8} strokeLinejoin="round" />}
              {tall > 1 && !n.kids.length && shown.split("/").map((v, i) => <text key={i} x={x} y={y + 5 + i * 18} fontSize={16} fontWeight={650} textAnchor="middle" fill={c.ink}>{minus(v)}</text>)}
              {(tall === 1 || n.kids.length > 0) && <text x={x} y={n.kids.length && w === "min" && !n.chance ? y + 1 : n.kids.length && w === "max" && !n.chance ? y + 9 : y + 5} fontSize={wide && !n.kids.length ? 15 : 16} fontWeight={650} textAnchor="middle" fill={c.ink}>{said}</text>}
            </g>
            {side !== undefined && <text x={x + (n.kids.length ? 23 : 0)} y={n.kids.length ? y - 9 : y + 29} fontSize={15} fontWeight={700} textAnchor={n.kids.length ? "start" : "middle"} fill={k === "dim" ? "var(--muted)" : accent} style={halo}>{minus(side)}</text>}
          </g>
        );
      })}
    </svg>
    </div>
  );
}
