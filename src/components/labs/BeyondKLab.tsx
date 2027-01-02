"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, Keys, row, say, r2 } from "@/components/labKit";
import facts from "@/data/genFacts.json";

// The mistake after squeezing a digit into k numbers and rebuilding it: PCA against a network with bends
// (scripts/gen_cases.py, part "beyond", new digits, mean of three starts).

export const B = facts.beyond as unknown as { ks: number[]; "mean picture": number } & Record<string, number[]>;
const LINES = [["pca", "PCA", "var(--mark-data)"], ["network", "network with bends", "var(--lab)"], ["network, on its own training pictures", "the same, on its training digits", "var(--lab)"]] as const;

export function BeyondKLab() {
  const [i, setI] = useState(1);
  const k = B.ks[i], H = 270, top = 0.075, p = B.pca[i], n = B.network[i];
  return (
    <LabBox accent="var(--c-dimred)">
      <Keys items={LINES.map(([, name, ink], j) => ({ ink, name, dash: j === 2 }))} />
      <Plot h={H} label="Mean squared error against how many numbers are kept">
        {(w) => { const r = w - 12, x = (j: number) => 56 + (j / (B.ks.length - 1)) * (r - 72), y = (v: number) => 14 + (1 - Math.min(v, top) / top) * (H - 58); return <><Axes x={x} y={y} box={{ l: 48, r, t: 14, b: H - 44 }} xs={B.ks.map((_, j) => j)} ys={[0, 0.02, 0.04, 0.06]} fx={(j) => String(B.ks[j])} xName="numbers kept for each digit, mistake upwards" /><line x1={r2(x(i))} x2={r2(x(i))} y1={14} y2={H - 44} stroke="var(--ink)" strokeDasharray="4 4" />{LINES.map(([q, , ink], j) => <g key={q}><path d={B[q].map((v, m) => `${m ? "L" : "M"}${r2(x(m))} ${r2(y(v))}`).join("")} fill="none" stroke={ink} strokeWidth={j === 2 ? 1.8 : 2.7} strokeDasharray={j === 2 ? "5 5" : undefined} />{j < 2 && <circle cx={r2(x(i))} cy={r2(y(B[q][i]))} r={5.5} fill={ink} stroke="var(--surface)" strokeWidth={2} />}</g>)}</>; }}
      </Plot>
      <Slider label="numbers kept" show={k} value={i} min={0} max={B.ks.length - 1} step={1} onChange={setI} />
      <div style={{ ...row, marginTop: 11 }}><Tile label="PCA" value={p.toFixed(4)} /><Tile label="network" value={n.toFixed(4)} color={n < p ? "var(--good)" : "var(--bad)"} /><Tile label={n < p ? "the network is wrong by" : "PCA is wrong by"} value={`${Math.round((1 - Math.min(n, p) / Math.max(n, p)) * 100)}% less`} /></div>
      <div role="status" style={say}>{k <= 4 ? "With very few numbers, every bend counts. The network folds the sheet where PCA can only lay it flat." : n < p ? "The lead gets smaller, the more numbers there are." : "With so many numbers, PCA has nearly everything it needs. The network only finds more to learn by heart."}</div>
    </LabBox>
  );
}
