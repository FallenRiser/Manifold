"use client";

import { useMemo, useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, Keys, row, say, r2, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { asPicture, draw, net } from "@/lib/diffuse";
import facts from "@/data/diffFacts.json";

// The same digits from the same noise, in 1 to 50 steps, live, and how good 1,000 of them are (scripts/diff_cases.py, "steps").

type Q = { clear: number; far: number };
export const S = facts.steps as unknown as { steps: number[]; "with fresh dice": Q[]; "always the same path": Q[] };

export function StepsBackLab() {
  const [i, setI] = useState(1);
  const [s, setS] = useState(1);
  const n = S.steps[i], live = Math.min(n, 50), P = useMemo(() => Array.from({ length: 8 }, (_, k) => asPicture(draw(net("digits"), 64, mulberry32(s * 100 + k), { steps: live, dice: 0, label: (k * 3 + 1) % 10, labels: 11, push: 0, clip: true }).at(-1)!)), [live, s]), H = 220, L = S.steps.length;
  return (
    <LabBox accent="var(--c-dimred)">
      <Slider label="steps from noise to picture" show={n} value={i} min={0} max={L - 1} step={1} onChange={setI} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(74px, 1fr))", gap: 10, margin: "14px 0" }}>{P.map((g, k) => <Photo key={k} grid={g} max={1} label={`made in ${live} steps`} />)}</div>
      <button className="pick" onClick={() => setS(s + 1)} style={{ background: "var(--surface-2)", marginBottom: 13 }}>other noise</button>
      <Keys items={[{ ink: "var(--lab)", name: "always the same path" }, { ink: "var(--mark-data)", name: "with fresh dice at each step" }]} />
      <Plot h={H} label="Share of digits that are clearly recognised, against the number of steps">
        {(w) => { const r = w - 10, x = (j: number) => 50 + (j / (L - 1)) * (r - 64), y = (v: number) => 12 + (1 - v) * (H - 54); return <><Axes x={x} y={y} box={{ l: 44, r, t: 12, b: H - 42 }} xs={S.steps.map((_, j) => j)} ys={[0, 0.5, 1]} fx={(j) => String(S.steps[j])} fy={(v) => pct(v)} xName="steps, clearly recognised upwards" /><line x1={r2(x(i))} x2={r2(x(i))} y1={12} y2={H - 42} stroke="var(--ink)" strokeDasharray="4 4" />{([["with fresh dice", "var(--mark-data)"], ["always the same path", "var(--lab)"]] as const).map(([k, ink]) => <g key={k}><path d={S[k].map((v, j) => `${j ? "L" : "M"}${r2(x(j))} ${r2(y(v.clear))}`).join("")} fill="none" stroke={ink} strokeWidth={2.6} /><circle cx={r2(x(i))} cy={r2(y(S[k][i].clear))} r={5.5} fill={ink} stroke="var(--surface)" strokeWidth={2} /></g>)}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 11 }}><Tile label="same path: clearly recognised" value={pct(S["always the same path"][i].clear)} /><Tile label="fresh dice: clearly recognised" value={pct(S["with fresh dice"][i].clear)} /><Tile label="distance to real digits (Fréchet)" value={S["always the same path"][i].far.toFixed(1)} note={`fresh dice: ${S["with fresh dice"][i].far.toFixed(1)}`} /></div>
      <div role="status" style={say}>{n === 1 ? "A single step from noise to picture. What comes out is a mean of many digits." : n <= 4 ? "The rough shape is there. The details would need more steps." : n >= 50 ? "More steps hardly change anything any more. They only take longer." : "Good, and many times faster than with all 200 steps."}</div>
    </LabBox>
  );
}
