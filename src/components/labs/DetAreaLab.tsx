"use client";

import { useState } from "react";
import { Arrow, Handle, Plane, Tags, planeOf, type V } from "@/components/plane";

// The two columns of a matrix, and the parallelogram between them. Drag a column, or apply one column move and
// compare the determinant before and after. The shape from before the move stays as a dashed outline.

type Pair = [V, V];
const p = planeOf([-8, 8], [-5.5, 5.5], 26);
const START: Pair = [[2, 1], [-1, 2]];
const INK = ["var(--mark-fundamentals)", "var(--mark-regression)"], TEXT = ["var(--c-fundamentals)", "var(--c-regression)"];

const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
export const det = ([u, v]: Pair) => u[0] * v[1] - v[0] * u[1];
export const fits = ([u, v]: Pair) => [u, v, plus(u, v)].every(([x, y]) => Math.abs(x) <= 7.7 && Math.abs(y) <= 5.2);
export const MOVES: { name: string; did: string; go: (s: Pair) => Pair }[] = [
  { name: "Swap the columns", did: "Swapping the columns", go: ([u, v]) => [v, u] },
  { name: "Add column 1 to column 2", did: "Adding column 1 to column 2", go: ([u, v]) => [u, plus(u, v)] },
  { name: "Double column 1", did: "Doubling column 1", go: ([u, v]) => [plus(u, u), v] },
];
const n = (v: number) => (Math.round(v * 100) / 100 || 0).toString().replace("-", "−");
const inside = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
const shape = ([u, v]: Pair) => { const s = plus(u, v); return `M${p.X(0)} ${p.Y(0)}L${p.X(u[0])} ${p.Y(u[1])}L${p.X(s[0])} ${p.Y(s[1])}L${p.X(v[0])} ${p.Y(v[1])}Z`; };

/** a small bent arrow from the first column to the second, the short way round */
function Turn({ u, v }: { u: V; v: V }) {
  const a = Math.atan2(u[1], u[0]), dot = u[0] * v[0] + u[1] * v[1], turn = Math.atan2(det([u, v]), dot), R = 1.15;
  if (Math.hypot(...u) < 1.6 || Math.hypot(...v) < 1.6 || Math.abs(turn) < 0.45 || det([u, v]) === 0) return null;
  const at = (t: number): V => [R * Math.cos(t), R * Math.sin(t)], end = at(a + turn), s = Math.sign(turn);
  const back: V = [end[0] + s * Math.sin(a + turn - s * 0.2) * 0.5, end[1] - s * Math.cos(a + turn - s * 0.2) * 0.5];
  return (
    <g>
      <path d={`M${p.X(at(a)[0])} ${p.Y(at(a)[1])}A${R * p.u} ${R * p.u} 0 0 ${s > 0 ? 0 : 1} ${p.X(end[0])} ${p.Y(end[1])}`} fill="none" stroke="var(--ink)" strokeWidth={2} />
      <Arrow p={p} from={back} to={end} ink="var(--ink)" w={2} />
    </g>
  );
}

export function DetAreaLab() {
  const [pair, setPair] = useState<Pair>(START);
  const [last, setLast] = useState<{ did: string; was: Pair } | null>(null);
  const [warn, setWarn] = useState("");
  const [u, v] = pair, d = det(pair);

  // an arrow stops where the parallelogram would leave the picture
  const drag = (next: Pair) => { if (fits(next)) { setPair(next); setLast(null); setWarn(""); } };
  function move(k: number) {
    const next = MOVES[k].go(pair);
    if (!fits(next)) return setWarn("That would leave the picture. Drag an arrow closer to 0, or start over.");
    setLast({ did: MOVES[k].did, was: pair }); setPair(next); setWarn("");
  }

  return (
    <div className="not-prose">
      <Plane p={p} drag max={520} label={`the columns (${n(u[0])}, ${n(u[1])}) and (${n(v[0])}, ${n(v[1])}) and the parallelogram between them, determinant ${n(d)}`}>
        <path d={shape(pair)} fill={`color-mix(in srgb, var(--mark-${d < 0 ? "neural" : "fundamentals"}) 30%, transparent)`} stroke="var(--border-strong)" strokeWidth={1.5} />
        {last && <path d={shape(last.was)} fill="none" stroke="var(--muted)" strokeWidth={2} strokeDasharray="5 5" />}
        <Turn u={u} v={v} />
        <Arrow p={p} to={u} ink={INK[0]} w={4} />
        <Arrow p={p} to={v} ink={INK[1]} w={4} />
        {Math.abs(d) >= 2 && <text x={p.X((u[0] + v[0]) / 2)} y={p.Y((u[1] + v[1]) / 2) + 7} fontSize={21} fontWeight={750} textAnchor="middle" fill="var(--ink)" style={{ paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 5 }} pointerEvents="none">{n(d)}</text>}
        <Tags p={p} labels={[{ at: u, text: "column 1", gap: 19 }, { at: v, text: "column 2", gap: 19 }]} avoid={Math.abs(d) >= 2 ? [[p.X((u[0] + v[0]) / 2), p.Y((u[1] + v[1]) / 2), n(d).length * 6, 21]] : []} />
        <Handle p={p} at={v} set={(w) => drag([u, w])} label="column 2" ink={INK[1]} />
        <Handle p={p} at={u} set={(w) => drag([w, v])} label="column 1" ink={INK[0]} />
      </Plane>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, justifyContent: "center", marginTop: 6 }}>
        {MOVES.map((m, k) => <button key={m.name} className="btn" onClick={() => move(k)}>{m.name}</button>)}
        <button className="btn btn-fam" onClick={() => { setPair(START); setLast(null); setWarn(""); }}>Start over</button>
      </div>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", alignItems: "center", fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13, fontVariantNumeric: "tabular-nums" }}>
        <span style={{ display: "inline-grid", gridTemplateColumns: "auto auto", gap: "0 14px", textAlign: "right", fontSize: 16, fontWeight: 700, padding: "2px 9px", borderLeft: "2px solid var(--ink)", borderRight: "2px solid var(--ink)", borderRadius: 9 }}>
          {[0, 1].flatMap((i) => [0, 1].map((j) => <span key={`${i}${j}`} style={{ color: TEXT[j] }}>{n(pair[j][i])}</span>))}
        </span>
        <div style={{ flex: "1 1 230px" }}>
          <div><b>{inside(u[0])} · {inside(v[1])} − {inside(v[0])} · {inside(u[1])} = {n(d)}</b></div>
          <div>
            {d === 0 ? "Both columns lie on one line. The plane is squashed flat, and nothing can undo that."
              : `Every area is multiplied by ${n(Math.abs(d))}. From column 1 to column 2 you turn ${d > 0 ? "left, so the sign is +." : "right, so the sign is −. The plane was turned over."}`}
          </div>
          {last && <div style={{ color: "var(--muted)" }}>{last.did}: from {n(det(last.was))} to {n(d)}.</div>}
          {warn && <div style={{ color: "var(--bad)" }}>{warn}</div>}
        </div>
      </div>
    </div>
  );
}
