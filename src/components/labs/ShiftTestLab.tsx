"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/convFacts.json";

// Four networks that only ever saw digits in the middle, tested on digits that stand further and further away from it
// (scripts/conv_cases.py, part "shift"; mean of five starts).

const S = facts.shift as unknown as { far: number[] } & Record<string, number[]>;
export const NETS = { plain: ["plain network", "var(--mark-neural)"], "keeps places": ["convolutional, keeps places", "var(--mark-data)"], "largest value": ["convolutional, largest value", "var(--lab)"], "mean value": ["convolutional, mean value", "var(--mark-trees)"] } as const;
type N = keyof typeof NETS;

export function ShiftTestLab() {
  const [f, setF] = useState(2);
  const [on, setOn] = useState<N[]>(Object.keys(NETS) as N[]);
  const H = 270;
  return (
    <LabBox accent="var(--c-clustering)">
      <div className="picks">{(Object.keys(NETS) as N[]).map((n) => <button key={n} className="pick" aria-pressed={on.includes(n)} onClick={() => setOn(on.includes(n) ? on.filter((v) => v !== n) : [...on, n])} style={{ background: "var(--surface-2)", opacity: on.includes(n) ? 1 : 0.55, boxShadow: on.includes(n) ? `inset 0 0 0 2px ${NETS[n][1]}` : undefined }}>{NETS[n][0]}</button>)}</div>
      <Plot h={H} label="Digits read correctly, by distance from the middle" style={{ marginTop: 10 }}>
        {(w) => {
          const box = { l: 44, r: w - 12, t: 26, b: H - 42 }, x = (v: number) => box.l + (v / 6) * (box.r - box.l), y = (v: number) => box.b - v * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={box} xs={S.far} ys={[0, 0.25, 0.5, 0.75, 1]} fy={(v) => pct(v)} xName="pixels away from the middle" yName="read correctly" />
              <line x1={box.l} x2={box.r} y1={r2(y(0.1))} y2={r2(y(0.1))} stroke="var(--muted)" strokeDasharray="4 4" />
              <line x1={r2(x(f))} x2={r2(x(f))} y1={box.t} y2={box.b} stroke="var(--ink)" strokeDasharray="3 4" />
              {on.map((n) => <g key={n}><path d={S[n].map((v, i) => `${i ? "L" : "M"}${r2(x(i))} ${r2(y(v))}`).join("")} fill="none" stroke={NETS[n][1]} strokeWidth={2.8} strokeLinejoin="round" /><circle cx={r2(x(f))} cy={r2(y(S[n][f]))} r={5.5} fill={NETS[n][1]} stroke="var(--surface)" strokeWidth={2} /></g>)}
            </>
          );
        }}
      </Plot>
      <Slider label="pixels away from the middle" show={f} value={f} min={0} max={6} step={1} onChange={setF} />
      <div style={{ ...row, marginTop: 10 }}>{on.map((n) => <Tile key={n} label={NETS[n][0]} value={pct(S[n][f])} color={NETS[n][1]} />)}</div>
      <div role="status" style={say}>{f === 0 ? "In the middle, where they were trained, all four are good." : "None of them has ever seen a digit at this place. The dashed line at 10% is guessing."}</div>
    </LabBox>
  );
}
