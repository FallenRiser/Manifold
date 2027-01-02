"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, Plot, row, say, r2, pct, num } from "@/components/labKit";
import facts from "@/data/graphFacts.json";

// A tree: at the bottom, every leaf holds a letter and a number. The root asks for one letter. Everything has to pass through the two
// nodes below the root. Measured with three starts each (scripts/graph_cases.py, part "far").

export const FAR = (facts as unknown as { far: Record<string, { mean: number; guessing: number; leaves: number }> }).far;

export function BottleneckLab() {
  const [d, setD] = useState(2);
  const q = FAR[String(d)], H = 270;
  return (
    <LabBox accent="var(--c-neural)">
      <Slider label="how far away the news is" show={`${d} step${d > 1 ? "s" : ""}`} value={d} min={1} max={5} step={1} onChange={setD} />
      <Plot h={H} label={`a tree with ${q.leaves} leaves`} style={{ marginTop: 12 }}>
        {(w) => { const x = (k: number, i: number) => r2(((i + 0.5) / 2 ** k) * w), wide = w / 2 + 24 + 195 <= w, top = wide ? 0 : 18, y = (k: number) => r2(30 + top + (k * (H - 60 - top)) / d), ask = Math.floor(q.leaves * 0.7); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{Array.from({ length: d }, (_, k) => Array.from({ length: 2 ** (k + 1) }, (_, i) => { const on = Math.floor(ask / 2 ** (d - k - 1)) === i; return <line key={`${k} ${i}`} x1={x(k + 1, i)} y1={y(k + 1)} x2={x(k, i >> 1)} y2={y(k)} stroke={on ? "var(--lab)" : "var(--border-strong)"} strokeWidth={on ? 3 : 1.2} />; }))}{Array.from({ length: d + 1 }, (_, k) => Array.from({ length: 2 ** k }, (_, i) => <circle key={`${k} ${i}`} cx={x(k, i)} cy={y(k)} r={k === 0 ? 15 : k === d ? Math.max(4, 11 - d) : 8} fill={k === 0 ? "var(--mark-data)" : k === 1 ? "var(--mark-neural)" : k === d && i === ask ? "var(--lab)" : "var(--surface-3, var(--border-strong))"} />))}<text x={wide ? r2(w / 2 + 24) : 12} y={wide ? 35 : 17} fontSize={13} fill="var(--ink)">“Which number belongs to K?”</text></>; }}
      </Plot>
      <div style={{ ...row, marginTop: 12 }}><Tile label="leaves with news" value={q.leaves} /><Tile label="numbers that each node can pass on" value="32" note="always the same" /><Tile label="right answers" value={pct(q.mean)} color={q.mean > 0.95 ? "var(--good)" : q.mean < 0.6 ? "var(--bad)" : undefined} note={`by guessing: ${pct(q.guessing)}`} /></div>
      <div role="status" style={say}>{q.mean > 0.95 ? "No trouble yet. All the news fits through the narrow place." : q.mean > 0.6 ? "It’s getting tight at the two orange nodes. Each has to pass on what half of the leaves know, without knowing which one will be asked for." : `Each orange node would have to pack the news of ${num(q.leaves / 2)} leaves into 32 numbers. Most of it is lost.`}</div>
    </LabBox>
  );
}
