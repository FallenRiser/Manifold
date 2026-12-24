"use client";

import { useState } from "react";

// Equations as lines: x + 2y = 4, ax + 4y = c, and on request x − y = 1. The verdict comes from the ranks of
// the two grids, computed from the numbers on screen.

type Row = [number, number, number];
const S = 33, CX = 160, CY = 128, W = 420, H = 250;
const r1 = (v: number) => Math.round(v * 10) / 10;
const X = (x: number) => r1(CX + x * S), Y = (y: number) => r1(CY - y * S);
const INK = ["var(--mark-fundamentals)", "var(--mark-regression)", "var(--mark-neural)"];
const zero = (v: number) => Math.abs(v) < 1e-9;
const n = (v: number) => v.toString().replace("-", "−");

/** rank of rows with two or three columns, by minors */
function rank(rows: number[][]) {
  if (rows.every((r) => r.every(zero))) return 0;
  const cols = rows[0].length;
  if (cols === 3 && rows.length === 3) {
    const [a, b, c] = rows, d = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    if (!zero(d)) return 3;
  }
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) for (let p = 0; p < cols; p++) for (let q = p + 1; q < cols; q++) if (!zero(rows[i][p] * rows[j][q] - rows[i][q] * rows[j][p])) return 2;
  return 1;
}

export function LinesMeetLab() {
  const [a, setA] = useState(-2);
  const [c, setC] = useState(2);
  const [third, setThird] = useState(false);
  const rows: Row[] = [[1, 2, 4], [a, 4, c], ...(third ? [[1, -1, 1] as Row] : [])];
  const left = rank(rows.map(([p, q]) => [p, q])), both = rank(rows);
  const verdict = left < both ? "no solution" : left === 2 ? "exactly one solution" : "infinitely many solutions";
  // the meeting point of the first two that cross
  let at: [number, number] | null = null;
  for (let i = 0; i < rows.length && !at; i++) for (let j = i + 1; j < rows.length && !at; j++) {
    const [p, q, s] = rows[i], [u, v, w] = rows[j], d = p * v - q * u;
    if (!zero(d)) at = [(s * v - q * w) / d, (p * w - s * u) / d];
  }
  const same = zero(a - 2) && zero(c - 8);
  const ends = ([p, q, s]: Row) => { const f = (x: number) => (s - p * x) / q; return `M${X(-6)} ${Y(f(-6))}L${X(9)} ${Y(f(9))}`; };
  const eq = ["x + 2y = 4", `${a === 0 ? "" : `${a === 1 ? "" : a === -1 ? "−" : n(a)}x + `}4y = ${n(c)}`, "x − y = 1"];
  const slide = (label: string, v: number, set: (x: number) => void, min: number, max: number) => (
    <label style={{ display: "block", flex: "1 1 170px", fontSize: 14, color: "var(--ink)" }}>{label} = <b>{n(v)}</b>
      <input type="range" min={min} max={max} step={1} value={v} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "flex-end" }}>
        {slide("a", a, setA, -4, 6)}
        {slide("c", c, setC, -6, 12)}
        <button className="btn" aria-pressed={third} onClick={() => setThird(!third)}>{third ? "Take the third equation away" : "Add a third equation"}</button>
      </div>
      <svg data-still viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0", overflow: "hidden" }} role="img" aria-label={`the lines ${eq.slice(0, rows.length).join(", ")}`}>
        {[-4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7].map((g) => <path key={g} d={`M${X(g)} 0V${H}`} stroke="var(--border)" strokeWidth={0.7} />)}
        {[-3, -2, -1, 1, 2, 3].map((g) => <path key={g} d={`M0 ${Y(g)}H${W}`} stroke="var(--border)" strokeWidth={0.7} />)}
        <path d={`M0 ${CY}H${W}M${CX} 0V${H}`} stroke="var(--border-strong)" />
        {rows.map((row, i) => <path key={i} d={ends(row)} stroke={INK[i]} strokeWidth={same && i === 0 ? 9 : 3.5} opacity={same && i === 0 ? 0.55 : 1} fill="none" />)}
        {at && left === both && <circle cx={X(at[0])} cy={Y(at[1])} r={7.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={2.5} />}
        {[-4, 2, 4, 6].map((v) => <text key={v} x={X(v)} y={Y(0) + 18} fontSize={15.5} textAnchor="middle" fill="var(--muted)" style={{ paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 4 }}>{n(v)}</text>)}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", fontSize: 14.5, color: "var(--ink)", margin: "6px 0 10px" }}>
        {rows.map((_, i) => <span key={i}><i style={{ display: "inline-block", width: 17, height: 4, borderRadius: 2, marginRight: 7, verticalAlign: "middle", background: INK[i] }} />{eq[i]}</span>)}
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", fontVariantNumeric: "tabular-nums" }}>
        <b>{verdict}</b>{at && left === both ? <>: x = {n(Math.round(at[0] * 100) / 100 || 0)}, y = {n(Math.round(at[1] * 100) / 100 || 0)}</> : null}
        <div style={{ color: "var(--muted)" }}>rank of A: {left}, rank with the right side: {both}, unknowns: 2</div>
      </div>
    </div>
  );
}
