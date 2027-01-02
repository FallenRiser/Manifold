"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, Keys, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/genFacts.json";

// One dial between "rebuild well" and "keep the map tidy" (scripts/gen_cases.py, part "dial": eight hidden numbers, three starts).

export const D = facts.dial as unknown as { beta: number[]; rows: { error: number; bits: number; used: number; clear: number }[] };

export function BetaDialLab() {
  const [i, setI] = useState(4);
  const q = D.rows[i], H = 250, n = D.beta.length, worst = Math.max(...D.rows.map((v) => v.error));
  return (
    <LabBox accent="var(--c-dimred)">
      <Slider label="β, the price for untidiness" show={D.beta[i]} value={i} min={0} max={n - 1} step={1} onChange={setI} />
      <div style={{ marginTop: 11 }}><Keys items={[{ ink: "var(--bad)", name: "mistake when rebuilding (share of the worst)" }, { ink: "var(--good)", name: "new ones that look like a digit" }]} /></div>
      <Plot h={H} label="Mistake and quality of new digits against beta">
        {(w) => { const r = w - 12, x = (j: number) => 46 + (j / (n - 1)) * (r - 60), y = (v: number) => 14 + (1 - v) * (H - 58); return <><Axes x={x} y={y} box={{ l: 40, r, t: 14, b: H - 44 }} xs={D.beta.map((_, j) => j)} ys={[0, 0.5, 1]} fx={(j) => String(D.beta[j])} fy={(v) => pct(v)} xName="β" /><line x1={r2(x(i))} x2={r2(x(i))} y1={14} y2={H - 44} stroke="var(--ink)" strokeDasharray="4 4" />{([["var(--bad)", (v: (typeof D.rows)[0]) => v.error / worst], ["var(--good)", (v: (typeof D.rows)[0]) => v.clear]] as const).map(([ink, g]) => <g key={ink}><path d={D.rows.map((v, j) => `${j ? "L" : "M"}${r2(x(j))} ${r2(y(g(v)))}`).join("")} fill="none" stroke={ink} strokeWidth={2.6} /><circle cx={r2(x(i))} cy={r2(y(g(q)))} r={5.5} fill={ink} stroke="var(--surface)" strokeWidth={2} /></g>)}</>; }}
      </Plot>
      <div aria-hidden style={{ display: "flex", gap: 6, margin: "12px 0" }}>{Array.from({ length: 8 }, (_, j) => <span key={j} style={{ flex: 1, height: 26, borderRadius: 7, background: j < Math.round(q.used) ? "var(--lab)" : "var(--surface-2)", transition: "background var(--t-2)" }} />)}</div>
      <div style={row}><Tile label="hidden numbers in use" value={`${+q.used.toFixed(1)} of 8`} color={q.used < 1 ? "var(--bad)" : undefined} /><Tile label="says about each digit" value={q.bits > 900 ? "very much" : `${q.bits.toFixed(1)} bits`} /><Tile label="mistake" value={q.error.toFixed(4)} /><Tile label="new ones look like a digit" value={pct(q.clear)} color={q.clear > 0.6 ? "var(--good)" : "var(--bad)"} /></div>
      <div role="status" style={say}>{q.used < 1 ? "Nobody’s home. All hidden numbers are ignored, and the decoder always draws the same mean digit." : i <= 1 ? "It rebuilds very well, and new digits are nonsense. The map is full of holes again." : q.clear > 0.6 && q.error < worst * 0.6 ? "A good compromise: tidy enough for new ones, and still precise." : "Watch both lines. Where one gets better, the other gets worse."}</div>
    </LabBox>
  );
}
