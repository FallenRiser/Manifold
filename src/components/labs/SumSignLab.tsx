"use client";

import { useState } from "react";
import { Choose, LabBox, Plot, Slider, doIt, row, say } from "@/components/labKit";

// The sum sign as a loop you can count: i runs from the bottom number to the top one, and each step puts down as many dots as
// its term says. The same dots can then be moved into a shape whose size you can see without counting.

const TERMS = [["3", "3"], ["i", "i"], ["odd", "2i − 1"]] as const;
type Term = (typeof TERMS)[number][0];
const term = (t: Term, i: number) => (t === "3" ? 3 : t === "i" ? i : 2 * i - 1);
const TOP = 8, H = 300;
export const sumOf = (t: Term, from: number, to: number) => { let s = 0; for (let i = from; i <= to; i++) s += term(t, i); return s; };

export function SumSignLab() {
  const [t, setT] = useState<Term>("odd");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(4);
  const [moved, setMoved] = useState(false);
  const steps = Array.from({ length: to - from + 1 }, (_, k) => from + k), total = sumOf(t, from, to), can = t !== "3";

  // [column, row] of dot j of step i. Odd numbers wrap round the square before them.
  const place = (i: number, j: number): [number, number] => (moved && t === "odd" ? (j < i ? [i, j + 1] : [j - i + 1, i]) : [i, j + 1]);
  return (
    <LabBox accent="var(--c-fundamentals)">
      <Choose label="the term" options={TERMS.map(([a, b]) => [a, `add up ${b}`] as const)} value={t} onChange={(v) => { setT(v); setMoved(false); }} />
      <Plot h={H} label={`dots for the sum from ${from} to ${to}, ${total} in all`} style={{ marginTop: 8 }}>{(w) => {
        const u = Math.min(17, (w - 90) / (TOP + 1)), gap = moved && t === "odd" ? u : Math.min((w - 90) / TOP, 46), X = (c: number) => (58 + (c - 0.5) * gap).toFixed(1), Y = (r: number) => (H - 34 - (r - 0.5) * u).toFixed(1);
        const dot = (i: number, j: number, c: number, r: number, ghost = false) => <circle key={`${ghost ? "g" : "d"}${i}-${j}`} cx={X(c)} cy={Y(r)} r={(u * 0.39).toFixed(1)} fill={ghost ? "none" : i % 2 ? "var(--mark-fundamentals)" : "var(--mark-regression)"} stroke={ghost ? "var(--muted)" : "none"} strokeWidth={1.4} />;
        return (
          <g>
            <line x1={52} x2={w - 4} y1={H - 32} y2={H - 32} stroke="var(--border-strong)" />
            {steps.flatMap((i) => Array.from({ length: term(t, i) }, (_, j) => dot(i, j, ...place(i, j))))}
            {moved && t === "i" && steps.flatMap((i) => Array.from({ length: from + to - i }, (_, j) => dot(i, j, i, i + j + 1, true)))}
            {!(moved && t === "odd") && steps.map((i) => <text key={i} x={X(i)} y={H - 13} textAnchor="middle" fontSize={14.5} fill="var(--muted)">{i}</text>)}
            {!(moved && t === "odd") && <text x={6} y={H - 13} fontSize={14.5} fill="var(--muted)">i =</text>}
          </g>
        );
      }}</Plot>
      <div style={{ ...row, alignItems: "end", gap: "6px 22px" }}>
        <Slider label="Bottom number: where i starts" show={from} value={from} min={1} max={3} step={1} onChange={(v) => { setFrom(v); if (to < v) setTo(v); }} />
        <Slider label="Top number: where i stops" show={to} value={to} min={1} max={TOP} step={1} onChange={(v) => setTo(Math.max(v, from))} />
        <button style={{ ...doIt, opacity: can ? 1 : 0.45 }} disabled={!can} aria-pressed={moved} onClick={() => setMoved(!moved)}>{moved ? "Put them back" : "Rearrange"}</button>
      </div>
      <div role="status" style={{ ...say, fontVariantNumeric: "tabular-nums" }}>
        {steps.map((i) => term(t, i)).join(" + ")} = <b>{total}</b>
      </div>
    </LabBox>
  );
}
