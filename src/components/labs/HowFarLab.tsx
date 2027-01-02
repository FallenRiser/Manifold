"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/attnFacts.json";

// Five ways of telling a transformer where a word stands. All were trained on 0 to 8 nouns between subject and verb, and
// tested much further out (scripts/attn_cases.py, part "order"; mean of five starts).

const O = facts.order as unknown as { ks: number[] } & Record<string, { mean: number[]; low: number[] }>;
export const WAYS = { none: ["no marks", "var(--muted)"], learned: ["learned", "var(--mark-neural)"], waves: ["waves", "var(--mark-data)"], slope: ["fixed fall", "var(--mark-trees)"], turn: ["turning", "var(--lab)"] } as const;
type Way = keyof typeof WAYS;

export function HowFarLab() {
  const [layers, setLayers] = useState<1 | 2>(1);
  const [i, setI] = useState(4);
  const [on, setOn] = useState<Way[]>(["learned", "waves", "slope", "turn"]);
  const H = 280, ks = O.ks, row_ = (w: Way) => O[`${w} ${layers}`].mean;
  return (
    <LabBox>
      <Choose label="layers" value={layers} options={[[1, "one layer"], [2, "two layers"]] as const} onChange={setLayers} />
      <div className="picks" style={{ marginTop: 9 }}>{(Object.keys(WAYS) as Way[]).map((w) => <button key={w} className="pick" aria-pressed={on.includes(w)} onClick={() => setOn(on.includes(w) ? on.filter((v) => v !== w) : [...on, w])} style={{ background: "var(--surface-2)", opacity: on.includes(w) ? 1 : 0.55, boxShadow: on.includes(w) ? `inset 0 0 0 2px ${WAYS[w][1]}` : undefined }}>{WAYS[w][0]}</button>)}</div>
      <Plot h={H} label="Share of right verbs by distance" style={{ marginTop: 10 }}>
        {(w) => {
          const box = { l: 44, r: w - 12, t: 26, b: H - 42 }, x = (k: number) => box.l + (k / 24) * (box.r - box.l), y = (v: number) => box.b - ((v - 0.4) / 0.62) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={box} xs={ks.filter((k) => k !== 1)} ys={[0.5, 0.75, 1]} fy={(v) => pct(v)} xName="nouns between the subject and its verb" yName="right verbs" />
              <rect x={r2(x(0))} y={box.t} width={r2(x(8) - x(0))} height={box.b - box.t} fill="var(--lab)" opacity={0.09} /><text x={r2(x(0) + 8)} y={box.b - 9} fontSize={12} fill="var(--muted)">seen in training</text>
              <line x1={r2(x(ks[i]))} x2={r2(x(ks[i]))} y1={box.t} y2={box.b} stroke="var(--ink)" strokeDasharray="3 4" />
              {on.map((k) => <g key={k}><path d={row_(k).map((v, j) => `${j ? "L" : "M"}${r2(x(ks[j]))} ${r2(y(v))}`).join("")} fill="none" stroke={WAYS[k][1]} strokeWidth={2.6} strokeLinejoin="round" /><circle cx={r2(x(ks[i]))} cy={r2(y(row_(k)[i]))} r={5} fill={WAYS[k][1]} stroke="var(--surface)" strokeWidth={2} /></g>)}
            </>
          );
        }}
      </Plot>
      <Slider label="nouns in between" show={ks[i]} value={i} min={0} max={ks.length - 1} step={1} onChange={setI} />
      <div style={{ ...row, marginTop: 10 }}>{on.map((k) => <Tile key={k} label={WAYS[k][0]} value={pct(row_(k)[i])} color={WAYS[k][1]} />)}</div>
      <div role="status" style={say}>{ks[i] <= 8 ? "Distances like this came up in training." : "Further than anything it was trained on."}</div>
    </LabBox>
  );
}
