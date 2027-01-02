"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";

// Two piles of earth. How different are they? Jensen–Shannon only asks whether they overlap, the Wasserstein distance how far the
// earth has to be carried.

export const W = 1;                                              // each pile is an even block of width 1
/** overlap of the two blocks, JS divergence and earth mover's distance when the second one starts `far` further to the right */
export const compare = (far: number) => { const over = Math.max(0, W - Math.abs(far)); return { over, js: (1 - over) * Math.log(2), earth: Math.abs(far) }; };

export function TwoPilesLab() {
  const [far, setFar] = useState(3);
  const c = compare(far), H = 270;
  return (
    <LabBox accent="var(--c-dimred)">
      <Plot h={H} label="Two piles and the two measures of their difference">
        {(w) => { const u = (w - 20) / 6.2, x = (v: number) => 10 + (v + 0.6) * u, y1 = (v: number) => 250 - v * 26, y2 = (v: number) => 250 - (v / Math.log(2)) * 40; return <>
          <rect x={r2(x(0))} y={26} width={r2(u)} height={74} rx={7} fill="var(--good)" opacity={0.55} /><rect x={r2(x(far))} y={26} width={r2(u)} height={74} rx={7} fill="var(--bad)" opacity={0.5} />
          <line x1={0} x2={w} y1={100} y2={100} stroke="var(--border-strong)" strokeWidth={2} />
          {far > 0.25 && [0.2, 0.5, 0.8].map((q) => <path key={q} d={`M${r2(x(far + q))} ${34 + q * 26}Q${r2(x(far / 2 + q))} ${4 + q * 18} ${r2(x(q))} ${34 + q * 26}`} fill="none" stroke="var(--ink)" strokeWidth={1.4} strokeDasharray="4 4" opacity={0.6} />)}
          <text x={r2(x(0.5))} y={118} textAnchor="middle" fontSize={12.5} fill="var(--muted)">real</text>{far > 0.6 && <text x={r2(x(far + 0.5))} y={118} textAnchor="middle" fontSize={12.5} fill="var(--muted)">forged</text>}
          <path d={Array.from({ length: 101 }, (_, i) => i * 0.045).map((v, i) => `${i ? "L" : "M"}${r2(x(v))} ${r2(y1(v))}`).join("")} fill="none" stroke="var(--lab)" strokeWidth={2.8} /><path d={Array.from({ length: 101 }, (_, i) => i * 0.045).map((v, i) => `${i ? "L" : "M"}${r2(x(v))} ${r2(y2(compare(v).js))}`).join("")} fill="none" stroke="var(--mark-data)" strokeWidth={2.8} />
          <line x1={0} x2={w} y1={250} y2={250} stroke="var(--border-strong)" />
          {([[y1(c.earth), "var(--lab)"], [y2(c.js), "var(--mark-data)"]] as const).map(([y, ink]) => <circle key={ink} cx={r2(x(far))} cy={r2(y)} r={6.5} fill={ink} stroke="var(--surface)" strokeWidth={2} />)}
          <text x={w - 6} y={r2(y1(4.5) - 4)} textAnchor="end" fontSize={12.5} fill="var(--lab)">earth to carry</text><text x={w - 6} y={r2(y2(Math.log(2)) + 17)} textAnchor="end" fontSize={12.5} fill="var(--mark-data)">Jensen–Shannon</text>
        </>; }}
      </Plot>
      <Slider label="how far away the forged pile lies" show={far.toFixed(1)} value={far} min={0} max={4.5} step={0.1} onChange={setFar} />
      <div style={{ ...row, marginTop: 11 }}><Tile label="Jensen–Shannon" value={c.js.toFixed(3)} color="var(--mark-data)" note={far >= 1 ? "log 2, always the same" : undefined} /><Tile label="its slope" value={far >= 1 ? "0" : far === 0 ? "–" : "0.693"} color={far >= 1 ? "var(--bad)" : undefined} /><Tile label="earth to carry" value={c.earth.toFixed(1)} color="var(--lab)" /><Tile label="its slope" value={far === 0 ? "–" : "1"} color="var(--good)" /></div>
      <div role="status" style={say}>{far >= 1 ? "The piles don’t touch. For the orange curve, it makes no difference whether they’re near or far, so it can’t say “come closer”. The violet one can." : far === 0 ? "They lie on top of each other. Both say 0." : "They overlap. Now both measures notice every move."}</div>
    </LabBox>
  );
}
