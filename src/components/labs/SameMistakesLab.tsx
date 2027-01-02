"use client";

import { useState } from "react";
import { LabBox, Axes, Keys, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// One line, ninety houses, and a window that decides which of them count (scripts/second_cases.py, part "spread").
// The line and its misses never change. R squared does, because the average it is compared with changes.
const S = facts.spread as unknown as { size: number[]; price: number[]; line: [number, number] };

export function windowed(mid: number, wide: number) {
  const I = S.size.map((_, i) => i).filter((i) => Math.abs(S.size[i] - mid) <= wide / 2), n = I.length;
  const m = I.reduce((a, i) => a + S.price[i], 0) / n, e = I.reduce((a, i) => a + (S.price[i] - S.line[0] - S.line[1] * S.size[i]) ** 2, 0), t = I.reduce((a, i) => a + (S.price[i] - m) ** 2, 0);
  return { I, n, mean: m, rmse: Math.sqrt(e / n), base: Math.sqrt(t / n), r2: 1 - e / t };
}

export function SameMistakesLab() {
  const [wide, setWide] = useState(160), [mid, setMid] = useState(120), lo = 40 + wide / 2, hi = 200 - wide / 2, at = Math.min(hi, Math.max(lo, mid)), q = windowed(at, wide), on = new Set(q.I);
  return (
    <LabBox accent="var(--c-metrics)">
      <div style={row}>
        <Slider label="houses that count: how wide a range" show={`${wide} m²`} value={wide} min={20} max={160} step={10} onChange={setWide} />
        <Slider label="around which size" show={`${at} m²`} value={at} min={lo} max={hi} step={5} onChange={setMid} disabled={lo >= hi} />
      </div>
      <div style={{ height: 10 }} />
      <Keys items={[{ ink: "var(--lab)", name: "the model" }, { ink: "var(--mark-data)", name: "always saying the average", dash: true }]} />
      <Plot h={270} label={`Ninety houses with the model's line. Those from ${at - wide / 2} to ${at + wide / 2} square metres count`}>{(w) => {
        const b = { l: 44, r: w - 12, t: 22, b: 226 }, x = (v: number) => b.l + ((v - 36) / 168) * (b.r - b.l), y = (v: number) => b.b - ((v - 50) / 520) * (b.b - b.t);
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[40, 80, 120, 160, 200]} ys={[100, 200, 300, 400, 500]} xName="size in m²" yName="price in thousands" />
            <rect x={r2(x(at - wide / 2))} y={b.t} width={r2(x(at + wide / 2) - x(at - wide / 2))} height={b.b - b.t} fill="color-mix(in srgb, var(--lab) 9%, transparent)" />
            {S.size.map((s, i) => <circle key={i} cx={r2(x(s))} cy={r2(y(S.price[i]))} r={on.has(i) ? 4 : 3} fill={on.has(i) ? "var(--ink)" : "var(--border-strong)"} opacity={on.has(i) ? 0.8 : 0.7} />)}
            <line x1={r2(x(at - wide / 2))} x2={r2(x(at + wide / 2))} y1={r2(y(q.mean))} y2={r2(y(q.mean))} stroke="var(--mark-data)" strokeWidth={2.4} strokeDasharray="6 4" />
            <line x1={r2(x(40))} x2={r2(x(200))} y1={r2(y(S.line[0] + S.line[1] * 40))} y2={r2(y(S.line[0] + S.line[1] * 200))} stroke="var(--lab)" strokeWidth={2.6} />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="the model misses by (RMSE)" value={Math.round(q.rmse)} note="thousand" />
        <Tile label="the average misses by" value={Math.round(q.base)} note="thousand" />
        <Tile label="R²" value={q.r2.toFixed(2).replace("-", "−")} color={q.r2 > 0.7 ? "var(--good)" : q.r2 < 0.2 ? "var(--bad)" : undefined} note={`${q.n} houses`} />
      </div>
      <div role="status" style={say}>{wide === 160 ? "All ninety houses. From tiny to huge, so the average is a bad guess, and the model looks brilliant beside it." : q.r2 < 0.2 ? "These houses are nearly alike. The average is already a good guess, so there’s hardly anything left to explain. The model is the same as before." : "The model misses by about as much as it always did. Its rival, the average, got better."}</div>
    </LabBox>
  );
}
