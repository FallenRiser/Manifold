"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Tile, row, say, pct, pathOf, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// A shop's sales per hour, and three networks that differ only in their last step (scripts/second_cases.py, part "night").
type Head = { curve: number[]; "nights below zero": number; lowest: number; "off by": number; "off by, at night": number };
const N = facts.night as unknown as { grid: number[]; true: number[]; dots: [number, number][]; heads: Record<string, Head> };
const WAYS = [["nothing", "nothing"], ["softplus", "softplus"], ["exp, trained on counts", "exp, with the loss for counts"]] as const;
const TOLD: Record<string, string> = {
  nothing: "Look at the left and right edge. The network promises fewer than zero sales. Nobody told it that this can’t be.",
  softplus: "The same network, with one more step at the end that can’t go below zero. Nights are flat at zero now, and the days are as before.",
  "exp, trained on counts": "The best of the three, by day and by night: the output can’t be negative, and the loss knows that 20 ± 4 sales is as normal as 1 ± 1.",
};
export function PromiseLab() {
  const [k, setK] = useState<string>("nothing"), [near, setNear] = useState(0), q = N.heads[k];
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ ...row, marginBottom: 12 }}>
        <Choose label="the last step of the network" value={k} options={WAYS} onChange={setK} />
        <Choose label="how close you look" value={near} options={[[0, "whole day"], [1, "close to zero"]] as const} onChange={setNear} />
      </div>
      <Keys items={[{ ink: "var(--lab)", name: "what the network says" }, { ink: "var(--ink)", name: "the truth", dash: true }, { ink: "var(--border-strong)", name: "one hour of sales", dot: true }]} />
      <Plot h={270} label={`Sales per hour over a day. The network ends with ${k}`}>{(w) => {
        const b = { l: 36, r: w - 12, t: 14, b: 226 }, [lo, hi] = near ? [-2, 4] : [-4, 34], x = (v: number) => b.l + (v / 24) * (b.r - b.l), y = (v: number) => b.b - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (b.b - b.t);
        // above the picture the line stops, and it starts again where it comes back
        const line = (V: number[]) => { const runs: [number, number][][] = [[]]; V.forEach((v, i) => { if (v <= hi) runs[runs.length - 1].push([x(N.grid[i]), y(v)]); else if (runs[runs.length - 1].length) runs.push([]); }); return runs.filter((g) => g.length > 1).map(pathOf).join(""); };
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[0, 6, 12, 18, 24]} ys={near ? [-2, -1, 0, 1, 2, 3, 4] : [0, 10, 20, 30]} xName="hour of the day" fy={(v) => String(v).replace("-", "−")} />
            <rect x={b.l} y={r2(y(0))} width={r2(b.r - b.l)} height={r2(b.b - y(0))} fill="color-mix(in srgb, var(--bad) 13%, transparent)" />
            {N.dots.filter(([, s]) => s <= hi).map(([h, s], i) => <circle key={i} cx={r2(x(h))} cy={r2(y(s))} r={3} fill="var(--border-strong)" />)}
            <path d={line(N.true)} fill="none" stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" />
            <path d={line(q.curve)} fill="none" stroke="var(--lab)" strokeWidth={2.8} />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="night hours below zero" value={pct(q["nights below zero"])} color={q["nights below zero"] > 0.05 ? "var(--bad)" : "var(--good)"} note="average of five starts" />
        <Tile label="off by, at night" value={q["off by, at night"].toFixed(2)} note="sales per hour" />
        <Tile label="off by, all day" value={q["off by"].toFixed(2)} note="sales per hour" />
      </div>
      <div role="status" style={say}>{TOLD[k]}</div>
    </LabBox>
  );
}
