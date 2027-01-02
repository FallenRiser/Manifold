"use client";

import { useState } from "react";
import { LabBox, Axes, Plot, Slider, Tile, row, say, pct, num, pathOf, r2 } from "@/components/labKit";
import data from "@/data/more/copyjump.json";

// Two layers of attention, trained on every next symbol instead of only the repeated ones: three starts and the moment
// each one finds the trick (scripts/more_cases.py, part "copyjump").
const D = data as unknown as { layers: Record<string, { curves: number[][] }>; symbols: number };
const C = D.layers["2"].curves, INK = ["var(--mark-space)", "var(--mark-data)", "var(--mark-clustering)"], NAME = ["first start", "second start", "third start"];
/** the first look at which more than 40% are right */
const jumpAt = C.map((c) => c.findIndex((v) => v > 0.4) * 100);
export function SuddenJumpLab() {
  const [t, setT] = useState(1000), i = t / 100, v = C.map((c) => c[i]), done = jumpAt.filter((j) => j <= t).length;
  return (
    <LabBox accent="var(--c-regression)">
      <Slider label="how long to train" show={`${num(t)} steps`} value={t} min={100} max={6000} step={100} onChange={setT} />
      <Plot h={236} label="share of repeated symbols guessed right during training, three starts" style={{ marginTop: 10 }}>{(w) => {
        const b = { l: 44, r: w - 12, t: 10, b: 196 }, x = (q: number) => b.l + (q / 6000) * (b.r - b.l), y = (q: number) => b.b - q * (b.b - b.t);
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[0, 2000, 4000, 6000]} ys={[0, 0.5, 1]} fx={num} fy={(q) => pct(q)} xName="steps of training" />
            {C.map((c, k) => <g key={k}><path d={pathOf(c.map((q, j) => [x(j * 100), y(q)] as const))} fill="none" stroke={INK[k]} strokeWidth={1.4} opacity={0.22} /><path d={pathOf(c.slice(0, i + 1).map((q, j) => [x(j * 100), y(q)] as const))} fill="none" stroke={INK[k]} strokeWidth={2.6} strokeLinejoin="round" /><circle cx={r2(x(t))} cy={r2(y(v[k]))} r={5} fill={INK[k]} stroke="var(--canvas)" strokeWidth={1.5} /></g>)}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 12 }}>{v.map((q, k) => <Tile key={k} label={<><span aria-hidden style={{ display: "inline-block", width: 9, height: 9, borderRadius: 9, background: INK[k], marginRight: 6 }} />{NAME[k]}</>} value={pct(q)} color={q > 0.4 ? "var(--good)" : undefined} note={q > 0.4 ? "has the trick" : "still flat"} />)}</div>
      <div role="status" style={say}>{done === 0 ? "Nothing much is happening. If you stopped now, you’d say this network can’t do it." : done < 3 ? done === 1 ? "One of three has found the trick. The other two look as hopeless as before." : "Two of three have found the trick. The last one looks as hopeless as before." : "All three have it. The only thing that differs is when."}</div>
    </LabBox>
  );
}
