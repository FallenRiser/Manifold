"use client";

import { useState } from "react";
import { LabBox, Axes, Keys, Plot, Slider, Tile, row, say, pathOf, r2, num } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// 2,500 Californian districts, ten widths of the tube, scored on 6,000 others (scripts/second_cases.py, part "free").
type Row = { mae: number; rmse: number; "within 30": number; kept: number };
const F = facts.free as unknown as { rows: number; new: number; free: number[]; table: Row[] };
export function FreeMissLab() {
  const [i, setI] = useState(0), e = F.free[i], q = F.table[i], first = F.table[0];
  return (
    <LabBox accent="var(--c-regression)">
      <Slider label="misses up to this size are free (ε)" show={e === 0 ? "none" : `${e},000 dollars`} value={i} min={0} max={F.free.length - 1} step={1} onChange={setI} />
      <div style={{ height: 8 }} />
      <Keys items={[{ ink: "var(--lab)", name: "average miss on new districts" }, { ink: "var(--mark-data)", name: "districts the model must keep" }]} />
      <Plot h={240} label={`Average miss and size of the model for ten tube widths. At ${e} thousand the model keeps ${q.kept} rows`}>{(w) => {
        const b = { l: 40, r: w - 12, t: 14, b: 196 }, x = (v: number) => b.l + (v / 160) * (b.r - b.l), y = (v: number) => b.b - (v / 100) * (b.b - b.t);
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[0, 40, 80, 120, 160]} ys={[0, 25, 50, 75, 100]} xName="free up to, in thousand dollars" />
            {([["var(--mark-data)", F.table.map((r) => (100 * r.kept) / F.rows)], ["var(--lab)", F.table.map((r) => r.mae)]] as const).map(([ink, V]) => (
              <g key={ink}>
                <path d={pathOf(V.map((v, j) => [x(F.free[j]), y(v)] as const))} fill="none" stroke={ink} strokeWidth={2.6} />
                {V.map((v, j) => <circle key={j} cx={r2(x(F.free[j]))} cy={r2(y(v))} r={j === i ? 7 : 3.5} fill={ink} stroke="var(--canvas)" strokeWidth={1.5} />)}
              </g>
            ))}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="average miss" value={`${q.mae.toFixed(1)}k`} note={`with ε = 0: ${first.mae.toFixed(1)}k`} color={q.mae < first.mae * 1.02 ? "var(--good)" : q.mae > first.mae * 1.2 ? "var(--bad)" : undefined} />
        <Tile label="the model keeps" value={num(q.kept)} note={`of ${num(F.rows)} districts, or ${Math.round((100 * q.kept) / F.rows)}%`} />
        <Tile label="new districts within 30k" value={`${Math.round(q["within 30"] * 100)}%`} />
      </div>
      <div role="status" style={say}>{e === 0 ? "Nothing is free, so every district has a say and the model keeps them all." : q.mae < first.mae * 1.003 ? "Smaller than before, and not worse. The misses you now ignore were mostly noise." : q.mae < first.mae * 1.05 ? "Less than half the size, for a tiny loss." : q.mae < 60 ? "Now it ignores things that mattered. The average miss climbs." : "Nearly everything is free, so there’s hardly anything left to learn from."}</div>
    </LabBox>
  );
}
