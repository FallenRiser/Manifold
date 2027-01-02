"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { friendsOf, refine, type Edge } from "@/lib/friends";

// Two graphs side by side. In every round, each node gets a new colour from its own colour and the bag of its friends' colours. That's
// the most a network that asks its neighbours can ever see.

type Pair = { name: string; a: Edge[]; b: Edge[]; n: number };
export const PAIRS2: Pair[] = [
  { name: "a ring and two triangles", n: 6, a: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], b: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]] },
  { name: "a path and a star", n: 5, a: [[0, 1], [1, 2], [2, 3], [3, 4]], b: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  { name: "two rings with a bridge", n: 10, a: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 5]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8], [8, 9], [9, 5]] },
  { name: "nearly the same trees", n: 6, a: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]] },
];
const INK = ["#4a7fe0", "#e4572e", "#2ea87e", "#f2a541", "#8e6bd6", "#35b5c9", "#d568b2", "#8f8a80"];
export function compare(p: Pair, rounds: number) { const C = refine([friendsOf(p.n, p.a), friendsOf(p.n, p.b)], rounds), bag = (c: number[]) => [...c].sort((x, y) => x - y).join(); return { C, same: bag(C[0]) === bag(C[1]) }; }

function Draw({ n, E, c }: { n: number; E: readonly Edge[]; c: number[] }) {
  const F = friendsOf(n, E), seen = new Set<number>(), parts: number[][] = [];
  for (let s = 0; s < n; s++) if (!seen.has(s)) { const q = [s], g: number[] = []; seen.add(s); while (q.length) { const i = q.pop()!; g.push(i); for (const j of F[i]) if (!seen.has(j)) { seen.add(j); q.push(j); } } parts.push(g.sort((a, b) => a - b)); }
  const at = Array.from({ length: n }, () => [0, 0]);
  parts.forEach((g, k) => { const cx = parts.length > 1 ? 75 + k * 130 : 140, R = parts.length > 1 ? 48 : 80; g.forEach((i, j) => { const t = -Math.PI / 2 + (2 * Math.PI * j) / g.length; at[i] = [Math.round(cx + R * Math.cos(t)), Math.round(105 + R * Math.sin(t))]; }); });
  return <svg viewBox="0 0 280 210" role="img" aria-label={`a graph with ${n} nodes`} style={{ width: "100%", display: "block", background: "var(--canvas)", borderRadius: 12 }}>{E.map(([a, b]) => <line key={`${a} ${b}`} x1={at[a][0]} y1={at[a][1]} x2={at[b][0]} y2={at[b][1]} stroke="var(--border-strong)" strokeWidth={2.4} />)}{at.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={14} fill={INK[c[i] % 8]} stroke="var(--surface)" strokeWidth={2} style={{ transition: "fill var(--t-2) linear" }} /><text x={x} y={y + 4.5} fontSize={12.5} fontWeight={700} textAnchor="middle" fill="#111">{"ABCDEFGHIJ"[c[i]]}</text></g>)}</svg>;
}

export function LookAlikeLab() {
  const [i, setI] = useState(0);
  const [k, setK] = useState(0);
  const p = PAIRS2[i], { C, same } = compare(p, k), final = compare(p, p.n).same, kinds = new Set(C.flat()).size;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="which two" value={i} options={PAIRS2.map((q, j) => [j, q.name] as const)} onChange={(v) => { setI(v); setK(0); }} />
      <div style={{ marginTop: 11 }}><Slider label="rounds" show={k} value={k} min={0} max={5} step={1} onChange={setK} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: 14, margin: "14px 0" }}><Draw n={p.n} E={p.a} c={C[0]} /><Draw n={p.n} E={p.b} c={C[1]} /></div>
      <div style={row}><Tile label="different letters" value={kinds} /><Tile label="the two bags of letters" value={same ? "equal" : "different"} color={same ? "var(--bad)" : "var(--good)"} note={same ? "can’t be told apart so far" : "told apart"} /></div>
      <div role="status" style={say}>{!same ? "Count the letters on both sides: they no longer match. So the two graphs can be told apart." : k === 0 ? "At the beginning, everybody has the same letter. Start the rounds." : final && k >= 2 ? "The letters settle down, and both sides have equally many of each. More rounds won’t help. For a network of this kind, the two are the same graph." : "Still the same on both sides. Go on."}</div>
    </LabBox>
  );
}
