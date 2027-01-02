"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/seqFacts.json";

// The same test for all: 16 nouns between the subject and its verb. The networks differ only in the sentences they were
// trained on (scripts/seq_cases.py, part "find"; mean of five starts, best of three step sizes).

const F = facts.find as unknown as { every: number } & Record<string, { mean: number[]; starts: number[] }>;
export const SETS = { "0 to 8": ["short and long: 0 to 8 nouns", "var(--lab)"], "only 8": ["only long: always 8", "var(--mark-data)"], "only 16": ["only very long: always 16", "var(--mark-neural)"] } as const;
type Set_ = keyof typeof SETS;
export const curve = (kind: string, s: Set_) => F[`${kind} ${s}`];

export function ShortFirstLab() {
  const [kind, setKind] = useState<"RNN" | "GRU" | "LSTM+">("RNN");
  const [i, setI] = useState(11);
  const H = 270, n = F[`${kind} 0 to 8`].mean.length, sets = Object.keys(SETS) as Set_[];
  return (
    <LabBox>
      <Choose label="network" value={kind} options={[["RNN", "plain"], ["GRU", "GRU"], ["LSTM+", "LSTM"]] as const} onChange={setKind} />
      <Plot h={H} label="Share of right verbs with 16 nouns in between, during training" style={{ marginTop: 10 }}>
        {(w) => {
          const box = { l: 44, r: w - 12, t: 26, b: H - 42 }, x = (k: number) => box.l + ((k + 1) / n) * (box.r - box.l), y = (v: number) => box.b - ((v - 0.35) / 0.68) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={box} xs={[1, 3, 5, 7, 9, 11].filter((k) => k < n)} fx={(k) => ((k + 1) * F.every).toLocaleString("en-US")} ys={[0.5, 0.75, 1]} fy={(v) => pct(v)} xName="steps of training" yName="right, with 16 nouns in between" />
              <line x1={r2(x(i))} x2={r2(x(i))} y1={box.t} y2={box.b} stroke="var(--ink)" strokeDasharray="3 4" />
              {sets.map((s) => { const c = curve(kind, s).mean; return <g key={s}><path d={c.map((v, k) => `${k ? "L" : "M"}${r2(x(k))} ${r2(y(Math.max(0.36, v)))}`).join("")} fill="none" stroke={SETS[s][1]} strokeWidth={2.8} strokeLinejoin="round" /><circle cx={r2(x(i))} cy={r2(y(Math.max(0.36, c[i])))} r={5.5} fill={SETS[s][1]} stroke="var(--surface)" strokeWidth={2} /></g>; })}
            </>
          );
        }}
      </Plot>
      <Slider label="steps of training" show={((i + 1) * F.every).toLocaleString("en-US")} value={i} min={0} max={n - 1} step={1} onChange={setI} />
      <div style={{ ...row, marginTop: 10 }}>{sets.map((s) => <Tile key={s} label={SETS[s][0]} value={pct(curve(kind, s).mean[i])} color={SETS[s][1]} note={`${curve(kind, s).starts.filter((v) => v > 0.95).length} of 5 starts solved it in the end`} />)}</div>
      <div role="status" style={say}>The test is the same for all three: sentences with 16 nouns in between. Two of them have never seen one that long.</div>
    </LabBox>
  );
}
