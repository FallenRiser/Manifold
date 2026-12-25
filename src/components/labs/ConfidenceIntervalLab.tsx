"use client";

import { useMemo, useState } from "react";
import { doIt, LabBox, Plot, row, Slider, Tile } from "@/components/labKit";
import { mulberry32, normal } from "@/lib/fit";

// Twenty samples, twenty estimates of the same slope, twenty 95% intervals. With noise 3 and an x-spread
// of 2, an estimate from n rows is normal around the true slope with standard error 3 / (2√n). Moving n
// keeps each sample's luck (its z), so you can watch the same twenty intervals shrink.

const TRUE = 2, SIZES = [5, 10, 20, 40, 80, 160, 320], ROWS = 20;
const luck = (draw: number) => { const rand = mulberry32(210 + draw); return Array.from({ length: ROWS }, () => normal(rand)); };
const missed = (z: number) => Math.abs(z) > 1.96;

export function ConfidenceIntervalLab() {
  const [k, setK] = useState(2);
  const [draw, setDraw] = useState(0);
  const z = useMemo(() => luck(draw), [draw]);
  const soFar = useMemo(() => Array.from({ length: draw + 1 }, (_, i) => luck(i).filter(missed).length).reduce((a, b) => a + b, 0), [draw]);
  const n = SIZES[k], se = 3 / (2 * Math.sqrt(n));
  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span className="font-display" style={{ fontSize: 15, fontWeight: 600 }}>20 samples, 20 intervals, one true slope</span>
        <button style={doIt} onClick={() => setDraw((v) => v + 1)}>20 new samples</button>
      </div>
      <Plot h={262} label={`Twenty 95% intervals from samples of ${n}, ${z.filter(missed).length} of which miss the true slope`}>{(w) => {
        const x = (v: number) => 6 + ((Math.max(0, Math.min(4, v)) - 0) / 4) * (w - 12);
        return (
          <>
            <rect x={0} y={16} width={w} height={226} rx={8} fill="var(--canvas)" stroke="var(--border-strong)" />
            <line x1={x(TRUE)} x2={x(TRUE)} y1={16} y2={242} stroke="var(--ink)" strokeDasharray="4 3" />
            <text x={x(TRUE)} y={11} textAnchor="middle" fontSize={12.5} fill="var(--ink)">the true slope</text>
            {z.map((v, i) => {
              const at = TRUE + v * se, y = 27 + i * 10.8, ink = missed(v) ? "var(--mark-bad)" : "var(--mark-regression)";
              return <g key={i}><line x1={x(at - 1.96 * se).toFixed(1)} x2={x(at + 1.96 * se).toFixed(1)} y1={y} y2={y} stroke={ink} strokeWidth={missed(v) ? 4.5 : 3} strokeLinecap="round" /><circle cx={x(at).toFixed(1)} cy={y} r={3.8} fill={ink} /></g>;
            })}
            {[0, 1, 2, 3, 4].map((v) => <text key={v} x={x(v)} y={258} textAnchor={v === 0 ? "start" : v === 4 ? "end" : "middle"} fontSize={12} fill="var(--muted)">{v}</text>)}
          </>
        );
      }}</Plot>
      <div style={{ margin: "6px 0 12px" }}><Slider label="Rows in each sample" show={n} value={k} min={0} max={SIZES.length - 1} step={1} onChange={setK} /></div>
      <div style={row}>
        <Tile label="width of an interval" value={(3.92 * se).toFixed(2)} />
        <Tile label="misses here" value={`${z.filter(missed).length} of 20`} color={z.some(missed) ? "var(--t-bad)" : undefined} />
        <Tile label="misses so far" value={`${soFar} of ${(draw + 1) * ROWS}`} />
      </div>
    </LabBox>
  );
}
