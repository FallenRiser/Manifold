"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, say, r2 } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import facts from "@/data/seqFacts.json";

// The temperature of the sea off Peru, month by month, 2000 to 2010, and what five ways of forecasting said about each month
// one, three or six months ahead (scripts/seq_tasks.py, part "nino").

type N = { months: number; test: number; values: number[] } & Record<string, unknown>;
const S = facts.nino as unknown as N, FROM = S.months - S.test, Y = S.values;
const mean = Array.from({ length: 12 }, (_, m) => { const v = Y.slice(0, FROM).filter((_, i) => i % 12 === m); return v.reduce((a, b) => a + b, 0) / v.length; });
export const WAYS = { now: "the same as now", year: "the same month last year", usual: "the usual for the month", part: "usual plus part of today's surprise", net: "GRU, five together" } as const;
type Way = keyof typeof WAYS;
export const line = (way: Way, h: number) => Array.from({ length: S.test }, (_, i) => { const t = FROM + i; return way === "now" ? Y[t - h] : way === "year" ? Y[t - 12] : way === "usual" ? mean[t % 12] : (S[`${way === "part" ? "line" : "path"} ${h}`] as number[])[i]; });
export const miss = (p: number[]) => Math.sqrt(p.reduce((a, v, i) => a + (v - Y[FROM + i]) ** 2, 0) / p.length);

export function SeaLab() {
  const [h, setH] = useState<1 | 3 | 6>(1);
  const [way, setWay] = useState<Way>("now");
  const [y0, setY0] = useState(2006);
  const p = line(way, h), a = (y0 - 2000) * 12, n = Math.min(60, S.test - a), H = 280, all = (Object.keys(WAYS) as Way[]).map((w) => [w, miss(line(w, h))] as const), best = Math.min(...all.map((q) => q[1]));
  return (
    <LabBox>
      <Choose label="how far ahead" value={h} options={[[1, "1 month ahead"], [3, "3 months ahead"], [6, "6 months ahead"]] as const} onChange={setH} />
      <div style={{ marginTop: 9 }}><Choose label="the way to forecast" value={way} options={(Object.keys(WAYS) as Way[]).map((k) => [k, WAYS[k]] as const)} onChange={setWay} /></div>
      <Plot h={H} label="Temperature of the sea and the forecast" style={{ marginTop: 10 }}>
        {(w) => {
          const box = { l: 38, r: w - 10, t: 26, b: H - 28 }, x = (i: number) => box.l + (i / (n - 1)) * (box.r - box.l), y = (v: number) => box.b - ((v - 18.5) / 10) * (box.b - box.t), path = (f: (i: number) => number) => Array.from({ length: n }, (_, i) => `${i ? "L" : "M"}${r2(x(i))} ${r2(y(f(i)))}`).join("");
          return (
            <>
              <Axes x={(v) => x(v)} y={y} box={box} xs={Array.from({ length: Math.ceil(n / 12) }, (_, i) => i * 12)} fx={(i) => String(y0 + i / 12)} ys={[20, 22, 24, 26, 28]} yName="°C" />
              <path d={path((i) => Y[FROM + a + i])} fill="none" stroke="var(--ink)" strokeWidth={2.2} strokeLinejoin="round" />
              <path d={path((i) => p[a + i])} fill="none" stroke="var(--mark-neural)" strokeWidth={2.4} strokeDasharray="6 4" strokeLinejoin="round" />
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", fontSize: 13, color: "var(--muted)", marginBottom: 8 }}><span><b style={{ color: "var(--ink)" }}>—</b> measured</span><span><b style={{ color: "var(--mark-neural)" }}>- -</b> forecast</span></div>
      <Slider label="show five years from" show={y0} value={y0} min={2000} max={2006} step={1} onChange={setY0} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 12 }}>typical miss from 2000 to 2010, in degrees</div>
      <Bars top={Math.max(...all.map((q) => q[1]))} wide={150} show={(v) => v.toFixed(2)} rows={all.map(([k, v]) => ({ name: WAYS[k], value: v, dim: k !== way }))} />
      <div role="status" style={say}>{miss(p) < best + 1e-9 ? "The best of the five at this distance." : `The best way misses by ${best.toFixed(2)} degrees here, this one by ${miss(p).toFixed(2)}.`}</div>
    </LabBox>
  );
}
