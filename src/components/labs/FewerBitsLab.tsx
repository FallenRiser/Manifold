"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, r2, Plot } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// Weights kept with 8 to 2 bits: one step for the whole table, or one for each group of 32. The picture shows 96 weights with one
// outlier; the numbers come from a small language model (scripts/llm_nets.py, part "round").

export const R = facts.round as unknown as Record<string, Record<string, number>> & { "32": number };
const BITS = [2, 3, 4, 5, 6, 8];
const W = Array.from({ length: 96 }, (_, i) => (i === 37 ? 0.95 : 0.17 * Math.sin(i * 2.4) * Math.cos(i * 0.71 + 1) + 0.05 * Math.sin(i * 5.3)));
export function squeeze(w: number[], bits: number, group: number) { const top = 2 ** (bits - 1) - 1; return w.map((v, i) => { const g = Math.floor(i / group) * group, s = Math.max(...w.slice(g, g + group).map(Math.abs)) / top; return Math.round(v / s) * s; }); }

export function FewerBitsLab() {
  const [b, setB] = useState(2);
  const [way, setWay] = useState<"one step for the table" | "one step for 32 weights">("one step for the table");
  const bits = BITS[b], q = squeeze(W, bits, way === "one step for the table" ? 96 : 32), kinds = new Set(q.filter((_, i) => i !== 37).map((v) => Math.round(v * 1e6))).size, H = 190, cost = R[way][bits], worst = Math.max(...BITS.flatMap((x) => [R["one step for the table"][x], R["one step for 32 weights"][x]]).map((v) => Math.min(v, 5)));
  return (
    <LabBox>
      <Choose label="steps" value={way} options={[["one step for the table", "one step for the whole table"], ["one step for 32 weights", "a step for each 32 weights"]] as const} onChange={setWay} />
      <div style={{ marginTop: 12 }}><Slider label="bits for each weight" show={bits} value={b} min={0} max={5} step={1} onChange={setB} /></div>
      <Plot h={H} label="96 weights and what's kept of them" style={{ marginTop: 8 }}>
        {(w) => { const x = (i: number) => 8 + (i / 95) * (w - 16), y = (v: number) => 12 + (1 - (v + 0.3) / 1.3) * (H - 24); return <>
          <line x1={0} x2={w} y1={r2(y(0))} y2={r2(y(0))} stroke="var(--border-strong)" />
          {way !== "one step for the table" && [32, 64].map((g) => <line key={g} x1={r2(x(g - 0.5))} x2={r2(x(g - 0.5))} y1={8} y2={H - 8} stroke="var(--border-strong)" strokeDasharray="4 4" />)}
          {W.map((v, i) => <g key={i}><line x1={r2(x(i))} x2={r2(x(i))} y1={r2(y(v))} y2={r2(y(q[i]))} stroke="var(--bad)" strokeWidth={1.6} opacity={0.7} /><circle cx={r2(x(i))} cy={r2(y(v))} r={2} fill="var(--muted)" /><circle cx={r2(x(i))} cy={r2(y(q[i]))} r={3} fill="var(--lab)" /></g>)}
        </>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 12px" }}>Grey: the weight. Blue: what’s kept. Red: the mistake. One weight is much larger than the others.</div>
      <div role="img" aria-label="Bits for each letter by number of bits" style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 120 }}>{BITS.map((x, i) => <div key={x} style={{ flex: 1, textAlign: "center", fontSize: 12.5 }}><div>{Math.min(9.99, R[way][x]).toFixed(2)}</div><div style={{ height: `${((Math.min(5, R[way][x]) / worst) * 82).toFixed(1)}px`, borderRadius: "7px 7px 0 0", background: "var(--lab)", opacity: i === b ? 1 : 0.35, transition: "height var(--t-3) var(--glide), opacity var(--t-2)" }} /><div style={{ color: "var(--muted)", marginTop: 3 }}>{x} bits</div></div>)}</div>
      <div style={{ ...row, marginTop: 13 }}><Tile label="different values the others can take" value={kinds} /><Tile label="a letter costs" value={`${cost.toFixed(2)} bits`} note={`with 32-bit weights: ${R["32"].toFixed(2)}`} color={cost < R["32"] + 0.05 ? "var(--good)" : "var(--bad)"} /><Tile label="space, against 32 bits" value={`${r2(100 * (bits / 32 + (way === "one step for the table" ? 0 : 16 / 32 / 32)))}%`} note={way === "one step for the table" ? undefined : "with the steps, 16 bits each"} /></div>
      <div role="status" style={say}>{cost < R["32"] + 0.03 ? "Nobody would notice the difference." : way === "one step for the table" && kinds <= 5 ? "The outlier sets the step for all. The others have to share a handful of values." : cost > R["32"] + 0.5 ? "Too coarse. The model has lost most of what it knew." : "A little worse, for a lot less space."}</div>
    </LabBox>
  );
}
