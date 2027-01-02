"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, r2 } from "@/components/labKit";
import { friendsOf, type Edge } from "@/lib/friends";
import { mulberry32 } from "@/lib/fit";

// Six people and their friendships, once as a drawing and once as a table. Give them other numbers, and the drawing stays the same
// while the table changes completely.

const E: Edge[] = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5]], NAME = ["Ada", "Ben", "Cem", "Dora", "Eli", "Fay"], AT = [[0.1, 0.2], [0.1, 0.8], [0.36, 0.5], [0.64, 0.5], [0.9, 0.2], [0.9, 0.8]], AGE = [30, 20, 40, 50, 10, 60];
const F = friendsOf(6, E);
export const shuffled = (seed: number) => { const o = [0, 1, 2, 3, 4, 5]; if (!seed) return o; const r = mulberry32(seed * 7 + 1); for (let i = 5; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** a plain network with fixed weights that reads the table row by row, and one that lets everybody ask their friends */
const W = (() => { const r = mulberry32(11); return Array.from({ length: 42 }, () => r() * 2 - 1); })();
export function readings(o: number[]) {
  const table = o.map((i) => o.map((j) => (F[i].includes(j) ? 1 : 0))), row_ = [...table.flat(), ...o.map((i) => AGE[i] / 30)];
  return { table, plain: row_.reduce((s, v, k) => s + v * W[k], 0), asked: F.reduce((s, f, i) => s + Math.tanh((AGE[i] + f.reduce((p, j) => p + AGE[j], 0)) / 100), 0) };
}

export function NodeOrderLab() {
  const [seed, setSeed] = useState(0);
  const o = shuffled(seed), q = readings(o), first = readings(shuffled(0)), same = o.every((v, i) => v === i);
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 22, alignItems: "center" }}>
        <svg viewBox="0 0 300 220" role="img" aria-label="six people and their friendships" style={{ width: "100%", display: "block" }}>{E.map(([a, b]) => <line key={`${a}${b}`} x1={AT[a][0] * 300} y1={AT[a][1] * 220} x2={AT[b][0] * 300} y2={AT[b][1] * 220} stroke="var(--border-strong)" strokeWidth={2.5} />)}{NAME.map((n, i) => <g key={n}><circle cx={AT[i][0] * 300} cy={AT[i][1] * 220} r={25} fill="var(--lab)" /><text x={AT[i][0] * 300} y={AT[i][1] * 220 + 1} fontSize={13} fontWeight={700} textAnchor="middle" fill="#111">{n}</text><text x={AT[i][0] * 300} y={AT[i][1] * 220 + 15} fontSize={11.5} textAnchor="middle" fill="#111">no. {o.indexOf(i) + 1}</text></g>)}</svg>
        <table style={{ borderCollapse: "collapse", margin: "0 auto", fontSize: 13 }}><tbody><tr><td />{o.map((i) => <th key={i} style={{ padding: "3px 4px", fontWeight: 600, color: "var(--muted)" }}>{NAME[i]}</th>)}</tr>{o.map((i, r) => <tr key={i}><th style={{ padding: "3px 7px", textAlign: "right", fontWeight: 600, color: "var(--muted)" }}>{NAME[i]}</th>{q.table[r].map((v, c) => <td key={c} style={{ width: 30, height: 30, textAlign: "center", border: "1px solid var(--border)", background: v ? "var(--lab)" : "var(--surface-2)", color: v ? "#111" : "var(--muted)", fontWeight: v ? 700 : 400 }}>{v}</td>)}</tr>)}</tbody></table>
      </div>
      <div style={{ display: "flex", gap: 9, margin: "14px 0 12px" }}><button className="pick" onClick={() => setSeed(seed + 1)} style={{ background: "var(--surface-2)" }}>number them differently</button><button className="pick" disabled={!seed} onClick={() => setSeed(0)} style={{ background: "var(--surface-2)" }}>as at the beginning</button></div>
      <div style={row}><Tile label="a plain network that reads the table" value={r2(q.plain)} color={Math.abs(q.plain - first.plain) > 0.005 ? "var(--bad)" : undefined} note={`at the beginning: ${r2(first.plain)}`} /><Tile label="everybody asks their friends, then add up" value={r2(q.asked)} color="var(--good)" note="always the same" /></div>
      <div role="status" style={say}>{same ? "Six people, numbered from 1 to 6. The table is one way of writing the friendships down. There are 720." : "The same people and the same friendships. Only the numbers have changed, and to the plain network, it’s a completely different input."}</div>
    </LabBox>
  );
}
