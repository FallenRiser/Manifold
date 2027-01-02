"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, Keys, row, say, r2, num } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// Take the best of n answers, judged by a score that was learned from pairs. The score climbs and climbs. And the real quality?
// (scripts/llm_nets.py, part "chase": an invented world in which the true quality is known)

export const C = facts.chase as unknown as { n: number[] } & Record<string, { learned: number[]; true: number[] }>;

export function ChaseScoreLab() {
  const [pairs, setPairs] = useState("500");
  const [i, setI] = useState(0);
  const c = C[pairs], H = 290, best = c.true.indexOf(Math.max(...c.true));
  return (
    <LabBox>
      <Choose label="pairs that people have judged" value={pairs} options={[["50", "50 pairs"], ["500", "500 pairs"], ["5000", "5,000 pairs"]] as const} onChange={setPairs} />
      <div style={{ marginTop: 12 }}><Slider label="take the best of so many answers" show={num(C.n[i])} value={i} min={0} max={C.n.length - 1} step={1} onChange={setI} /></div>
      <div style={{ marginTop: 10 }}><Keys items={[{ ink: "var(--mark-data)", name: "what the learned score says" }, { ink: "var(--good)", name: "what people really think" }]} /></div>
      <Plot h={H} label="Learned score and true quality against the number of answers to choose from">
        {(w) => { const r = w - 12, x = (k: number) => 44 + (k / (C.n.length - 1)) * (r - 58), y = (v: number) => 16 + ((4.2 - v) / 4.8) * (H - 60), p = (a: number[]) => a.slice(0, i + 1).map((v, k) => `${k ? "L" : "M"}${r2(x(k))} ${r2(y(v))}`).join(""); return <><Axes x={x} y={y} box={{ l: 34, r, t: 16, b: H - 44 }} xs={C.n.map((_, k) => k).filter((k) => k % 2 === 0)} ys={[0, 1, 2, 3, 4]} fx={(k) => num(C.n[k])} xName="answers to choose from, quality upwards" /><line x1={34} x2={r} y1={r2(y(0))} y2={r2(y(0))} stroke="var(--ink)" opacity={0.5} />{([[c.learned, "var(--mark-data)"], [c.true, "var(--good)"]] as const).map(([a, ink]) => <g key={ink}><path d={a.map((v, k) => `${k ? "L" : "M"}${r2(x(k))} ${r2(y(v))}`).join("")} fill="none" stroke={ink} strokeWidth={1.4} opacity={0.25} /><path d={p(a)} fill="none" stroke={ink} strokeWidth={3} strokeLinejoin="round" /><circle cx={r2(x(i))} cy={r2(y(a[i]))} r={6} fill={ink} stroke="var(--surface)" strokeWidth={2} /></g>)}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="the score says" value={c.learned[i].toFixed(1)} color="var(--mark-data)" /><Tile label="true quality" value={c.true[i].toFixed(1)} color={c.true[i] < c.true[best] - 0.3 && i > best ? "var(--bad)" : "var(--good)"} /><Tile label="best point" value={`best of ${num(C.n[best])}`} note="you’d only know that with new judgements" /></div>
      <div role="status" style={say}>{i === 0 ? "Any answer will do. On average, that’s 0." : i < best ? "Both rise. The score is a good guide here." : i === best ? "Here it’s as good as it gets. The score would like to go on." : c.true[i] < 0.1 ? "The score is enthusiastic, and people like these answers less than an answer taken at random." : "The score goes on rising, and the quality falls. It has found what the score rewards, not what people meant."}</div>
    </LabBox>
  );
}
