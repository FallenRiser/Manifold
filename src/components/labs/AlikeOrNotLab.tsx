"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, Keys, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/graphFacts.json";

// A made-up town with two kinds of people. How often do links join people of the same kind? Averaging helps, harms, or helps the
// other way round (scripts/graph_cases.py, part "alike", five starts each).

type Q = { "same kind": number[]; gcn: number[]; sage: number[]; none: number[] };
export const ALIKE = (facts as unknown as { alike: Q }).alike;
const L = [["gcn", "averages itself with its friends (GCN)", "var(--mark-space)"], ["sage", "keeps itself and its friends apart (SAGE)", "var(--mark-data)"], ["none", "ignores the links", "var(--muted)"]] as const;

export function AlikeOrNotLab() {
  const [i, setI] = useState(8);
  const h = ALIKE["same kind"][i], H = 270, best = L.reduce((a, b) => (ALIKE[b[0]][i] > ALIKE[a[0]][i] ? b : a));
  return (
    <LabBox accent="var(--c-neural)">
      <Slider label="links that join people of the same kind" show={pct(h)} value={i} min={0} max={10} step={1} onChange={setI} />
      <svg viewBox="0 0 600 78" role="img" aria-label={`${pct(h)} of the links join the same kind`} style={{ width: "100%", display: "block", margin: "12px 0" }}>{Array.from({ length: 10 }, (_, k) => { const same = k < Math.round(h * 10), x = 32 + k * 59.5; return <g key={k}><line x1={x} y1={18} x2={x} y2={60} stroke={same ? "var(--good)" : "var(--bad)"} strokeWidth={4} /><circle cx={x} cy={17} r={12} fill={k % 2 ? "var(--mark-clustering)" : "var(--mark-classification)"} /><circle cx={x} cy={61} r={12} fill={(k % 2 === 1) === same ? "var(--mark-clustering)" : "var(--mark-classification)"} /></g>; })}</svg>
      <Keys items={L.map(([, name, ink]) => ({ ink, name }))} />
      <Plot h={H} label="Share of people named rightly, against how often links join the same kind">
        {(w) => { const r = w - 12, x = (v: number) => 50 + v * (r - 50), y = (v: number) => 26 + ((1 - v) / 0.6) * (H - 68); return <><Axes x={x} y={y} box={{ l: 50, r, t: 26, b: H - 42 }} xs={[0, 0.25, 0.5, 0.75, 1]} ys={[0.4, 0.6, 0.8, 1]} fx={(v) => pct(v)} fy={(v) => pct(v)} xName="links between the same kind" yName="named rightly" /><line x1={r2(x(h))} x2={r2(x(h))} y1={12} y2={H - 42} stroke="var(--ink)" strokeDasharray="4 4" />{L.map(([k, , ink]) => <g key={k}><path d={ALIKE[k].map((v, j) => `${j ? "L" : "M"}${r2(x(j / 10))} ${r2(y(v))}`).join("")} fill="none" stroke={ink} strokeWidth={2.6} /><circle cx={r2(x(h))} cy={r2(y(ALIKE[k][i]))} r={5.5} fill={ink} stroke="var(--surface)" strokeWidth={2} /></g>)}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 11 }}>{L.map(([k, name]) => <Tile key={k} label={name.replace(/ \(.*/, "")} value={pct(ALIKE[k][i])} color={k === best[0] ? "var(--good)" : undefined} />)}</div>
      <div role="status" style={say}>{h >= 0.7 ? "Friends are alike. Whoever asks them learns something about themselves." : h <= 0.3 ? "Opposites attract. That’s information too: whoever has only friends of the other kind gives themselves away. But you mustn’t throw yourself and your friends into one pot." : "Links say nothing about the kind here. Averaging only mixes in strangers."}</div>
    </LabBox>
  );
}
