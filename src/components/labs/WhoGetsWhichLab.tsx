"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";

// Four guesses and four things: who gets which? Taking the best pair first, and the best total over all 24 ways.
const SETS: { name: string; cost: number[][] }[] = [
  { name: "a trap", cost: [[1, 2, 9, 9], [2, 9, 9, 8], [9, 9, 3, 4], [9, 8, 4, 9]] },
  { name: "an easy case", cost: [[1, 7, 8, 9], [6, 2, 9, 7], [8, 9, 1, 6], [9, 7, 6, 3]] },
  { name: "everybody wants the first", cost: [[1, 3, 6, 7], [2, 9, 9, 8], [2, 8, 5, 9], [3, 9, 8, 4]] },
];
const PERMS = ((n: number[]) => { const go = (r: number[], p: number[]): number[][] => (r.length ? r.flatMap((v, i) => go([...r.slice(0, i), ...r.slice(i + 1)], [...p, v])) : [p]); return go(n, []); })([0, 1, 2, 3]);
export const sum = (C: number[][], p: number[]) => p.reduce((s, j, i) => s + (j < 0 ? 0 : C[i][j]), 0);
export const bestOf = (C: number[][]) => PERMS.reduce((a, p) => (sum(C, p) < sum(C, a) ? p : a), PERMS[0]);
export function greedy(C: number[][]) {
  const p = [-1, -1, -1, -1], order = C.flatMap((r, i) => r.map((v, j) => ({ v, i, j }))).sort((a, b) => a.v - b.v || a.i - b.i || a.j - b.j);
  for (const { i, j } of order) if (p[i] < 0 && !p.includes(j)) p[i] = j;
  return p;
}
const WAY = [["mine", "my choice"], ["greedy", "the best pair first"], ["best", "the best total"]] as const;
export function WhoGetsWhichLab() {
  const [s, setS] = useState(0), [k, setK] = useState<"mine" | "greedy" | "best">("greedy"), [mine, setMine] = useState([-1, -1, -1, -1]), C = SETS[s].cost, p = k === "greedy" ? greedy(C) : k === "best" ? bestOf(C) : mine, full = p.every((j) => j >= 0), low = sum(C, bestOf(C));
  const tap = (i: number, j: number) => { const q = (k === "mine" ? mine : [-1, -1, -1, -1]).map((v, r) => (v === j || r === i ? -1 : v)); q[i] = k === "mine" && mine[i] === j ? -1 : j; setMine(q); setK("mine"); };
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="costs" value={s} options={SETS.map((q, i) => [i, q.name] as const)} onChange={(i) => { setS(i); setMine([-1, -1, -1, -1]); }} />
      <div style={{ height: 8 }} />
      <Choose<"mine" | "greedy" | "best"> label="who decides" value={k} options={WAY} onChange={setK} />
      <div style={{ overflowX: "auto", overflowY: "hidden", marginTop: 14 }}>
        <table style={{ borderCollapse: "separate", borderSpacing: 5, margin: "0 auto" }}>
          <tbody>
            <tr><td />{["thing A", "thing B", "thing C", "thing D"].map((t) => <th key={t} style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", padding: "0 4px" }}>{t}</th>)}</tr>
            {C.map((r, i) => <tr key={i}><th style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", textAlign: "right", paddingRight: 6, whiteSpace: "nowrap" }}>guess {i + 1}</th>{r.map((v, j) => { const on = p[i] === j; return <td key={j} style={{ padding: 0 }}><button type="button" onClick={() => tap(i, j)} aria-pressed={on} aria-label={`guess ${i + 1} gets thing ${"ABCD"[j]}, cost ${v}`} style={{ width: 62, height: 46, borderRadius: 10, cursor: "pointer", fontSize: 18, fontWeight: on ? 750 : 450, color: on ? "var(--surface)" : "var(--ink)", border: "1px solid var(--border-strong)", background: on ? "var(--lab)" : "var(--canvas)" }}>{v}</button></td>; })}</tr>)}
          </tbody>
        </table>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label="total cost" value={sum(C, p)} color={full && sum(C, p) === low ? "var(--good)" : full ? "var(--bad)" : undefined} note={full ? undefined : "not everybody has one yet"} /><Tile label="lowest possible" value={low} note="best of all 24 ways" /></div>
      <div role="status" style={say}>{!full ? "Tap one cost in each row, and use each thing only once." : sum(C, p) === low ? (k === "best" ? "Nobody can do better. Some guesses don’t get their favourite, and it’s cheaper for all together." : "That’s the best there is.") : k === "greedy" ? `The cheapest pair went first, and somebody at the end had to take what was left. That costs ${sum(C, p) - low} more than necessary.` : `${sum(C, p) - low} above the best.`}</div>
    </LabBox>
  );
}
