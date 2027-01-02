"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, Keys, row, say, r2, pct } from "@/components/labKit";

// Two losses for the forger that want the same thing. How loudly does each one speak when the detective is sure that it's a fake?
// The slope is taken with respect to the detective's raw score, before the sigmoid.

export const sig = (o: number) => 1 / (1 + Math.exp(-o));
export const slopes = (d: number) => ({ formula: d, usual: 1 - d });          // |d/do log(1 − σ(o))| = σ(o),  |d/do −log σ(o)| = 1 − σ(o)

export function ForgerLossLab() {
  const [o, setO] = useState(-4);
  const d = sig(o), s = slopes(d), H = 230;
  const lines = [["var(--mark-data)", (v: number) => Math.log(1 - sig(v))], ["var(--lab)", (v: number) => -Math.log(sig(v))]] as const;
  return (
    <LabBox accent="var(--c-dimred)">
      <Keys items={[{ ink: "var(--mark-data)", name: "the formula as it stands: make log(1 − D) small" }, { ink: "var(--lab)", name: "the usual change: make −log D small" }]} />
      <Plot h={H} label="The two losses against the detective's raw score">
        {(w) => { const r = w - 12, x = (v: number) => 34 + ((v + 7) / 14) * (r - 34), y = (v: number) => 14 + ((7.4 - v) / 14.4) * (H - 58); return <><Axes x={x} y={y} box={{ l: 34, r, t: 14, b: H - 44 }} xs={[-6, -3, 0, 3, 6]} ys={[-6, -3, 0, 3, 6]} fx={(v) => pct(sig(v))} xName="the detective says “real” with" />{lines.map(([ink, f]) => { const k = (f(o + 1e-3) - f(o - 1e-3)) / 2e-3; return <g key={ink}><path d={Array.from({ length: 141 }, (_, i) => -7 + i / 10).map((v, i) => `${i ? "L" : "M"}${r2(x(v))} ${r2(y(f(v)))}`).join("")} fill="none" stroke={ink} strokeWidth={2.6} /><line x1={r2(x(o - 1.6))} y1={r2(y(f(o) - 1.6 * k))} x2={r2(x(o + 1.6))} y2={r2(y(f(o) + 1.6 * k))} stroke={ink} strokeWidth={5} strokeLinecap="round" opacity={0.45} /><circle cx={r2(x(o))} cy={r2(y(f(o)))} r={6} fill={ink} stroke="var(--surface)" strokeWidth={2} /></g>; })}</>; }}
      </Plot>
      <Slider label="the detective says “real” with" show={pct(d, d < 0.1 || d > 0.9 ? 1 : 0)} value={o} min={-7} max={7} step={0.25} onChange={setO} />
      <div style={{ ...row, marginTop: 11 }}><Tile label="push from the formula" value={s.formula.toFixed(3)} color={s.formula < 0.05 ? "var(--bad)" : undefined} /><Tile label="push from the usual change" value={s.usual.toFixed(3)} color={s.usual < 0.05 ? "var(--bad)" : "var(--good)"} /></div>
      <div role="status" style={say}>{o < -2.5 ? "At the start, forgeries are bad and the detective is sure. That’s when the forger needs help most, and the formula hardly says a word." : o > 2.5 ? "The forgery is accepted. Now there’s little left to learn, and the usual loss goes quiet. That’s how it should be." : "In the middle, both speak about equally loudly."}</div>
    </LabBox>
  );
}
