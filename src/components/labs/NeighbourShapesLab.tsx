"use client";

import { useState } from "react";
import { Handle, Plane, planeOf, Tags, type V } from "@/components/plane";

// A query point among twelve labelled ones. Three ways to measure distance, and the outline of everything that is as close as
// the last voter: a diamond, a circle or a square. Votes and distances are computed from the points.

export type Row = [number, number, 0 | 1];
export const ROWS: Row[] = [[1, 1, 0], [2, 4, 0], [3, 2.5, 0], [4.5, 5.5, 0], [6, 1.5, 0], [6.5, 4, 0], [2.5, 6, 1], [5, 3, 1], [8, 2.5, 1], [8.5, 5, 1], [7, 6.5, 1], [4, 0.5, 1]];
export const WAYS = { Manhattan: (a: number, b: number) => a + b, Euclid: (a: number, b: number) => Math.hypot(a, b), "largest difference": (a: number, b: number) => Math.max(a, b) } as const;
export type Way = keyof typeof WAYS;
/** all rows, nearest first; rows at the same distance keep their order in the list */
export const ranked = (q: V, way: Way) => ROWS.map((r, i) => ({ i, d: Math.round(WAYS[way](Math.abs(r[0] - q[0]), Math.abs(r[1] - q[1])) * 1e6) / 1e6 })).sort((a, b) => a.d - b.d || a.i - b.i);

const p = planeOf([0, 10], [0, 7.5], 44);
const INK = ["var(--mark-regression)", "var(--mark-neural)"], TEXT = ["var(--c-regression)", "var(--c-neural)"], NAME = ["blue", "orange"];
const show = (v: number) => (Math.round(v * 100) / 100).toString();
const r1 = (v: number) => Math.round(v * 10) / 10;

export function NeighbourShapesLab() {
  const [q, setQ] = useState<V>([5, 4.5]);
  const [k, setK] = useState(3);
  const [way, setWay] = useState<Way>("Euclid");
  const all = ranked(q, way), near = all.slice(0, k), r = near[k - 1].d, votes = [0, 1].map((c) => near.filter((n) => ROWS[n.i][2] === c).length);
  const tie = all[k] && all[k].d === r, wins = votes[0] > votes[1] ? 0 : 1;
  const [cx, cy, R] = [p.X(q[0]), p.Y(q[1]), r1(r * p.u)];
  const shape = way === "Euclid" ? <circle cx={cx} cy={cy} r={R} /> : way === "Manhattan" ? <path d={`M${r1(cx - R)} ${cy}L${cx} ${r1(cy - R)}L${r1(cx + R)} ${cy}L${cx} ${r1(cy + R)}Z`} /> : <rect x={r1(cx - R)} y={r1(cy - R)} width={r1(2 * R)} height={r1(2 * R)} />;
  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-classification)" }}>
        {(Object.keys(WAYS) as Way[]).map((w) => <button key={w} className={`pick${way === w ? " on" : ""}`} style={way === w ? undefined : { background: "var(--surface-2)" }} aria-pressed={way === w} onClick={() => setWay(w)}>{w}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>neighbours that vote: <b>k = {k}</b>
        <input type="range" min={1} max={11} step={2} value={k} onChange={(e) => setK(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-classification)", marginTop: 4 }} />
      </label>
      <Plane p={p} drag still max={480} label={`twelve labelled points and a query at ${show(q[0])}, ${show(q[1])}; its ${k} nearest are ${votes[0]} blue and ${votes[1]} orange`}>
        <g fill={`color-mix(in srgb, ${INK[wins]} 12%, transparent)`} stroke={INK[wins]} strokeWidth={1.8} strokeDasharray="6 4">{shape}</g>
        {near.map(({ i }) => <line key={i} x1={cx} y1={cy} x2={p.X(ROWS[i][0])} y2={p.Y(ROWS[i][1])} stroke={INK[ROWS[i][2]]} strokeWidth={2.2} />)}
        {ROWS.map(([x, y, c], i) => c === 0
          ? <circle key={i} cx={p.X(x)} cy={p.Y(y)} r={8} fill={INK[0]} stroke="var(--surface)" strokeWidth={1.4} />
          : <rect key={i} x={p.X(x) - 7.5} y={p.Y(y) - 7.5} width={15} height={15} rx={2} fill={INK[1]} stroke="var(--surface)" strokeWidth={1.4} />)}
        <Tags p={p} labels={[{ at: q, text: "?", from: [q[0] - 1, q[1] - 1], gap: 21, size: 19 }]} />
        <Handle p={p} at={q} set={setQ} label="the new point" ink="var(--mark-classification)" />
      </Plane>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div><b style={{ color: TEXT[0] }}>{votes[0]} blue</b>, <b style={{ color: TEXT[1] }}>{votes[1]} orange</b>. The new point becomes <b>{NAME[wins]}</b>.</div>
        <div>Distances of the voters: {near.map((n) => show(n.d)).join(", ")}{tie ? ". The next one is exactly as far as the last voter, so the choice between them is arbitrary." : "."}</div>
      </div>
    </div>
  );
}
