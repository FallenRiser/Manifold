"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, row, say, r2, num } from "@/components/labKit";
import facts from "@/data/genFacts.json";
import { NETS } from "@/lib/gen";

// A ring of eight clusters, and what a trained forger makes of it, at six moments of its training
// (scripts/gan_cases.py, part "ring": ten starts for each setting, three of them can be watched here).

const N = () => NETS.ring as { steps: number[]; runs: Record<string, [number, number][][][]>; real: [number, number][] };
export const R = facts.ring as unknown as Record<string, { modes: number[]; mean: number; good: number }>;
export const SET = ["as strong as each other", "detective learns 5 times as much", "forger learns 5 times as fast", "the formula as it stands", "moving earth, gentle detective"];
export function reached(p: [number, number][]) { const c = Array(8).fill(0); p.forEach(([x, y]) => { const a = Math.round((Math.atan2(y, x) / Math.PI) * 4 + 8) % 8; if (Math.hypot(x - 2 * Math.cos((a * Math.PI) / 4), y - 2 * Math.sin((a * Math.PI) / 4)) < 0.25) c[a]++; }); return c.filter((v) => v > p.length / 32).length; }

export function EightClustersLab() {
  const [k, setK] = useState(SET[0]);
  const [run, setRun] = useState(0);
  const [t, setT] = useState(5);
  const S = N(), p = S.runs[k][run][t], hit = reached(p), H = 300;
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="setting" value={k} options={SET.map((q) => [q, q] as const)} onChange={setK} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}><Slider label="steps of training" show={num(S.steps[t])} value={t} min={0} max={S.steps.length - 1} step={1} onChange={setT} /><Slider label="start" show={`number ${run + 1}`} value={run} min={0} max={2} step={1} onChange={setRun} /></div>
      <Plot h={H} label={`The ring and ${p.length} forged points`} style={{ marginTop: 10 }}>
        {(w) => { const s = Math.min(w, H) / 5.6, x = (v: number) => w / 2 + v * s, y = (v: number) => H / 2 - v * s; return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{S.real.map(([a, b], i) => <circle key={i} cx={r2(x(a))} cy={r2(y(b))} r={3} fill="var(--good)" opacity={0.35} />)}{p.map(([a, b], i) => <circle key={`f${i}`} cx={r2(Math.max(3, Math.min(w - 3, x(a))))} cy={r2(Math.max(3, Math.min(H - 3, y(b))))} r={2.8} fill="var(--mark-neural)" opacity={0.75} />)}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 11px" }}>Green: real points. Orange: forged ones.</div>
      <div style={row}><Tile label="clusters reached here" value={`${hit} of 8`} color={hit >= 7 ? "var(--good)" : hit <= 4 ? "var(--bad)" : undefined} /><Tile label="this setting, ten starts" value={R[k].modes.join(" ")} note={`${R[k].mean} of 8 on average`} /></div>
      <div role="status" style={say}>{t <= 1 ? "At the beginning, a cloud that moves about." : hit <= 3 ? "It has found a trick that works, and sticks to it. The detective only sees single points and can’t say: “where are the others?”" : hit < 8 ? "Some clusters are missing altogether. Look at another start: others may be missing there." : "All eight. Is it the same with the other starts?"}</div>
    </LabBox>
  );
}
