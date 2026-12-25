"use client";

import { useMemo, useState } from "react";
import { Axes, Keys, LabBox, pathOf, Plot, row, signed, Slider, Tile } from "@/components/labKit";
import { below, shapeOf } from "@/lib/shapes";

// Residuals with a real, computed skewness. The bars are the exact share in each bin, the line is the bell
// with the same mean and spread, and the two tails are what falls outside "mean ± 1.96 spreads", the
// interval a model that assumes a bell would draw. It should be 2.5% on each side.

const LO = -3.4, HI = 5, BINS = 28, WIDE = (HI - LO) / BINS;

export function NormalityLab() {
  const [k, setK] = useState(0);
  const s = useMemo(() => shapeOf(k), [k]);
  const share = Array.from({ length: BINS }, (_, i) => below(s.to(LO + (i + 1) * WIDE)) - below(s.to(LO + i * WIDE)));
  const low = below(s.to(-1.96)), high = 1 - below(s.to(1.96));
  return (
    <LabBox>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Lopsided mistakes</div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "the residuals", dot: true }, { ink: "var(--ink)", name: "the bell the model assumes" }, { ink: "var(--mark-bad)", name: "outside its 95% interval", dot: true }]} />
      <Plot h={230} label={`Residuals with skewness ${s.skewness.toFixed(2)} against a bell curve`}>{(w) => {
        const box = { l: 6, r: w - 6, t: 8, b: 196 }, top = 0.24;
        const x = (v: number) => box.l + 8 + ((v - LO) / (HI - LO)) * (box.r - box.l - 16), y = (v: number) => box.b - (v / top) * (box.b - box.t);
        return (
          <>
            <Axes x={x} y={y} box={box} xs={[-2, 0, 2, 4]} fx={(v) => signed(v, 0)} />
            {share.map((v, i) => { const mid = LO + (i + 0.5) * WIDE; return <rect key={i} x={(x(mid - WIDE / 2) + 1).toFixed(1)} y={y(v).toFixed(1)} width={(x(mid + WIDE / 2) - x(mid - WIDE / 2) - 2).toFixed(1)} height={Math.max(0, box.b - y(v)).toFixed(1)} rx={2} fill={Math.abs(mid) > 1.96 ? "var(--mark-bad)" : "var(--mark-regression)"} fillOpacity={0.75} />; })}
            <path d={pathOf(Array.from({ length: 90 }, (_, i) => { const v = LO + ((HI - LO) * i) / 89; return [x(v), y((WIDE * Math.exp((-v * v) / 2)) / Math.sqrt(2 * Math.PI))] as const; }))} fill="none" stroke="var(--ink)" strokeWidth={2.4} />
          </>
        );
      }}</Plot>
      <div style={{ margin: "4px 0 12px" }}><Slider label="Lopsidedness" show={k === 0 ? "none" : k > 0 ? "to the right" : "to the left"} value={k} min={-1} max={1} step={0.05} onChange={setK} /></div>
      <div style={row}>
        <Tile label="skewness" value={signed(s.skewness)} />
        <Tile label="below the interval" value={`${(low * 100).toFixed(1)}%`} note="should be 2.5%" />
        <Tile label="above the interval" value={`${(high * 100).toFixed(1)}%`} note="should be 2.5%" />
      </div>
    </LabBox>
  );
}
