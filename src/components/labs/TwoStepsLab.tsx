"use client";

import { useMemo, useState } from "react";
import { Handle, Plane, planeOf, type V } from "@/components/plane";

// Nine points and three centres that can be dragged. One button does the two steps of k-means in turn. The readout keeps the
// sum of the squared distances after every step, next to the smallest sum of all groupings, found by trying every one of them.

export const PTS: V[] = [[1, 1], [2, 1], [1, 2], [8, 1], [9, 2], [8, 2], [4.5, 6], [5.5, 6], [5, 5]];
export const BAD: V[] = [[4, 6.5], [6, 6.5], [5, 3]];
const d2 = (a: V, b: V) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
export const nearest = (cs: V[]) => PTS.map((p) => cs.reduce((best, c, j) => (d2(p, c) < d2(p, cs[best]) - 1e-12 ? j : best), 0));
export const means = (cs: V[], g: number[]) => cs.map((c, j): V => { const m = PTS.filter((_, i) => g[i] === j); return m.length ? [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length] : c; });
export const total = (cs: V[], g: number[]) => PTS.reduce((s, p, i) => s + d2(p, cs[g[i]]), 0);
/** the smallest sum over all ways to put the points into three groups */
export function smallest() {
  let best = Infinity;
  for (let n = 0; n < 3 ** (PTS.length - 1); n++) { const g = [0]; let m = n; while (g.length < PTS.length) { g.push(m % 3); m = Math.floor(m / 3); } best = Math.min(best, total(means(BAD, g), g)); }
  return best;
}

const P = planeOf([0, 10], [0, 7.4], 40), INK = ["var(--mark-regression)", "var(--mark-neural)", "var(--mark-trees)"], TEXT = ["var(--c-regression)", "var(--c-neural)", "var(--c-trees)"];
const show = (v: number) => (Math.round(v * 100) / 100).toString();

export function TwoStepsLab() {
  const [cs, setCs] = useState(BAD);
  const [g, setG] = useState<number[] | null>(null);
  const [turn, setTurn] = useState<"assign" | "move">("assign");
  const [sums, setSums] = useState<number[]>([]);
  const [over, setOver] = useState(false);
  const best = useMemo(smallest, []);
  const fresh = (next: V[]) => { setCs(next); setG(null); setTurn("assign"); setSums([]); setOver(false); };
  const step = () => {
    if (turn === "assign") {
      const n = nearest(cs);
      if (g && n.every((v, i) => v === g[i])) { setOver(true); return; }
      setG(n); setSums([...sums, total(cs, n)]); setTurn("move");
    } else { const m = means(cs, g!); setCs(m); setSums([...sums, total(m, g!)]); setTurn("assign"); }
  };
  const now = sums[sums.length - 1];
  return (
    <div className="not-prose">
      <Plane p={P} drag label={`nine points and three centres; ${g ? `groups: ${g.map((v) => v + 1).join(", ")}` : "no groups yet"}`}>
        {g && PTS.map((p, i) => <line key={`l${i}`} x1={P.X(p[0])} y1={P.Y(p[1])} x2={P.X(cs[g[i]][0])} y2={P.Y(cs[g[i]][1])} stroke={INK[g[i]]} strokeWidth={1.8} opacity={0.6} />)}
        {PTS.map((p, i) => <circle key={i} cx={P.X(p[0])} cy={P.Y(p[1])} r={7.5} fill={g ? INK[g[i]] : "var(--muted)"} stroke="var(--surface)" strokeWidth={1.5} />)}
        {cs.map((c, j) => <path key={`c${j}`} d={`M${P.X(c[0]) - 8} ${P.Y(c[1])}h16M${P.X(c[0])} ${P.Y(c[1]) - 8}v16`} stroke={INK[j]} strokeWidth={4} strokeLinecap="round" />)}
        {cs.map((c, j) => <Handle key={`h${j}`} p={P} at={c} set={(v) => fresh(cs.map((o, k) => (k === j ? v : o)))} label={`centre ${j + 1}`} ink={TEXT[j]} />)}
      </Plane>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
        <button className="btn btn-fam" disabled={over} onClick={step}>{turn === "assign" ? "Send points to the nearest centre" : "Move centres to their means"}</button>
        <button className="btn" onClick={() => fresh(BAD)}>First start again</button>
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 8 }}>The crosses are the centres. Drag them for another start.</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <div>{sums.length ? <>Sum of the squared distances after each step: {sums.map(show).join(" → ")}</> : "Nothing has happened yet."}</div>
        {over && <div><b>Nothing changes any more.</b> {now < best + 1e-6 ? "And this is the best of all groupings." : `But the best grouping has only ${show(best)}.`}</div>}
      </div>
    </div>
  );
}
