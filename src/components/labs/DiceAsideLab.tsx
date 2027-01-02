"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";

// The mean of (z − 3)² for z from a bell curve. In which direction should its middle move? Two ways of finding out with 20 throws.

const GOAL = 3;
export const throws = (seed: number, n = 20) => { const r = mulberry32(seed * 97 + 11); return Array.from({ length: n }, () => bell(r)); };
/** the slope with respect to the middle, worked out from n throws. True value: 2(m − 3) */
export function slope(way: "through" | "score", m: number, s: number, e: number[]) { return e.reduce((a, v) => { const z = m + s * v; return a + (way === "through" ? 2 * (z - GOAL) : (z - GOAL) ** 2 * (v / s)); }, 0) / e.length; }
export function wobble(way: "through" | "score", m: number, s: number) { const v = Array.from({ length: 400 }, (_, i) => slope(way, m, s, throws(i + 500))), a = v.reduce((p, q) => p + q, 0) / v.length; return Math.sqrt(v.reduce((p, q) => p + (q - a) ** 2, 0) / v.length); }

export function DiceAsideLab() {
  const [way, setWay] = useState<"through" | "score">("through");
  const [m, setM] = useState(0);
  const [s, setS] = useState(1);
  const [t, setT] = useState(1);
  const e = throws(t), truth = 2 * (m - GOAL), got = slope(way, m, s, e), H = 180, tries = Array.from({ length: 60 }, (_, i) => slope(way, m, s, throws(i + 500)));
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="middle μ" show={m.toFixed(1).replace("-", "−")} value={m} min={-2} max={4} step={0.1} onChange={setM} /><Slider label="spread σ" show={s.toFixed(1)} value={s} min={0.2} max={2} step={0.1} onChange={setS} /></div>
      <Plot h={H} label="Twenty dice, and the numbers they turn into" style={{ marginTop: 8 }}>
        {(w) => { const x = (v: number) => ((v + 5) / 12) * w; return <>
          <text x={0} y={16} fontSize={12.5} fill="var(--muted)">the dice ε: always the same bell curve</text>
          <line x1={0} x2={w} y1={42} y2={42} stroke="var(--border-strong)" /><line x1={0} x2={w} y1={132} y2={132} stroke="var(--border-strong)" />
          {e.map((v, i) => <g key={i}><line x1={r2(x(v))} x2={r2(x(m + s * v))} y1={42} y2={132} stroke="var(--lab)" opacity={0.35} /><circle cx={r2(x(v))} cy={42} r={4.5} fill="var(--ink)" /><circle cx={r2(x(m + s * v))} cy={132} r={5.5} fill="var(--lab)" /></g>)}
          <line x1={r2(x(GOAL))} x2={r2(x(GOAL))} y1={108} y2={156} stroke="var(--good)" strokeWidth={3} /><text x={r2(x(GOAL))} y={174} textAnchor="middle" fontSize={12.5} fill="var(--good)">goal</text>
          <text x={0} y={156} fontSize={12.5} fill="var(--muted)">z = μ + σ · ε</text>
        </>; }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "9px 14px", margin: "6px 0 12px" }}><Choose label="way" value={way} options={[["through", "go through the dice (z = μ + σε)"], ["score", "without that trick"]] as const} onChange={setWay} /><button className="pick" onClick={() => setT(t + 1)} style={{ background: "var(--surface-2)" }}>throw again</button></div>
      <Plot h={64} label="Sixty tries at the slope, against the true one">
        {(w) => { const x = (v: number) => w / 2 + (Math.max(-26, Math.min(26, v - truth)) / 28) * (w / 2); return <><line x1={0} x2={w} y1={30} y2={30} stroke="var(--border-strong)" />{tries.map((v, i) => <circle key={i} cx={r2(x(v))} cy={30} r={4} fill={way === "through" ? "var(--good)" : "var(--bad)"} opacity={0.35} style={{ transition: "cx var(--t-2) var(--glide)" }} />)}<line x1={w / 2} x2={w / 2} y1={12} y2={48} stroke="var(--ink)" strokeWidth={2.5} /><text x={w / 2} y={62} textAnchor="middle" fontSize={12} fill="var(--muted)">true slope</text></>; }}
      </Plot>
      <div style={{ ...row, marginTop: 11 }}><Tile label="true slope" value={truth.toFixed(1).replace("-", "−")} /><Tile label="from these 20 throws" value={got.toFixed(1).replace("-", "−")} /><Tile label="varies from try to try by" value={wobble(way, m, s).toFixed(1)} color={way === "through" ? "var(--good)" : "var(--bad)"} /></div>
      <div role="status" style={say}>{way === "through" ? "The dice stay where they are. If you move μ, every blue point moves along, so each one can say which way is better." : "Here, you only know how good each draw was, and not which way it should have gone. That works on average, but it wobbles far more."}</div>
    </LabBox>
  );
}
