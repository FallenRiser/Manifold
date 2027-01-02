"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import facts from "@/data/genFacts.json";
import { NETS } from "@/lib/gen";

// Four clusters here, four clusters there, and nobody says which belongs to which. A forger learns to translate, with or without
// having to find the way back (scripts/gan_cases.py, part "pairs").

type P = [number, number];
const N = () => NETS.pairs as { from: P[] } & Record<string, P[][]>;
export const T = facts.pairs as unknown as Record<string, { "looks right": number; "comes back to within": number; "clusters kept apart": number[] }>;
const INK = ["var(--mark-regression)", "var(--mark-data)", "var(--mark-trees)", "var(--mark-neural)"];

export function TwoWorldsLab() {
  const [k, setK] = useState("without the way back");
  const [run, setRun] = useState(0);
  const S = N(), to = S[k][run], t = T[k], H = 310, per = S.from.length / 4;
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="training" value={k} options={Object.keys(T).map((q) => [q, q] as const)} onChange={setK} />
      <div style={{ marginTop: 12 }}><Slider label="start" show={`number ${run + 1}`} value={run} min={0} max={2} step={1} onChange={setRun} /></div>
      <Plot h={H} label="Where each point is sent" style={{ marginTop: 10 }}>
        {(w) => { const s = Math.min(w, H) / 5.4, x = (v: number) => w / 2 + v * s, y = (v: number) => H / 2 - v * s; return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{[0, 1, 2, 3].map((q) => { const a = (q * Math.PI) / 2 + Math.PI / 4; return <circle key={q} cx={r2(x(2 * Math.cos(a)))} cy={r2(y(2 * Math.sin(a)))} r={r2(0.42 * s)} fill="none" stroke="var(--border-strong)" strokeWidth={2} strokeDasharray="5 5" />; })}{S.from.map(([a, b], i) => { const q = Math.floor(i / per), [c, d] = to[i]; return <g key={i}><line x1={r2(x(a))} y1={r2(y(b))} x2={r2(x(c))} y2={r2(y(d))} stroke={INK[q]} strokeWidth={0.9} opacity={0.4} /><circle cx={r2(x(a))} cy={r2(y(b))} r={3} fill="none" stroke={INK[q]} strokeWidth={1.4} /><circle cx={r2(x(c))} cy={r2(y(d))} r={3.6} fill={INK[q]} /></g>; })}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 11px" }}>Rings: the first world. Dots: where the forger sends them. Dashed circles: the clusters of the second world.</div>
      <div style={row}><Tile label="looks like the second world" value={`${Math.round(t["looks right"] * 100)}%`} /><Tile label="there and back again, off by" value={t["comes back to within"].toFixed(2)} color={t["comes back to within"] < 0.3 ? "var(--good)" : "var(--bad)"} /><Tile label="clusters kept apart, eight starts" value={t["clusters kept apart"].join(" ")} note="4 means: each has its own" /></div>
      <div role="status" style={say}>{k.startsWith("without") ? "Every single dot may look right. But do different colours stay apart, or are they thrown together?" : "Who has to find the way back can’t throw two clusters together. Which one goes where is still open, though."}</div>
    </LabBox>
  );
}
