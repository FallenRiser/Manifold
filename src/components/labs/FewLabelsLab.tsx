"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Keys, Tile, row, say, r2, pathOf, pct } from "@/components/labKit";
import facts from "@/data/textFacts.json";

// Sorting forum messages with few labelled examples: measured at five budgets (scripts/text_cases.py use), the first four as the mean
// of five draws. The last one uses all 11,314 training messages, about 566 for each forum.

const S = facts.use.score as Record<string, number[]>;
export const BUDGETS = [...facts.use.budgets, 566];
export const LINES = [
  { key: "tf-idf", name: "counted words (TF-IDF)", ink: "var(--mark-neural)", text: "var(--c-neural)" },
  { key: "weighted mean", name: "mean of word vectors", ink: "var(--mark-regression)", text: "var(--c-regression)" },
  { key: "both", name: "both side by side", ink: "var(--mark-trees)", text: "var(--c-trees)" },
];
export const best = (i: number) => LINES.reduce((a, b) => (S[b.key][i] > S[a.key][i] ? b : a));

export function FewLabelsLab() {
  const [i, setI] = useState(0);
  const H = 280, box = { l: 46, t: 24, b: H - 44 }, lg = Math.log10, win = best(i);
  return (
    <LabBox>
      <Slider label="labelled messages for each forum" show={i === 4 ? "all, about 566" : BUDGETS[i]} value={i} min={0} max={4} step={1} onChange={setI} />
      <div style={{ marginTop: 10 }}><Keys items={LINES} /></div>
      <Plot h={H} label="Share sorted correctly against the number of labelled messages, for three ways of writing a message as numbers">
        {(w) => {
          const r = w - 16, x = (v: number) => box.l + 12 + ((lg(v) - lg(2)) / (lg(566) - lg(2))) * (r - box.l - 24), y = (v: number) => box.b - ((v - 0.15) / 0.65) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={{ ...box, r }} xs={BUDGETS} ys={[0.2, 0.4, 0.6, 0.8]} fy={(v) => pct(v)} xName="labelled messages for each forum" yName="sorted correctly" />
              <line x1={r2(x(BUDGETS[i]))} x2={r2(x(BUDGETS[i]))} y1={box.t} y2={box.b} stroke="var(--border-strong)" strokeWidth={2} />
              {LINES.map((l) => <g key={l.key}><path d={pathOf(BUDGETS.map((b, j) => [x(b), y(S[l.key][j])] as const))} fill="none" stroke={l.ink} strokeWidth={2.6} strokeLinejoin="round" />{BUDGETS.map((b, j) => <circle key={b} cx={r2(x(b))} cy={r2(y(S[l.key][j]))} r={j === i ? 6.5 : 3.4} fill={l.ink} stroke="var(--canvas)" strokeWidth={1.5} />)}</g>)}
            </>
          );
        }}
      </Plot>
      <div style={{ ...row, marginTop: 8 }}>{LINES.map((l) => <Tile key={l.key} label={l.name} value={pct(S[l.key][i], 1)} color={l === win ? l.text : undefined} />)}</div>
      <div role="status" style={say}>Best here: <b>{win.name}</b>. {i < 2 ? "With so few examples, a word that wasn’t among them means nothing to the counts." : i === 4 ? "With enough labels, the counts catch up and overtake the vectors." : "The lead is shrinking."}</div>
    </LabBox>
  );
}
